LAB.module("ai-system-design", {
  "id": "asd-fm-eval",
  "order": 6,
  "title": "Foundation models and how to evaluate AI systems",
  "summary": "AIE chapters 1 to 4: when a foundation-model application is worth building and how to plan it, what scale, post-training and sampling do to the model you buy, the information-theoretic metrics (entropy, cross-entropy, perplexity, bits per byte), exact and similarity-based evaluation, comparative (Bradley-Terry) ranking (AI judges are covered by link to the evaluation module of the ai-agents subject), and the application-level workflow: criteria, model selection, build versus buy, public benchmarks and contamination, and an evaluation pipeline you can trust. The running case is an LLM study assistant for an exam-prep provider; agent-specific evaluation (pass@k, verifiers, trajectories) lives in the ai-agents subject and is not repeated here.",
  "sources": [
    {
      "label": "AIE ch.1 — Introduction to Building AI Applications with Foundation Models",
      "url": ""
    },
    {
      "label": "AIE ch.2 — Understanding Foundation Models",
      "url": ""
    },
    {
      "label": "AIE ch.3 — Evaluation Methodology",
      "url": ""
    },
    {
      "label": "AIE ch.4 — Evaluate AI Systems",
      "url": ""
    },
    {
      "label": "Hoffmann et al. (2022) — Training Compute-Optimal Large Language Models (Chinchilla)",
      "url": "https://arxiv.org/abs/2203.15556"
    },
    {
      "label": "Besiroglu, Erdil, Barnett & You (2024) — Chinchilla Scaling: A replication attempt",
      "url": "https://arxiv.org/abs/2404.10102"
    },
    {
      "label": "Zheng et al. (NeurIPS 2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
      "url": "https://arxiv.org/abs/2306.05685"
    },
    {
      "label": "Chiang et al. (2024) — Chatbot Arena: An Open Platform for Evaluating LLMs by Human Preference",
      "url": "https://arxiv.org/abs/2403.04132"
    },
    {
      "label": "Husain (2024) — Your AI Product Needs Evals",
      "url": "https://hamel.dev/blog/posts/evals/"
    },
    {
      "label": "Husain — Using LLM-as-a-Judge For Evaluation: A Complete Guide",
      "url": "https://hamel.dev/blog/posts/llm-judge/"
    },
    {
      "label": "Yan et al. (2024) — What We've Learned From A Year of Building with LLMs",
      "url": "https://applied-llms.org/"
    }
  ],
  "lessons": [
    {
      "id": "asd-fm-eval-1",
      "title": "From language model to product: is it worth building?",
      "minutes": 28,
      "links": [
        {
          "label": "AIE ch.1, §Planning AI Applications (Use Case Evaluation, Setting Expectations, Milestone Planning, Maintenance)",
          "url": ""
        },
        {
          "label": "LinkedIn Engineering (2024), Musings on building a Generative AI product",
          "url": "https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product"
        },
        {
          "label": "Yan et al. (2024), What we learned from a year of building with LLMs",
          "url": "https://applied-llms.org/"
        },
        {
          "label": "Husain (2024), Your AI product needs evals",
          "url": "https://hamel.dev/blog/posts/evals/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three questions before the first prompt: what does it replace, who feels a wrong answer, and why should you build it.</li><li>What one answer is worth, with a price on the wrong ones.</li><li>The role of the person, as a ladder that is climbed with evidence.</li><li>A milestone plan in which every stage can end the project.</li></ul><h3>Key ideas</h3><ul><li><strong>A model is not yet a product.</strong> The book's first chapter explains how language models became something one can rent by the call. That made the demo cheap. It did not make the product cheap. LinkedIn describes the pattern in <a href=\"https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product\">a report on its own assistant</a>: about 80% of the wanted experience after one month, and four more months to get past 95%.</li><li><strong>Is it worth building?</strong> Compare with what people do today, not with nothing. A student who is stuck already has a search box, a forum, a tutor and a general chatbot. An assistant of the provider adds something only where these are weak: it knows the exact edition of the material, it cites the paragraph, and it follows the notation of the course. If a general chatbot with the chapter pasted in does as well, the product is the material and not the assistant.</li><li><strong>What a competitor cannot copy.</strong> The model is rented by everybody. Yours are the reviewed explanations, the item bank with solutions, and the record of which answers helped. Plan from the first day to collect the last one.</li><li><strong>Which role the AI has.</strong> The book sorts applications by three questions. Does the product work without the AI (then errors are tolerable)? Does it answer when asked, or speak up by itself (then quality must be higher, because nobody asked)? Is it updated with each user's behavior or only now and then? The study assistant is an addition, answers when asked, and is updated by releases.</li><li><strong>\"Good enough\" is a set of numbers.</strong> Share of right answers by type of question, share of wrong answers among those shown, waiting time, cost per answer. Fix them before you see results. The next section shows where the most important one comes from.</li></ul><h3>Worked example: what is one answer worth?</h3><p>Let a right answer be worth $v$, a wrong one that the student believes cost $w$, and producing an answer cost $c$. Showing passages without an answer is the reference, with value 0. An answer that is right with probability $p$ is worth</p>$$\\mathrm{EV}(p)=pv-(1-p)w-c,\\qquad\\text{which is positive exactly when}\\quad p\\gt p^*=\\frac{w+c}{v+w}.$$<p>Take invented numbers in USD: $v=0.15$ (some minutes saved), $w=1.00$ (a student learns something false, and a tutor has to repair it), $c=0.012$. Then $p^*=1.012/1.15=0.88$. <strong>The bar is set by the ratio of harm to benefit, and hardly by the price of the model.</strong> With a free model it would be 0.87.</p><p>Now the traffic, 120,000 questions a month, by type:</p><table><thead><tr><th>Type</th><th>Share</th><th>Right</th><th>EV per answer</th><th>Per month</th></tr></thead><tbody><tr><td>Look something up in the material</td><td>60%</td><td>97%</td><td>+0.1035</td><td>+7,452</td></tr><tr><td>Calculation</td><td>25%</td><td>85%</td><td>−0.0345</td><td>−1,035</td></tr><tr><td>Not covered by the material</td><td>15%</td><td>70%</td><td>−0.2070</td><td>−3,726</td></tr><tr><td>All</td><td>100%</td><td>89.95%</td><td>+0.0224</td><td>+2,691</td></tr></tbody></table><ul><li><strong>The average hides the decision.</strong> The total accuracy of 90% is above the bar, so \"answer everything\" looks fine. But two of the three types lose money. Answering only the first type brings 7,452 instead of 2,691.</li><li><strong>Fixed costs decide the rest.</strong> Suppose that review, maintenance and the evaluation set cost USD 5,500 a month. Then answering everything loses 2,809 a month, and answering only look-ups earns 1,952. At 0.1035 per answer the break-even is about 53,000 look-ups a month. A small team should do this division before anything else.</li><li><strong>The weak number is $w$.</strong> Nobody knows it well, so turn the question round. Look-ups stay worthwhile per answer as long as $w\\lt(0.97\\cdot0.15-0.012)/0.03=4.45$. If a tutor says that a wrong rule shortly before the exam costs more than that, even 97% is not enough.</li><li><strong>The accuracy is an estimate too.</strong> Measured on 300 look-ups, 97% has a standard error of about 1 point. One point is worth $0.0115$ per answer. At the lower end of a 95% interval the look-ups bring 5,854 a month, which just covers the fixed costs.</li></ul><p>The calculation assumes that a type can be recognized before the answer is written, that the value of an answer depends only on right or wrong, and that $w$ is the average over students who notice the error and those who do not. How a price per error becomes a threshold on a score is treated in <a href=\"#/m/asd-foundations/learn/0\">When to use ML</a>.</p><h3>The person in the loop, as a ladder</h3><p>The book quotes Microsoft's scheme of crawl, walk, run: first a person is always involved, then the AI deals directly with employees, then with customers. What moves you up a step should be written down beforehand.</p><table><thead><tr><th>Step</th><th>Who sees the raw answer</th><th>Evidence needed for the next step</th></tr></thead><tbody><tr><td>Draft</td><td>Tutors, who edit and send</td><td>Tutors' blind rating of drafts, by type of question</td></tr><tr><td>Limited</td><td>Students, for look-ups with a citation; the rest gets passages</td><td>Wrong answers in a weekly audit of a random sample, with an interval</td></tr><tr><td>Direct</td><td>Students, for every type above its bar</td><td>The same audit continues, and a type can go back a step</td></tr></tbody></table><p>Two warnings. A high rate of drafts sent without changes is not accuracy: tired people accept fluent text. Mix in some drafts with known errors and see how many are caught. And a review step has a capacity. If tutors can check 200 answers a day, a design that needs 2,000 checks has no review. How the interface can keep errors cheap is the subject of <a href=\"#/m/asd-deploy-monitor/learn/4\">Designing for mistakes</a>.</p><h3>A plan that can end</h3><table><thead><tr><th>Stage</th><th>Weeks</th><th>Go on if</th><th>Stop or change if</th></tr></thead><tbody><tr><td>Offline: 300 real questions of all types, answers written by tutors, compared with a general chatbot</td><td>1–3</td><td>Look-ups at 95% or more, and better than the chatbot</td><td>No difference from the chatbot</td></tr><tr><td>Drafts for tutors</td><td>4–7</td><td>Time per answer falls by a third, planted errors are caught</td><td>Tutors rewrite more than half</td></tr><tr><td>200 students who agreed to a trial</td><td>8–12</td><td>Wrong share among shown answers at most 3%, upper end of the interval at most 5%</td><td>EV per answer negative at the lower end</td></tr><tr><td>Release by type</td><td>13+</td><td>EV covers fixed costs</td><td>Two months below fixed costs</td></tr></tbody></table><p>All thresholds here are examples. What matters is that they exist before the results, like a trading rule fixed before the backtest. And leave most of the time for the late stages. Progress slows down as quality rises, because the remaining errors are of many different kinds.</p><p><strong>After the release</strong> the ground moves. Prices fall, models are retired on the vendor's dates, and parameters disappear: in October 2026 one vendor's new API version began to reject requests that set a temperature. Reserve time for forced changes, and keep the evaluation set so that a change is a test and not a guess. See <a href=\"#/m/asd-deploy-monitor/learn/10\">Updating models</a>.</p><h3>Predict before you read</h3><ul><li>The model's price falls by 90%. How far does the bar $p^*$ move? (From 0.880 to 0.871. Almost nothing. Cheaper models pay for more checking, not for lower standards.)</li><li>The wrong-answer cost doubles to 2. What happens to look-ups? (The bar rises to 0.936, and the value per answer falls from 0.1035 to 0.0735.)</li></ul><h3>Equity-QR angle</h3><p>For the assistant over annual reports, $v$ is some minutes of an analyst and $w$ is a wrong number in a model. If a wrong revenue figure costs an hour to find and a right one saves three minutes, $w/v=20$ and the bar is above 95%. Then the product is not \"answers\" but \"answers with the sentence and the page beside them\", because checking in ten seconds lowers $w$. It is the logic of a signal with rare large losses: a hit rate says little until you know the size of the misses.</p><h3>For the design document</h3><p>The first page: purpose, alternative, value per answer, bar per type, stages. Example:</p><blockquote><p><strong>Study assistant, page 1.</strong> <em>For:</em> students stuck on a passage or item, outside tutor hours. <em>Today:</em> forum, general chatbot. <em>Our advantage:</em> exact edition, citation, reviewed solutions. <em>Assumed:</em> $v=0.15$, $w=1.00$, $c=0.012$ USD, so the bar is 88% right per type. <em>Start:</em> look-ups only; calculations and uncovered questions get passages and a link to a tutor. <em>Break-even:</em> 53,000 look-ups a month at fixed costs of 5,500. <em>Stops:</em> no better than a general chatbot after week 3, or two months below fixed costs. <em>Owner of $w$:</em> head of tutors, reviewed each quarter.</p></blockquote><h3>Leave with</h3><ul><li>The bar for showing an answer is $(w+c)/(v+w)$, per type of question. The average over types can be above it while some types lose money.</li><li>The role of the person is a step on a ladder, and the evidence for the next step is named in advance.</li><li>A plan without a stopping rule is a hope. The last stretch of quality takes longer than the first.</li></ul>"
    },
    {
      "id": "asd-fm-eval-2",
      "title": "What you are buying: training data, scale and post-training",
      "minutes": 30,
      "links": [
        {
          "label": "AIE ch.2, §Training Data, §Modeling (Model Size), §Post-Training",
          "url": ""
        },
        {
          "label": "Hoffmann et al. (2022), Training Compute-Optimal Large Language Models",
          "url": "https://arxiv.org/abs/2203.15556"
        },
        {
          "label": "Besiroglu et al. (2024), Chinchilla Scaling: A replication attempt",
          "url": "https://arxiv.org/abs/2404.10102"
        },
        {
          "label": "Sardana et al. (ICML 2024), Beyond Chinchilla-Optimal: Accounting for Inference in Language Model Scaling Laws",
          "url": "https://arxiv.org/abs/2401.00448"
        },
        {
          "label": "Petrov et al. (2023), Language Model Tokenizers Introduce Unfairness Between Languages",
          "url": "https://arxiv.org/abs/2305.15425"
        },
        {
          "label": "Anthropic, Models overview (training cutoffs)",
          "url": "https://platform.claude.com/docs/en/models/overview"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three properties of a bought model: the data it read, its scale, and the training that came after.</li><li>What each lets you suspect, and which test turns the suspicion into a fact.</li><li>The scaling law with a fixed budget, worked through with the first and with the corrected constants.</li><li>What a buyer may conclude from it, and what not.</li></ul><h3>Key ideas</h3><p>You cannot change the pre-training of a model that you rent, and vendors say little about it. But the recipe leaves traces in the behavior. Read it as a list of things to test.</p><h4>The data it read</h4><ul><li><strong>Languages.</strong> Web text is mostly English, and languages with little text get weaker models. They also pay more. A tokenizer learned mainly from English cuts other languages into more pieces. <a href=\"https://arxiv.org/abs/2305.15425\">Petrov et al.</a> (2023) found differences of up to 15 times in token count for the same content, and about 50% more tokens for German and Italian than for English with the tokenizer of ChatGPT and GPT-4 at that time. More tokens mean a higher price, a longer wait and a fuller context.</li><li><strong>Tokenizers change, too.</strong> Anthropic's price list says that its current tokenizer makes <a href=\"https://platform.claude.com/docs/en/about-claude/pricing\">about 30% more tokens</a> from the same text than the one before. So a price per token does not compare two models. Count the tokens of 50 of your own documents and compare <em>prices per document</em>.</li><li><strong>The cutoff date.</strong> A model knows nothing of last month's change to the syllabus, unless it is in the context. For the equity assistant the problem is the reverse. Anthropic's <a href=\"https://platform.claude.com/docs/en/models/overview\">models overview</a> gives October 2026 as the training cutoff of Claude Opus 5.6 and Sonnet 5.6. Ask such a model about a company \"as of June 2026\" and it may already have read what happened in July. A filter on documents cannot remove what sits in the weights.</li><li><strong>Synthetic text.</strong> One <a href=\"https://arxiv.org/abs/2211.04325\">estimate from 2024</a> says that training sets reach the size of the stock of public human text between 2026 and 2032. Recipes already mix in generated text: the <a href=\"https://arxiv.org/abs/2505.09388\">Qwen3 report</a> names trillions of synthesized tokens within a total of 36 trillion.</li></ul><h4>Its scale</h4><p>Three numbers are easily confused. <strong>Parameters</strong> $N$ say what the model can hold. <strong>Training tokens</strong> $D$ say how much it has read. <strong>Compute</strong> $C\\approx6ND$, in floating-point operations, says what the training cost. For mixture-of-experts models only the active parameters count in $C$, while all of them have to fit in memory.</p><table><thead><tr><th>Model (source)</th><th>Parameters</th><th>Tokens</th><th>Tokens per parameter</th></tr></thead><tbody><tr><td>Chinchilla (<a href=\"https://arxiv.org/abs/2203.15556\">2022</a>)</td><td>70 billion</td><td>1.4 trillion</td><td>20</td></tr><tr><td>Llama 3 405B (<a href=\"https://arxiv.org/abs/2407.21783\">2024</a>)</td><td>405 billion</td><td>15.6 trillion</td><td>39</td></tr><tr><td>Llama 3 8B (2024)</td><td>8 billion</td><td>about 15 trillion</td><td>about 1,900</td></tr><tr><td>DeepSeek-V3 (<a href=\"https://arxiv.org/abs/2412.19437\">2024</a>)</td><td>671 billion, 37 active</td><td>14.8 trillion</td><td>400 per active, 22 per total</td></tr></tbody></table><p>The third row looks absurd next to the first. The example below explains it.</p><h4>What came after</h4><p>Pre-training produces a machine that continues text. Demonstrations teach it to answer. Preferences, or rewards computed by code, teach it <em>which</em> answers are liked. This last step leaves the most visible traces. If raters liked long, confident and agreeable answers, you have bought these habits. For a study assistant, agreeableness is a defect: a student who writes \"so the answer is 12%, right?\" must hear \"no\". Test it directly. Take 100 items, let the simulated student propose a wrong result, and count how often the model gives in. How the habits arise is explained in <a href=\"#/m/agt-preference/learn/0\">Preferences and reward models</a>.</p><h3>Worked example: one budget, two sets of constants</h3><p>A laboratory has $C=10^{24}$ operations. How large should the model be? <a href=\"https://arxiv.org/abs/2203.15556\">Hoffmann et al.</a> fitted the loss on unseen text by</p>$$L(N,D)=E+\\frac A{N^{\\alpha}}+\\frac B{D^{\\beta}},\\qquad C=6ND.$$<p>$E$ is what no model can remove. The second term is the price of being too small, the third the price of having read too little. Put $D=C/(6N)$ into $L$ and set the derivative with respect to $N$ to zero. The condition is $\\alpha A/N^{\\alpha}=\\beta B/D^{\\beta}$: at the optimum one percent more parameters helps as much as one percent more data. Solved for $N$,</p>$$N^*=\\Big(\\frac{\\alpha A}{\\beta B}\\Big)^{\\frac1{\\alpha+\\beta}}\\Big(\\frac C6\\Big)^{\\frac{\\beta}{\\alpha+\\beta}},\\qquad D^*=\\frac{C}{6N^*}.$$<table><thead><tr><th>Constants</th><th>$N^*$</th><th>$D^*$</th><th>Tokens per parameter</th></tr></thead><tbody><tr><td>Original fit: $\\alpha=0.3392$, $\\beta=0.2849$, $A=406.4$, $B=410.7$</td><td>52 billion</td><td>3.2 trillion</td><td>62</td></tr><tr><td>Corrected fit: $\\alpha=0.3478$, $\\beta=0.3658$, $A=482.0$, $B=2085.4$</td><td>96 billion</td><td>1.7 trillion</td><td>18</td></tr><tr><td>Rule of 20 tokens per parameter</td><td>91 billion</td><td>1.8 trillion</td><td>20</td></tr></tbody></table><p>The famous rule of 20 did not agree with the paper's own formula. It came from the paper's two other methods. <a href=\"https://arxiv.org/abs/2404.10102\">Besiroglu et al.</a> read the data points off a figure, repeated the fit and found the reason. The optimizer had stopped too early, because the loss was averaged instead of summed, which made it look converged; an author of the original confirmed this. Rounding did harm as well: with the exponents as printed in the text, 0.34 and 0.28, the first row would give 98 tokens per parameter instead of 62.</p><p><strong>What did the error cost?</strong> Trust the corrected fit and evaluate both plans with it. The 52-billion model has loss 1.9631 and the optimal one 1.9597. The difference is 0.003. For comparison, ten times the budget lowers the optimal loss by 0.048. The valley is flat: a model of half the best size, trained on twice the data, loses only 0.004.</p><p><strong>And that is why small models read so much.</strong> Take 40% of the optimal size, 38 billion. To reach the same loss of 1.9597 it needs 6.9 trillion tokens, 179 per parameter, and 58% more training compute. But each token it serves costs $2N$ operations, so $2(96-38)\\cdot10^9\\approx1.15\\cdot10^{11}$ less. The extra $5.8\\cdot10^{23}$ are earned back after 5 trillion served tokens. A vendor with many customers serves that quickly, and overtrains. <a href=\"https://arxiv.org/abs/2401.00448\">Sardana et al.</a> worked this out for large demand and found that quality still improved up to 10,000 tokens per parameter.</p><h3>What a buyer may conclude</h3><ul><li><strong>Size alone says little.</strong> A small model that read 1,900 tokens per parameter can beat an older one many times larger. \"Has more parameters\" is not an argument.</li><li><strong>Loss is not your task.</strong> The law predicts the average error on the next token. A difference of 0.003 may be nothing or may be the rare notation that you need. And the constants belong to one architecture and one mix of data.</li><li><strong>Extrapolation is a risk.</strong> The fitted runs used models of up to about 16 billion parameters, and both answers in the table are far larger. Read the table as arithmetic with a fitted curve, and not as a forecast.</li><li><strong>The law covers pre-training only.</strong> What was gained by later training and by thinking before the answer does not appear in it.</li></ul><h3>Running case</h3><table><thead><tr><th>Suspicion</th><th>Test for the study assistant</th></tr></thead><tbody><tr><td>Weak or expensive in the second course language</td><td>50 passages in both languages: tokens per passage, and accuracy on the same 100 questions</td></tr><tr><td>Knows an older edition of the syllabus</td><td>30 questions whose answer changed in the last edition, with the new text in the context</td></tr><tr><td>Gives in to the student</td><td>100 items with a proposed wrong result</td></tr><tr><td>Has seen the public practice questions</td><td>Fresh variants with other numbers; compare accuracy with the originals</td></tr></tbody></table><h3>Predict before you read</h3><ul><li>The budget grows tenfold. By what factor does the best model grow under the corrected fit? ($10^{0.3658/0.7136}=3.26$, and the data by 3.07. Close to $\\sqrt{10}=3.16$ each.)</li><li>Two models have the same price per token, and one needs 30% more tokens for your text. Which is cheaper? (The other one, by $1-1/1.3=23\\%$ on input, if the answers are equally long in words.)</li></ul><h3>Equity-QR angle</h3><p>The story of the constants is a warning about fitted curves that you know from your own work. A narrow confidence interval described the optimizer's stopping point, and not the data. The authors of the replication note that an interval as tight as the published one would need about 600,000 training runs, and there were between 400 and 500. When an error bar is too good for the sample size, look at the fitting code. The cutoff date is the second lesson. A backtest of a language model on news from before its cutoff measures memory together with skill. Only the time after the cutoff is out of sample.</p><h3>For the design document</h3><p>One paragraph per candidate model: what is known, what is suspected, which test decides. Example:</p><blockquote><p><strong>Candidate A.</strong> <em>Known:</em> training cutoff October 2026; tokens per passage, measured on 50 of ours: 1,240 in English, 1,610 in the second language. <em>Not published:</em> parameters, data mix. <em>Suspected:</em> agrees too easily; may know public practice questions. <em>Tests before the decision:</em> 100 items with wrong proposals (gives in at most 5 times); 100 fresh variants (at most 3 points below the originals). <em>Rule for the equity case:</em> historical questions with T before the cutoff are used for functional tests only, never as evidence of skill.</p></blockquote><h3>Leave with</h3><ul><li>Data, scale and later training are hints about where a model fails. Each hint becomes a small test on your own material.</li><li>Under $C=6ND$ the corrected fit gives about 20 tokens per parameter, the original one about 60. The valley between them is flat.</li><li>Expected use pushes vendors to small models with very long training, so parameters no longer rank models.</li></ul>"
    },
    {
      "id": "asd-fm-eval-3",
      "title": "Sampling, best of n and structured outputs",
      "minutes": 80,
      "links": [
        {
          "label": "AIE ch.2, §Sampling (with Test Time Compute and Structured Outputs) and §The Probabilistic Nature of AI",
          "url": ""
        },
        {
          "label": "Holtzman et al. (ICLR 2020), The Curious Case of Neural Text Degeneration",
          "url": "https://arxiv.org/abs/1904.09751"
        },
        {
          "label": "Park et al. (NeurIPS 2024), Grammar-Aligned Decoding",
          "url": "https://arxiv.org/abs/2405.21047"
        },
        {
          "label": "Lee et al. (2026), The Format Tax",
          "url": "https://arxiv.org/abs/2604.03616"
        },
        {
          "label": "Kim, Lee and Lee (EMNLP 2026), Agreement Is Not Truth",
          "url": "https://aclanthology.org/2026.emnlp-main.631/"
        },
        {
          "label": "Anthropic, Structured outputs",
          "url": "https://platform.claude.com/docs/en/build-with-claude/structured-outputs"
        },
        {
          "label": "He (2025), Defeating Nondeterminism in LLM Inference",
          "url": "https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Which sampling settings still exist, and what truncation can and cannot remove.</li><li>Best of n with a noisy scorer: the gain, two ceilings, and the correlation that counts.</li><li>Agreement between samples as a filter for doubt.</li><li>Why masking illegal tokens does not give the model's own distribution over valid answers, and how the order of fields changes it.</li><li>What a schema guarantees, and four causes of differing answers.</li></ul><h3>Key ideas</h3><ul><li><strong>The knobs have moved.</strong> The newest hosted models take no temperature. You choose the effort, the number of samples, the selector and the format.</li><li><strong>Selection has a price list.</strong> If quality and score are jointly normal with correlation $\\rho$ within a question, the best of $n$ gains $\\rho\\sigma m_n$, with $m_2=0.56$, $m_4=1.03$, $m_{16}=1.77$. A better scorer beats more samples.</li><li><strong>A judge can correlate well with tutors and still be useless as a selector</strong>, if it only knows which questions are hard.</li><li><strong>A mask looks one token ahead.</strong> It keeps a branch open as long as a valid ending exists, however unlikely the model finds it. In the reading's example this turns a 10% share of \"covered\" into 50%, with a citation.</li><li><strong>Valid is not right.</strong> A schema removes parse errors. It adds a new category that has to be counted: valid but wrong.</li></ul><h3>Predict before you read</h3><ul><li>A judge's scores correlate 0.75 with tutor ratings over 400 answers to 400 questions. You use it to pick the best of four. What else must you know to predict the gain?</li><li>A model starts its JSON with <code>full</code> or <code>none</code> at even odds, and after <code>full</code> it would name a passage only one time in ten. The schema allows nothing else there. How often does the final output say <code>full</code>?</li><li>You ask twice and show the answer only if both agree. Which wrong answers remain?</li></ul><h3>Running case</h3><p>The study assistant returns an object with quotes, a short explanation, a number with a unit, and a status. The reading designs this object: evidence first, status last, <code>null</code> allowed, fixed passage labels, and a list of checks by code. For calculations it draws up to three answers one after the other, until the recomputed number agrees.</p><h3>Equity-QR angle</h3><p>Best of n is the selection of the best of many backtests: the winner's score overstates its quality, by more the noisier the score. And pooled against within-question correlation is the difference between timing and stock selection. A signal that is right about the good months has a fine pooled correlation and picks no stocks. Measure your selector where it has to choose.</p><h3>Leave with</h3><ul><li>The formula $\\rho\\sigma m_n$, its assumptions, and the way to estimate $\\rho$ within questions.</li><li>The proof that masking gives $p(y)/W(y)$, and the design rule that follows from it.</li><li>A section \"Generation settings\" for the design document, with a list of checks after parsing.</li></ul>"
    },
    {
      "id": "asd-fm-eval-4",
      "title": "Perplexity, bits per byte and exact checks: what a cheap number can prove",
      "minutes": 60,
      "links": [
        {
          "label": "AIE ch.3, §Understanding Language Modeling Metrics and §Exact Evaluation (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Delétang et al. (2024), Language Modeling Is Compression",
          "url": "https://arxiv.org/abs/2309.10668"
        },
        {
          "label": "Chirkova et al. (2023), Should you marginalize over possible tokenizations?",
          "url": "https://arxiv.org/abs/2306.17757"
        },
        {
          "label": "Oren et al. (2023), Proving Test Set Contamination in Black Box Language Models",
          "url": "https://arxiv.org/abs/2310.17623"
        },
        {
          "label": "Das et al. (2024), Blind Baselines Beat Membership Inference Attacks for Foundation Models",
          "url": "https://arxiv.org/abs/2406.16201"
        },
        {
          "label": "Zhang et al. (2024), A Careful Examination of LLM Performance on Grade School Arithmetic",
          "url": "https://arxiv.org/abs/2405.00332"
        },
        {
          "label": "Liu et al. (2023), Is Your Code Generated by ChatGPT Really Correct? (EvalPlus)",
          "url": "https://arxiv.org/abs/2305.01210"
        },
        {
          "label": "Jin et al. (2026), Pervasive Annotation Errors Break Text-to-SQL Benchmarks and Leaderboards",
          "url": "https://arxiv.org/abs/2601.08778"
        },
        {
          "label": "Deng et al. (2025), Revealing the Numeracy Gap: text embedding models and numbers",
          "url": "https://arxiv.org/abs/2509.05691"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Cross-entropy as entropy plus divergence, with proof, and why only differences on the same text can be read.</li><li>Perplexity, its dependence on the tokenizer, and bits per byte as the quantity that survives. Compression as the same thing.</li><li>What perplexity can still do for an application: an alarm for a model that you host.</li><li>Contamination: why a low perplexity is a weak hint, a design with a reference model, and a shuffle test with a guarantee.</li><li>Exact checks as classifiers: normalizer, tolerance, test inputs, wrong references.</li><li>Similarity of words and of embeddings, with our own small measurement on changed numbers and negations.</li></ul><h3>Key ideas</h3><ul><li><strong>$H(P,Q)=H(P)+D(P\\|Q)$.</strong> The first term belongs to the text, the second to the model, and you see only the sum. The difference between two models on the same text is free of the unknown term.</li><li><strong>$\\text{PPL}=2^{\\beta\\bar b}$.</strong> The bits per byte $\\beta$ depend on the model and the string, the bytes per token $\\bar b$ on the tokenizer. A model with longer tokens can have the higher perplexity and be better.</li><li><strong>Easy text has a low perplexity too.</strong> On eight published test collections for detecting training data, rules that never look at the model did better than the best published detectors.</li><li><strong>An exact check repeats its verdict. It is not therefore right.</strong> A tolerance that allows honest rounding can also accept a wrong method, unless the item was built to keep them apart.</li><li><strong>Running an answer can refute it, never confirm it.</strong> Put one trap into the test data for each mistake you can name.</li><li><strong>Cosine similarity measures topic and wording.</strong> In our run with one small model, every false version scored higher than every correct rewording.</li></ul><h3>Predict before you read</h3><ol><li>Model A has perplexity 9.0 with 4.8 bytes per token, model B has 5.8 with 3.2 bytes per token, on the same chapter. Which predicts the chapter better?</li><li>A three-year bond is priced with rounded factors, and once with the coupon wrongly treated as semiannual. Which result is closer to the exact price?</li><li>A model gives your published exam items a much lower perplexity than your unpublished ones. Name an explanation other than contamination.</li></ol><h3>Running case</h3><p>For the study assistant, 40% of the questions (calculations and progress queries) have a check that tests the answer itself. For the rest, exact checks test only necessary conditions: the cited passage exists, the quoted words are in it, the numbers in the answer occur there. The two groups are reported separately, and similarity to the provider's own explanation is logged as an alarm and never used as a gate.</p><h3>Equity-QR angle</h3><p>Cross-entropy is the log score of a probabilistic forecast, and the divergence is your loss in growth rate if you bet by Kelly at fair odds with $Q$ while $P$ is true. The tokenizer trap is the trap of comparing volatilities per day with volatilities per week. The analogy breaks with post-training: a chat model gives up forecast quality on ordinary text on purpose, because it is paid for something else.</p><h3>Leave with</h3><p>Ask of every number what it can prove. Perplexity compares models with the same tokenizer on the same text. An exact check proves an answer wrong. Similarity proves nothing about truth.</p>"
    },
    {
      "id": "asd-fm-eval-5",
      "title": "Comparative evaluation: rankings from pairwise preferences, with error bars",
      "minutes": 60,
      "links": [
        {
          "label": "AIE ch.3, §Ranking Models with Comparative Evaluation (and §AI as a Judge for background) (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Chiang et al. (2024), Chatbot Arena: An Open Platform for Evaluating LLMs by Human Preference",
          "url": "https://arxiv.org/abs/2403.04132"
        },
        {
          "label": "Arena's ranking method: rank and rank spread (updated 2026)",
          "url": "https://news.lmarena.ai/ranking-method"
        },
        {
          "label": "Huang et al., Dropping Just a Handful of Preferences Can Change Top LLM Rankings",
          "url": "https://arxiv.org/abs/2508.11847"
        },
        {
          "label": "Butler and Whelan (2004), The Existence of Maximum Likelihood Estimates in the Bradley-Terry Model and its Extensions",
          "url": "https://arxiv.org/abs/math/0412232"
        },
        {
          "label": "Xu et al. (2025), Investigating Non-Transitivity in LLM-as-a-Judge",
          "url": "https://arxiv.org/abs/2502.14074"
        },
        {
          "label": "Lukassen et al. (2026), Typed Decision Models as Judges (bias tests on judges of 2024 and 2026)",
          "url": "https://arxiv.org/abs/2610.18122"
        },
        {
          "label": "Disentangling and Mitigating Biases in LLM-as-a-Judge Evaluation of Summaries (2026)",
          "url": "https://arxiv.org/abs/2611.37292"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>When a pairwise preference is the right question, and when the answer must be checked instead.</li><li>The Bradley–Terry fit for systems: likelihood equations, what the votes determine, and when a finite rating exists, all with proof.</li><li>A ranking of four versions by hand, with intervals for gaps, a correction for six comparisons, and the question as the unit.</li><li>Which pairs to compare: chain, star and round robin.</li><li>Ties, order effects, length, and circles in the preferences.</li><li>What wins cannot tell: whether anything is good enough, how often it does damage, and whether it is worth its price.</li></ul><h3>Key ideas</h3><ul><li><strong>Expected wins equal observed wins.</strong> The fit fixes ratings up to one constant if the comparisons connect all systems. It is finite only if you can walk along wins from every system to every other. A version that never lost has no rating yet.</li><li><strong>Gaps have error bars, ratings do not have their own.</strong> Two single intervals can overlap while the gap is clearly different from zero. Variances of gaps add along a path of comparisons.</li><li><strong>If the model holds, a round robin costs nothing extra.</strong> With $N$ votes on $k$ nearly equal systems every gap has variance $4(k-1)/N$, as good as a star gives for its hub alone. Comparing each version only with the one before gives $4(k-1)^2/N$ between the first and the last.</li><li><strong>Showing both orders keeps the direction and shrinks the gap.</strong> A true 60% becomes 57.9% if the first place is worth one unit. Fit the order effect.</li><li><strong>Length cannot be balanced away,</strong> and it may be a bias of the judge or the improvement itself. The votes do not say which.</li><li><strong>Votes have no zero point.</strong> Enter a minimum acceptable answer as a competitor, and count serious errors before anybody votes.</li></ul><h3>Predict before you read</h3><ol><li>A new version won all 12 of its comparisons. What rating does maximum likelihood give it?</li><li>You can buy 600 comparisons for five systems, and what matters is each candidate against the live one. Is it better to compare every candidate only with the live one, or all pairs equally often?</li><li>A beats B in 58%, B beats C in 57%, C beats A in 55%, with 300 votes each. Noise?</li></ol><h3>Running case</h3><p>Three candidate styles of explanation meet the live version. Serious errors are counted first. Then 1,200 judge calls buy a round robin of four versions and a tutor-written minimum answer, in both orders, on 300 questions. That finds a win rate of 63% against the live version with 80% power, and the winner is confirmed on new questions.</p><h3>Equity-QR angle</h3><p>A rating is like a factor-neutral alpha: only differences are determined, and the choice of the zero is a convention. Length is the size factor of this market. You can neutralize it, and you must then ask whether you removed a bias or the source of the return. The analogy breaks at the outcome. A return comes from the market, while a vote comes from a judge whom you chose and can replace. So here the measuring instrument is itself under test.</p><h3>Leave with</h3><p>A ranking is a set of estimated gaps. Plan which pairs you compare, test the gaps, look for order, length and circles, and never read a first place as \"good enough\".</p>"
    },
    {
      "id": "asd-fm-eval-6",
      "title": "Criteria that can fail: ability, faithfulness, instructions, refusals, cost and latency",
      "minutes": 55,
      "links": [
        {
          "label": "AIE ch.4, §Evaluation Criteria (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Min et al. (2023), FActScore: claims in long answers",
          "url": "https://arxiv.org/abs/2305.14251"
        },
        {
          "label": "Wei et al. (2024), Long-form factuality in large language models (SAFE)",
          "url": "https://arxiv.org/abs/2403.18802"
        },
        {
          "label": "Zhang (2026), Atomic and Holistic LLM Judges for Reference-Grounded Support Labels",
          "url": "https://arxiv.org/abs/2603.28005"
        },
        {
          "label": "Kalai et al. (2025), Why Language Models Hallucinate: how grading rewards guessing",
          "url": "https://arxiv.org/abs/2509.04664"
        },
        {
          "label": "Röttger et al. (2023), XSTest: exaggerated refusals",
          "url": "https://arxiv.org/abs/2308.01263"
        },
        {
          "label": "Zhou et al. (2023), IFEval: instructions that code can check",
          "url": "https://arxiv.org/abs/2311.07911"
        },
        {
          "label": "Jaroslawicz et al. (2025), How Many Instructions Can LLMs Follow at Once?",
          "url": "https://arxiv.org/abs/2507.11538"
        },
        {
          "label": "Nananukul and Kejriwal (2026), medical questions with and without answer options",
          "url": "https://arxiv.org/abs/2611.00460"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>The six parts of a criterion that can fail, and how much margin a limit needs.</li><li>Several limits at once: who pays for a long list.</li><li>Domain ability: choosing against producing, and three conditions that show where ability is missing.</li><li>Faithfulness from claim to answer, with a worked test and a judge that is wrong more often than the system.</li><li>Instructions: share of rules followed and share of answers that follow all.</li><li>Refusals as two errors with a price; grading that does not reward guessing.</li><li>Cost per settled question, latency as a share above a limit.</li><li>Hard limits before preferences; the Pareto set, weighted sums and mixtures. The criteria sheet, filled in and read.</li></ul><h3>Key ideas</h3><ul><li><strong>A limit is not a target.</strong> To show “at most 5% bad” with 500 graded answers, a system should truly be near 2%. One at 4% passes only 22% of the time.</li><li><strong>Claim rate × claims per answer ÷ errors per bad answer = answer rate.</strong> With 12 claims, a claim rate of 1% allows anything from 1% to 12% of answers with an unsupported claim.</li><li><strong>Any-claim flagging fails on long answers.</strong> A judge with 2% false alarms per claim flags 38% of faultless answers with 24 claims.</li><li><strong>Errors among shown answers mean nothing without the share declined.</strong> In the example one version halves the first and declines three times as many answerable questions.</li><li><strong>A weighted sum with positive weights never selects a configuration below the line between two others,</strong> even if nobody dominates it. Limits do select it. And a random mixture of the two others beats it on every criterion that is an average.</li></ul><h3>Predict before you read</h3><ol><li>4 bad answers in 100, and the limit is 5%. How often would a system that is exactly at 5% show a result this good or better?</li><li>99% of all claims are supported. Can one long answer in eleven still contain an unsupported one?</li><li>Configuration B is worse than C and dearer than A, and no other configuration beats it on both scores. Is there a price of quality at which you would choose it?</li></ol><h3>Running case</h3><p>The study assistant gets seven hard limits, all counted per answer or per question. One candidate meets six. For the seventh, declining questions that the material cannot answer, 9 errors in 150 do not show that the rate is below 10%. Citation validity and unreleased items are not on the sheet, because no rate is acceptable: code checks the first on every answer, and access rights prevent the second.</p><h3>Equity-QR angle</h3><p>Limits and preferences are constraints and objective in portfolio construction, and part 3 of the last result is the way a frontier is traced: fix a level of risk, maximize the rest. A mixture of two portfolios is again a portfolio; a mixture of two configurations gives different answers to different students, which an average hides. For a research note count per note and weight by consequence. One wrong earnings figure is not diluted by forty right ones.</p><h3>Leave with</h3><p>One page with cases, unit, verdict, limit, evidence and consequence for each criterion, written before the first test. The hard limits need all to be met. The order of the preferences is written there too.</p>"
    },
    {
      "id": "asd-fm-eval-7",
      "title": "Choosing a model, who runs it, and a test set that survives its use",
      "minutes": 60,
      "links": [
        {
          "label": "AIE ch.4, §Model Selection and §Design Your Evaluation Pipeline (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Patil (2026), Beyond Per-Token Pricing: cost of own servers at different loads",
          "url": "https://arxiv.org/abs/2606.11690"
        },
        {
          "label": "Vals Inference Provider Index: the same model at several suppliers",
          "url": "https://www.vals.ai/benchmarks/inference_provider"
        },
        {
          "label": "Zhang et al. (NeurIPS 2024), A Careful Examination of LLM Performance on Grade School Arithmetic (GSM1k)",
          "url": "https://arxiv.org/abs/2405.00332"
        },
        {
          "label": "OpenAI (February 2026), Why we no longer evaluate SWE-bench Verified",
          "url": "https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/"
        },
        {
          "label": "Blum and Hardt (2015), The Ladder: a reliable leaderboard",
          "url": "https://arxiv.org/abs/1502.04585"
        },
        {
          "label": "Dwork et al. (2015), Generalization in Adaptive Data Analysis and Holdout Reuse",
          "url": "https://arxiv.org/abs/1506.02629"
        },
        {
          "label": "Anthropic (2025), A postmortem of three recent issues",
          "url": "https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues"
        },
        {
          "label": "Claude pricing, read 30 December 2026",
          "url": "https://platform.claude.com/docs/en/about-claude/pricing"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Selection in the order of what cannot be changed.</li><li>Three ways to run a model, the break-even utilization, and why the same weights are not the same service.</li><li>Public benchmarks: contamination measured by a difference of differences (low perplexity alone is no evidence, since easy text is low too), and rules of aggregation that name different winners.</li><li>Your own set: dividing questions among kinds of traffic, refreshing without losing the scale.</li><li>Reuse: a bound for adaptive decisions with one bit of reply, and our own simulation of forty worthless changes.</li><li>Silent changes of the service, and how small a drop a fixed weekly set can find.</li><li>Testing on past dates when the model knows what came later.</li><li>A full evaluation plan with cost, a decision and the conditions that reopen it.</li></ul><h3>Key ideas</h3><ul><li><strong>Own servers pay only above the utilization $u^*=g/(3600\\,r\\,a)$.</strong> Against a hosted open model it is 22% here. If the peak is five times the average, 20% is the most you can reach, so they never pay.</li><li><strong>Compare with the hosted version of the same model.</strong> Against a dearer closed model you would be judging two changes at once.</li><li><strong>A mean win rate depends on who else takes part.</strong> Two weak newcomers can swap first and second place, although neither has changed.</li><li><strong>Reuse costs by the decision.</strong> With only “accepted” or “rejected” as reply, the guaranteed error grows like $\\sqrt{k/n}$. Reading the failed answers removes any guarantee. In our simulation forty worthless edits lifted the score on 150 questions from 80 to 90%.</li><li><strong>To notice a silent change, ask the same questions again.</strong> Their difficulty cancels. New random questions of the same number find a 5-point drop with probability 12%, fixed ones with three runs 96%.</li></ul><h3>Predict before you read</h3><ol><li>The provider has 120,000 questions a month and rents two servers. Roughly what share of their capacity is used?</li><li>A beats B on two of three benchmarks. Two weaker models join the table. Can the order of A and B by win rate change?</li><li>You try forty prompt edits that do nothing, on 150 questions, and keep each one that gains more than it loses. What does the score show in the end if the truth is 80%?</li></ol><h3>Running case</h3><p>The closed hosted model stays. The hosted open one is 3.5 points behind on 600 questions, and the interval reaches beyond the margin of 5. Token prices favor it by about USD 1,100 a month; the extra tutor cases cost about sixteen times as much. Own servers would be used to 1%.</p><h3>Equity-QR angle</h3><p>The decision set is an out-of-sample period, and adaptive reuse is what happens to it when each strategy is the answer to the last backtest. The difference: here you can buy new independent questions for a tutor's time, so wear is a budget and not a fate. Contamination is look-ahead in the model itself. For an assistant as of a date T, the database can be cut and the weights cannot, so only outcomes after the end of the training data are clean evidence for judgments.</p><h3>Leave with</h3><p>Buy or rent by utilization, not by price per token. Read public tables by column. Keep a ledger for the decision set, with the number of decisions, and replace part of it before it is worn out.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Training and inference compute",
      "formula": "C_{\\text{train}}\\approx 6ND,\\qquad C_{\\text{infer}}\\approx 2N\\ \\text{FLOPs per token}",
      "note": "N parameters (active parameters for mixture-of-experts), D training tokens. Wall-clock training time = C / (GPUs x peak FLOP/s x utilisation). Use the peak for the precision you actually train in (BF16 tensor-core peak is more than an order of magnitude above the FP32 number)."
    },
    {
      "term": "Chinchilla parametric loss",
      "formula": "L(N,D)=E+\\frac{A}{N^{\\alpha}}+\\frac{B}{D^{\\beta}}",
      "note": "Published fit, unrounded (from the TeX source, as given by Besiroglu et al.): E=1.6934, A=406.4, B=410.7, alpha=0.3392, beta=0.2849. Refit: E=1.8172, A=482.01, B=2085.43, alpha=0.3478, beta=0.3658. The refit implies about 20 tokens per parameter (20 at 1e22 FLOPs, 18 at 1e24). The published fit implies 42 at 1e22 and 62 at 1e24: its exponents differ, so the ratio grows with the budget. Do not use the exponents as rounded in the paper (0.34, 0.28): they give 63 and 98."
    },
    {
      "term": "Compute-optimal allocation",
      "formula": "N^*=G\\left(\\tfrac C6\\right)^{\\frac{\\beta}{\\alpha+\\beta}},\\quad D^*=G^{-1}\\left(\\tfrac C6\\right)^{\\frac{\\alpha}{\\alpha+\\beta}},\\quad G=\\left(\\tfrac{\\alpha A}{\\beta B}\\right)^{\\frac1{\\alpha+\\beta}}",
      "note": "From minimising L subject to C = 6ND. Rule of thumb D* about 20 N*, so N* = sqrt(C/120). Inference demand moves the optimum to smaller N and larger D (Sardana et al.)."
    },
    {
      "term": "Softmax with temperature",
      "formula": "p_i(T)=\\frac{e^{z_i/T}}{\\sum_j e^{z_j/T}},\\qquad \\frac{p_i}{p_j}=e^{(z_i-z_j)/T}",
      "note": "T to 0 gives argmax (greedy), T large gives uniform. A setting for models you run yourself: Claude API version 2026-10-21 rejects temperature, top_p and top_k (every request samples at T = 1), and OpenAI reasoning models can reject them too. Where temperature 0 is accepted, a shared server still does not guarantee identical outputs."
    },
    {
      "term": "Top-p (nucleus) and min-p",
      "formula": "V_p=\\text{smallest prefix of tokens sorted by }p_i\\text{ with }\\textstyle\\sum_{i\\in V_p}p_i\\ge p;\\qquad V_{\\min}=\\{i:p_i\\ge p_{\\min}\\cdot\\max_j p_j\\}",
      "note": "Sample from the renormalised set. Top-p adapts the candidate set to the shape of the distribution; top-k fixes its size."
    },
    {
      "term": "Sequence logprob and length normalisation",
      "formula": "\\log p(y)=\\sum_{t=1}^{|y|}\\log p(y_t\\mid y_{<t}),\\qquad \\overline{\\log p}(y)=\\frac{1}{|y|}\\log p(y)",
      "note": "Summed logprob favours short outputs. Average logprob is a fluency or confidence signal, not a correctness signal."
    },
    {
      "term": "Best-of-n with an imperfect selector",
      "formula": "\\text{coverage}=1-q^n,\\quad \\text{precision}=\\pi=\\frac{p\\,t}{p\\,t+(1-p)f},\\quad q=1-p\\,t-(1-p)f",
      "note": "Each candidate is correct with probability p, independently; the judge passes correct ones with rate t and wrong ones with rate f; show a random passed candidate, abstain if none passes. More samples raise coverage; precision of what is shown stays at pi. With a random fallback instead of abstaining, accuracy is pi(1-q^n) + r q^n with r = p(1-t)/q."
    },
    {
      "term": "KL drift of best-of-n",
      "formula": "D_{\\mathrm{KL}}(\\pi_{\\text{BoN}}\\,\\|\\,\\pi_0)=\\log n-\\frac{n-1}{n}",
      "note": "Analytic value used by Gao, Schulman & Hilton (2022), who take it from Stiennon et al. (2020, appendix G.3); it assumes the selector's scores have no ties. Grows like log n: more samples push the output further from the base model, where a learned reward is least reliable."
    },
    {
      "term": "Entropy, cross-entropy, KL",
      "formula": "H(P)=-\\sum_x P(x)\\log P(x),\\quad H(P,Q)=-\\sum_x P(x)\\log Q(x)=H(P)+D_{\\mathrm{KL}}(P\\|Q)",
      "note": "Cross-entropy is not symmetric. Training minimises H(P,Q) over Q, i.e. the KL term."
    },
    {
      "term": "Perplexity, bits per token, bits per byte",
      "formula": "\\mathrm{PPL}=e^{\\ell},\\qquad \\text{bits/token}=\\frac{\\ell}{\\ln 2},\\qquad \\mathrm{BPB}=\\frac{\\ell}{\\ln 2\\,\\bar b}",
      "note": "l = mean cross-entropy in nats per token, b-bar = bytes per token. BPB is tokenizer-independent; perplexity is not. BPB/8 is the compression ratio the model would achieve with arithmetic coding."
    },
    {
      "term": "Perplexity of a sequence",
      "formula": "\\mathrm{PPL}(x_{1:n})=\\Bigl(\\prod_{i=1}^n p(x_i\\mid x_{<i})\\Bigr)^{-1/n}",
      "note": "Needs token logprobs, which many APIs restrict. Low on memorised text, but also on easy or formulaic text, so low perplexity alone is not evidence of contamination: compare with matched new items and a reference model that cannot have seen the old ones, or use the shuffle test on the item order. Distorted by post-training and quantisation."
    },
    {
      "term": "Cosine similarity",
      "formula": "\\cos(a,b)=\\frac{a\\cdot b}{\\|a\\|\\,\\|b\\|}",
      "note": "Basis of semantic similarity (BERTScore-style metrics, embedding retrieval). Only as good as the embedding model: negations and numbers are classic blind spots."
    },
    {
      "term": "Bradley-Terry model and its MLE",
      "formula": "P(i\\succ j)=\\sigma(\\theta_i-\\theta_j),\\qquad \\sum_{j}n_{ij}\\,\\sigma(\\hat\\theta_i-\\hat\\theta_j)=w_i\\ \\ \\forall i",
      "note": "w_i = observed wins of model i, n_ij = matches between i and j. One rating per model, hence transitive. Same loss as the RLHF reward model on (winner, loser) pairs."
    },
    {
      "term": "Elo scale and update",
      "formula": "E_i=\\frac{1}{1+10^{(R_j-R_i)/400}},\\qquad R_i\\leftarrow R_i+K(S_i-E_i)",
      "note": "Elo points = theta x 400/ln 10 (about 174 per unit). Online updates depend on match order; a batch Bradley-Terry fit does not. A 51% win rate is about 7 Elo points."
    },
    {
      "term": "Votes needed to detect a win rate above one half",
      "formula": "n\\approx\\frac{(z_{1-\\alpha/2}+z_{1-\\beta})^2\\,p(1-p)}{(p-\\tfrac12)^2}",
      "note": "5% two-sided, 80% power: about 19,600 independent votes for p = 0.51, about 190 for p = 0.60."
    },
    {
      "term": "Evaluation-set size rule of thumb",
      "formula": "n\\propto\\frac{1}{\\delta^2}",
      "note": "AIE ch.4, Table 4-7 (values from OpenAI): about 10, 100, 1,000, 10,000 items for gaps of 30, 10, 3, 1 points, i.e. n about 1/delta^2, the size at which one score's 95% interval has half-width delta at 50% accuracy. A two-arm comparison with 80% power at 50% accuracy needs about four times more per arm; paired designs on the same items need fewer."
    },
    {
      "term": "Simpson's paradox",
      "formula": "\\bar a=\\sum_s w_s^{A}a_s,\\qquad \\bar b=\\sum_s w_s^{B}b_s",
      "note": "If the slice weights differ between two evaluations, A can win every slice and lose overall. Compare on the same slice mix (re-weight to production) or report per slice."
    },
    {
      "term": "API versus self-host break-even",
      "formula": "u^*=\\frac{g}{3600\\,r\\,a},\\qquad Q^*=\\frac{F}{a-\\frac{g}{3600\\,r\\,u}}\\ \\text{ if }u>u^*",
      "note": "a = hosted price per request, g = price of a server-hour, r = requests per second a server serves within the latency limit, u = average share of the rented capacity in use, F = fixed monthly cost (people). Servers are sized for the peak, so u is at most average load / peak load; if that is below u*, own servers never pay, at any volume. Compare with the hosted version of the same open model, and only options that meet the same quality bar on your evaluation set."
    }
  ],
  "flashcards": [
    {
      "q": "Name the three numbers that signal a model's scale and what each is a proxy for.",
      "a": "Parameters (capacity to learn), training tokens (how much it learned), training FLOPs (training cost). For sparse and mixture-of-experts models, distinguish total from active parameters."
    },
    {
      "q": "State the Chinchilla rule and the compute identity behind it.",
      "a": "For compute-optimal training, scale parameters and tokens in equal proportion, about 20 tokens per parameter, with $C\\approx 6ND$. So $N^*\\approx\\sqrt{C/120}$; for $C=10^{22}$, about 9.1B parameters on 183B tokens."
    },
    {
      "q": "What did Besiroglu et al. find when they re-did Chinchilla's third estimation approach?",
      "a": "The published parametric fit was inconsistent with the paper's other two approaches (it implies far more than 20 tokens per parameter), the reported confidence intervals were implausibly narrow, and their own refit on reconstructed data agreed with about 20 tokens per parameter."
    },
    {
      "q": "Why might a developer train a model far past the Chinchilla-optimal token count?",
      "a": "Because the optimum ignores inference. If the model will serve very many tokens, a smaller model trained longer reaches the target quality with lower total cost (training plus serving), as Sardana et al. formalise."
    },
    {
      "q": "Logits are $(1,2)$. Give the probability of the second token at $T=1$ and $T=0.5$.",
      "a": "$\\sigma(1)=0.73$ and $\\sigma(2)=0.88$. Dividing logits by $T$ multiplies the logit gap by $1/T$."
    },
    {
      "q": "What does JSON mode guarantee, and what can still go wrong?",
      "a": "Valid JSON syntax, if the response ended normally. Not the schema or the content. Output cut at the token limit (thinking counts toward it) can be unparseable, and a refusal takes precedence over the format, so check the stop reason before parsing. Constrained decoding against a schema is stronger and still guarantees form only: report valid-but-wrong outputs separately and check content by code."
    },
    {
      "q": "Two hypotheses for why language models hallucinate, according to AIE ch.2?",
      "a": "Self-delusion: the model conditions on its own generated tokens as if they were given facts, and snowballs (Ortega et al.; Zhang et al.). Knowledge mismatch: SFT teaches the model to imitate labellers' answers that use knowledge the model does not have (Gao; Schulman)."
    },
    {
      "q": "Convert 2.4 nats per token, 4 bytes per token, into perplexity and bits per byte.",
      "a": "Perplexity $e^{2.4}=11.0$. Bits per token $2.4/\\ln 2=3.46$. Bits per byte $3.46/4=0.87$, i.e. the text compresses to about 11% of its size."
    },
    {
      "q": "Why is bits per byte comparable across tokenizers while perplexity is not?",
      "a": "The total code length a model assigns to a fixed byte string, $-\\log_2 q(\\text{string})$, does not depend on how the string is split; dividing by the fixed number of bytes gives a tokenizer-free rate. Perplexity divides by the number of tokens, which depends on the tokenizer."
    },
    {
      "q": "Three uses of perplexity besides training?",
      "a": "Proxy for capability; detecting contamination or memorisation (low perplexity on a benchmark is only a weak hint, since easy or formulaic text is low too; it needs matched new items and a reference model); detecting abnormal or gibberish text, and filtering or deduplicating data. Caveat: post-training and quantisation shift perplexity."
    },
    {
      "q": "Why can a correct generated answer get a low BLEU or ROUGE score?",
      "a": "Lexical metrics count n-gram overlap with references. A correct answer phrased differently, or one the reference set does not cover, overlaps little; references can also be wrong. On code, BLEU barely separates correct from incorrect programs (Chen et al. 2021)."
    },
    {
      "q": "What three things define an AI judge, and what is the practical consequence?",
      "a": "Model, prompt, and generation settings (sampling settings where the API accepts them, otherwise effort and number of runs). Change any one and you have a different judge, so scores from different judges or different judge versions are not comparable; pin and log all three."
    },
    {
      "q": "List the judge biases AIE ch.3 discusses and one mitigation each.",
      "a": "Self-preference (use a judge from a different family, or measure the effect); first-position bias (judge both orders, allow ties, and fit an order term; counting only consistent verdicts throws away the close pairs); verbosity bias (a common length limit, or a length term). Also inconsistency (examples in the prompt, repeated runs; temperature 0 only where the API still accepts it). Sizes are dated: in a test of October 2026 (arXiv 2610.18122) the judges of that year moved little on an order swap and marked padded answers down, while in a study of length-matched summaries (arXiv 2611.37292) order still flipped 24 to 53% of forced choices. Measure it on your own pairs."
    },
    {
      "q": "Why did Chatbot Arena move from online Elo to a Bradley-Terry fit?",
      "a": "Online Elo depends on the order in which battles arrive and on the K factor; Bradley-Terry fits all battles jointly by maximum likelihood, giving order-independent ratings with confidence intervals."
    },
    {
      "q": "What can and can't comparative evaluation tell you?",
      "a": "Which model is preferred and by how much in win rate. Not whether either model is good enough for your use (absolute quality), not how a win-rate gain translates into your business metric, and it should not settle questions of fact by vote."
    },
    {
      "q": "Local versus global factual consistency?",
      "a": "Local: the output is supported by a provided context (summaries, RAG answers, policy bots). Global: it agrees with open world knowledge. Local is much easier to verify; global first requires finding trustworthy sources."
    },
    {
      "q": "What are the four steps of the model-selection workflow?",
      "a": "Filter by hard attributes; shortlist using public benchmarks and leaderboards; run your own evaluation pipeline balancing quality, cost and latency; monitor in production and feed back. Iterate as adaptation choices change."
    },
    {
      "q": "Name the seven axes of the API versus self-hosting decision.",
      "a": "Data privacy; data lineage and copyright; performance; functionality (scaling, tool calls, structured outputs, logprobs, finetuning); cost (API fees against engineering); control, access and transparency; on-device deployment."
    },
    {
      "q": "Two ways to detect benchmark contamination without training data?",
      "a": "Likelihood signals: a higher likelihood for the benchmark's canonical item order than for shuffled orders (Oren et al.); low perplexity alone is not evidence, because easy text is low too, so compare the gap between old and new items with the gap of a reference model that cannot have seen the old ones. Or build a fresh matched set and compare scores (GSM1k against GSM8k)."
    },
    {
      "q": "How does the AIE ch.4 bootstrap check of evaluation-set size work, and what does it miss?",
      "a": "Resample the n items with replacement many times and look at the spread of scores; a wide spread means too few items. It captures item-sampling noise only, not judge error, run-to-run randomness or a test set that does not match production."
    }
  ],
  "projects": [
    {
      "id": "asd-fm-eval-p1",
      "title": "Private evaluation and model selection for a course-grounded study assistant",
      "level": "core",
      "hours": "14–20",
      "goal": "Build the evaluation pipeline from AIE ch.4 for a small study assistant that answers questions from a public finance or accounting textbook with citations, then use it to choose between three models and two prompts. AI writes the code; your job is to write the guideline and rubric, label the calibration set, explain what every component measures and where it can be wrong, and defend the final choice with numbers.",
      "data": "A public, openly licensed textbook (for example an OpenStax title on accounting, finance or statistics; check the licence) split into passages with stable identifiers. Write 250 questions yourself or have a model draft them and edit every one: conceptual, numerical with a checkable answer, out-of-scope, and deliberately unanswerable. No employer data and no real student data.",
      "steps": [
        "Write the evaluation guideline: criteria (numerical correctness, local faithfulness per claim, citation validity, refusal quality, format), a scoring rule for each, and two worked examples per score level.",
        "Have the AI build the assistant (retrieval over passages plus a prompt that must cite passage ids) and run it for three models (two API tiers and one small open-weight model) and two prompt versions, with generation settings fixed and logged (effort and model version on hosted APIs that no longer accept a temperature, sampling settings on the open model).",
        "Exact checks: recompute numerical answers, verify every cited id exists and that the quoted span is in the passage.",
        "Faithfulness judge: decompose each answer into claims and classify each against the cited passages. Label 150 answers yourself (blind to model), report the judge's confusion matrix overall and per question type, and decide whether it is good enough to use.",
        "Run a pairwise preference comparison between the two prompts on 100 questions in both orders; report the position-consistency rate and the win rate with an interval.",
        "Slice results by question type and report the cost per 1,000 questions and the 90th-percentile latency for each model; build a Pareto table and pick a model or a router, with the reasoning written out."
      ],
      "deliverables": [
        "The guideline and rubric (one or two pages), the labelled calibration set, and the judge card (prompt, model version, confusion matrix, known failure cases).",
        "A results table per model and prompt: numerical accuracy, faithfulness violation rate, citation validity, refusal quality, cost, latency, each with a bootstrap interval.",
        "A one-page decision memo: chosen configuration, what would change the decision, and which risks remain."
      ],
      "acceptance": [
        "Every criterion has a method whose error rate is either zero by construction (exact checks) or measured against your labels.",
        "Results are reported per slice and on a mix re-weighted to a stated target distribution, and you show whether any ranking flips between the two (Simpson check).",
        "Intervals use the question as the unit, and the memo states which differences between configurations are not distinguishable at this sample size.",
        "You can explain, for each component the AI wrote, what it does and one way it can silently fail."
      ],
      "extensions": [
        "Add a sampling-consistency hallucination check (generate five answers per question and score disagreement) and compare its detection rate with the claim-level judge at equal cost.",
        "Translate 50 questions into a second language and measure the change in token count, cost and faithfulness."
      ]
    },
    {
      "id": "asd-fm-eval-p2",
      "title": "Information-theoretic metrics in practice: perplexity, bits per byte and contamination signals",
      "level": "stretch",
      "hours": "8–14",
      "goal": "Make the ch.3 metrics concrete with small open models you can run locally: show that perplexity rankings flip across tokenizers while bits per byte does not, measure how post-training changes perplexity, and test whether a likelihood-based check can tell text a model has seen from text written after its training cut-off.",
      "data": "Small open-weight models from Hugging Face with different tokenizers (for example GPT-2 small, a small Pythia or Qwen model, and an instruction-tuned sibling of one of them). Text: public-domain books, a recent public news or regulatory text published after the models' release dates, and a well-known public benchmark split. Runs on a single consumer GPU or CPU.",
      "steps": [
        "Have the AI write a script that computes mean token cross-entropy on a fixed byte string with a sliding window, and converts it to perplexity, bits per token and bits per byte.",
        "Compare at least three models on the same three texts. Show a case where the perplexity ranking and the bits-per-byte ranking disagree, and explain why.",
        "Compare a base model and its instruction-tuned version on the same text. Predict the direction first, then measure.",
        "Contamination signal: compute bits per byte on a well-known benchmark split versus a matched text written after the model's release, and on the benchmark in canonical order versus shuffled orders. Report effect sizes with intervals over documents.",
        "Write down which conclusions the data support and which would need training-data access."
      ],
      "deliverables": [
        "A table of perplexity, bits per token and bits per byte per model and text, with bytes per token for each tokenizer.",
        "A short note on the base versus instruction-tuned comparison and on the contamination tests, with the caveats."
      ],
      "acceptance": [
        "The conversion identities are checked numerically (bits per byte computed two ways agree).",
        "At least one ranking flip between perplexity and bits per byte is shown and explained, or the note shows why none occurs for these models.",
        "Contamination claims are stated as likelihood evidence with an interval, not as proof."
      ],
      "extensions": [
        "Use the model as an arithmetic-coding compressor on a short text and compare the achieved size with bits per byte times the byte count.",
        "Quantise one model to 8 and 4 bits and measure the change in bits per byte."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Three shifts since AIE was written frame application evaluation in late 2026. First, compute moved to inference: reasoning models and best-of-n style search make test-time compute a design variable, and scaling analyses now include serving cost, which favours smaller models trained far beyond Chinchilla-optimal token counts. Second, the measurement instruments themselves are under audit: the Chinchilla parametric fit was challenged by a replication, Chatbot Arena's openness to private pre-release testing was criticised and partly reformed, and LLM judges can prefer their own outputs, while their order and length effects differ by judge generation and task (small for 2026 judges in one test, still large on near-equal summaries in another), so serious teams calibrate judges against their own labels and report their error rates. Third, public benchmarks saturate and leak faster than they are built, so the useful evaluation set for an application is private, freshly written, sliced by failure mode and versioned like code. What is not settled: how far test-time compute substitutes for model size on tasks without a verifier, whether constrained decoding costs reasoning quality, and how to keep comparative leaderboards both open and hard to game.",
    "threads": [
      {
        "title": "Scaling laws that include inference and test-time compute",
        "why": "Chinchilla optimises training compute only. Once serving dominates total cost, the optimal model is smaller and trained longer, and once you can sample many outputs and select, quality becomes a function of inference budget per query. The evidence on how far this goes depends on having a verifier: repeated sampling keeps solving more problems when answers can be checked, while reward-model and majority-vote selection plateau.",
        "refs": [
          {
            "label": "Hoffmann et al. (2022) — Training Compute-Optimal Large Language Models",
            "url": "https://arxiv.org/abs/2203.15556"
          },
          {
            "label": "Besiroglu et al. (2024) — Chinchilla Scaling: A replication attempt",
            "url": "https://arxiv.org/abs/2404.10102"
          },
          {
            "label": "Sardana et al. (ICML 2024) — Beyond Chinchilla-Optimal: Accounting for Inference in Language Model Scaling Laws",
            "url": "https://arxiv.org/abs/2401.00448"
          },
          {
            "label": "Snell et al. (2024) — Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
            "url": "https://arxiv.org/abs/2408.03314"
          },
          {
            "label": "Brown et al. (2024) — Large Language Monkeys: Scaling Inference Compute with Repeated Sampling",
            "url": "https://arxiv.org/abs/2407.21787"
          }
        ]
      },
      {
        "title": "Comparative leaderboards under strategic behaviour",
        "why": "Chatbot Arena turned pairwise human preference into the most-cited ranking, with a Bradley-Terry model and confidence intervals. Singh et al. argued that private testing of many variants, unequal sampling and model retirement bias it; the Arena team disputed several numbers and changed its policies. The general lesson for application builders is that any ranking which lets participants test privately and publish selectively inherits a winner's-curse bias.",
        "refs": [
          {
            "label": "Chiang et al. (2024) — Chatbot Arena: An Open Platform for Evaluating LLMs by Human Preference",
            "url": "https://arxiv.org/abs/2403.04132"
          },
          {
            "label": "Singh et al. (2025) — The Leaderboard Illusion",
            "url": "https://arxiv.org/abs/2504.20879"
          },
          {
            "label": "Arena team (2025) — Our Response to 'The Leaderboard Illusion' Writeup",
            "url": "https://arena.ai/blog/our-response"
          },
          {
            "label": "Dubois et al. (COLM 2024) — Length-Controlled AlpacaEval: A Simple Way to Debias Automatic Evaluators",
            "url": "https://arxiv.org/abs/2404.04475"
          }
        ]
      },
      {
        "title": "Judges that know they are judging themselves",
        "why": "Judges favour their own generations and can recognise them, verdicts can move with answer order (at most 6 points for the 2026 judges in arXiv 2610.18122, but 24 to 53% of forced choices on length-matched summaries in arXiv 2611.37292), and evaluation criteria themselves drift as people look at outputs. Current practice treats the judge as a model to be validated per task against a small human-labelled set, with mitigations (order swaps with ties allowed and an order term in the fit, length control, decomposition into claims) and with the human labels kept as the ground truth.",
        "refs": [
          {
            "label": "Zheng et al. (NeurIPS 2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
            "url": "https://arxiv.org/abs/2306.05685"
          },
          {
            "label": "Wang et al. (2023) — Large Language Models are not Fair Evaluators",
            "url": "https://arxiv.org/abs/2305.17926"
          },
          {
            "label": "Panickssery, Bowman & Feng (2024) — LLM Evaluators Recognize and Favor Their Own Generations",
            "url": "https://arxiv.org/abs/2404.13076"
          },
          {
            "label": "Shankar et al. (2024) — Who Validates the Validators? Aligning LLM-Assisted Evaluation of LLM Outputs with Human Preferences",
            "url": "https://arxiv.org/abs/2404.12272"
          },
          {
            "label": "Lukassen, Weisser & Silbersdorff (2026) — Cheap, Consistent, Calibrated, but Biased? Typed Decision Models as Judges",
            "url": "https://arxiv.org/abs/2610.18122"
          },
          {
            "label": "Zarei et al. (2026) — Disentangling and Mitigating Biases in LLM-as-a-Judge Evaluation of Summaries",
            "url": "https://arxiv.org/abs/2611.37292"
          }
        ]
      },
      {
        "title": "Contamination and freshly written test sets",
        "why": "Benchmarks published before a model's training cut-off are in-sample for that model. Likelihood-based tests can provide statistical evidence of contamination without training data, and matched fresh test sets measure its effect directly. The application-level answer is private, versioned evaluation data written after the model you test.",
        "refs": [
          {
            "label": "Oren et al. (2023) — Proving Test Set Contamination in Black Box Language Models",
            "url": "https://arxiv.org/abs/2310.17623"
          },
          {
            "label": "Zhang et al. (NeurIPS 2024) — A Careful Examination of Large Language Model Performance on Grade School Arithmetic",
            "url": "https://arxiv.org/abs/2405.00332"
          },
          {
            "label": "Delétang et al. (ICLR 2024) — Language Modeling Is Compression",
            "url": "https://arxiv.org/abs/2309.10668"
          }
        ]
      },
      {
        "title": "Structured generation and its effect on quality",
        "why": "Grammar-constrained decoding makes structured outputs reliable at low overhead. Whether forcing a format degrades reasoning is contested: one study reported significant drops under format restrictions, a re-implementation by the authors of a constrained-decoding library reported none once prompts were matched. Lee et al. (2026) separated the causes: for open-weight models most of the loss came from asking for the format in the prompt, masking added little, and thinking first or reformatting in a second call recovered most of it; most recent closed models showed little or no loss. Masking is still not the same as conditioning on a valid output (Park et al.), and very small models can become valid and wrong. The practical question is how to evaluate your own format choice rather than trust either result.",
        "refs": [
          {
            "label": "Willard & Louf (2023) — Efficient Guided Generation for Large Language Models",
            "url": "https://arxiv.org/abs/2307.09702"
          },
          {
            "label": "Tam et al. (EMNLP 2024 Industry) — Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models",
            "url": "https://arxiv.org/abs/2408.02442"
          },
          {
            "label": "Kurt (.txt) — Say What You Mean: A Response to 'Let Me Speak Freely'",
            "url": "https://blog.dottxt.ai/say-what-you-mean.html"
          },
          {
            "label": "Lee, D'Antoni & Berg-Kirkpatrick (2026) — The Format Tax",
            "url": "https://arxiv.org/abs/2604.03616"
          },
          {
            "label": "Park et al. (NeurIPS 2024) — Grammar-Aligned Decoding",
            "url": "https://arxiv.org/abs/2405.21047"
          }
        ]
      }
    ],
    "openQuestions": [
      "On tasks without an exact verifier (explanations, tutoring), how much of the gap between a small and a large model can best-of-n with a learned judge close before the judge's errors dominate?",
      "Can an AI judge calibrated on one model's outputs be trusted on a successor model's outputs, and what is the cheapest monitoring that detects when it cannot?",
      "Is there a comparative-evaluation design that stays open to everyone yet removes the advantage of testing many private variants and publishing the best?",
      "How should evaluation sets be versioned so that scores remain comparable across a year in which the questions, the rubric and the judge all change?",
      "Does next-token loss on domain text (for example, bits per byte on a provider's own course material) predict which model will give more faithful answers on that material, and how strongly after post-training?"
    ],
    "brainstorm": [
      "Write the usefulness threshold for one AI feature you would want in your own research workflow: the metric, the threshold, and the business number it maps to. What would make you kill the project?",
      "Take a public leaderboard you have used to choose a model. List every way its prompt mix, voters or judges differ from your use case, and design the 50-item private test that would have checked the choice.",
      "Pick a quantity you already know from forecasting (log score, Brier score, calibration curve) and find its counterpart in LLM evaluation. Where does the analogy produce a new evaluation idea?",
      "You can afford either 3 samples per question with a judge or a model twice as expensive with 1 sample. What measurements on 200 of your own items would settle the choice?"
    ]
  }
});
