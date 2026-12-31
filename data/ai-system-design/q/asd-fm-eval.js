LAB.extend("asd-fm-eval", {
  "questions": [
    {
      "id": "asd-fm-eval-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>AIE ch.3 says cross-entropy, perplexity, bits per character and bits per byte are interchangeable \"given the necessary information\". Make that precise.</p><ol><li>Let a model $q$ assign probability $q(s)$ to a byte string $s$ of $B$ bytes, and let tokenizer $\\tau$ split $s$ into $n_\\tau$ tokens. Assume the model assigns probability only through this one tokenization. Show that the total code length $-\\log_2 q(s)$ equals $n_\\tau$ times the mean bits per token, and derive bits per byte and perplexity per token as functions of the mean cross-entropy $\\ell$ in nats per token and the bytes per token $\\bar b=B/n_\\tau$.</li><li>Two models are evaluated on the same text. Show that the perplexity ranking can disagree with the bits-per-byte ranking, and state which one tells you which model predicts the text better. Give a numerical example.</li><li>Use the arithmetic-coding argument to explain why bits per byte divided by 8 is the compression ratio the model would achieve, and what Delétang et al. used this for.</li><li>Name two situations in which even bits per byte is not a fair comparison between two models.</li></ol>",
      "whyItMatters": "Model cards and papers quote perplexities computed with different tokenizers, units and context lengths. Without the conversion you cannot tell whether a model is better or just tokenizes differently, and you cannot use likelihood signals for contamination or data filtering correctly.",
      "hints": [
        "The probability of the string is the product of the token conditionals, so its log is a sum over tokens. Divide that sum by the number of tokens or by the number of bytes.",
        "Perplexity per token is $e^{\\ell}$. A tokenizer with longer tokens has fewer, harder predictions: higher perplexity per token can coexist with fewer bits per byte.",
        "Arithmetic coding with model $q$ spends about $-\\log_2 q(s)$ bits (plus at most two) on $s$. Think about what changes the byte count without changing the content: encoding, normalisation, context length."
      ],
      "keyPoints": [
        "$-\\log_2 q(s)=-\\sum_{i=1}^{n_\\tau}\\log_2 q(t_i\\mid t_{<i})=n_\\tau\\,\\ell/\\ln 2$, so bits per byte $=\\ell/(\\bar b\\ln 2)$ and perplexity per token $=e^{\\ell}=2^{\\ell/\\ln 2}$. Bits per character uses characters per token instead of bytes.",
        "The numerator of bits per byte is a property of (model, string) and the denominator is fixed by the string, so bits per byte does not depend on the tokenizer; perplexity divides by $n_\\tau$, which does.",
        "Example: model A, 2.4 nats per token at 4 bytes per token, perplexity 11.0 and 0.87 bits per byte; model B, 2.0 nats per token at 3 bytes per token, perplexity 7.4 and 0.96 bits per byte. B has the lower perplexity, A predicts the text better.",
        "With arithmetic coding, the compressed size is within 2 bits of $-\\log_2 q(s)$, so bits per byte over 8 is the compression ratio (0.87/8, about 11%). Delétang et al. used this equivalence to show that a large language model trained mostly on text compresses image patches and audio better than PNG and FLAC. This is the raw rate: the size of the model itself is not counted.",
        "Unfair cases: different context lengths or sliding-window strides (more context lowers loss); text normalisation or encoding differences (UTF-8 versus other encodings, Unicode normalisation) that change B; models that marginalise over several tokenizations versus one canonical tokenization; contamination, where low loss reflects memorisation rather than prediction."
      ],
      "followUps": [
        "Vietnamese text in UTF-8 takes more bytes per character than English. Should you compare models across languages in bits per byte or bits per character, and what does each penalise?",
        "Post-training raises a model's perplexity on generic text. Derive what that means in terms of the KL term in $H(P,Q)=H(P)+D_{\\mathrm{KL}}(P\\|Q)$, and why it need not mean the model is worse at your task."
      ],
      "source": { "label": "AIE ch.3, §Bits-per-Character and Bits-per-Byte and §Perplexity (motivated by)", "url": "", "relation": "motivated by" }
    },
    {
      "id": "asd-fm-eval-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>AIE ch.2 makes four statements about sampling. Assess each: what is right, what is imprecise or wrong, and what you would measure to check it in your own deployment.</p><ol><li>Top-k sampling is introduced to reduce the computational load of the softmax, because softmax needs two passes over the vocabulary.</li><li>Setting temperature to 0 makes the model pick the most likely token, which is the common practice for consistent outputs.</li><li>To choose among several sampled outputs, pick the one with the highest average logprob, which avoids a bias towards short sequences.</li><li>Sampling the same model several times and taking the most common answer (as for Gemini on MMLU with 32 samples) yields a higher score than one output per question.</li></ol>",
      "whyItMatters": "Decoding settings are cheap to change and quietly change quality, consistency and cost. Wrong mental models of them lead to wrong fixes, for example lowering temperature to cure hallucination or trusting a score produced with 32 samples as a one-shot capability.",
      "hints": [
        "Where does the compute of one decoding step go: the final vocabulary projection, the softmax, or the transformer layers and the KV-cache reads? You need all logits before you can pick the top k.",
        "Think about batching, floating-point non-associativity, and provider-side model updates. What else must be pinned for reproducibility?",
        "Average logprob measures how typical the text is under the model. Is a typical answer a correct answer? Consider a fluent wrong explanation and an awkward right one."
      ],
      "keyPoints": [
        "Top-k: the softmax over a 100k vocabulary is a tiny fraction of a decoding step; the cost sits in the layers (and memory traffic for weights and KV cache) and in the full logit projection, which top-k still needs. The real purpose of top-k and top-p is to cut the low-probability tail that causes degenerate text (Holtzman et al.), not to save compute.",
        "Temperature 0 is a convention for argmax decoding, and \"common practice\" is dated: Claude API version 2026-10-21 rejects temperature, top_p and top_k (requests sample at temperature 1, and nothing replaces a lowered temperature), and OpenAI reasoning models can reject the setting. Where it is accepted, it does not guarantee identical outputs through an API: batched inference changes floating-point reduction order, ties break arbitrarily, and providers update models. Reproducibility needs a pinned model version, fixed seeds where offered, caching, and tests that measure the actual repeat-agreement rate.",
        "Average logprob does remove most of the length bias of summed logprob, but it rewards fluent, typical text, not correctness; it is a weak selector for factual tasks and can prefer generic answers. A verifier, a reward model calibrated on your labels, or an exact check is a better selector where available.",
        "Majority voting (self-consistency) helps when answers are discrete and errors are spread across many wrong answers; it fails when the model's mistakes are systematic (the same wrong answer dominates) and it multiplies cost. A score obtained with 32 samples must be compared with others at the same sampling budget.",
        "For the case: measure repeat-agreement at the chosen settings on 100 repeated questions, the accuracy of average-logprob selection against human labels, and accuracy as a function of number of samples with its cost."
      ],
      "followUps": [
        "Design an experiment that separates the effect of temperature on correctness from its effect on diversity for QBank explanations, on an open model that you run (the leading hosted APIs no longer accept the setting).",
        "Min-p sets the cut-off relative to the top token's probability. In which distribution shapes does it differ most from top-p?"
      ],
      "source": { "label": "AIE ch.2, §Sampling Strategies and §Test Time Compute (adapted from)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-fm-eval-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: a crowdsourced pairwise leaderboard (Chatbot Arena) is a trustworthy basis for choosing a model.</strong></p><p>Argue both sides with the published evidence, then state what role, if any, such a leaderboard should play in choosing the model for the study assistant. Address:</p><ol><li>What Chiang et al. claim about prompt diversity, agreement with experts, and the statistical method, and what AIE ch.3 lists as the method's challenges (transitivity, prompt quality, relative versus absolute quality).</li><li>The specific mechanisms in Singh et al. (private testing of many variants with selective publication, unequal sampling, model removal) and which of their numbers the Arena team disputed.</li><li>Why selective publication of the best of $k$ private variants biases a reported rating upward even if every individual rating is unbiased, and how large the effect can be relative to the confidence interval.</li></ol>",
      "whyItMatters": "Leaderboard positions drive both procurement and model-provider behaviour. Knowing which biases are random and which are structural decides whether a ranking can shortlist candidates or should be ignored for your use case.",
      "hints": [
        "For the selection effect: if $k$ variants have the same true rating and each estimate has standard error $s$, the expected maximum of $k$ estimates is above the truth by about $s\\,\\mathbb E[\\max_k Z]$ (about $1.16s$ for $k=5$ and $1.54s$ for $k=10$).",
        "Separate the statistical model (Bradley-Terry, fitted to all votes) from the data-generating process (who gets sampled, which prompts arrive, who can test privately).",
        "For your own decision, ask what the leaderboard's prompt population and voter population have in common with students asking about QBank items."
      ],
      "keyPoints": [
        "For: large, diverse, hard-to-game crowd data (240k+ votes at the time of the paper), anonymous side-by-side voting, a joint Bradley-Terry fit with confidence intervals, and reported good agreement with expert raters; comparative evaluation does not saturate like a fixed benchmark and captures preference directly.",
        "Against (Singh et al.): undisclosed private testing lets some providers test many variants and publish selectively (27 private variants before one release in their account); closed models are sampled more and removed less; a few providers receive a large share of the data; training on Arena-like data can inflate Arena performance.",
        "Arena's response: pre-release testing policy public since March 2024; the 8.8% open-model share figure omitted open-weight models (they report 40.9%); the large simulated boost used arbitrary variance, with their own estimate of about +11 Elo after 50 tests; the 112% claim came from Arena-Hard, not Arena votes; policy changes such as marking scores provisional.",
        "Winner's curse: the maximum of $k$ noisy, unbiased estimates is biased upward; with equal true quality and standard error $s$, the bias is about $s$ times the expected maximum of $k$ standard normals, so testing 5 to 10 variants adds about 1.2 to 1.5 standard errors, comparable to or larger than the published interval. Fresh votes after release shrink it.",
        "AIE ch.3's structural points hold regardless: transitivity is assumed, simple prompts dominate the raw stream, preference is not correctness, and a win rate says nothing about absolute adequacy or cost.",
        "Use in the case: at most a shortlist filter for general capability. Correctness of QBank explanations is a factual question for exact checks and tutor labels, and style preferences should be measured on the provider's own students and prompts."
      ],
      "followUps": [
        "Propose a leaderboard policy that keeps private pre-release testing but removes the selection bias. What would it cost the platform?",
        "Would a style-controlled or length-controlled Arena ranking be more useful for your use case? What would it still miss?"
      ],
      "source": { "label": "AIE ch.3, §Challenges of Comparative Evaluation; Chiang et al. (2024) and Singh et al. (2025) (adapted from)", "url": "https://arxiv.org/abs/2403.04132", "relation": "adapted from" },
      "sides": [
        {
          "position": "Trustworthy: open, anonymous, large-scale pairwise votes analysed with a proper statistical model give a ranking that agrees with experts and is hard to game.",
          "refs": [
            { "label": "Chiang et al. (2024) — Chatbot Arena: An Open Platform for Evaluating LLMs by Human Preference", "url": "https://arxiv.org/abs/2403.04132" },
            { "label": "Zheng et al. (NeurIPS 2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", "url": "https://arxiv.org/abs/2306.05685" },
            { "label": "Arena team (2025) — Our Response to 'The Leaderboard Illusion' Writeup", "url": "https://arena.ai/blog/our-response" }
          ]
        },
        {
          "position": "Not trustworthy as published: private testing with selective disclosure, unequal sampling and removals bias the ranking towards a few providers and towards Arena-specific behaviour.",
          "refs": [
            { "label": "Singh et al. (2025) — The Leaderboard Illusion", "url": "https://arxiv.org/abs/2504.20879" },
            { "label": "Dubois et al. (COLM 2024) — Length-Controlled AlpacaEval (style and length confounds in preference-based rankings)", "url": "https://arxiv.org/abs/2404.04475" }
          ]
        }
      ]
    },
    {
      "id": "asd-fm-eval-q4",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p><strong>Motion: forcing a model to answer in a strict structured format (JSON schema or grammar-constrained decoding) costs reasoning quality.</strong></p><p>AIE ch.2 lists five layers at which structured outputs can be enforced and notes that some practitioners oppose constrained sampling. Tam et al. reported significant reasoning drops under format restrictions; a re-implementation by Kurt (.txt) reported none. Argue both sides, identify what experimental differences could explain the disagreement, and design the experiment you would run for the study assistant's output format (answer, cited passage ids, confidence flag).</p>",
      "whyItMatters": "Almost every production LLM feature passes structured output to downstream code. If the format choice silently lowers answer quality, you pay for reliability with correctness; if it does not, you are leaving reliability on the table.",
      "hints": [
        "Look at whether the structured and free-form conditions used the same prompt, whether the format allowed a reasoning field before the answer, and how answers were extracted from free text.",
        "Field order matters for an autoregressive model: a verdict placed before its evidence cannot use it. A reasoning model thinks before the output, outside the schema, so do not add a field that asks for its step-by-step reasoning (Anthropic's documentation warns that such a property can lead to a refusal); put evidence and a short working first.",
        "Your experiment needs the same prompt content in both arms, a deterministic answer extractor, the same examples, and enough items for the difference you care about."
      ],
      "keyPoints": [
        "For a cost: Tam et al. compare formats across tasks and models and find lower accuracy on reasoning tasks under stricter format constraints; mechanisms are plausible (token budget spent on syntax, answer forced before reasoning, distribution shift away from the free-text style the model was tuned on).",
        "Against: Kurt's re-run with Llama-3-8B-Instruct reports structured generation at or above unstructured (for example 0.78 against 0.77 on GSM8K, 0.77 against 0.73 on Last Letter) once prompts are matched and answers are not extracted by an AI parser; grammar-constrained decoding itself adds little overhead (Willard & Louf).",
        "Likely explanations of the disagreement: different prompts between arms, schemas that place the answer before any reasoning field, answer extraction by a model in the free-text arm, few-shot examples in one format only, small samples per task. Later evidence (Lee et al. 2026, The Format Tax): for open-weight models most of the loss comes from the format request in the prompt and little from masking, thinking first recovers most of it, and most recent closed models show little or no loss.",
        "Experiment for the case: 300 questions, two arms with identical instructions and examples; structured arm with a schema whose first fields are the evidence (quotes with passage ids) and a short working for the student, and whose last fields are the answer and the status, with null allowed (not a field asking for the model's own step-by-step reasoning, which can trigger a refusal on Claude and is unnecessary when the model thinks before the output); deterministic extraction; paired comparison of correctness and faithfulness, plus parse-failure rates and token cost.",
        "Decision rule: adopt the structured format if the paired difference in correctness is within a pre-set margin, since structure is what lets the application verify citations before display."
      ],
      "followUps": [
        "Would you constrain decoding or validate and retry after free generation? Compare latency, cost and failure modes for both at a 2% format-error rate.",
        "How would a classifier head (AIE ch.2) change this debate for a pure classification sub-task such as routing a question by topic?"
      ],
      "source": { "label": "AIE ch.2, §Structured Outputs (constrained sampling and the objection to it); Tam et al. (2024) (motivated by)", "url": "https://arxiv.org/abs/2408.02442", "relation": "motivated by" },
      "sides": [
        {
          "position": "Format restrictions degrade reasoning, and the stricter the format, the larger the drop.",
          "refs": [
            { "label": "Tam et al. (2024) — Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models", "url": "https://arxiv.org/abs/2408.02442" }
          ]
        },
        {
          "position": "Structured generation does not hurt and can help, once prompts are matched and answers are extracted fairly; constrained decoding is cheap.",
          "refs": [
            { "label": "Kurt (.txt) — Say What You Mean: A Response to 'Let Me Speak Freely'", "url": "https://blog.dottxt.ai/say-what-you-mean.html" },
            { "label": "Willard & Louf (2023) — Efficient Guided Generation for Large Language Models", "url": "https://arxiv.org/abs/2307.09702" }
          ]
        }
      ]
    },
    {
      "id": "asd-fm-eval-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>AIE ch.3 presents a table of empirical win rates among five models (1,000 matches per pair) and says it is not obvious how to rank them. Among its entries: model 1 beats model 2 in 90% of matches, model 1 beats model 3 in 40%, and model 2 beats model 3 in 60%.</p><ol><li>Show that no Bradley-Terry model can reproduce the direction of these three win rates, whatever the ratings.</li><li>Is the cycle likely to be sampling noise at 1,000 matches per pair? Justify with a standard error.</li><li>Construct a second counterexample: three models whose win rates are perfectly consistent with Bradley-Terry, yet the top-rated model is the wrong choice for an application whose users ask one kind of question. What property of pairwise ranking does this exploit?</li></ol>",
      "whyItMatters": "Every Elo-style leaderboard and every RLHF reward model assumes one scalar quality per model. Knowing what data that assumption cannot represent tells you when to stop trusting a single ranking.",
      "hints": [
        "Under Bradley-Terry, $P(i\\succ j)>1/2$ if and only if $\\theta_i>\\theta_j$. Chain the inequalities.",
        "The standard error of a win rate near 0.6 with 1,000 matches is $\\sqrt{0.24/1000}$.",
        "Mix two prompt populations: model X is much better on one, model Y slightly better on the more common one."
      ],
      "keyPoints": [
        "Directions: 1 beats 2, 2 beats 3, 3 beats 1 (it wins 60% against model 1). Bradley-Terry needs $\\theta_1>\\theta_2>\\theta_3>\\theta_1$, a contradiction, so the cycle cannot be fitted; any fit will get at least one direction wrong.",
        "Standard error at $p\\approx0.6$, $n=1000$: about 0.0155, so 60% is about 6.5 standard errors from 50%. The cycle is not noise; it reflects either a genuinely non-transitive population (different prompts or voters for different pairs) or, as is likely here, an illustrative table that was not generated from a single scale (the book uses it only to show that ranking from pairwise data is not obvious).",
        "Second counterexample: X wins 90% on rare hard prompts (20% of traffic) and 45% on common ones; average win rate against Y is $0.2\\cdot0.9+0.8\\cdot0.45=0.54$, so X ranks above Y overall, yet for an application whose traffic is only the common type, Y wins 55%. Bradley-Terry fits marginal win rates and is silent about which population they come from.",
        "Property exploited: a pairwise ranking aggregates over the prompt and voter distribution of the platform; transitivity and a single scalar are assumptions about that aggregate, not about your traffic. Hence: slice comparative evaluations by prompt type, or fit ratings per slice."
      ],
      "followUps": [
        "Fit a Bradley-Terry model to the book's full five-model table and report which pairwise directions the fit gets wrong and how badly.",
        "Which rating methods can represent intransitivity (for example, models with a rating plus a 'disc' or vector component), and what do they cost in interpretability?"
      ],
      "source": { "label": "AIE ch.3, §Ranking Models with Comparative Evaluation (Table 3-6) and §Challenges of Comparative Evaluation (adapted from)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-fm-eval-q6",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>AIE ch.2 reports two results that seem to disagree: in OpenAI's verifier experiment on grade-school maths, accuracy rose with the number of sampled solutions up to about 400 and then fell; in \"Large Language Monkeys\" (Brown et al.), the share of problems solved grew roughly log-linearly from 1 to 10,000 samples.</p><p>Before reading the papers, predict the shape of the curve of quality against $n$ (samples per question) for three selectors in the study assistant: (a) recompute-and-check for numerical QBank items, (b) a learned faithfulness judge, (c) majority vote over final answers. Then reconcile the two published results and say which curve you would actually pay for.</p>",
      "whyItMatters": "Test-time compute is the main lever for quality without changing the model, and it multiplies cost. Whether it saturates, keeps paying or backfires depends on the selector, not on the model.",
      "hints": [
        "Distinguish coverage (at least one correct candidate exists) from selection (the system shows a correct one).",
        "With a learned selector, the candidates chosen at large $n$ are those the selector rates highest, which increasingly includes candidates that exploit its errors. Relate this to the KL of best-of-n, $\\log n-(n-1)/n$.",
        "Majority vote converges to the model's modal answer: what happens if the modal answer is wrong?"
      ],
      "keyPoints": [
        "Coverage rises monotonically with $n$; Brown et al. measure coverage and real gains where an automatic verifier exists (code, formal proofs), and they note that majority vote and reward models plateau after several hundred samples.",
        "OpenAI's decline arises from an imperfect learned verifier: as $n$ grows, the maximum verifier score is increasingly achieved by wrong solutions that fool it (adversarial candidates). This is Goodhart's law in selection form; the drift from the base policy grows like $\\log n$.",
        "Predictions: (a) exact recompute, monotone rise to the coverage curve with diminishing returns; (b) learned judge, rise then plateau at the judge's precision, possibly a decline at large $n$; (c) majority vote, converges to the modal answer, so it helps on items where the model is right more often than any single wrong answer and stays wrong otherwise.",
        "Pay for: small $n$ (2 to 4) on hard numerical items with an exact check, because the marginal gain per extra sample is largest early and the cost is linear; no large-$n$ selection with a learned judge for explanations without recalibrating the judge on the selected outputs."
      ],
      "followUps": [
        "How would you estimate the judge's precision on the outputs that best-of-$n$ selects (not on random outputs), and why do the two differ?",
        "Snell et al. allocate test-time compute adaptively by prompt difficulty. How would you estimate difficulty for a student question before answering it?"
      ],
      "source": { "label": "AIE ch.2, §Test Time Compute (OpenAI verifier result and Brown et al.) (motivated by)", "url": "https://arxiv.org/abs/2407.21787", "relation": "motivated by" }
    },
    {
      "id": "asd-fm-eval-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the evaluation pipeline for the study assistant following the three steps of AIE ch.4 (evaluate all components; write an evaluation guideline; define methods and data), plus how you will evaluate the evaluation pipeline itself. The assistant retrieves passages from course notes and QBank explanations, generates an answer with citations, and runs a post-check before display.</p><p>Your design must specify: the components and the metric for each; criteria with scoring rules and what the application must <em>not</em> do; the mapping from evaluation metrics to the provider's business metrics with a usefulness threshold; the evaluation sets (slices, sizes, how they are labelled and refreshed); where AI judges are used and how they are validated; and what runs offline, at release, and continuously in production.</p>",
      "whyItMatters": "This is the artefact that decides whether the assistant ships, which model it uses and when a change is a regression. A weak pipeline makes every later decision a guess.",
      "hints": [
        "Components: retrieval, generation, citation post-check, refusal routing. A wrong answer can come from any of them, and per-component metrics tell you which.",
        "Faithfulness and correctness are different: an answer can be faithful to a wrong passage or correct without support. Decide which one each criterion checks.",
        "Think about which questions should never be answered (exam content under embargo, personal advice, other students' data) and how to test that."
      ],
      "keyPoints": [
        "Component metrics: retrieval recall of the gold passage at k on a labelled set; answer correctness (exact recompute for numerical items, tutor labels for conceptual ones); per-claim faithfulness to cited passages; citation validity (ids exist, quoted spans match); refusal precision and recall on out-of-scope items; format validity; latency and cost per request.",
        "Guideline: criteria with examples per score, binary or three-way per claim rather than 1 to 10; explicit negative scope (no answers about unreleased exam content, no personal investment advice, no data about other students); rubric validated by two tutors with measured agreement before any judge is built.",
        "Business mapping with stated assumptions: faithfulness-violation rate against tutor escalations and complaints; answered-without-escalation rate against tutor hours saved; a usefulness threshold such as at most 2% contradicted claims on QBank explanations, below which the feature stays in tutor-draft mode.",
        "Data: a production-like set from anonymised, consented questions (stratified by topic, question type, language), a hard set of known failure types, an out-of-scope set, and a regression set of past bugs; sizes chosen by the gap to be detected (paired comparisons; hundreds of items per slice for a few points); refreshed with new questions each term and versioned.",
        "Judges: claim-level faithfulness judge calibrated on 150 to 200 tutor-labelled answers, error rates reported per slice and per generating model, pinned model and prompt, re-calibrated when either changes; never the same family as the generator without measuring self-preference.",
        "Evaluating the evaluator: repeat runs for variance, bootstrap intervals, correlation among metrics, a check that higher scores go with better tutor ratings and fewer escalations, cost and latency of the evaluation itself; experiment tracking of data, rubric, judge and sampling versions."
      ],
      "followUps": [
        "What is the smallest daily human-review sample that would detect a doubling of the violation rate within a week?",
        "How would the pipeline change if the provider adds a voice interface?"
      ],
      "source": { "label": "AIE ch.4, §Design Your Evaluation Pipeline, Steps 1–3 (motivated by)", "url": "", "relation": "motivated by" }
    },
    {
      "id": "asd-fm-eval-q8",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>AIE ch.4 asks you to tie evaluation metrics to business metrics, for example \"factual consistency of 80% lets us automate 30% of requests, 98% lets us automate 90%\". Connect this to how a quant ties a forecast metric to portfolio value through the fundamental law of active management ($\\mathrm{IR}\\approx \\mathrm{IC}\\sqrt{\\mathrm{breadth}}$). Where does the analogy give you a usable tool for the study assistant, and where does it mislead? Address the shape of the mapping (linear or threshold), what plays the role of breadth, the cost side, and how you would estimate the mapping empirically.</p>",
      "whyItMatters": "Without a mapping from model quality to business value you cannot decide whether a two-point gain in faithfulness justifies a model that costs four times more. Quants already think this way about signals; the question is what transfers.",
      "hints": [
        "The fundamental law is roughly linear in IC for small IC. Is the value of faithfulness linear, or does it switch on at a threshold where the answer can be shown without review?",
        "Breadth is the number of independent bets. What is the counterpart: the number of questions, the number of question types that can be automated, or something else?",
        "Transaction costs reduce the value of a signal; what reduces the value of a correct answer (latency, cost per request, the cost of a wrong answer)?"
      ],
      "keyPoints": [
        "Transferable: an explicit, estimated mapping from a model metric to a value metric, with uncertainty, makes model choices commensurable with cost; it encourages measuring the marginal value of quality instead of maximising a score.",
        "Shape differs: value from an assistant is closer to a step function per question type (an answer type is automatable once its error rate is below the threshold the provider accepts), so the mapping is the share of traffic in slices that clear the threshold, not a smooth function of average accuracy.",
        "Breadth counterpart: the number of question slices (topic times type) that clear the threshold, weighted by traffic; this argues for slice-level evaluation and for improving the slices closest to the threshold.",
        "Asymmetric loss: a wrong QBank explanation can cost far more (a student learns the wrong rule, a complaint, reputational harm) than a correct one gains, unlike the symmetric treatment of hits and misses in IC; the threshold must come from that asymmetry.",
        "Estimation: pilot in tutor-draft mode, measure acceptance rate by slice against the evaluated metric, fit the curve, then validate in a limited release with an A/B test on escalation and satisfaction."
      ],
      "followUps": [
        "Write the expected-value formula for showing an answer directly versus routing it to a tutor, as a function of the faithfulness judge's score and its calibration.",
        "If the mapping is a step function, what does that imply for how many evaluation items you need near the threshold?"
      ],
      "source": { "label": "AIE ch.4, §Tie evaluation metrics to business metrics; Grinold and Kahn's fundamental law (original connection)", "url": "", "relation": "original" }
    }
  ],
  "problems": [
    {
      "id": "asd-fm-eval-x1",
      "title": "Compute-optimal training, the GPU bill, and what the scaling fit really says",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "AIE ch.2, §Model Size (scaling law, FLOP accounting, GPT-3 cost example); Hoffmann et al. (2022); Besiroglu et al. (2024)", "url": "https://arxiv.org/abs/2203.15556", "relation": "adapted from" },
      "stem": "<p>Use $C\\approx 6ND$ for training FLOPs and $2N$ FLOPs per generated token at inference. A team has a budget of $C=10^{22}$ FLOPs. Assume (illustrative) a dense BF16 peak of $10^{15}$ FLOP/s per GPU, 256 GPUs, 40% model FLOP utilisation, and USD 2 per GPU-hour. The Chinchilla parametric loss is $L(N,D)=E+A/N^{\\alpha}+B/D^{\\beta}$, with the published fit in its unrounded form $(E,A,B,\\alpha,\\beta)=(1.6934,\\ 406.4,\\ 410.7,\\ 0.3392,\\ 0.2849)$ and the Besiroglu et al. refit $(1.8172,\\ 482.01,\\ 2085.43,\\ 0.3478,\\ 0.3658)$. Keep four digits in the exponents: the result is sensitive to them.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Using the rule of 20 tokens per parameter, find $N$ and $D$. Then derive the general compute-optimal allocation by minimising $L$ subject to $6ND=C$, and show that equal exponents $\\alpha=\\beta$ imply that $N$ and $D$ scale equally with $C$.",
          "hints": [ "Substitute $D=C/(6N)$ and set $dL/dN=0$." ],
          "solution": "<p>With $D=20N$: $6\\cdot20N^2=C$, so $N=\\sqrt{C/120}=\\sqrt{8.33\\times10^{19}}\\approx9.13\\times10^{9}$ parameters and $D\\approx1.83\\times10^{11}$ tokens.</p><p>General case: with $D=C/(6N)$, $L(N)=E+AN^{-\\alpha}+B(6N/C)^{\\beta}$. Setting $dL/dN=-\\alpha AN^{-\\alpha-1}+\\beta B(6/C)^{\\beta}N^{\\beta-1}=0$ gives $N^{\\alpha+\\beta}=\\frac{\\alpha A}{\\beta B}\\left(\\frac C6\\right)^{\\beta}$, so</p>$$N^*=G\\left(\\frac C6\\right)^{\\frac{\\beta}{\\alpha+\\beta}},\\qquad D^*=\\frac{C}{6N^*}=G^{-1}\\left(\\frac C6\\right)^{\\frac{\\alpha}{\\alpha+\\beta}},\\qquad G=\\left(\\frac{\\alpha A}{\\beta B}\\right)^{\\frac1{\\alpha+\\beta}}.$$<p>If $\\alpha=\\beta$ both exponents are $1/2$: doubling $N$ goes with doubling $D$, and the ratio $D^*/N^*=G^{-2}$ is a constant (about 20 empirically).</p>",
          "rubric": [
            { "pts": 1.5, "item": "N about 9.1e9 and D about 1.8e11" },
            { "pts": 2, "item": "Correct first-order condition and closed forms for N* and D*" },
            { "pts": 0.5, "item": "Equal exponents imply equal scaling and a constant ratio" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "How long does the training run take and what does it cost? AIE ch.2 estimates GPT-3 (3.14e23 FLOPs) on 256 H100s at about 236 days, using a peak of 60 TFLOP/s (footnoted there as an FP32 figure) at full utilisation. Recompute the GPT-3 estimate with the stem's assumptions and explain the difference.",
          "hints": [ "Time = C / (GPUs x peak x utilisation)." ],
          "solution": "<p>Effective throughput $256\\times10^{15}\\times0.4=1.024\\times10^{17}$ FLOP/s. Time $=10^{22}/1.024\\times10^{17}=97{,}656$ s, about 27.1 hours. Cost $=256\\times27.1\\times2\\approx$ USD 13,900.</p><p>GPT-3: $3.14\\times10^{23}/1.024\\times10^{17}=3.07\\times10^{6}$ s, about 35.5 days, against the book's 236 days. The book's arithmetic is right for its inputs; the difference is the assumed peak. It takes the FP32 figure of 60 TFLOP/s at 100% utilisation, while large models are trained in 16-bit precision on tensor cores whose dense peak is roughly an order of magnitude higher, so even at 40% utilisation the estimate is about 6.7 times shorter. (A typo to be aware of: the book's printed cost formula shows 256 days, but its result of about USD 4.1 million uses 236 days at 70% utilisation.) The lesson is to use the peak for the precision actually used and an explicit utilisation.</p>",
          "rubric": [
            { "pts": 1, "item": "About 27 hours and about USD 14k" },
            { "pts": 1, "item": "GPT-3 about 35 days under the stem's assumptions" },
            { "pts": 1, "item": "Explains FP32 versus BF16 tensor-core peak and the role of utilisation" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Evaluate both fits at the 20:1 allocation and at an alternative $N=3\\times10^{9}$ (so $D=5.56\\times10^{11}$). Also compute each fit's own optimum. What do you conclude about the 20:1 rule and about the published fit?",
          "hints": [ "Use the closed form from (a) with each parameter set." ],
          "solution": "<p>Published fit: $L(9.13\\text{B},183\\text{B})=2.1176$, $L(3\\text{B},556\\text{B})=2.1264$; optimum $N^*=6.34\\times10^9$, $D^*=2.63\\times10^{11}$, about 42 tokens per parameter, $L=2.1149$. Refit: $L(9.13\\text{B},183\\text{B})=2.1411$, $L(3\\text{B},556\\text{B})=2.1664$; optimum $N^*=9.05\\times10^9$ at about 20.4 tokens per parameter.</p><p>Under the published parametric fit, the 20:1 allocation is not optimal (the optimum at this budget is near 42:1, and the ratio grows with the budget, to 62:1 at $10^{24}$), which contradicts the paper's other two approaches. With the exponents rounded as printed in the paper (0.34 and 0.28) the same formula gives 63:1 at this budget, so rounding alone moves the answer by half. The refit restores consistency with 20:1. Conclusion: the 20:1 rule rests on approaches 1 and 2 and the corrected fit; the published parametric constants should not be used for allocation. Also note how flat the loss is near the optimum: allocations differing threefold in $N$ change predicted loss by under 0.01 nats under the published fit (0.009), so other costs (inference) can decide.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Four loss values and two optima approximately correct" },
            { "pts": 1, "item": "Identifies the inconsistency of the published fit (about 42 tokens per parameter here, more at larger budgets) and the refit's agreement with 20:1" },
            { "pts": 0.5, "item": "Notes the flatness of the loss near the optimum" }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The model will serve $10^{12}$ tokens over its life. Compare total compute (training plus inference) for the 9.1B and the 3B allocations, and state the consequence for a team that will deploy at scale.",
          "hints": [ "Inference compute is $2N$ per token." ],
          "solution": "<p>9.13B: inference $2\\times9.13\\times10^{9}\\times10^{12}=1.83\\times10^{22}$, total $2.83\\times10^{22}$. 3B: inference $6\\times10^{21}$, total $1.6\\times10^{22}$. Serving costs more than training for the larger model, and the smaller model trained longer costs 43% less in total for almost the same predicted loss (under the refit it is about 0.025 nats worse). A deployer with large inference demand should train past the Chinchilla ratio, which is what Sardana et al. formalise and what production model families do.</p>",
          "rubric": [
            { "pts": 1, "item": "Totals 2.83e22 and 1.6e22" },
            { "pts": 1, "item": "Conclusion: inference demand favours a smaller model trained on more tokens, with the quality trade-off stated" }
          ]
        }
      ],
      "takeaway": "Compute-optimal allocation follows from a two-term power law and the 6ND identity, but the fitted constants matter and were themselves wrong in the published version. Once inference volume is counted, the cheapest model for a given quality is smaller and trained longer."
    },
    {
      "id": "asd-fm-eval-x2",
      "title": "Entropy, cross-entropy, perplexity and bits per byte",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "AIE ch.3, §Understanding Language Modeling Metrics (Entropy, Cross Entropy, BPC/BPB, Perplexity, Interpretation)", "url": "", "relation": "adapted from" },
      "stem": "<p>A source emits three tokens with distribution $P=(0.5,\\ 0.25,\\ 0.25)$. A model predicts $Q=(0.25,\\ 0.5,\\ 0.25)$. Separately, two language models are evaluated on the same 1,000,000-byte English text: model A has mean cross-entropy 2.4 nats per token with a tokenizer averaging 4.0 bytes per token; model B has 2.0 nats per token at 3.0 bytes per token.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute $H(P)$, $H(P,Q)$ and $D_{\\mathrm{KL}}(P\\|Q)$ in bits, verify the decomposition, and give the perplexity of the source and of the model.",
          "hints": [ "Use base-2 logs: $\\log_2 0.25=-2$, $\\log_2 0.5=-1$." ],
          "solution": "<p>$H(P)=0.5\\cdot1+0.25\\cdot2+0.25\\cdot2=1.5$ bits. $H(P,Q)=-(0.5\\log_2 0.25+0.25\\log_2 0.5+0.25\\log_2 0.25)=1+0.25+0.5=1.75$ bits. $D_{\\mathrm{KL}}=\\sum P\\log_2(P/Q)=0.5\\cdot1+0.25\\cdot(-1)+0=0.25$ bits, and $1.5+0.25=1.75$ as required. Perplexities: $2^{1.5}=2.83$ for the source, $2^{1.75}=3.36$ for the model. The model is as uncertain as a uniform choice among 3.36 tokens; the irreducible part is 2.83.</p>",
          "rubric": [
            { "pts": 1.5, "item": "H(P)=1.5, H(P,Q)=1.75, KL=0.25 with the decomposition checked" },
            { "pts": 1, "item": "Perplexities 2.83 and 3.36" },
            { "pts": 0.5, "item": "Interpretation of the KL term as the model's excess loss" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For models A and B compute perplexity per token, bits per token, bits per byte, total code length of the text in bits, and the compression ratio. Which model is the better language model on this text, and why does perplexity suggest the opposite?",
          "hints": [ "Bits per byte $=\\ell/(\\ln 2\\cdot\\bar b)$; total bits $=$ bits per byte times bytes." ],
          "solution": "<p>A: perplexity $e^{2.4}=11.02$; bits per token $2.4/\\ln2=3.462$; bits per byte $3.462/4=0.866$; total $0.866\\times10^6\\approx866{,}000$ bits (250,000 tokens); compression ratio $0.866/8=10.8\\%$.</p><p>B: perplexity $e^{2.0}=7.39$; bits per token $2.885$; bits per byte $2.885/3=0.962$; total about 962,000 bits (333,333 tokens); compression ratio 12.0%.</p><p>A is better: it needs 10% fewer bits to encode the same bytes. B's lower perplexity comes from its shorter tokens: each prediction is easier, but there are a third more of them. Perplexity per token is not comparable across tokenizers; bits per byte is.</p>",
          "rubric": [
            { "pts": 2, "item": "All quantities for A and B correct" },
            { "pts": 1, "item": "A is better by bits per byte and total code length" },
            { "pts": 1, "item": "Explains the flip by tokens per byte" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A colleague proposes two uses of perplexity: (i) choose between a base model and its instruction-tuned version for the study assistant by lower perplexity on the course notes; (ii) flag QBank items as contaminated when a model's perplexity on them is unusually low. Critique both.",
          "hints": [ "What does post-training do to the next-token distribution on generic text? What else makes text easy to predict?" ],
          "solution": "<p>(i) Post-training optimises responses users prefer, not next-token prediction on documents, and typically raises perplexity on generic text (the distribution is sharpened and shifted). Lower perplexity of the base model on notes says little about answer quality, instruction following or faithfulness; the choice must be made on the application evaluation. Perplexity on notes is at most a domain-familiarity signal when comparing base models with the same tokenizer (or use bits per byte).</p><p>(ii) Low perplexity is consistent with memorisation but also with formulaic, highly structured text (standard definitions, boilerplate question stems), so it needs a reference: compare against matched items written after the model's training cut-off, or test order exchangeability, and report it as evidence, not proof. It requires logprobs, which many APIs restrict, and quantisation or post-training shift the baseline.</p>",
          "rubric": [
            { "pts": 1.5, "item": "(i) post-training raises perplexity and perplexity is not the application metric" },
            { "pts": 1.5, "item": "(ii) confounding by predictable text, need for a matched baseline, logprob access" }
          ]
        }
      ],
      "takeaway": "Cross-entropy, perplexity and bits per byte are the same measurement in different units; only bits per byte survives a change of tokenizer, and none of them is an application metric once a model has been post-trained."
    },
    {
      "id": "asd-fm-eval-x3",
      "title": "Temperature, nucleus sampling and best-of-n with an imperfect judge",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "AIE ch.2, §Sampling Strategies and §Test Time Compute; Gao, Schulman & Hilton (2022), Scaling Laws for Reward Model Overoptimization, for the best-of-n KL", "url": "https://arxiv.org/abs/2210.10760", "relation": "adapted from" },
      "stem": "<p>A next-token distribution over four candidate tokens has logits $z=(2.0,\\ 1.0,\\ 0.5,\\ -1.0)$. For whole answers, the study assistant samples $n$ independent candidate explanations for a hard QBank item; each is correct with probability $p=0.6$. A faithfulness-and-correctness judge passes a correct candidate with probability $t=0.9$ and a wrong one with probability $f=0.2$. The system shows a uniformly random passed candidate and abstains (routes to a tutor) if none passes.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the token probabilities at $T=1$, $T=0.5$ and $T=2$. At $T=1$, find the nucleus for top-p $=0.9$ and the renormalised probabilities, and the set kept by min-p $=0.1$.",
          "hints": [ "Min-p keeps tokens with $p_i\\ge0.1\\max_j p_j$." ],
          "solution": "<p>$T=1$: $(0.610,\\ 0.224,\\ 0.136,\\ 0.030)$. $T=0.5$: $(0.842,\\ 0.114,\\ 0.042,\\ 0.002)$. $T=2$: $(0.434,\\ 0.264,\\ 0.205,\\ 0.097)$.</p><p>Top-p at $T=1$: cumulative $0.610,\\ 0.834,\\ 0.970$, so the smallest set reaching 0.9 is the first three tokens; renormalised $(0.629,\\ 0.231,\\ 0.140)$. Min-p: threshold $0.1\\times0.610=0.061$, which keeps the same three tokens and drops the fourth (0.030).</p>",
          "rubric": [
            { "pts": 2, "item": "Three probability vectors correct to two decimals" },
            { "pts": 1, "item": "Nucleus of three tokens with renormalised probabilities" },
            { "pts": 1, "item": "Min-p threshold 0.061 and kept set" }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Two candidate answers: A has 12 tokens with summed logprob $-6.0$, B has 30 tokens with summed logprob $-10.5$. Which does each selection rule pick (summed, average), and should either be used to pick the correct explanation?",
          "hints": [ "Compute the average logprob per token for each." ],
          "solution": "<p>Summed: A ($-6.0>-10.5$). Average: A $-0.50$, B $-0.35$, so B. Summed logprob penalises length; average removes most of that. Neither measures correctness: both reward text the model finds typical. For an explanation of a QBank item the selector should be an exact recomputation where possible, else a calibrated judge.</p>",
          "rubric": [
            { "pts": 1, "item": "A by sum, B by average, with the numbers" },
            { "pts": 1, "item": "States that likelihood is not a correctness signal" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Derive the coverage (probability that something is shown) and the precision (probability that the shown answer is correct) as functions of $n$. Evaluate for $n=1,2,4,8$. What happens as $n\\to\\infty$, and what would accuracy be if the system showed a random candidate instead of abstaining when none passes?",
          "hints": [ "A single candidate passes with probability $q'=pt+(1-p)f$. Given that a passed candidate is shown, it is correct with probability $pt/q'$." ],
          "solution": "<p>A candidate passes with probability $pt+(1-p)f=0.54+0.08=0.62$, so no candidate passes with probability $q^n$, $q=0.38$. Coverage $=1-0.38^n$: $0.62,\\ 0.856,\\ 0.979,\\ 0.9996$ for $n=1,2,4,8$. Passed candidates are exchangeable and each is correct with probability $\\pi=0.54/0.62=0.871$, independently of $n$, so precision is 0.871 for every $n$. Correct answers shown: $\\pi(1-q^n)=0.540,\\ 0.745,\\ 0.853,\\ 0.871$.</p><p>As $n\\to\\infty$ coverage tends to 1 and accuracy of what is shown stays at 0.871: the ceiling is the judge's precision, not 1. With a random fallback, the fallback candidate is correct with probability $r=p(1-t)/q=0.06/0.38=0.158$, so accuracy $=\\pi(1-q^n)+rq^n=0.600,\\ 0.768,\\ 0.856,\\ 0.871$.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Coverage and precision formulas with q = 0.38 and pi = 0.871" },
            { "pts": 1.5, "item": "Numerical values for n = 1, 2, 4, 8" },
            { "pts": 1, "item": "Limit at the judge's precision and the fallback variant" }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Name two assumptions of (c) that fail in practice and say in which direction each moves the result. Include the cost side.",
          "hints": [ "Independence of candidates and of judge errors; what the judge sees at large $n$." ],
          "solution": "<p>(1) Candidates are not independent: the same model repeats the same misconception, so coverage rises more slowly than $1-q^n$. (2) Judge errors are not independent of the candidates: at large $n$ the selected candidates are those that best exploit the judge's blind spots (length, confident tone, same model family), so precision among selected outputs falls below the precision measured on random outputs; the selected policy drifts from the base by $\\log n-(n-1)/n$ nats (1.84 at $n=16$). Cost: generation and judging scale linearly in $n$, while coverage gains after $n\\approx4$ are tiny here, so a small $n$ applied only to hard items is the efficient choice.</p>",
          "rubric": [
            { "pts": 1, "item": "Correlated candidates reduce coverage gains" },
            { "pts": 1, "item": "Selection-induced judge error and linear cost, with a conclusion on small n" }
          ]
        }
      ],
      "takeaway": "Temperature and nucleus settings reshape the token distribution in predictable ways; best-of-n with a filtering judge buys coverage, not precision, and its precision ceiling is the judge's own."
    },
    {
      "id": "asd-fm-eval-x4",
      "title": "Bradley-Terry ratings, Elo order dependence and how many votes a small gap needs",
      "points": 13,
      "difficulty": 3,
      "source": { "label": "AIE ch.3, §Ranking Models with Comparative Evaluation; Chiang et al. (2024), Chatbot Arena", "url": "https://arxiv.org/abs/2403.04132", "relation": "adapted from" },
      "stem": "<p>Three prompt versions of the study assistant are compared pairwise by tutors, 100 comparisons per pair, no ties: A beats B 60 times, B beats C 60 times, A beats C 70 times. Use the Bradley-Terry model $P(i\\succ j)=\\sigma(\\theta_i-\\theta_j)$ with $\\theta_C=0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write the likelihood equations and find the maximum-likelihood ratings. Report the fitted win probabilities and the ratings on the Elo scale. Hint: try a solution with equal spacing.",
          "hints": [ "The score equations say observed wins equal expected wins for every model. With $\\theta_A=2d$, $\\theta_B=d$, the equations for A and C reduce to one equation in $d$." ],
          "solution": "<p>Score equations: for each model, $\\sum_j n_{ij}\\sigma(\\theta_i-\\theta_j)=w_i$, with $w_A=130$, $w_B=100$, $w_C=70$. With $\\theta=(2d,d,0)$: model B gives $100\\sigma(-d)+100\\sigma(d)=100$, satisfied for every $d$. Model A gives $100\\sigma(d)+100\\sigma(2d)=130$. Solving numerically: $d=0.417$, so $\\theta=(0.834,\\ 0.417,\\ 0)$, and C's equation then holds automatically. Fitted probabilities: $\\sigma(0.417)=0.603$ for A over B and for B over C, $\\sigma(0.834)=0.697$ for A over C, against observed 0.60, 0.60, 0.70. Elo scale ($400/\\ln10\\approx173.7$ per unit): A $+145$, B $+72$, C 0.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Score equations stated (observed wins = expected wins)" },
            { "pts": 1.5, "item": "d = 0.417 and ratings (0.834, 0.417, 0)" },
            { "pts": 1, "item": "Fitted probabilities and Elo-scale ratings (145, 72, 0)" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Two models start at Elo 1000 with $K=32$. They play twice: each wins once. Compute the final ratings if A wins first, and if B wins first. What does this show, and how does a batch Bradley-Terry fit differ?",
          "hints": [ "After the first game the ratings are 1016 and 984; the expected score of the 984 player is $1/(1+10^{32/400})$." ],
          "solution": "<p>A first: after game 1, A 1016, B 984. B's expected score in game 2 is $1/(1+10^{0.08})=0.454$, so B gains $32(1-0.454)=17.47$: final A 998.5, B 1001.5. B first: symmetric, final A 1001.5, B 998.5. Same results, opposite rankings: online Elo depends on match order (and on $K$). The batch Bradley-Terry MLE uses all matches jointly and gives equal ratings for one win each, independent of order, with a likelihood-based interval; this is why Chatbot Arena switched.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Both final rating pairs (about 998.5 and 1001.5)" },
            { "pts": 1.5, "item": "Order dependence explained and contrasted with the batch MLE" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Prove that in any Bradley-Terry model, if $P(i\\succ j)>\\tfrac12$ and $P(j\\succ k)>\\tfrac12$ then $P(i\\succ k)>\\max\\{P(i\\succ j),P(j\\succ k)\\}$. What does this imply for observed preference cycles?",
          "hints": [ "$\\sigma$ is strictly increasing and $\\theta_i-\\theta_k=(\\theta_i-\\theta_j)+(\\theta_j-\\theta_k)$." ],
          "solution": "<p>$P(i\\succ j)>\\tfrac12\\iff\\theta_i-\\theta_j>0$, and likewise $\\theta_j-\\theta_k>0$. Then $\\theta_i-\\theta_k$ is the sum of two positive numbers, so it exceeds each of them, and since $\\sigma$ is strictly increasing, $P(i\\succ k)=\\sigma(\\theta_i-\\theta_k)$ exceeds both $\\sigma(\\theta_i-\\theta_j)$ and $\\sigma(\\theta_j-\\theta_k)$. This is strong stochastic transitivity. Consequently a cycle (i beats j, j beats k, k beats i, each above one half) has no Bradley-Terry representation; if it is far outside sampling error, the single-scale model is wrong for that population (for example, different prompts or raters drive different pairs). The data here satisfy it: 0.70 exceeds both 0.60s.</p>",
          "rubric": [
            { "pts": 2, "item": "Correct proof via monotonicity and additivity of rating differences" },
            { "pts": 1, "item": "Implication: cycles cannot be represented; check against the data" }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A new model wins 51% of votes against the current one. Convert to Elo points, and compute the number of independent votes needed to detect this against 50% at 5% two-sided significance with 80% power. What does a 51% win rate tell the provider about whether to switch?",
          "hints": [ "Elo difference $=400\\log_{10}\\frac{p}{1-p}$. Use $n=(z_{0.975}+z_{0.8})^2p(1-p)/(p-0.5)^2$." ],
          "solution": "<p>$400\\log_{10}(0.51/0.49)=6.9$ Elo points. $n=(1.96+0.84)^2\\cdot0.25/0.01^2\\approx19{,}600$ votes. With 300 tutor comparisons the gap is undetectable. Even if established, a 51% preference says nothing about absolute quality (both may be inadequate, or both fine), nor about faithfulness violations, which are rare events that preference votes barely see, nor about cost. The decision needs the pointwise criteria (violation rate, correctness) and cost per student, with preference as a secondary signal.</p>",
          "rubric": [
            { "pts": 1, "item": "About 7 Elo points" },
            { "pts": 1, "item": "About 19,600 votes" },
            { "pts": 1, "item": "Relative versus absolute quality and cost in the switching decision" }
          ]
        }
      ],
      "takeaway": "Bradley-Terry turns pairwise outcomes into ratings by matching expected to observed wins; it is order-free and transitive by construction, unlike online Elo. Small win-rate gaps need tens of thousands of votes and still do not tell you whether a model is good enough."
    },
    {
      "id": "asd-fm-eval-x5",
      "title": "Model selection and build versus buy for the study assistant: cost per student and a design doc",
      "points": 15,
      "difficulty": 2,
      "source": { "label": "AIE ch.4, §Cost and Latency, §Model Selection Workflow and §Model Build Versus Buy; AIE ch.1, §Planning AI Applications", "url": "", "relation": "adapted from" },
      "stem": "<p>All numbers are illustrative assumptions, not real prices or business figures. 20,000 active students each ask 40 questions per month. A request carries 3,000 input tokens (question plus retrieved passages) and 400 output tokens. API model L costs USD 3 per million input tokens and USD 15 per million output tokens; API model S costs USD 0.25 and USD 1.25. Self-hosting an open-weight model on 2 GPUs costs USD 2.50 per GPU-hour around the clock, plus a quarter of an engineer at USD 15,000 per month. On the private evaluation, S meets the quality thresholds on conceptual questions but not on multi-step numerical ones (about 30% of traffic); L meets them on both; the self-hosted model is close to S.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the cost per request and per month for L and S, and the cost per student per month. Then compute the cost of a router that sends the numerical 30% to L and the rest to S, and of evaluating 2% of production answers with L as a judge (4,000 input and 300 output tokens per judgement).",
          "hints": [ "800,000 requests per month." ],
          "solution": "<p>L: $3000\\times3\\times10^{-6}+400\\times15\\times10^{-6}=0.009+0.006=$ USD 0.015 per request; USD 12,000 per month; USD 0.60 per student. S: $0.00075+0.0005=$ USD 0.00125; USD 1,000 per month; USD 0.05 per student. Router: $0.7\\times0.00125+0.3\\times0.015=$ USD 0.005375 per request, USD 4,300 per month, USD 0.215 per student. Judge on 2%: $16{,}000\\times(4000\\times3\\times10^{-6}+300\\times15\\times10^{-6})=16{,}000\\times0.0165=$ USD 264 per month, about 6% of the router's cost.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Per-request and monthly costs for L and S" },
            { "pts": 1.5, "item": "Router cost 0.005375 per request, 4,300 per month, 0.215 per student" },
            { "pts": 1, "item": "Judge cost 264 per month" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the self-hosting fixed cost and its break-even volume against L and against S. Check capacity (average tokens per second, assume a peak five times the average). Then give two reasons the arithmetic understates or overstates the case for self-hosting here.",
          "hints": [ "Break-even $Q^*=F/c_{\\text{API}}$ if the marginal hosting cost is close to zero below capacity. Then ask whether two GPUs still carry the peak at that volume." ],
          "solution": "<p>Fixed cost: $2\\times2.5\\times720=$ USD 3,600 for GPUs plus USD 3,750 engineering, USD 7,350 per month (USD 0.37 per student). Break-even against L: $7350/0.015=490{,}000$ requests per month; against S: $7350/0.00125=5.88$ million. Capacity: $800{,}000\\times3{,}400=2.72\\times10^9$ tokens per month, about 1,050 tokens per second on average, about 5,200 at peak, mostly prefill, which is plausible for a mid-size model on two GPUs but must be load-tested.</p><p>The two break-evens assume that two GPUs carry any volume. At 5.88 million requests they would have to serve about 7,700 tokens per second on average and 38,600 at the peak, more than seven times today's peak. If GPUs must be added with volume, hosting has a cost per request of $g/(3600\\,r\\,u)$, with $g$ the price of a GPU-hour, $r$ the requests per second one GPU serves within the latency limit and $u$ the average utilisation. It beats S only if $u\\gt u^*=g/(3600\\,r\\,a)=2.5/(3600\\,r\\cdot0.00125)=0.56/r$. A peak of five times the average caps $u$ at 20%, so one GPU must serve more than 2.8 requests per second (about 9,400 tokens per second). Below that, self-hosting never pays against S, at any volume.</p><p>The comparison that matters is against S or the router, not L, because the self-hosted model only matches S: at 800,000 requests self-hosting (7,350) costs more than S (1,000) and more than the router (4,300). Understated costs of hosting: on-call, upgrades, evaluation of each model update, idle capacity outside exam season, and the quarter-engineer estimate is optimistic. Points in favour not in the arithmetic: data stays in-house (privacy of student questions), versions can be frozen for an exam season, logprobs are available for confidence signals. Volume is seasonal, so the API's linear cost fits the demand profile.</p>",
          "rubric": [
            { "pts": 1, "item": "Fixed cost 7,350 and break-evens 490k and 5.88M" },
            { "pts": 1, "item": "Capacity check about 1,050 tokens/s average, and the remark that the break-even against S holds only if capacity at the peak is still enough there" },
            { "pts": 1, "item": "Correct comparator (S or router, not L) and two qualitative factors" }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for model selection and serving of the study assistant: requirements (functional, SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost per student, risks (privacy, safety, failure modes), monitoring.",
          "hints": [ "Make every number traceable to (a), (b) or a stated assumption. The router is a component that needs its own evaluation." ],
          "solution": "<p><strong>Requirements.</strong> Answer course questions with citations to the provider's notes and QBank explanations; decline out-of-syllabus, exam-content and personal-advice questions with a tutor link. SLOs (assumptions): time to first token at most 1.5 s at p90 and full answer at most 8 s at p90; contradicted-claim rate at most 2% per slice; numerical correctness at least 98% on recomputable items; cost at most USD 0.30 per active student per month; availability 99.5% in exam season.</p><p><strong>Data.</strong> Course notes and QBank explanations chunked with stable ids and version tags; anonymised, consented student questions for evaluation only; no student identifiers in prompts; retention of logs 90 days (assumption) with deletion on request; provider contract excludes training on submitted data.</p><p><strong>Architecture.</strong> Retrieval over notes; a router (small classifier or rules on question type) sends multi-step numerical items to L and the rest to S; structured output (answer, citation ids, confidence flag); post-check verifies citations exist, recomputes numerical answers where a solver exists, and routes failures to a tutor queue; model versions pinned per term; prompt caching for the shared instruction prefix.</p><p><strong>Evaluation.</strong> Offline: sliced private set (topic by type by language), exact checks for numerical items, calibrated claim-level faithfulness judge, router accuracy and the cost of its mistakes (a numerical item sent to S). Release gate: paired comparison against the current version on the regression set. Online: thumbs and free-text feedback, escalation rate, tutor audits of a daily sample, A/B test for any model or prompt change.</p><p><strong>Cost.</strong> Router USD 4,300 per month plus judge USD 264 plus retrieval and logging (assume USD 500): about USD 5,100, USD 0.25 per student, inside the budget; self-hosting rejected at this volume (USD 7,350 fixed for a model that only matches S), to be revisited if data-residency rules change, or above about 6 million requests per month provided a load test shows more than about 2.8 requests per second per GPU within the latency limit (with a fivefold peak it never pays against S below that).</p><p><strong>Risks.</strong> Confident wrong explanations of exam rules; router misclassification; provider model updates changing behaviour mid-term; prompt injection through pasted content; leakage of student data to the provider; over-reliance by students. Mitigations: post-checks, abstention, pinned versions, input sanitisation, contract terms, visible citations.</p><p><strong>Monitoring.</strong> Per-slice violation rate from the judge on a 2% sample with a weekly tutor audit, escalation and feedback rates, router mix, latency percentiles, cost per student per day, and alerts on drift in question topics (new syllabus) or in the judge's agreement with tutors.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Requirements with concrete SLOs for latency, quality and cost" },
            { "pts": 1, "item": "Data: sources, consent, retention, no-training terms" },
            { "pts": 1.5, "item": "Architecture: retrieval, router, structured output, post-check, pinned versions" },
            { "pts": 1.5, "item": "Evaluation offline and online, including the router's own errors" },
            { "pts": 1, "item": "Cost per student consistent with (a) and (b), with the self-host decision and its trigger" },
            { "pts": 1, "item": "Risks with mitigations, including privacy and model updates" },
            { "pts": 0.5, "item": "Monitoring signals and alerts" }
          ]
        }
      ],
      "takeaway": "Cost per student is a short calculation once tokens per request and traffic are known; the hard part is comparing options that meet the same quality bar. Routing and a cheap judge on a sample usually beat both a single strong model and premature self-hosting at moderate volume."
    },
    {
      "id": "asd-fm-eval-x6",
      "title": "An evaluation pipeline for faithful QBank explanations: slices, sample sizes and a design doc",
      "points": 15,
      "difficulty": 3,
      "source": { "label": "AIE ch.4, §Design Your Evaluation Pipeline (slicing and Simpson's paradox, evaluation-set size, Table 4-7)", "url": "", "relation": "adapted from" },
      "stem": "<p>The study assistant's answers are graded for faithfulness to the cited course material. Two prompt versions were evaluated on different samples of logged questions (300 each), split into calculation and conceptual questions:</p><table><thead><tr><th></th><th>Calculation</th><th>Conceptual</th></tr></thead><tbody><tr><td>v1</td><td>165/220</td><td>78/80</td></tr><tr><td>v2</td><td>56/80</td><td>209/220</td></tr></tbody></table><p>In production, about 70% of questions are calculations. The assistant produces about 50,000 answers per week; the current unfaithful rate is believed to be about 2%.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute per-slice and overall faithful rates for both versions. Which is better, and what number should be reported? Re-weight to the production mix.",
          "hints": [ "Simpson's paradox: compare at a common slice mix." ],
          "solution": "<p>v1: calculation 75.0%, conceptual 97.5%, overall 243/300 = 81.0%. v2: calculation 70.0%, conceptual 95.0%, overall 265/300 = 88.3%. v1 is better in both slices but worse overall, because v2's sample is dominated by easier conceptual questions. At the production mix (70% calculation): v1 $0.7\\times0.75+0.3\\times0.975=81.75\\%$, v2 $0.7\\times0.70+0.3\\times0.95=77.5\\%$. Report per-slice rates and the production-weighted rate; v1 is better. Fix the process: evaluate both versions on the same items (paired), which removes the mix problem and reduces variance.</p>",
          "rubric": [
            { "pts": 1, "item": "Six rates correct" },
            { "pts": 1, "item": "Identifies Simpson's paradox and its cause (different slice mixes)" },
            { "pts": 1, "item": "Production-weighted 81.75% against 77.5%, recommendation of paired evaluation" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "(i) How many production answers must be audited per week to estimate the unfaithful rate within plus or minus 1 point (95%)? (ii) How many audited answers are needed to detect a rise from 2% to 4% with 80% power at one-sided 5%, testing against the known baseline? (iii) Compare with AIE ch.4's rule of thumb (about 1,000 samples to detect a 3-point difference) and explain the discrepancy.",
          "hints": [ "(i) $n=1.96^2p(1-p)/0.01^2$. (ii) $n=\\bigl(z_{0.95}\\sqrt{p_0(1-p_0)}+z_{0.8}\\sqrt{p_1(1-p_1)}\\bigr)^2/(p_1-p_0)^2$." ],
          "solution": "<p>(i) $1.96^2\\times0.02\\times0.98/0.0001=753$ answers per week, 1.5% of volume.</p><p>(ii) $\\bigl(1.645\\sqrt{0.0196}+0.842\\sqrt{0.0384}\\bigr)^2/0.02^2=(0.2303+0.1650)^2/0.0004\\approx391$.</p><p>(iii) The table is $n\\approx1/\\delta^2$, which is the size at which a single score's 95% interval has half-width $\\delta$ at 50% accuracy ($1.96^2\\times0.25/\\delta^2$): it ignores the second system's noise and has no power requirement. Required size also depends on the base rate: variance $p(1-p)$ is 0.0196 at 2% against 0.25 at 50%, so rare-event monitoring needs far fewer samples per point of difference; conversely, comparing two prompts at 50% accuracy, unpaired, two-sided, 80% power needs about 4,360 per arm for a 3-point gap, four times the table. For two independent arms at 2% against 4% (two-sided), about 1,140 per arm. The rule of thumb is an order of magnitude, not a design.</p>",
          "rubric": [
            { "pts": 1, "item": "753" },
            { "pts": 1.5, "item": "About 390" },
            { "pts": 1.5, "item": "Explains dependence on base rate, power and pairing, with a comparison number" }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for the evaluation and monitoring pipeline of answer faithfulness and QBank-explanation correctness: requirements (what must be measured, SLOs), data, architecture, evaluation of the evaluator (offline and online), cost (per week or per student), risks, monitoring.",
          "hints": [ "Use (a) and (b) to size the sets and audits; the judge's own error rate must appear somewhere." ],
          "solution": "<p><strong>Requirements.</strong> Measure, per slice (topic, calculation or conceptual, language), the unfaithful-claim rate and the explanation-correctness rate; detect a doubling of the unfaithful rate within one week; gate every prompt, model, retrieval or judge change with a paired offline comparison. SLOs: unfaithful answers at most 2% production-weighted; numerical correctness at least 98%; evaluation results available within 24 hours of a change.</p><p><strong>Data.</strong> Offline: a fixed, versioned set of 600 questions stratified by slice (at least 150 calculation items with recomputed answers), plus a hard set of known failure types and an out-of-scope set; refreshed each term with new items written after the current model's release. Labels by two tutors with an agreement check on 100 items. Online: a 1.5% random audit sample (about 750 answers per week) labelled by the judge, and 100 per week by tutors.</p><p><strong>Architecture.</strong> Logging of question, retrieved passage ids and versions, answer, model, prompt and sampling settings. Exact checks (citation existence, span match, numerical recompute). Claim-level judge (decompose, classify each claim against cited passages) with a pinned model and prompt. A dashboard by slice; a release job that runs both versions on the same items and reports paired differences with bootstrap intervals.</p><p><strong>Evaluation of the evaluator.</strong> Judge confusion matrix against tutor labels, per slice and per generating model, recomputed monthly and whenever judge or generator changes; repeat-run agreement; correlation of judge scores with tutor escalations; Simpson check that every reported aggregate is production-weighted. Online: compare judge-flagged rates with tutor-flagged rates on the overlapping 100 items each week.</p><p><strong>Cost.</strong> Judge on 750 answers per week at about USD 0.0165 each, about USD 12 per week; tutor review 100 answers at about 2 minutes, about 3.3 hours per week; offline gate runs of 600 items per change, a few dollars each. Per student the evaluation cost is negligible next to tutor time, which is the binding budget.</p><p><strong>Risks.</strong> Judge drift after a provider update; self-preference if judge and generator share a family; criteria drift as tutors refine the rubric (version it); slice mix changing with the exam calendar (re-weight); privacy of logged questions (anonymise, restrict access, retention limits); evaluation set leaking into prompts or few-shot examples.</p><p><strong>Monitoring.</strong> Weekly unfaithful rate per slice with control limits from the binomial error in (b): on 750 audits, warn above about 2.9% (one-sided 5% limit, about 95% power against a true 4%) and page above about 3.5% (three standard errors); judge-versus-tutor agreement trend; topic drift of incoming questions; correctness on recomputable items daily; latency and cost of the evaluation jobs themselves.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Requirements: per-slice metrics, detection target, release gating, SLOs" },
            { "pts": 1, "item": "Data: stratified versioned sets, double labelling, refresh after model release" },
            { "pts": 1, "item": "Architecture: logging, exact checks, claim-level judge, paired release job" },
            { "pts": 1.5, "item": "Evaluation of the evaluator: judge confusion matrix per slice and generator, repeat agreement, production weighting" },
            { "pts": 1, "item": "Cost estimate including tutor time" },
            { "pts": 1, "item": "Risks: judge drift, self-preference, criteria drift, mix shift, privacy" },
            { "pts": 1, "item": "Monitoring with an alert threshold derived from (b)" }
          ]
        }
      ],
      "takeaway": "Report slice-level and production-weighted numbers from paired evaluations, size audits from the base rate and the change you must detect, and treat the judge as a component whose error rate is monitored like everything else."
    }
  ]
});
