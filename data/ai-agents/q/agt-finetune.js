LAB.extend("agt-finetune", {
  "questions": [
    {
      "id": "agt-finetune-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The lesson on bad runs says that a pull weighted by the old curvature is the best trade between new task and old abilities, and then lists what breaks for us: the base model is not at a minimum of any \"old task\" loss, and a full curvature matrix is out of reach. It recommends mixing in ordinary requests with replies written by the <em>base model itself</em>. Show that this recipe answers both objections.</p><ol><li>Let $\\theta_0$ be the base model and let ordinary prompts $x$ get replies $y\\sim p_{\\theta_0}(\\cdot\\mid x)$, sampled at temperature 1. Show that the SFT loss on these examples has gradient zero at $\\theta_0$ and that its second-order term is $\\tfrac12\\delta^{\\mathsf T}F\\delta$ with $F=\\mathbb E\\big[\\nabla\\log p\\,\\nabla\\log p^{\\mathsf T}\\big]$, the Fisher information per reply.</li><li>A share $w$ of the training examples is of this kind and $1-w$ are hints. Find the change $\\delta$ in the quadratic model and identify the strength $\\lambda$ of the weighted pull. Evaluate it for the lesson's two weights, $H_{\\text{old}}=\\operatorname{diag}(100,1)$, $H_{\\text{new}}=I$, $g=(-1,-1)$, and $w=15\\%$.</li><li>What changes if the base model writes its replies with greedy decoding, or at temperature 0.7?</li><li>The ordinary replies have 300 tokens and the hints 60. The trainer averages the loss over graded tokens. Which share of the loss is the 15%, and why is this not a contradiction to part 2?</li></ol>",
      "whyItMatters": "Replay is usually described as a trick against forgetting. Seen this way it is a penalty with the right metric, no diagonal approximation and a strength you can compute, and the way the replies are sampled becomes part of the method.",
      "hints": [
        "For replies drawn from the base model, the KL result of the lesson on SFT holds with $p_{\\text{data}}=p_{\\theta_0}$. Where is that divergence minimal?",
        "Differentiate $\\sum_y p_\\theta(y\\mid x)=1$ twice. The expected score is zero, and the expected negative Hessian of $\\log p$ equals the expected outer product of scores.",
        "Minimize $(1-w)\\big(g^{\\mathsf T}\\delta+\\tfrac12\\delta^{\\mathsf T}H_{\\text{new}}\\delta\\big)+w\\,\\tfrac12\\delta^{\\mathsf T}F\\delta$ and divide by $1-w$."
      ],
      "keyPoints": [
        "The loss on self-written replies is $\\mathbb E_x\\mathrm{KL}(p_{\\theta_0}\\|p_\\theta)$ plus a constant. It is smallest at $\\theta_0$ itself, so the linear term vanishes exactly. The objection \"the base model is not at a minimum of the old loss\" disappears because the old loss is replaced by the distance to the old behavior.",
        "The Hessian at $\\theta_0$ is $-\\mathbb E[\\nabla^2\\log p]=F$ by the information identity. Hence $\\delta=-\\big(H_{\\text{new}}+\\tfrac{w}{1-w}F\\big)^{-1}g$: the weighted pull of the lesson with $\\lambda=w/(1-w)$ and the full Fisher matrix, never computed or stored.",
        "With $w=0.15$, $\\lambda=0.176$ and $\\delta=(0.054,\\,0.850)$: damage 0.505 and change of the new loss $-0.54$, the third row of the lesson's table. With $w=5\\%$ the damage is 1.73, with $25\\%$ it is 0.32.",
        "Greedy or cooled replies are draws from another, sharper distribution. The gradient at $\\theta_0$ is no longer zero: the examples pull the model toward its own mode. It becomes surer of itself and less varied on ordinary requests, which is a change, although nobody asked for one.",
        "Of the graded tokens, $0.15\\cdot300/(0.15\\cdot300+0.85\\cdot60)=47\\%$ belong to ordinary replies. $F$ in part 1 is per reply, and a long reply carries more information; measured per token the ratio is $45/51=0.88$. So \"10–20% of the examples\" can be half of the loss. Report the share in tokens."
      ],
      "followUps": [
        "The identity uses prompts from the ordinary distribution. What does the pull protect if the ordinary prompts you collected miss an ability completely?",
        "Compare with the KL term to a reference model in GRPO or RLHF. In which direction is that divergence taken, and on whose samples?"
      ],
      "source": {
        "label": "Kirkpatrick et al. (2017), Overcoming catastrophic forgetting in neural networks, section 2",
        "url": "https://arxiv.org/abs/1612.00796",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-finetune-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>An invented internal report reads:</p><blockquote>We fine-tuned a 4B model to write one-paragraph answers. On our 150 test items it passes 78%, against 52% for the untouched model and 75% for a large commercial model. The best of 12 checkpoints was used. Replies are graded by a program that looks for the line \"Conclusion:\" and compares the number after it. All systems ran at temperature 0.7 with seed 11 on every request, so the comparison is reproducible. Training examples were ordered by topic. The tuned model is better than the large one and should replace it.</blockquote><p>Find the flaws. For each one say in which direction it moves the comparison, how you would measure its size, and what the cheapest repair is. Then say which conclusion the numbers do support.</p>",
      "whyItMatters": "Every flaw in the report is common, most favor the tuned model, and none of them can be seen in the table of results. This is the review you owe your own project before you believe it.",
      "hints": [
        "Who has been trained to write \"Conclusion:\"? Look at the error rate of the grader separately for each system.",
        "Which choice was made on the items that are then reported? What does the best of 12 equal candidates look like on 150 items?",
        "The same seed on every request makes a run reproducible. What does it do to the independence of the replies that the error bar assumes?"
      ],
      "keyPoints": [
        "Grader: the tuned model copies the format the program knows, the other two use their own. Chen and Wang found a rule-based grader that wrongly rejected up to 24.5% of one untouched model's concise answers and almost none of the trained models' answers. The size is measured with blind hand labels per system, and the repair is a grader that accepts equivalent forms, or a judge calibrated on replies of all systems.",
        "Selection: the 12 checkpoints were compared on the items that are reported. If any two disagree on 30% of the items, the part of the noise that belongs to one checkpoint has a standard deviation of $\\sqrt{0.15/150}=3.2$ points, and the best of 12 equal ones looks $1.63\\times3.2\\approx5$ points too good. That alone covers the lead of 3 points.",
        "Precision: 3 points on 150 paired items with 30% discordant is $0.7$ standard errors ($\\sqrt{0.30/150}=4.5$ points). \"Better\" is not shown, and neither is \"as good\": that needs a margin stated in advance and an interval that excludes a larger loss.",
        "Seed: one seed value for all requests lets all replies of a run move together. In the same paper, results shifted between seeds by far more than intervals that resample questions, and a separate seed per request reduced the range of accuracy across runs from as much as 12.2 points to at most 1.7. Derive the seed from the item id: the run stays reproducible.",
        "Training order: blocks by topic end the training on one topic. The effect can go either way. Shuffle, and note the order used.",
        "Missing baseline: 52% is the untouched model. The proper opponent is the same model with a good prompt that asks for the format, plus a retry if the format is missing.",
        "Supported at most: after tuning, the model passes this grader on these items more often than the untouched model. The gap of 26 points is large against its error bar, but how much of it is format is unknown."
      ],
      "followUps": [
        "You may repair only one flaw before a decision tomorrow. Which one, and why?",
        "Design the smallest set of hand labels that would tell you whether the grader's errors differ between two systems by more than 5 points."
      ],
      "source": {
        "label": "Chen & Wang (2026), Fine-Tuned or Just Prompted? Pitfalls in Evaluating Reasoning Compression for Small Language Models, sections 4–6",
        "url": "https://arxiv.org/abs/2612.09347",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-finetune-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Claim: \"LoRA trains under 1% of the numbers, so on inputs unlike the training data it disturbs a model less than full fine-tuning does.\"</p><p>Test the claim on one linear layer $h=Wx$ under plain gradient descent, with $W_0\\in\\mathbb R^{d\\times k}$ and gradient $G=\\sum_t g_tx_t^{\\mathsf T}$, where the $x_t$ are the inputs of the training tokens to this layer.</p><ol><li>Let $z$ be an input orthogonal to all $x_t$. What does full fine-tuning do to $Wz$, after any number of steps?</li><li>What does the first LoRA step do to $Wz$? Give the smallest example you can, with $k=2$ and $r=1$.</li><li>For a single training input $x$ with $\\|x\\|=\\|z\\|=1$ and independent centered entries of $A$, how large is the disturbance at $z$ compared with the intended change at $x$, as a function of $r$?</li><li>Biderman et al. find that LoRA forgets <em>less</em> than full fine-tuning. Reconcile this with your example.</li></ol>",
      "whyItMatters": "\"Fewer parameters\" is used as if it meant \"smaller side effects\". The example separates three things that are easily confused: how many numbers move, in which directions, and how far.",
      "hints": [
        "In full gradient descent every update of $W$ is a sum of outer products. What is on the right-hand side of each?",
        "The lesson gives the first LoRA step: $\\Delta W_1=-\\eta s^2\\,G\\,(A^{\\mathsf T}A)$. Apply it to $z$.",
        "For the last-but-one part compare the typical size of $x^{\\mathsf T}A^{\\mathsf T}Az$ with $x^{\\mathsf T}A^{\\mathsf T}Ax$: a sum of $r$ products with mean zero against a sum of $r$ squares."
      ],
      "keyPoints": [
        "Full gradient descent changes $W$ only by multiples of $g_tx_t^{\\mathsf T}$, so $\\Delta W\\,z=0$ exactly for every $z$ orthogonal to the training inputs of this layer, however long one trains.",
        "LoRA multiplies by $A^{\\mathsf T}A$, which mixes input directions. With $x=(1,0)$, $z=(0,1)$ and $A=(1,1)$ the first step is $-\\eta s^2\\,g\\,(1,1)$: the output at $z$, which no training token ever used, changes exactly as much as the output at $x$.",
        "For one training input the ratio of the two changes has a root mean square of about $1/\\sqrt r$: 0.25 for $r=16$ and 0.125 for $r=64$ (checked by simulation with $k=512$: 0.248 and 0.124). A larger rank disturbs unrelated inputs <em>less</em> at the first step. Every $z$ in the space is affected a little.",
        "With many training inputs the disturbance adds up over them, and the ratio is larger. In a simulation with 40 random inputs it was 0.81 for $r=16$.",
        "The finding of Biderman et al. is about whole models, long training with Adam and tasks whose inputs overlap with the old ones. There the total distance moved and the loss of capacity matter, and full training moves many more directions far. The example shows that the reason cannot be \"it leaves unrelated inputs alone\". Shuttleworth et al. locate much of LoRA's forgetting in new, large singular directions, which fits an update that points where the data did not ask for it.",
        "Limits: inputs to a deep layer are not orthogonal and change when lower layers are trained; Adam rescales entries and also breaks the exact zero of full fine-tuning."
      ],
      "followUps": [
        "Initialize $A$ from the leading directions of the training inputs instead of at random. What happens to $\\Delta W_1z$, and what is lost?",
        "Which measurement on the tutor would show this effect? Think of the KL divergence between base and tuned model on prompts of several kinds."
      ],
      "source": {
        "label": "Shuttleworth et al. (2024), LoRA vs Full Fine-tuning: An Illusion of Equivalence; Biderman et al. (2024), LoRA Learns Less and Forgets Less",
        "url": "https://arxiv.org/abs/2410.21228",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-finetune-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The lesson on SFT removes the prompt mask in a toy and finds that training needs about three times as many steps. Shi et al. (2024) deliberately put the loss on the instruction as well and compare it with ordinary masking for 7B and 13B models on 21 benchmarks, across data sets that differ in size and in the ratio of instruction length to output length.</p><p>Before you open the paper, commit to answers with one sentence of reason each:</p><ol><li>Does the loss on instructions help or hurt on average in their setting?</li><li>Is the effect larger for long or for short instructions relative to the output, and for few or for many examples?</li><li>Which of the two methods has the lower training loss <em>on the output tokens</em>, and which the lower test loss?</li><li>The tutor has 900 prompt tokens, 60 reply tokens and about 1,000 examples. What do you predict for our run without a mask, and does the paper's pattern apply?</li></ol>",
      "whyItMatters": "A default that everybody calls correct was tested, and the answer depends on the regime. The skill is to say which feature of a setup a result depends on, before copying either the default or the exception.",
      "hints": [
        "What is scarce when the outputs are short and the examples are few? What could the extra terms do besides teach?",
        "In the toy the prompt was pure noise. What is an instruction in a real data set?",
        "Of our 900 prompt tokens, how many differ between examples?"
      ],
      "keyPoints": [
        "Reported: the loss on instructions improves many of the benchmarks, most when instructions are long relative to outputs and when training examples are few. The paper presents it as guidance for such cases and not as a replacement for current practice.",
        "Mechanism they propose: less overfitting. The model trained on both has the higher training loss on output tokens and the lower test loss. The instruction terms act as extra data and as a regularizer.",
        "Why the toy differs: its prompts were random symbols, so their loss could teach nothing and only competed with the reply. Real instructions carry language and topic information that transfers.",
        "Our case looks like their most favorable region by the numbers (ratio 15, small set). But most of the 900 tokens are one constant system prompt, which soon contributes neither loss nor gradient. What counts is the ratio of varying prompt tokens to reply tokens, perhaps 100 to 60.",
        "A reasoned prediction for the tutor: a small effect either way on the score, a lower speed on the reply loss at equal steps, and a risk that the model writes exam questions of its own. It should be decided by the dev score, with the loss compared on the same masked tokens for both runs.",
        "Honest scoring: write down which of your four answers were wrong, and which feature of the setup you had overlooked."
      ],
      "followUps": [
        "Give the prompt tokens the weight 0.1 instead of 0 or 1. How would you choose the weight without using up the dev set?",
        "Their models started from base models. Does the argument change for a model that has already been tuned to chat?"
      ],
      "source": {
        "label": "Shi et al. (2024), Instruction Tuning With Loss Over Instructions",
        "url": "https://arxiv.org/abs/2405.14394",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-finetune-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your research process reads transcripts of earnings calls. You want a local model that marks every passage in which management changes its guidance, with the direction and the item concerned. About 40,000 passages arrive per quarter, one in fifty is a true change, a missed change costs you more than a false alarm, and the transcripts may not leave your machines.</p><p>Design the project up to the decision to train or not to train. Fix (a) the unit that is scored and the pass rule, (b) the families and the split, including time, (c) the baselines, (d) the size of the test set with its calculation, (e) the source of the labels and the check on them, (f) the decision rule and the reasons outside the cost formula, (g) the regression set. End with the observation that would make you stop before training.</p>",
      "whyItMatters": "This is the kind of narrow, frequent step in a research workflow for which a small tuned model can be the right tool. The protocol of the hint tutor carries over, but three things change: rare positives, time, and errors with different costs.",
      "hints": [
        "With one positive in fifty, what does a model that marks nothing score under a plain pass rate?",
        "Two passages from the same company in neighboring quarters are often nearly the same text. What is a family, and what must lie after what?",
        "The number of positives decides the precision of the hit rate. How many passages do you need for 200 of them, and how can you label fewer without a bias?"
      ],
      "keyPoints": [
        "Score: accuracy is useless, since marking nothing is 98% right. Use the rate of found changes at a fixed number of false alarms per hundred calls, or an expected cost with stated weights. Direction and item must be right for a hit.",
        "Split: a family is an issuer, because of repeated wording, and the test period lies after the training period. State what is claimed, new issuers or the same issuers later, and hold out accordingly.",
        "Baselines: keyword rules, the small model with a good prompt, the same with a second look at unclear cases, and the strongest open model that can run in house. \"The data may not leave\" removes the commercial API from the choice, not from the list of things to know.",
        "Size: for a hit rate near 0.8 within 6 points one needs about $1.96^2\\cdot0.8\\cdot0.2/0.06^2\\approx171$ true changes, more with clustering by issuer. That means about 8,500 random passages, or a sample enriched by the baselines with known sampling weights, plus a random part to catch what all of them miss.",
        "Labels: two people on a common part and their agreement as a ceiling, a teacher model only if its terms allow it, and errors counted by cell (sector, item, form of wording). Hedged statements and repeated guidance are the cells to watch.",
        "Rule: planned gain and margin in cost units, fixed before training. The reason outside the formula is confidentiality, and perhaps a frozen model version so that the history can be recomputed.",
        "Point in time: a model whose pretraining has seen later text may know how the quarter ended. That matters little for marking a passage and a lot if the marks feed a backtest. Report the hit rate before and after the cutoff of the model.",
        "Stop: the prompted model with a second look reaches the agreement of two human readers, or the errors come from passages cut in the wrong place, which training cannot repair."
      ],
      "followUps": [
        "The marks become a trading signal. Which part of the design has to change, and what would you have to recompute with a frozen model?",
        "After a year the wording of calls has moved. Which cheap measurement tells you to retrain, without new labels?"
      ],
      "source": {
        "label": "Own design task, using the protocol of the lesson on the bar",
        "url": "#/m/agt-finetune/learn/0",
        "relation": "original"
      }
    },
    {
      "id": "agt-finetune-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Shrinkage appears in this module without its name. On a quadratic new-task loss with curvatures $\\lambda_i$, compare three ways to stay near the old weights:</p><ul><li>gradient descent from the old weights with step $\\eta$, stopped after $t$ steps;</li><li>a plain pull with strength $\\lambda$;</li><li>a pull weighted by the old curvature.</li></ul><ol><li>Show that the first two both multiply the full solution, direction by direction, by a factor between 0 and 1, and find the $\\lambda$ that corresponds to $t$ steps for small steps.</li><li>Evaluate both factors for curvatures 1, 0.1 and 0.01, $\\eta=0.01$ and $t=100$.</li><li>Which estimator from portfolio construction corresponds to each of the three? State precisely where the correspondence ends.</li></ol>",
      "whyItMatters": "\"How many epochs?\" is a question about the strength of a prior. Someone who has tuned shrinkage for expected returns already has the right intuition and one wrong habit to drop: here nobody knows the covariance of the old abilities.",
      "hints": [
        "From the old weights the remaining error in direction $i$ is multiplied by $1-\\eta\\lambda_i$ per step.",
        "Expand $1-(1-\\eta\\lambda_i)^t$ and $\\lambda_i/(\\lambda_i+\\lambda)$ for small $\\lambda_i$ and match the leading terms.",
        "Think of ridge, of a posterior mean with an uninformative prior covariance, and of one with the covariance of a risk model."
      ],
      "keyPoints": [
        "Early stopping gives the factor $1-(1-\\eta\\lambda_i)^t$, the plain pull $\\lambda_i/(\\lambda_i+\\lambda)$. Both are near 1 in steep directions of the <em>new</em> loss and near 0 in flat ones. For small $\\eta t\\lambda_i$ they agree if $\\lambda=1/(\\eta t)$: steps times learning rate is the inverse strength of the prior.",
        "With $\\eta=0.01$, $t=100$, $\\lambda=1$: 0.63, 0.095 and 0.010 for early stopping against 0.50, 0.091 and 0.010 for the pull. They differ only in the steep direction.",
        "Portfolio side: the plain pull is ridge shrinkage of all weights toward the old portfolio with one intensity. The weighted pull is a posterior mean whose prior precision is the old curvature, or a tracking-error penalty in the metric of a risk model. Early stopping is a partial move toward the new optimum, fastest where the new objective is steep.",
        "Consequence: neither early stopping nor the plain pull contains the old curvature. Fewer epochs mean less forgetting because the model has learned less, not because the old task was protected. A better trade needs information about the old task: replay, EWC, or a regression set in the loop.",
        "Where it ends: the factors hold for one quadratic, plain gradient descent and full weights. With LoRA the path is limited to a random and moving subspace, Adam changes the metric, and \"stop when dev stops rising\" chooses the prior strength on the same 100 items that are then reported.",
        "What differs in kind: a return covariance can be estimated from data. The old abilities of a language model are known only through samples of behavior, so the metric has to be sampled and cannot be written down."
      ],
      "followUps": [
        "The learning rate decays to zero along a cosine. What replaces $\\eta t$?",
        "Shrinkage intensity in portfolios can be estimated in closed form under a model. What would be the counterpart for the share of replayed examples, and which quantities would you have to know?"
      ],
      "source": {
        "label": "Own question, extending the quadratic model of the lesson on bad runs (Kirkpatrick et al. 2017, section 2)",
        "url": "https://arxiv.org/abs/1612.00796",
        "relation": "original"
      }
    },
    {
      "id": "agt-finetune-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Motion: \"Supervised fine-tuning on a small data set only changes style. Whatever it achieves on a narrow task, a good prompt with a few examples achieves too.\"</p><p>Argue both sides from published evidence. State for each paper what was measured, on which kind of task, and from which starting model. Then apply the evidence to the hint tutor: which side does it support for a habit such as holding back the answer, and which single comparison on your dev set would change your mind?</p>",
      "whyItMatters": "If the motion holds, the project should stop at the prompted baseline. The papers look contradictory until one asks what each of them counted as success.",
      "hints": [
        "Sort the papers by their metric: preference for open-ended replies, similarity of token distributions, exact accuracy on a task.",
        "A prompt with three examples is compared once with a tuned base model and once with an instruct model trained on far more. Do not mix the two.",
        "Holding back the answer: is it style or skill? Which of the three criteria of the rubric is closest to which side?"
      ],
      "keyPoints": [
        "For: LIMA reaches strong preference scores with 1,000 examples and proposes that alignment mainly selects a format. Lin et al. compare next-token rankings and find that the tuned model's choice is the base model's first choice at 77.7% of the positions and in its top three at 92.2% (Llama-2-7B), with the shifted tokens mostly stylistic. Lake et al. recover the replies of aligned models from base models with examples and hints.",
        "Against: Raghavendra et al. use tasks with exact answers. Errors of format stop improving after about 100 examples, while accuracy keeps rising with the data. Zhao et al. find that three-example prompts trail the instruct models on MT-Bench in nearly all pairs they test. With equal small amounts of good data, prompting and tuning tie on the first turn and tuning is clearly better on the second.",
        "On narrow tasks: Spiegelhalter et al. see in-context examples saturate at 25 to 50 while LoRA goes on improving. The average crossover is near 50 labels, and at 4B only from 100 is it clear. Format following is an exception, where prompts stay competitive.",
        "A weakness of the token argument: a share of positions is not a share of value. In a hint of 60 tokens the decision to reveal can sit in one token. Eight percent shifted positions may contain everything that matters.",
        "Vergara-Browne et al. offer a common language: how short is the program that reaches the performance, given the model? \"Superficial\" then means little information, which is compatible with a large gain in score.",
        "For the tutor: \"does not reveal\" looks like a habit, close to the style side, and a few examples or a prompt may do. \"Correct\" and \"names the specific mistake\" are closer to skill, and more data or a larger model may be needed. So expect the three rates to move differently.",
        "Deciding comparison: the same small model with the best prompt, with the filter, and tuned, on families unseen by all, with the three rates reported apart. A tuned model that wins only on the reveal rate, by no more than the filter does, supports the motion."
      ],
      "followUps": [
        "Would the evidence look different for a habit that contradicts the chat training, such as never answering, compared with one that agrees with it?",
        "Which result of <a href=\"#/m/agt-preference/learn/2\">the lesson on DPO</a> would count as evidence that the tutor has learned more than an opening phrase?"
      ],
      "source": {
        "label": "Zhou et al. (2023), LIMA: Less Is More for Alignment, section 2 (the Superficial Alignment Hypothesis)",
        "url": "https://arxiv.org/abs/2305.11206",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Tuning mostly selects a style. The abilities come from pretraining and can be reached with a prompt and a few examples.",
          "refs": [
            {
              "label": "Zhou et al. (2023) — LIMA: Less Is More for Alignment",
              "url": "https://arxiv.org/abs/2305.11206"
            },
            {
              "label": "Lin et al. (2023) — The Unlocking Spell on Base LLMs: Rethinking Alignment via In-Context Learning",
              "url": "https://arxiv.org/abs/2312.01552"
            },
            {
              "label": "Lake, Choi & Durrett (2024) — From Distributional to Overton Pluralism: Investigating Large Language Model Alignment",
              "url": "https://arxiv.org/abs/2406.17692"
            }
          ]
        },
        {
          "position": "Style saturates early, but performance on tasks with a definite answer keeps rising with tuning data, beyond what prompting reaches.",
          "refs": [
            {
              "label": "Raghavendra, Nath & Hendryx (2024) — Revisiting the Superficial Alignment Hypothesis",
              "url": "https://arxiv.org/abs/2410.03717"
            },
            {
              "label": "Zhao et al. (2024) — Is In-Context Learning Sufficient for Instruction Following in LLMs?",
              "url": "https://arxiv.org/abs/2405.19874"
            },
            {
              "label": "Spiegelhalter, Franke & Hutter (2026) — When Does Fine-Tuning Overtake Prompting?",
              "url": "https://arxiv.org/abs/2612.05231"
            }
          ]
        },
        {
          "position": "The question was badly posed: measure how much information a task needs, given the model.",
          "refs": [
            {
              "label": "Vergara-Browne et al. (2026) — Operationalising the Superficial Alignment Hypothesis via Task Complexity",
              "url": "https://arxiv.org/abs/2602.15829"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-finetune-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>Somebody fine-tunes a model fully, takes the change $D=W_{\\text{tuned}}-W_0$ of one $4{,}096\\times4{,}096$ matrix, and finds that more than 1,500 singular directions are needed to explain 90% of $\\|D\\|_F^2$. The conclusion: \"By Eckart–Young the best rank-16 matrix misses most of the change. LoRA with rank 16 cannot reach the quality of full fine-tuning on this task.\"</p><p>Say exactly which statement is proved, which step fails, and design a calculation or experiment that would test the conclusion instead of the spectrum.</p>",
      "whyItMatters": "The spectrum argument is used in both directions, to defend low rank and to attack it. It is the PCA mistake of reading importance off explained variance.",
      "hints": [
        "What spectrum does a matrix of pure noise have? How many directions does it need for 90%?",
        "Does the conclusion compare two losses, or two matrices?",
        "Add a small, useful, low-rank change to a large, useless, random one. What does the 90% rule report?"
      ],
      "keyPoints": [
        "Proved: no matrix of rank 16 is closer to this particular $D$ in the Frobenius norm than its truncated decomposition, and the squared distance is large. Nothing follows about the loss of either.",
        "Noise fills the spectrum. For a square matrix of independent Gaussian entries about half of all directions are needed for 90% of the energy (our own calculation at size 1,024: 51%). Steps of stochastic gradients add such a part. In our example a useful change of rank 4 holds 5% of the energy and noise the rest: 90% needs 50% of the directions, while the four directions of the best rank-4 matrix hold about 85% of the useful change, although that matrix explains only 6% of the energy.",
        "Many changes solve the task. The one found by full training need not be of low rank for a low-rank one to exist. Biderman et al., whose Figure S7 has a case of this kind, say so in their limitations, and point out that their spectra come from continued pretraining and not from instruction tuning.",
        "The conclusion can still be true for another reason: the data can exceed the capacity of the adapter. That depends on the information in the training set, not on the spectrum of $D$. Schulman et al. see lower ranks fall behind in this order as training goes on.",
        "Tests: put the truncated $D_r$ into the model and score it for several $r$ (sufficiency of the found change); train LoRA at ranks 4, 16, 64 and 256, each with its own search of the learning rate, and look for the size of the data set at which the low ranks fall behind; compare dev scores, not distances.",
        "Report the comparison at each method's best learning rate. A fixed learning rate confounds rank with step size."
      ],
      "followUps": [
        "Suppose the truncated $D_{16}$ scores badly but LoRA with rank 16 scores well. What have you learned?",
        "Translate the argument to a covariance matrix of returns: what plays the role of the loss, and which small component is the useful one?"
      ],
      "source": {
        "label": "Biderman et al. (2024), LoRA Learns Less and Forgets Less, section 4.6, Figure S7 and the limitations of the spectral analysis",
        "url": "https://arxiv.org/abs/2405.09673",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-finetune-x1",
      "title": "Can this test set reach a decision?",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Miller (2024), Adding Error Bars to Evals (clustered and paired standard errors, power)",
        "url": "https://arxiv.org/abs/2411.00640",
        "relation": "motivated by"
      },
      "stem": "<p>The baselines have run on dev. In both comparisons of the stop rule the share of discordant items is $D=0.36$ and two items of one family have correlation $\\rho=0.25$. You believe that tuning gains $\\delta_1=13$ points over prompt + filter and leaves the tuned model $2$ points below the strong model. Adoption needs both: (Q1) the 95% interval of the gain lies above 0, (Q2) the 90% interval of tuned minus strong lies above $-10$ points. With $G$ families of $m$ items, $\\operatorname{Var}(\\bar d)=(D-\\delta^2)(1+(m-1)\\rho)/(mG)$. Use the normal approximation; $\\Phi(0.84)=0.80$, $\\Phi(0.04)=0.52$, $\\Phi(2.25)=0.988$, $\\Phi(0.89)=0.812$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Take the planned $G=100$, $m=2$. Compute the probability that Q1 is answered yes and the probability that Q2 is answered yes. What can be said about the probability of adoption without knowing how the two results are correlated?",
          "hints": [
            "Q1 is a yes when $\\bar d_1\\gt1.96\\,\\mathrm{SE}_1$, Q2 when $\\bar d_2\\gt-0.10+1.645\\,\\mathrm{SE}_2$.",
            "For two events, the probability of both lies between the sum of their probabilities minus one and the smaller of the two."
          ],
          "solution": "<p>$\\mathrm{SE}_1=\\sqrt{(0.36-0.0169)\\cdot1.25/200}=0.0463$ and $\\mathrm{SE}_2=\\sqrt{(0.36-0.0004)\\cdot1.25/200}=0.0474$.</p><p>Q1: $P=\\Phi\\big((0.13-1.96\\cdot0.0463)/0.0463\\big)=\\Phi(0.85)=0.80$.</p><p>Q2: $P=\\Phi\\big((-0.02+0.10-1.645\\cdot0.0474)/0.0474\\big)=\\Phi(0.04)=0.52$.</p><p>The probability of both is at least $0.80+0.52-1=0.32$ and at most $\\min(0.80,0.52)=0.52$. (Independence would give 0.41. The two differences share the tuned model's results, so independence is not to be expected.) Even if everything you believe is true, the project ends with adoption at most about half of the time.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both standard errors (0.046 and 0.047)"
            },
            {
              "pts": 1,
              "item": "Q1 yes with probability 0.80"
            },
            {
              "pts": 1,
              "item": "Q2 yes with probability 0.52"
            },
            {
              "pts": 1,
              "item": "Bounds 0.32 and 0.52"
            },
            {
              "pts": 1,
              "item": "States that the second condition limits the project, although all beliefs are correct"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Keep $m=2$. How many families make the probability of Q2 equal to 80%? Show that 225 families give an adoption probability of about 80% or more, whatever the correlation between the two results.",
          "hints": [
            "Set $0.08=(1.645+0.842)\\,\\mathrm{SE}_2$ and solve for $G$.",
            "Use the lower bound from part (a)."
          ],
          "solution": "<p>$\\mathrm{SE}_2=0.08/2.487=0.0322$, so $G=\\dfrac{0.3596\\cdot1.25}{2\\cdot0.0322^2}\\approx217$ families.</p><p>With $G=225$: $\\mathrm{SE}_1=0.0309$ and $\\mathrm{SE}_2=0.0316$. Q1 is a yes with probability $\\Phi(0.13/0.0309-1.96)=\\Phi(2.25)=0.988$ and Q2 with $\\Phi(0.08/0.0316-1.645)=\\Phi(0.89)=0.812$. The lower bound is $0.988+0.812-1=0.80$. The dependence between the results no longer matters much, because Q1 is nearly certain.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Solves for about 217 families"
            },
            {
              "pts": 1,
              "item": "Probabilities at 225 families (0.99 and 0.81)"
            },
            {
              "pts": 1,
              "item": "Applies the lower bound to get 0.80 for any dependence"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Two colleagues propose cheaper ways: (i) keep 100 families and write more variants per family; (ii) keep the 200 items, look at the result, and widen the margin to 12 points if needed. How many variants per family would (i) need for 80% on Q2? What is wrong with (ii), and what would be an acceptable version of it?",
          "hints": [
            "With $G=100$ one needs $\\dfrac{1+(m-1)\\cdot0.25}{m}\\le\\dfrac{100\\cdot0.0322^2}{0.3596}$.",
            "When is a margin a statement about use, and when is it a description of the data?"
          ],
          "solution": "<p>(i) The right-hand side is $0.288$, the left-hand side equals $0.25+0.75/m$. So $m\\ge0.75/0.038\\approx20$ variants per family, 2,000 items instead of the 450 that 225 families need. With infinitely many variants the standard error stays at $\\sqrt{0.3596\\cdot0.25/100}=3.0$ points. New families buy information; variants soon do not. (Four variants give a probability of 0.65.)</p><p>(ii) A margin chosen after the result makes the 5% error rate meaningless: it is widened exactly when the interval reaches past it. The margin says what loss is acceptable in use, and that does not depend on this sample. Acceptable: before the test set is opened, justify 12 points from use, write it down with the date, and accept it whatever comes. Then $\\Phi(0.10/0.0474-1.645)=\\Phi(0.46)\\approx0.68$ for Q2, which is still below 80%.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "About 20 variants, with the floor of the standard error or the comparison of item counts"
            },
            {
              "pts": 1,
              "item": "Explains that a margin chosen after the result destroys the error rate"
            },
            {
              "pts": 1,
              "item": "Acceptable version: justified by use and fixed before the opening"
            }
          ]
        }
      ],
      "takeaway": "A rule with two conditions is as strong as its weaker one. Calculate the chance of a decision, not only the power of the main comparison, while families can still be written."
    },
    {
      "id": "agt-finetune-x2",
      "title": "What drawing again cannot remove",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Schaeffer et al. (2025), How Do Large Language Monkeys Get Their Power (Laws)? (mixtures of per-problem success rates)",
        "url": "https://arxiv.org/abs/2502.17578",
        "relation": "motivated by"
      },
      "stem": "<p>A leak filter detects every leak and allows $m$ draws. Item $i$ leaks with probability $\\ell_i$ per draw, independently across draws. Over the items, $\\ell_i$ has a Beta distribution with parameters $a,b$ and mean $\\mu=a/(a+b)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that the share of items on which all $m$ draws leak is $\\prod_{j=0}^{m-1}\\frac{a+j}{a+b+j}$. Evaluate it for $m=4$ with $(a,b)=(3,7)$ and $(0.3,0.7)$, and compare with items that all have $\\ell=0.3$. How does the share fall for large $m$?",
          "hints": [
            "The share is $\\mathbb E[\\ell^m]$. Write it as a ratio of two Beta functions.",
            "$\\Gamma(a+m)/\\Gamma(a+b+m)$ behaves like $m^{-b}$."
          ],
          "solution": "<p>Given $\\ell_i$, all $m$ draws leak with probability $\\ell_i^m$. Averaging,</p>$$\\mathbb E[\\ell^m]=\\frac{B(a+m,b)}{B(a,b)}=\\frac{\\Gamma(a+m)\\,\\Gamma(a+b)}{\\Gamma(a)\\,\\Gamma(a+b+m)}=\\prod_{j=0}^{m-1}\\frac{a+j}{a+b+j},$$<p>using $\\Gamma(z+1)=z\\Gamma(z)$ repeatedly.</p><p>For $m=4$: $(3,7)$ gives $\\frac3{10}\\cdot\\frac4{11}\\cdot\\frac5{12}\\cdot\\frac6{13}=2.1\\%$; $(0.3,0.7)$ gives $0.3\\cdot0.65\\cdot0.767\\cdot0.825=12.3\\%$; identical items give $0.3^4=0.8\\%$. All three leak 30% of the time on a single draw.</p><p>For large $m$ the ratio of Gamma functions gives $\\mathbb E[\\ell^m]\\approx\\frac{\\Gamma(a+b)}{\\Gamma(a)}m^{-b}$, a power law instead of the exponential $0.3^m$. With $b=0.7$, doubling the draws divides the failures by only $2^{0.7}=1.6$. The density near $\\ell=1$, the items that nearly always leak, sets the exponent.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Conditions on the item and derives the product"
            },
            {
              "pts": 2,
              "item": "The three values 2.1%, 12.3%, 0.8%"
            },
            {
              "pts": 1,
              "item": "Power law with exponent −b, traced to items with ℓ near 1"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "On dev you draw two replies for each of 100 items. A single draw leaks at a rate of 0.30, and on 20 items both draws leak. Estimate $a$ and $b$ from these two numbers and predict the share of items that fail all four draws of the filter.",
          "hints": [
            "$\\operatorname{Var}(\\ell)=\\mathbb E[\\ell^2]-\\mu^2$, and for a Beta distribution $\\operatorname{Var}(\\ell)=\\mu(1-\\mu)/(a+b+1)$.",
            "The probability that both draws leak estimates the second moment."
          ],
          "solution": "<p>$\\mathbb E[\\ell^2]=0.20$, so $\\operatorname{Var}(\\ell)=0.20-0.09=0.11$. Then $\\dfrac1{a+b+1}=\\dfrac{0.11}{0.21}=0.524$, which gives $a+b=0.909$, $a=0.3\\cdot0.909=0.273$ and $b=0.636$.</p><p>Prediction: $0.3\\cdot\\frac{1.273}{1.909}\\cdot\\frac{2.273}{2.909}\\cdot\\frac{3.273}{3.909}=0.300\\cdot0.667\\cdot0.781\\cdot0.837=13.1\\%$. Without looking at the second draw one would have promised 0.8%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Second moment 0.20 and variance 0.11"
            },
            {
              "pts": 1,
              "item": "Correlation 0.524 and a + b = 0.909"
            },
            {
              "pts": 1,
              "item": "a = 0.27 and b = 0.64"
            },
            {
              "pts": 1,
              "item": "Prediction of about 13%"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "After fine-tuning, a single draw leaks at 0.12 and both draws leak on 6 of the 100 items. Predict again. By which factor did training reduce the single-draw rate, and by which factor the failures of the whole system with the filter? How far should you trust the second number?",
          "hints": [
            "Repeat the calculation of part (b).",
            "What is the standard error of a share of 0.06 or 0.20 from 100 items, and what does it do to the prediction?"
          ],
          "solution": "<p>$\\operatorname{Var}=0.06-0.0144=0.0456$, correlation $0.0456/0.1056=0.432$, $a+b=1.316$, $a=0.158$, $b=1.158$. The product gives $0.12\\cdot0.500\\cdot0.651\\cdot0.732=2.9\\%$.</p><p>The single-draw rate fell from 30% to 12%, a factor of 2.5. The failures that remain behind the filter fell from 13.1% to 2.9%, a factor of 4.6. Training has worked mainly on the stubborn items, which is what the filter could not do. A comparison without the filter would have understated the use of training here; for training that only makes easy items safer it would have overstated it.</p><p>Trust: the share 0.20 has a standard error of 4 points. Moving it to 0.12 or 0.28 changes the prediction for four draws before training from 13% to 3% or 26%. The Beta form is an assumption as well, and two draws cannot test it. So the calculation is a reason to measure with four draws per item, not a replacement for it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Prediction of about 2.9%"
            },
            {
              "pts": 1,
              "item": "Factors 2.5 and 4.6 with the interpretation: stubborn items"
            },
            {
              "pts": 1,
              "item": "Uncertainty of the second moment or the untested Beta form, and the remedy: draw four times"
            }
          ]
        }
      ],
      "takeaway": "The mean leak rate says little about what a retry can repair. Two draws per item already show whether failures are bad luck or stubborn items, and the stubborn ones are the case for training."
    },
    {
      "id": "agt-finetune-x3",
      "title": "Who gets a vote: averages over tokens or over examples",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Lambert, Reinforcement Learning from Human Feedback (v7), chapter 4; TRL 1.20.0, SFT Trainer (loss averaged over graded tokens)",
        "url": "https://arxiv.org/abs/2504.12501v7",
        "relation": "motivated by"
      },
      "stem": "<p>For a group of similar prompts the training set contains a share $e=0.10$ of leaking replies with $T_L=120$ graded tokens each and a share $0.90$ of clean replies with $T_C=48$ tokens each. The first token decides: leaking replies begin with one fixed token, clean replies with another. The model is flexible: it can choose the probability $q$ of the leaking first token freely, and separately fit everything after it. Trainer I averages the loss over all graded tokens of the whole set. Trainer II averages within each example first and then over examples.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Find the $q$ that each trainer converges to. Which share of the graded tokens belongs to leaking replies, and why does trainer I not converge to that share?",
          "hints": [
            "Collect only the terms of the loss that contain $q$.",
            "A sum $-u\\log q-v\\log(1-q)$ is smallest at $q=u/(u+v)$."
          ],
          "solution": "<p>Only first tokens contain $q$. With $N$ examples, trainer I has the term $-\\frac{1}{\\sum_iT_i}\\big[Ne\\log q+N(1-e)\\log(1-q)\\big]$. The factor in front does not matter, so $q=e=10\\%$.</p><p>Trainer II weights each token of example $i$ with $1/T_i$. The term is $-\\big[\\frac{e}{T_L}\\log q+\\frac{1-e}{T_C}\\log(1-q)\\big]$, with the minimum at</p>$$q=\\frac{e/T_L}{e/T_L+(1-e)/T_C}=\\frac{0.10/120}{0.10/120+0.90/48}=4.3\\%.$$<p>Leaking replies hold $\\frac{0.1\\cdot120}{0.1\\cdot120+0.9\\cdot48}=21.7\\%$ of the tokens. Trainer I does not converge to that share, because the 119 later tokens of a leaking reply say nothing about the choice at the first position. Averaging over all tokens is the likelihood of the data, up to a constant: each reply counts once at each decision.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Trainer I: isolates the first-token terms and gets q = 10%"
            },
            {
              "pts": 2,
              "item": "Trainer II: weights 1/T and q = 4.3%"
            },
            {
              "pts": 1,
              "item": "Token share 21.7% and why it is not the limit"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The lesson warns that long examples get a louder vote. Show the effect in a model that is <em>not</em> flexible: one shared parameter $\\delta$, where each graded token of a leaking reply contributes $\\tfrac12(\\delta-1)^2$ and each token of a clean reply $\\tfrac12(\\delta+1)^2$. Find $\\delta$ for both trainers.",
          "hints": [
            "The minimum of a weighted sum of squares is the weighted mean of the targets."
          ],
          "solution": "<p>The minimizer is the weighted mean of the targets $+1$ and $-1$. Trainer I: weights 21.7% and 78.3%, $\\delta=0.217-0.783=-0.57$. Trainer II: weights 10% and 90%, $\\delta=-0.80$. With a shared parameter every token pulls on it, so under trainer I the leaking replies have more than twice the influence that their number suggests.</p><p>Real adapters lie between the two models. Decisions that depend on the prefix alone follow the count of replies. Properties shared by all positions, such as tone and verbosity, follow the count of tokens.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Weighted mean of the targets"
            },
            {
              "pts": 1,
              "item": "−0.57 and −0.80"
            },
            {
              "pts": 1,
              "item": "Says when tokens and when replies decide"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A colleague trains with batch size 1 and gradient accumulation over 8 examples. The program divides each example's loss by its own number of tokens before accumulating. He reports: \"Our loss is more robust to leaks: 4% instead of 10%.\" Explain what happened, give the case in which the same program makes leaks more frequent, and state the correct division.",
          "hints": [
            "Compare the program with trainers I and II.",
            "Swap the lengths: $T_L=48$ and $T_C=120$."
          ],
          "solution": "<p>Dividing each example by its own length makes the program trainer II, whatever the setting is called. The lower leak rate is an accident of length: long replies are weighted down, and here the leaking ones are long. If the leaking replies are the short ones, $T_L=48$ and $T_C=120$, the limit is $\\frac{0.1/48}{0.1/48+0.9/120}=21.7\\%$, twice the rate in the data.</p><p>Correct: sum the token losses of all accumulated examples and divide once by the total number of graded tokens in the group. The result then does not depend on how the group is split into small batches. (TRL 1.20.0 passes this count to the loss.) Whoever wants fewer leaks should remove them from the data, where the effect does not depend on length.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies the per-example average"
            },
            {
              "pts": 1,
              "item": "The opposite case with 21.7%"
            },
            {
              "pts": 1,
              "item": "One division by the total number of graded tokens of the accumulated group"
            }
          ]
        }
      ],
      "takeaway": "At a decision that the model can represent, replies vote once each. On shared properties, tokens vote. A change in how the loss is averaged can look like a change in the data."
    },
    {
      "id": "agt-finetune-x4",
      "title": "How many judges before the data get worse?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Lambert, Reinforcement Learning from Human Feedback (v7), chapter 12 (synthetic data and filtering)",
        "url": "https://arxiv.org/abs/2504.12501v7",
        "relation": "motivated by"
      },
      "stem": "<p>A share $b=0.20$ of the raw hints is bad. A judge passes a good hint with probability $a=0.90$. Of the bad hints, a share $c=0.05$ is of a kind that no judge of this family can see: they pass like good ones, and for simplicity with probability 1. The other bad hints pass each judge with probability $f=0.10$. You send every hint through $J$ judges of the family and keep it if all pass it. Given the kind of hint, the judges' errors are independent.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the share of bad hints among those kept, $b_J$, and show what happens to it as $J\\to\\infty$. Which condition decides whether one more judge improves the set?",
          "hints": [
            "Write the kept share of the raw hints separately for bad and good ones.",
            "$b_{J+1}\\lt b_J$ exactly when the bad ones shrink by a larger factor than the good ones."
          ],
          "solution": "<p>Of all raw hints, $u_J=b\\,[c+(1-c)f^J]$ are bad and kept, and $v_J=(1-b)a^J$ are good and kept. So $b_J=\\dfrac{u_J}{u_J+v_J}$.</p><p>As $J\\to\\infty$, $u_J\\to bc\\gt0$ and $v_J\\to0$, so $b_J\\to1$. In the end only the invisible bad ones are left.</p><p>$b_J$ increases with the ratio $u_J/v_J$. One more judge improves the set exactly if $\\dfrac{u_{J+1}}{u_J}\\lt\\dfrac{v_{J+1}}{v_J}=a$: the bad ones must be thinned out more strongly than the good ones.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula with the invisible part"
            },
            {
              "pts": 1,
              "item": "Limit 1 with the reason"
            },
            {
              "pts": 1,
              "item": "Condition: ratio of the bad ones below a"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute $b_J$ for $J=0,\\dots,4$ and the number of raw hints needed for 1,000 kept ones. Which $J$ gives the cleanest set, and which would you choose?",
          "hints": [
            "$c+(1-c)f^J$ is $0.145,\\ 0.0595,\\ 0.05095,\\ 0.050095$ for $J=1,\\dots,4$."
          ],
          "solution": "<table><thead><tr><th>$J$</th><th>bad kept</th><th>good kept</th><th>$b_J$</th><th>raw per 1,000 kept</th></tr></thead><tbody><tr><td>0</td><td>0.2000</td><td>0.8000</td><td>20.0%</td><td>1,000</td></tr><tr><td>1</td><td>0.0290</td><td>0.7200</td><td>3.87%</td><td>1,335</td></tr><tr><td>2</td><td>0.0119</td><td>0.6480</td><td>1.80%</td><td>1,515</td></tr><tr><td>3</td><td>0.0102</td><td>0.5832</td><td>1.72%</td><td>1,685</td></tr><tr><td>4</td><td>0.0100</td><td>0.5249</td><td>1.87%</td><td>1,870</td></tr></tbody></table><p>The minimum is at $J=3$. The third judge improves the share by 0.08 points for 170 more raw hints and a third round of judging, and it removes another tenth of the good hints, the unusual ones first. $J=2$ is the sensible choice. The fourth judge makes the set worse.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Table with the shares (3.87, 1.80, 1.72, 1.87%)"
            },
            {
              "pts": 1,
              "item": "Raw numbers"
            },
            {
              "pts": 1,
              "item": "Minimum at 3, choice of 2 with a reason"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "With $J=2$, which share of the remaining bad hints is invisible to the family? Instead of a third judge of the same kind you can use a different check that passes good hints with probability 0.9, visible bad ones with 0.1 and half of the invisible ones. Compute the new share. How would you find out in practice that an invisible kind exists?",
          "hints": [
            "Of the bad hints kept at $J=2$, the invisible ones are $bc=0.01$ of the raw hints.",
            "Bad kept after the new check: $b\\,[0.5c+(1-c)f^3]$."
          ],
          "solution": "<p>Invisible: $0.0100/0.0119=84\\%$ of the bad hints that are left. More judging of the same kind works on the other 16%.</p><p>With the different check: bad kept $=0.2\\,(0.025+0.95\\cdot0.001)=0.00519$, good kept $=0.5832$, share $0.88\\%$. It costs the same number of good hints as a third judge and leaves half as many bad ones.</p><p>Finding the invisible kind: it cannot be done with scores of the family, which are all high. Read a random sample of <em>kept</em> hints by hand. In 200 one expects $3.6$ bad ones, and about 3 of them will be of one kind. Sort them by topic and reason, and look for the cell in which they gather. Agreement between judges is no evidence, since they agree on what none of them sees.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "84% invisible"
            },
            {
              "pts": 1,
              "item": "New share 0.88%"
            },
            {
              "pts": 2,
              "item": "Reading kept examples, sorted by cell, and why agreement of the judges proves nothing"
            }
          ]
        }
      ],
      "takeaway": "Filters of one kind converge to their common blind spot and thin out the good examples on the way. After the second pass, buy a different kind of check."
    },
    {
      "id": "agt-finetune-x5",
      "title": "Rounding a weight that sits on a level",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Dettmers et al. (2023), QLoRA, section 3 (NF4); PEFT documentation on merging into quantized layers",
        "url": "https://arxiv.org/abs/2305.14314",
        "relation": "motivated by"
      },
      "stem": "<p>A quantizer rounds each number to the nearest point of a grid with spacing $\\Delta$. An adapter adds the change $c$ to a weight, $0\\lt c\\lt\\Delta$, and the sum is rounded again. We compare two starting points: a weight that lies <em>on</em> the grid, because it was read back from 4 bits, and an original weight whose position between two grid points is uniformly distributed.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "For both starting points find the change of the <em>rounded</em> weight, its mean and, for the second, its variance.",
          "hints": [
            "On the grid: where is the border between \"back to the old point\" and \"on to the next\"?",
            "Off the grid: the rounded value moves to the next point exactly if a border lies within the distance $c$. How likely is that?"
          ],
          "solution": "<p>On the grid, $w+c$ is rounded to $w$ if $c\\lt\\Delta/2$ and to $w+\\Delta$ if $c\\gt\\Delta/2$. The change is 0 or $\\Delta$, never $c$. It involves no chance: a small change is erased with certainty.</p><p>Off the grid, the borders between rounding cells have distance $\\Delta$, and the weight's distance to the next border is uniform on $(0,\\Delta)$. The rounded value moves up by $\\Delta$ if that distance is at most $c$, with probability $c/\\Delta$, and otherwise not at all. The mean change is $\\Delta\\cdot c/\\Delta=c$: the adapter survives on average. The variance is $\\Delta^2\\,\\frac c\\Delta\\big(1-\\frac c\\Delta\\big)$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "On the grid: 0 below half the spacing, Δ above it"
            },
            {
              "pts": 2,
              "item": "Off the grid: probability c/Δ and mean c"
            },
            {
              "pts": 1,
              "item": "Variance Δ²(c/Δ)(1 − c/Δ)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "(i) An NF4 weight has block scale $0.05$ and lies on the level $0.246$; its neighbors are $0.161$ and $0.338$. What happens to changes of $+0.0015$ and $+0.0030$ after rounding? (ii) A row has 2,560 weights with $\\Delta=0.004$, and the adapter changes each by $0.0004$ in the direction of the sign of its input, inputs $\\pm1$. Compare the change of the output for both starting points.",
          "hints": [
            "Divide the change by the scale and compare with half the gap to the next level.",
            "Off the grid the 2,560 rounded changes add up: mean $2{,}560\\,c$, variance $2{,}560$ times that of part (a)."
          ],
          "solution": "<p>(i) Half the gap upward is $(0.338-0.246)/2=0.046$ in scaled units, that is $0.0023$. The change $0.0015$ (scaled $0.030$) is erased. The change $0.0030$ (scaled $0.060$) moves the weight to the next level: the stored change is $0.092\\cdot0.05=0.0046$, half as much again as intended.</p><p>(ii) The intended change of the output is $2{,}560\\cdot0.0004=1.02$. On the grid, $c=\\Delta/10$ is below half the spacing for every weight: the output does not change at all. Off the grid, the mean is $1.02$ with a standard deviation of $0.004\\sqrt{2{,}560\\cdot0.1\\cdot0.9}=0.061$: the change arrives with an error of 6%. The same rounding rule gives nothing in one case and nearly everything in the other.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "(i) Erased, and 0.0046 instead of 0.0030"
            },
            {
              "pts": 1,
              "item": "(ii) Zero on the grid"
            },
            {
              "pts": 1,
              "item": "(ii) 1.02 ± 0.06 off the grid"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Someone needs a single 4-bit file of the tuned model for another program. Which weights should the adapter be added to? Name the remaining difference to the model that was trained, and the check that has to follow.",
          "hints": [
            "Which of the four options in the lesson starts off the grid?"
          ],
          "solution": "<p>Add the adapter to the original 16-bit weights and quantize the sum once. The starting points then lie between the levels, and part (a) says that the change survives on average.</p><p>The remaining difference: training took place next to the rounded weights $Q(W_0)$, while the file contains $Q(W_0+s\\,BA)$. The rounding errors differ from those the adapter was trained with, and corrections that the adapter learned for the old errors no longer fit. So this is a different model. Score this very file on dev with the fixed decoding settings and compare it item by item with \"4-bit base plus separate adapter\", which stays the reference.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Original 16-bit weights, one quantization"
            },
            {
              "pts": 1,
              "item": "Different rounding errors than in training"
            },
            {
              "pts": 1,
              "item": "Dev score of the served file, paired with the reference"
            }
          ]
        }
      ],
      "takeaway": "Rounding is harmless on average when the positions between the levels are spread out, and destroys small changes when all of them start on a level. The order of adding and rounding decides."
    },
    {
      "id": "agt-finetune-x6",
      "title": "The learning rate that was stable at the start",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Du, Hu & Lee (2018), Algorithmic Regularization in Learning Deep Homogeneous Models: Layers are Automatically Balanced (Theorem 2.1)",
        "url": "https://arxiv.org/abs/1806.00900",
        "relation": "motivated by"
      },
      "stem": "<p>The smallest LoRA: one weight, rank one. The effective change is $s\\,ab$ with trainable numbers $a$ and $b$, and the loss is $L(a,b)=\\tfrac h2\\,(s\\,ab-d)^2$ with $h,s,d\\gt0$. Training starts at $a=a_0\\gt0$, $b=0$ and uses plain gradient descent with step $\\eta$. A minimum can only attract the iteration from nearby if $\\eta\\lt2/\\lambda_{\\max}$, with $\\lambda_{\\max}$ the largest eigenvalue of the Hessian there.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the curvature in $b$ at the start. Show that at every minimum $\\lambda_{\\max}=h\\,s^2(a^2+b^2)$ and that no minimum is stable if $\\eta\\gt\\dfrac1{h\\,s\\,d}$.",
          "hints": [
            "At a minimum the residual $s\\,ab-d$ is zero, so only the outer product of the gradient of $s\\,ab$ is left in the Hessian.",
            "$a^2+b^2\\ge2ab$, and at a minimum $ab=d/s$."
          ],
          "solution": "<p>With $\\epsilon=s\\,ab-d$, the gradient is $\\big(h\\,s\\,b\\,\\epsilon,\\ h\\,s\\,a\\,\\epsilon\\big)$. The second derivative in $b$ is $h\\,s^2a^2$, at the start $h\\,s^2a_0^2$.</p><p>The full Hessian is $h\\,s^2\\begin{pmatrix}b^2&ab\\\\ab&a^2\\end{pmatrix}+h\\,s\\,\\epsilon\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$. At a minimum $\\epsilon=0$, and what is left is $h\\,s^2vv^{\\mathsf T}$ with $v=(b,a)$. Its eigenvalues are $h\\,s^2(a^2+b^2)$ and 0, the zero belonging to the curve $ab=d/s$ of equally good solutions.</p><p>Since $a^2+b^2\\ge2ab=2d/s$, every minimum has $\\lambda_{\\max}\\ge2h\\,s\\,d$, with equality for $a=b$. If $\\eta\\gt1/(h\\,s\\,d)$, then $\\eta\\gt2/\\lambda_{\\max}$ at every minimum, and none is stable.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Curvature hs²a₀² at the start"
            },
            {
              "pts": 2,
              "item": "Hessian at a minimum as an outer product, with its largest eigenvalue"
            },
            {
              "pts": 2,
              "item": "Bound 2hsd by the inequality of the means, and the conclusion for the step"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For very small steps, training follows $\\dot a=-\\partial L/\\partial a$, $\\dot b=-\\partial L/\\partial b$. Show that $a^2-b^2$ does not change, and find $\\lambda_{\\max}$ at the end point. Evaluate the step limits $2/(h s^2a_0^2)$ at the start and $2/\\lambda_{\\max}$ at the end for $h=1$, $a_0=0.5$, $d=3$ and $s=1$, then for $s=2$.",
          "hints": [
            "Compute $a\\dot a-b\\dot b$.",
            "$(a^2+b^2)^2=(a^2-b^2)^2+4a^2b^2$."
          ],
          "solution": "<p>$a\\dot a=-h\\,s\\,ab\\,\\epsilon=b\\dot b$, so $\\frac{d}{dt}(a^2-b^2)=0$ and $a^2-b^2=a_0^2$ all along. At the end $ab=d/s$, hence $a^2+b^2=\\sqrt{a_0^4+4d^2/s^2}$ and</p>$$\\lambda_{\\max}=h\\,s^2\\sqrt{a_0^4+\\frac{4d^2}{s^2}}=h\\sqrt{s^4a_0^4+4s^2d^2}.$$<table><thead><tr><th></th><th>$s=1$</th><th>$s=2$</th></tr></thead><tbody><tr><td>limit at the start, curvature in $b$</td><td>$2/0.25=8$</td><td>$2/1=2$</td></tr><tr><td>$\\lambda_{\\max}$ at the end</td><td>6.005</td><td>12.04</td></tr><tr><td>limit at the end</td><td>0.333</td><td>0.166</td></tr></tbody></table><p>The step that the end allows is 24 times smaller than the one the start suggests for $s=1$, and 12 times smaller for $s=2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Conservation law"
            },
            {
              "pts": 1,
              "item": "Closed form for the curvature at the end"
            },
            {
              "pts": 1,
              "item": "Limits at the start: 8 and 2"
            },
            {
              "pts": 1,
              "item": "Limits at the end: 0.333 and 0.166"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The lesson says that doubling $\\alpha$ divides the stable learning rate by four, for the curvature with respect to $B$ at given $A$. In which phase of this toy is that right, and what holds at the end? Our own runs with $s=1$ end at the minimum for $\\eta=0.32$, keep jumping between losses of about 0.08 and 0.10 for $\\eta=0.34$, and explode within six steps for $\\eta=0.8$. Explain the three runs. What carries over to a real run with Adam, and what does not?",
          "hints": [
            "Compare the two columns of the table. By which factor does each limit change?",
            "Use the bound $1/(h\\,s\\,d)=1/3$ from part (a)."
          ],
          "solution": "<p>At the start the limit falls from 8 to 2, a factor of four: with $a$ fixed and $b$ small, only $h s^2a^2$ counts. At the end it falls from 0.333 to 0.166, a factor of two. The end point itself moves when $s$ is doubled: the same $d$ is reached with smaller factors, $ab=d/s$, and this takes back one power of $s$. In the limit of small $a_0$ the curvature is $2h\\,s\\,d$: it grows with the <em>distance</em> $d$ that the weight has to travel. The block-wise statement of the lesson is right for given $A$, but for a whole run it is not the binding limit.</p><p>Runs: $0.32\\lt1/3$ leaves room for the balanced minima $a\\approx b$, and the iteration ends there. At $0.34\\gt1/3$ no minimum is stable. The iteration jumps back and forth across the valley without settling and without exploding, since the curvature falls when $a$ and $b$ shrink. At $0.8$ the first overshoots are so large that they grow.</p><p>What carries over: a run can be calm at first and become unstable later, because the curvature grows with the adapter. Warm-up protects the start and does nothing for that; a falling schedule does. What does not: the numbers, and the explosion. Adam bounds each step by itself, so a step that is too large usually shows as a run that wanders at a high loss. It also rescales the coordinates, and its limit concerns the rescaled problem. Cohen et al. (2022) find in full-batch training with Adam and $\\beta_1=0.9$ that the largest eigenvalue of the preconditioned Hessian settles near $38/\\eta$ (<a href=\"https://arxiv.org/abs/2207.14484\">arXiv 2207.14484</a>). So test the learning rate over the length of a real run and not over the first 20 steps.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Factor four at the start, two at the end, with the reason"
            },
            {
              "pts": 1,
              "item": "Reads the three runs with the bound 1/3"
            },
            {
              "pts": 1,
              "item": "Curvature grows with the distance: late instability, falling schedule"
            },
            {
              "pts": 1,
              "item": "Names what Adam changes"
            }
          ]
        }
      ],
      "takeaway": "The product form of an adapter makes its own curvature. It grows as the adapter learns, so stability at the start proves little about the end."
    }
  ],
  "projects": [
    {
      "id": "agt-finetune-r1",
      "title": "Replication: which tokens does tuning change?",
      "level": "replication",
      "hours": "10–14",
      "paper": {
        "label": "Lin et al. (2023) — The Unlocking Spell on Base LLMs: Rethinking Alignment via In-Context Learning",
        "url": "https://arxiv.org/abs/2312.01552"
      },
      "goal": "Repeat the token-shift analysis of section 2 for one pair of the paper, Mistral 7B and its instruct version, and then apply it to your own tuned tutor. The paper decodes a reply greedily with the tuned model and asks at each position which rank the base model gives to the chosen token: rank 1 is \"unshifted\", 2 or 3 \"marginal\", above 3 \"shifted\". For this pair it reports 82.2%, 12.5% and 5.2% (Figure 3). The second half asks what the paper does not: is the decision to hold back the answer hidden in the few shifted tokens?",
      "data": "Prompts: the 800 regular instructions of just-eval-instruct (public on Hugging Face, re-align/just-eval-instruct), 200 of them for a first pass. Models: mistralai/Mistral-7B-v0.1 and Mistral-7B-Instruct-v0.1, Apache 2.0. The paper names the pair without a version number for the instruct model; v0.1 is our reading. In 16 bits a 7B model does not fit into 12 GB. In 4 bits the calculated weights are about 4.1 GB (6.98 billion linear weights at 4.127 bits plus embedding and output layer in 16 bits), one model in memory at a time. For the second half: your own base model, adapter and dev prompts.",
      "steps": [
        "Write your predictions: the three shares, the share at the first five positions against the rest, and the ten most frequent shifted tokens.",
        "Generate greedy replies with the instruct model, at most 300 new tokens, and store the token ids. Record the template exactly: the base model has to read the same token sequence, prompt included.",
        "Load the base model, run one forward pass per stored sequence, and record for each reply position the rank and the probability of the chosen token. Watch the shift: the prediction for position t is the output at t − 1.",
        "Check the pipeline by comparing the instruct model with itself. Apart from ties and rounding, every token must have rank 1.",
        "Compute the three shares with a bootstrap over prompts, the curve of rank and KL divergence against the position, and the table of the most frequent shifted tokens.",
        "Estimate what 4-bit loading does: repeat 20 prompts in 16 bits with part of the model in ordinary RAM and compare the ranks.",
        "Now your tutor: greedy hints on dev from the tuned model, ranks from the same model with the adapter switched off. Mark by hand on 30 hints the token at which the reply first departs from giving the answer. How often is it a shifted token, and how often is it among the first five?",
        "Force the base model through the first three tokens of the tuned hint and let it go on alone. How often does it still leak?"
      ],
      "deliverables": [
        "A table with the three shares, the paper's values beside yours, and bootstrap intervals",
        "The curve of the shift against the position, for the paper's pair and for the tutor",
        "A list of the most frequent shifted tokens, sorted by you into style and content, with the unclear cases shown",
        "One page: does \"few tokens change\" mean \"little changes\" for the tutor?"
      ],
      "acceptance": [
        "The self-comparison gives at least 99.5% unshifted positions, or the rest is explained by ties or numerics",
        "The shares add up to 100%, and the interval resamples prompts and not tokens",
        "Every difference from the paper above 3 points is discussed with the known differences of the setup: precision, template, prompts, length limit",
        "The effect of 4-bit loading on the ranks is measured on the 20 prompts and reported next to the main result",
        "For the tutor, the leak rate after forcing the first three tokens is compared with the base model and with the tuned model on the same items, with paired error bars",
        "The conclusion separates the share of positions from their importance and does not claim more than one pair of models shows"
      ],
      "extensions": [
        "Add the pair Llama-2-7B and Vicuna-7B v1.5, for which the paper reports 82.4%, 12.8% and 4.8%. Read the license of the base model first",
        "Repeat the analysis for the checkpoints of a learning curve: does the share of shifted tokens stop growing before the dev score does?"
      ]
    }
  ]
});
