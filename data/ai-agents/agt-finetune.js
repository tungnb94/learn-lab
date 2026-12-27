LAB.module("ai-agents", {
  "id": "agt-finetune",
  "order": 10,
  "title": "Fine-tuning a small model properly: the bar, the loss, the data, the memory and the failures",
  "summary": "How to decide whether a small model should be fine-tuned, and how to do it so that the result can be believed: the baselines and the stop rule come before the training, then what the loss copies from the data, how to build the training set, LoRA and QLoRA on a 12 GB card, and failures that a good loss curve hides. One project runs through all five lessons, a tutor that gives a useful hint without giving the answer.",
  "sources": [
    {
      "label": "Lambert — Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), chapters 4 and 12, Appendix C",
      "url": "https://arxiv.org/abs/2504.12501v7"
    },
    {
      "label": "Zhou et al. (2023) — LIMA: Less Is More for Alignment",
      "url": "https://arxiv.org/abs/2305.11206"
    },
    {
      "label": "Hu et al. (2021) — LoRA: Low-Rank Adaptation of Large Language Models",
      "url": "https://arxiv.org/abs/2106.09685"
    },
    {
      "label": "Dettmers et al. (2023) — QLoRA: Efficient Finetuning of Quantized LLMs",
      "url": "https://arxiv.org/abs/2305.14314"
    },
    {
      "label": "Kirkpatrick et al. (2017) — Overcoming catastrophic forgetting in neural networks",
      "url": "https://arxiv.org/abs/1612.00796"
    },
    {
      "label": "Stanford CS336: Language Modeling from Scratch (spring 2026), lecture 15",
      "url": "https://cs336.stanford.edu/"
    },
    {
      "label": "TRL 1.20.0 documentation, SFT Trainer",
      "url": "https://huggingface.co/docs/trl/v1.20.0/en/sft_trainer"
    }
  ],
  "lessons": [
    {
      "id": "agt-finetune-1",
      "title": "The task, the baselines and the bar",
      "minutes": 90,
      "links": [
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), section 12.4 on rubrics",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "Miller (2024), Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations",
          "url": "https://arxiv.org/abs/2411.00640"
        },
        {
          "label": "On this site: judges, their biases and error bars",
          "url": "#/m/agt-evaluation/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The rubric is a conjunction.</strong> A hint passes when it is correct, useful <em>and</em> does not reveal the answer. An average over the three would reward vague replies, which never leak and never help.</li><li><strong>Four item sets with four jobs</strong>: training, dev (about 100 items, every choice), judge calibration (labeled by hand), test (about 100 families of 2 items, opened once). Families are split before variants are written; the other order lets nearly every test item have a sibling in training.</li><li><strong>The baselines that are easy to forget.</strong> Besides the untouched small model: the same model with a good prompt, the same with a leak filter that draws again, and a strong model. The filter turns a 30% leak rate into about 4% for 1.44 calls when leaks are bad luck, and does little on items that nearly always leak.</li><li><strong>Break-even</strong>, $N^\\star=F/(c_s-c_t)$: with short replies the fixed cost dominates, and in the worked example it takes about 603,000 calls.</li><li><strong>Power</strong>: with 30% discordant items and family correlation 0.3, the test finds a true gain of about 12 points with 80% power, and 5 points one time in five.</li><li><strong>The stop rule</strong>, written now: a gain over prompt + filter whose 95% interval excludes zero, a tie with the strong model within 10 points, and enough calls to pass break-even.</li></ul><h3>Predict before you read</h3><ol><li>A leak filter catches 90% of leaks. The model leaks on 30% of its draws. What share of the accepted replies still leaks, and how does your answer change if a quarter of the questions leak on nine draws out of ten?</li><li>Two systems disagree on 30% of 200 test items. How large must a true gain be before you would find it four times out of five?</li><li>The plan is for a gain of 12 points. Why is it a mistake to demand an <em>observed</em> gain of 12?</li></ol><h3>Leave with</h3><p>The decision to fine-tune is made by a comparison with the cheapest system that might do the job, on questions nobody has tuned on, under a rule written before the result exists.</p><h3>Equity-QR angle</h3><p>This is the protocol for a new signal: a naive benchmark, a held-out sample opened once, a hurdle that includes costs, and a power calculation that says whether the sample could ever show the effect. The family split plays the role of purging, since two versions of one question leak like overlapping return windows. The difference is in your favor: here you can write more test families, while nobody can order another twenty years of returns.</p>"
    },
    {
      "id": "agt-finetune-2",
      "title": "What supervised fine-tuning optimizes",
      "minutes": 90,
      "links": [
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), chapter 4",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "TRL 1.20.0 documentation, SFT Trainer",
          "url": "https://huggingface.co/docs/trl/v1.20.0/en/sft_trainer"
        },
        {
          "label": "Stanford CS336 (spring 2026), lecture 15: mid- and post-training, slides 1–30",
          "url": "https://github.com/stanford-cs336/lectures/blob/main/lecture_15.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>A chat is one string of tokens.</strong> The template writes the roles, the end-of-turn token and sometimes an empty reasoning block. The model must see the same rendering in training and in use, and nothing raises an error if it does not.</li><li><strong>Shift and mask.</strong> The output at position $t$ predicts token $t+1$, and the mask belongs to the target. With 900 prompt and 60 reply tokens, 94% of the loss terms sit on the prompt if nothing is masked. In TRL 1.20.0 the default depends on the shape of the data: completion only for prompt–completion rows, everything for a <code>messages</code> column.</li><li><strong>The end token</strong> has to be present, graded, and not cut off by the default maximum length of 1,024.</li><li><strong>The main result</strong>: cross-entropy is $\\mathbb E_x\\,\\mathrm{KL}(p_{\\text{data}}\\|p_\\theta)$ plus the entropy of the data. Perfect training gives a copy of the data, faults included, and the loss does not go to zero.</li><li><strong>The gradient</strong> in the logits is $p-y$. A token that is already predicted teaches nothing; a wrong label pulls as hard as an informative one.</li></ul><h3>Predict before you read</h3><ol><li>If 10% of the training hints give the answer away, how often does a perfectly trained model do so when sampled at temperature 1?</li><li>You leave the end token out of the loss. What does the training loss look like, and where does the fault show?</li><li>In one step against the gradient the logit of a wrong token goes down. Can its probability go up?</li></ol><h3>Leave with</h3><p>SFT fits the distribution of the replies you grade, token by token, on beginnings taken from the data. Most practical failures come from grading the wrong tokens, so print one example with its labels before every new setup.</p><h3>Equity-QR angle</h3><p>The loss is maximum likelihood, and the KL statement is the one you know for misspecified models: the fit converges to the member of the family closest to the data-generating distribution, whatever that distribution contains. The mask decides which part of the sample enters the likelihood, as conditioning on regressors does in a regression: you model returns given characteristics and spend no parameters on the characteristics. The analogy ends at decoding, because the fitted distribution is then sampled, and its rare bad outcomes reach a reader one at a time instead of averaging out in a portfolio.</p>"
    },
    {
      "id": "agt-finetune-3",
      "title": "The training set",
      "minutes": 90,
      "links": [
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), chapter 12 and section 4.2",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "Zhou et al. (2023), LIMA: Less Is More for Alignment, section 5",
          "url": "https://arxiv.org/abs/2305.11206"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The data are the specification.</strong> Whatever the examples have in common, length, tone, first words, becomes the rule.</li><li><strong>Bad labels.</strong> For an unrestricted model sampled at temperature 1, a share $e(x)$ of bad labels gives bad replies with probability $e(x)$. Greedy decoding gives 0 or 1, and it follows the most common next token, not the majority of replies: 70% good labels that all begin differently can lose to 30% bad ones that begin alike.</li><li><strong>Scattered against concentrated errors.</strong> The same error rate is mild when it is spread over all topics and learned for certain when it sits in one.</li><li><strong>What filtering does</strong>: it leaves $b'=bf/(bf+(1-b)a)$ bad examples, and it makes the set easier than the task. The log of rejects is how you notice.</li><li><strong>Near-duplicates</strong>: masking the numbers finds copies with new values. The same exercise in other words needs a family label or a person.</li><li><strong>LIMA's three ablations</strong> (varied prompts, filtered replies, more of the same source), and why 500 to 2,000 examples is only a starting guess.</li><li><strong>The learning curve</strong> on 125, 250, 500 and 1,000 nested examples, read as a slope per doubling and not as four points.</li></ul><h3>Predict before you read</h3><ol><li>Half of the raw questions are hard. The filter keeps 90% of the easy ones and 45% of the hard ones. What is the share of hard questions afterwards?</li><li>True pass rates rise from 40 to 52% over the four sizes. How often does the measured curve on 100 items rise at every step?</li><li>Would you rather have 5% wrong hints spread over all topics, or 5% that are all about option bounds?</li></ol><h3>Leave with</h3><p>Fill the empty cells, repair the bad ones, and only then add more. Keep what you throw away, since the clean set cannot show what is missing from it.</p><h3>Equity-QR angle</h3><p>A filtered training set is a data base with survivorship: every row is fine and the sample is wrong. The reject log is the list of delisted names. Concentrated label errors behave like a vendor field that is wrong for one sector, which a model learns as a sector effect, while random typing errors mostly add noise. The slope test is also familiar: with few noisy points one tests a trend, not the ranking of neighbors. What differs is that you can commission the missing data, so a thin cell is a purchase decision and not a limitation to be footnoted.</p>"
    },
    {
      "id": "agt-finetune-4",
      "title": "LoRA and QLoRA on a 12 GB card",
      "minutes": 120,
      "links": [
        {
          "label": "Hu et al. (2021), LoRA: Low-Rank Adaptation of Large Language Models, sections 4 and 7",
          "url": "https://arxiv.org/abs/2106.09685"
        },
        {
          "label": "Dettmers et al. (2023), QLoRA: Efficient Finetuning of Quantized LLMs, sections 2–4",
          "url": "https://arxiv.org/abs/2305.14314"
        },
        {
          "label": "Schulman et al. (2025), LoRA Without Regret",
          "url": "https://thinkingmachines.ai/blog/lora/"
        },
        {
          "label": "bitsandbytes documentation, installation",
          "url": "https://huggingface.co/docs/bitsandbytes/main/en/installation"
        },
        {
          "label": "PEFT documentation, LoRA",
          "url": "https://huggingface.co/docs/peft/main/en/conceptual_guides/lora"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>What low rank buys.</strong> LoRA trains $s\\,BA$ next to a frozen weight, $s=\\alpha/r$. For a $4{,}096\\times4{,}096$ matrix and $r=16$ that is 0.78% of the entries, so gradients and optimizer states almost disappear. The capacity to memorize a small training set does not.</li><li><strong>What Eckart–Young proves.</strong> The truncated SVD is the closest rank-$r$ matrix in the Frobenius norm. Closeness in that norm is not closeness in loss, and gradient descent on $A$ and $B$ is not promised to find it.</li><li><strong>The first step.</strong> At $B=0$ the gradient of $A$ vanishes and that of $B$ is $\\frac{\\alpha}{r}GA^\\top$. This explains why one factor must start at random, and how $\\alpha$ mixes with the learning rate.</li><li><strong>Where a \"4-bit\" model is not 4-bit.</strong> Linear layers take 4.127 bits per parameter with double quantization. Embedding and output layer stay in 16 bits, or in 32 if a default is left alone. An 8B model takes about 6 GB.</li><li><strong>Activations and checkpointing.</strong> In the calculated 4B example they are 6 GB without checkpointing and 0.4 GB with it, for one sequence of 1,024 tokens.</li><li><strong>Merging after 4-bit training.</strong> Adding a small adapter to weights that already lie on the 16 levels, then rounding again, can erase it.</li></ul><h3>Predict before you read</h3><ol><li>You double the rank from 16 to 32. By how many GB does the peak memory of a 4B model rise? And if you double the sequence length instead?</li><li>What happens if both $A$ and $B$ start at zero?</li><li>An adapter changes the weights by 2% of their size. You add it to the 4-bit weights and round to 4 bits again. How much of the change is left?</li></ol><h3>Leave with</h3><p>Memory is a sum of five terms that you can write down before the run. Three of them are fixed by the model and the formats, two grow with batch times length. Predict the differences between configurations, then measure them.</p><h3>Equity-QR angle</h3><p>The proof of Eckart–Young is the proof behind PCA, and it carries the same warning. The top components of a return covariance explain the most variance, and they need not be the ones that carry the premium; the directions that LoRA should keep are those that matter for the loss, not those with the largest singular values. The rounding trap has a cousin too: a small signal added to positions that are then rounded to lots disappears completely if the starting positions were exact lots, and survives on average if they were not.</p>"
    },
    {
      "id": "agt-finetune-5",
      "title": "When training goes wrong",
      "minutes": 110,
      "links": [
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), Appendix C.4 and section 15.4.3",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "Zhou et al. (2023), LIMA: Less Is More for Alignment, Appendix B",
          "url": "https://arxiv.org/abs/2305.11206"
        },
        {
          "label": "Kirkpatrick et al. (2017), Overcoming catastrophic forgetting in neural networks, section 2",
          "url": "https://arxiv.org/abs/1612.00796"
        },
        {
          "label": "Biderman et al. (2024), LoRA Learns Less and Forgets Less",
          "url": "https://arxiv.org/abs/2405.09673"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>Broken against not good enough</strong> (Lambert, C.4). A score that normally hardly moves and suddenly falls by 10 to 20 points means something is broken.</li><li><strong>Failures with an excellent training loss.</strong> In the toy runs, memorizing, a missing end token and forgetting all come with a training loss near zero. Only generated text and a regression set show them.</li><li><strong>Held-out loss against quality.</strong> In LIMA both rose together. The loss punishes confident disagreement without limit, while a reply is judged once. Choose checkpoints by the dev score.</li><li><strong>The stability limit.</strong> On a quadratic, gradient descent converges from every start if and only if $\\eta\\lt2/\\lambda_{\\max}$. With LoRA the curvature in $B$ grows with $(\\alpha/r)^2$.</li><li><strong>The pull toward the old weights.</strong> A plain L2 pull limits the damage and does not know which directions the old task needs. A pull weighted by the old curvature is the best trade in the quadratic model. EWC approximates it, and mixing in old examples does it directly.</li></ul><h3>Predict before you read</h3><ol><li>Your best run has training and held-out loss falling together to almost nothing. Name a serious failure that is still possible.</li><li>With $\\lambda_{\\max}=50$ and $\\eta=0.05$, how many steps does it take until the steepest part of the loss has grown by a factor of 100?</li><li>You train on 500 examples in which every hint is repeated until the length limit. Is the training loss higher or lower than with the clean set?</li></ol><h3>Leave with</h3><p>A loss curve answers one question: is the optimizer reducing the number it was given? Whether that number is the right one, whether replies end, and what was lost on the way each need a measurement of their own, and most of them take a few lines of code.</p><h3>Equity-QR angle</h3><p>A fine-tuned model is a strategy that was re-optimized on one regime. The held-out loss on the same task is the backtest, and it says nothing about the exposures that were given up. The regression set plays the role of the risk report. The two pulls are familiar as well: the plain one is ridge shrinkage toward old weights with the same penalty for every asset, the weighted one shrinks in the metric of a risk model. The difference is that in portfolio work you have an estimate of that matrix, and for a language model's old abilities you have only samples of behavior.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Pass rule for a hint",
      "formula": "\\text{score}=\\frac1n\\sum_i \\mathbf 1\\{\\text{correct}_i\\}\\,\\mathbf 1\\{\\text{useful}_i\\}\\,\\mathbf 1\\{\\text{no reveal}_i\\}",
      "note": "A conjunction, not an average: the vaguest reply never leaks and would collect two points out of three. Report the three rates beside the score."
    },
    {
      "term": "Leak filter that draws again",
      "formula": "P(\\text{leak}\\mid\\text{accepted})=\\frac{\\ell(1-r)}{A},\\quad A=\\ell(1-r)+(1-\\ell)(1-f),\\quad \\mathbb E[\\text{calls}]=\\frac1A",
      "note": "Leak rate ℓ, detection rate r, false alarm rate f, no limit on draws. 30%, 0.9 and 0.05 give 4.3% for 1.44 calls. Assumes that every item leaks with the same probability."
    },
    {
      "term": "Break-even volume",
      "formula": "N^\\star=\\frac{F}{c_s-c_t}",
      "note": "Fixed cost F, cost per call of the strong and the tuned model. The invented example gives about 603,000 calls. Against a baseline with the same price per call, only better quality pays."
    },
    {
      "term": "Smallest detectable gain",
      "formula": "\\delta=\\sqrt{\\frac{kD}{1+k}},\\quad k=\\frac{7.849\\,(1+(m-1)\\rho)}{mG}",
      "note": "Two-sided 5% test, 80% power, G families of m items, share D of discordant items, correlation ρ inside a family. G = 100, m = 2, D = 0.30, ρ = 0.3 gives 12 points."
    },
    {
      "term": "Decision rule",
      "formula": "\\text{CI}_{95}(\\text{tuned}-\\text{cheap})\\gt0,\\quad \\text{CI}_{90}(\\text{tuned}-\\text{strong})\\gt-10\\ \\text{points},\\quad N\\gt N^\\star",
      "note": "All three, one candidate chosen on dev, test opened once. A reason outside the cost formula can replace the third if it was written down in advance."
    },
    {
      "term": "What SFT minimizes",
      "formula": "\\mathcal L(\\theta)=\\mathbb E_x\\,\\mathrm{KL}\\big(p_{\\text{data}}\\,\\|\\,p_\\theta\\big)+\\mathbb E_x\\,H\\big(p_{\\text{data}}\\big)",
      "note": "The best reachable model copies the data, faults included. The floor of the loss is the entropy of the data, not zero."
    },
    {
      "term": "Gradient in the logits",
      "formula": "\\nabla_z\\big(-\\log p_c\\big)=p-y,\\qquad \\nabla^2_z=\\operatorname{diag}(p)-pp^{\\mathsf T}\\succeq0",
      "note": "A token that is already predicted teaches nothing. A wrong label pulls as hard as an informative one."
    },
    {
      "term": "Label mask",
      "formula": "\\text{share of loss terms on the prompt}=\\frac{900}{960}\\approx94\\%",
      "note": "Without a mask. In TRL 1.20.0, prompt–completion rows are graded on the completion only and a messages column on everything. The end token must be graded and must survive truncation at 1,024 tokens."
    },
    {
      "term": "Bad labels",
      "formula": "P(\\text{bad}\\mid x)=e(x)\\ \\text{at }T=1,\\qquad \\in\\{0,1\\}\\ \\text{with greedy decoding}",
      "note": "For an unrestricted model. Greedy decoding follows the most common next token, so 30% bad replies that all begin alike can beat 70% good ones that do not."
    },
    {
      "term": "What a filter leaves",
      "formula": "b'=\\frac{bf}{bf+(1-b)a},\\qquad K=bf+(1-b)a",
      "note": "Raw bad share b, pass rates a (good) and f (bad), kept share K. A cell with a low K shrinks in the final set, so compare the shares of the cells before and after."
    },
    {
      "term": "Slope of the learning curve",
      "formula": "\\hat s=\\frac{-1.5\\,s_0-0.5\\,s_1+0.5\\,s_2+1.5\\,s_3}{5},\\qquad \\mathrm{SE}\\approx1.7\\ \\text{points per doubling}",
      "note": "Scores at 125, 250, 500 and 1,000 nested examples on 100 dev items. Read the slope, not the ranking of neighbors."
    },
    {
      "term": "LoRA",
      "formula": "h=W_0x+s\\,BAx,\\quad s=\\frac{\\alpha}{r},\\qquad \\frac{\\partial L}{\\partial B}=s\\,GA^{\\mathsf T},\\quad \\frac{\\partial L}{\\partial A}=s\\,B^{\\mathsf T}G",
      "note": "B starts at zero, so only B moves in the first step. Change α/r or the learning rate, not both at once."
    },
    {
      "term": "Bits per weight with NF4",
      "formula": "4+\\frac{32}{64}=4.5,\\qquad 4+\\frac{8}{64}+\\frac{32}{64\\cdot256}=4.127",
      "note": "Without and with double quantization. Only the linear layers of the blocks: embedding and output layer stay in 16 bits, or in 32 if the data type is not set. An 8B model takes about 6 GB."
    },
    {
      "term": "Memory of a run",
      "formula": "M\\approx\\tfrac{4.127}{8}P_{\\text{lin}}+2P_{\\text{emb}}+8P_{\\text{lora}}+2\\,n_{\\text{blocks}}\\,b\\,T\\,d+b\\,M_{\\text{block}}",
      "note": "Bytes, with checkpointing and BF16 adapters. Batch b, length T, width d. Calculated, not measured: 3.3 GB for a 4B model at b = 1, T = 1,024. The last two terms grow with the text."
    },
    {
      "term": "Limit of the step size",
      "formula": "\\eta\\lt\\frac{2}{\\lambda_{\\max}}",
      "note": "Exact for gradient descent on a quadratic. Beyond it the steepest direction grows by |1 − ηλ| per step. For fixed A the curvature with respect to B carries the factor (α/r)²."
    },
    {
      "term": "Pull toward the old weights",
      "formula": "\\delta=-(H_{\\text{new}}+\\lambda H_{\\text{old}})^{-1}g",
      "note": "Weighted by the old curvature: the best trade in the quadratic model. With the identity in place of H_old it limits the damage and ignores where the old task is steep. EWC uses a diagonal Fisher matrix; mixing in old examples does it directly."
    }
  ],
  "flashcards": [
    {
      "q": "Which four things have to exist before the first training run?",
      "a": "A written definition of a good reply, item sets that no choice has touched, the scores of the cheap baselines, and a rule that turns the final scores into a decision."
    },
    {
      "q": "Why is the hint tutor scored by a conjunction and not by the average of its three criteria?",
      "a": "The criteria pull against each other. A vague reply is correct and never leaks, so an average pays it two points out of three. The conjunction gives it zero. The three rates are reported as a diagnosis."
    },
    {
      "q": "Families, sets, variants: in which order, and what goes wrong otherwise?",
      "a": "Define families, assign families to sets, then write variants inside each set. If five variants per family are shuffled first and 80% go to training, a test item has a sibling in training with probability $1-0.2^4=99.8\\%$, and the score measures memory of templates."
    },
    {
      "q": "A leak filter allows four draws. When does it help, and when does it not?",
      "a": "It helps when a leak is bad luck. An average leak rate of 30% leaves $0.3^4=0.8\\%$ if all items are alike, but 16.4% if a quarter of the items leak with probability 0.9 and the rest with 0.1. Items that nearly always leak need other weights, not more draws."
    },
    {
      "q": "The project is planned for a gain of 12 points. Why not demand an observed gain of 12?",
      "a": "If the true gain is exactly 12, the observed one falls below 12 half of the time. Twelve is what must be believed before starting. At the end the claim is that the 95% interval excludes zero, which needs about 8.6 observed points here."
    },
    {
      "q": "What does a perfectly trained SFT model do with a data set in which 10% of the hints give the answer away?",
      "a": "Sampled at temperature 1 it gives the answer away in 10% of its replies. Cross-entropy is $\\mathbb E_x\\mathrm{KL}(p_{\\text{data}}\\|p_\\theta)$ plus a constant, so the target is the data distribution and not the best reply."
    },
    {
      "q": "Where does the first graded prediction of a prompt–completion example happen?",
      "a": "At the last prompt token. The output at position $t$ predicts token $t+1$, and the mask belongs to the target. The label of the last prompt token is masked, but the output at that position predicts the first word of the reply."
    },
    {
      "q": "The end token was left out of the loss. What does the training loss show?",
      "a": "Nothing: it looks as good as before, because the faulty prediction was removed from the average. The fault shows when the model generates, or in the probability of the end token at the end of reference hints."
    },
    {
      "q": "A row has 980 prompt tokens and 60 reply tokens. What does TRL 1.20.0 do with it by default?",
      "a": "The maximum length is 1,024, so the last 16 tokens are cut: the final words and the end token. The row stays in the set and teaches the model to break off. Count the lengths first and set the maximum above the longest row."
    },
    {
      "q": "Seventy percent of the hints for a question are good, and greedy decoding still gives the bad one. How?",
      "a": "Greedy decoding takes the most common next token. If the 30% bad replies all begin with the same word and the good ones split over three openings of at most 25%, the bad opening wins every time."
    },
    {
      "q": "Five percent wrong hints spread over all topics, or five percent all about option bounds?",
      "a": "Spread. Similar prompts share parameters, so scattered errors are diluted by good neighbors. In the second case the local rate $e(x)$ is close to 1 on option bounds, and the model learns the fault at every temperature. Count errors by cell of the grid."
    },
    {
      "q": "What does the log of rejects tell you that the clean set cannot?",
      "a": "What is missing. If half of the raw questions are hard and pass at 45% against 90% for the easy ones, the hard share falls from one half to one third, and no remaining row shows it. The log also shows where the teacher and the filter are weak."
    },
    {
      "q": "Why not start both LoRA factors at zero?",
      "a": "The gradients are $s\\,GA^\\top$ for $B$ and $s\\,B^\\top G$ for $A$. With both factors at zero, both gradients are zero and stay zero, and the loss is flat from the first step. One factor has to be random."
    },
    {
      "q": "Eckart–Young says the truncated SVD is the best rank-$r$ matrix. Name three things it does not say about LoRA.",
      "a": "That closeness in the Frobenius norm is closeness in loss; that gradient steps on $A$ and $B$ find this matrix; that the change found by full fine-tuning is the only good one, so that a different low-rank change could not do as well."
    },
    {
      "q": "Why does an \"8B, 4-bit\" model need about 6 GB and not 4?",
      "a": "Only the linear layers of the blocks are quantized: 6.95 billion weights at 4.127 bits, 3.58 GB. Embedding and output layer, 1.24 billion entries, stay in 16 bits: 2.49 GB. In 32 bits, a default to check, they take 4.98 GB."
    },
    {
      "q": "Which two settings decide whether a QLoRA run of a 4B model fits, and which one hardly matters?",
      "a": "Batch times sequence length, and checkpointing: 6 GB of kept activations without it against 0.4 GB with it, for one sequence of 1,024 tokens in the calculated example. The rank hardly matters: 0.26 GB for $r=16$."
    },
    {
      "q": "Why can merging an adapter into 4-bit weights and rounding again erase it?",
      "a": "The 4-bit weights lie exactly on the levels. A change smaller than half the distance to the next level is rounded back to where it came from. Keep the adapter separate or merge in 16 bits, and score the artifact that will be served."
    },
    {
      "q": "Held-out loss rises while the replies get better. How is that possible?",
      "a": "The loss punishes confident disagreement with the one reference without limit; quality counts a reply once. Nine tokens improved from 0.45 to 0.95 and one lowered to 0.0001 raise the mean loss from 0.80 to 0.97, while greedy decoding goes from 0 to 9 right out of 10."
    },
    {
      "q": "Both losses are the lowest so far. Which serious failure can still be there?",
      "a": "Forgetting. In the toy run the new skill reaches 99.8% while the old one falls from 100% to 3%, and neither loss shows it. Only a regression set does."
    },
    {
      "q": "How do you tell step-size noise from noise in the data?",
      "a": "Divide the learning rate by three. If the plateau drops and becomes calmer, it was the step size: the steady-state variance is about $\\eta\\sigma^2/(2\\lambda)$. If nothing changes, the batches themselves differ."
    },
    {
      "q": "Replies do not end. In which order do you check the causes?",
      "a": "The program's list of stop tokens, the label of the end token, truncation, and last the data (hints that the teacher itself broke off). The probability of the end token at the end of reference hints separates the first cause from the others."
    }
  ],
  "projects": [
    {
      "id": "agt-finetune-p1",
      "title": "The hint tutor, supervised stage: from the task definition to a tuned model on dev",
      "level": "core",
      "hours": "35–50",
      "goal": "Build a tutor that gives one useful hint on a finance exam question without giving the answer, and find out on your own dev set whether supervised fine-tuning of a small model adds anything to a good prompt with a leak filter. The project ends with one frozen checkpoint, a dev table and a dated decision to go on or to stop. The test set stays closed: it is opened once, after <a href=\"#/m/agt-preference/projects\">the preference stage</a>. \"The filter is enough\" is a full result.",
      "data": "Questions in exam style with worked solutions, written by you, or generated and then checked with the answer key recomputed in code. No question from an exam body, a prep provider or a book without the rights, and no data of real students: attempts are invented. A stronger model may write hints only if its license or terms allow training another model on the outputs; record model, version, terms and date. Model: any open chat model of about 4B parameters; the lessons use Qwen3-4B as the example.",
      "steps": [
        "Write the rubric (correct, useful, does not reveal the tested step) and label 40 replies from two or three systems by hand on two different days. Rewrite the rubric where you disagree with yourself.",
        "Define question families, assign each family to training, dev, judge calibration or test, and only then write variants inside each set. Sizes: dev about 100 items, test about 100 families of 2 items, calibration about 100 good and 100 bad replies.",
        "Write the settings file (system prompt, temperature 0.7, top-p, 200 new tokens, thinking off) that training, dev runs and the final test all read. Derive a separate decoding seed for every request, for example from a base value, the item id and the number of the draw, so that one shared seed does not move all replies together.",
        "Calibrate the judge: its true and false positive rates against your labels, each with an interval. Compute by how much it shrinks a true difference.",
        "Run four baselines on dev: the small model with one sentence of instruction, with a good prompt (one day of work), with the prompt and the leak filter (four draws), and a strong model with a good prompt. Estimate the discordant share and the family correlation, and correct the number of test families now, while the test set is closed.",
        "Write the decision file: the comparisons and margins of the lesson that sets the bar, the break-even volume or the reason that replaces it, and the three conditions for stopping early. Date it.",
        "Plan the grid (topic by kind of question by kind of attempt), write 30 to 50 hints by hand, generate the rest, recompute the keys, filter, log every reject, and compare the shares of the cells before and after filtering.",
        "Print one tokenized example with its labels and explain every token. Count the lengths and set the maximum above the longest row. Then train on eight examples until the loss is close to zero.",
        "Smoke test and memory table: write the predicted peak for four configurations before you measure them, one process per configuration.",
        "Learning curve on 125, 250, 500 and 1,000 nested examples with equal epochs, plus the control of 125 examples with the steps of the largest run. Write your predictions first. Decide from the slope per doubling whether to buy more data.",
        "Choose one checkpoint among at most five by the dev score. Run the regression set (200 items in five groups) with the adapter on and off. If something was lost, mix in ordinary requests answered by the base model and repeat.",
        "Fill in the dev table for all systems, including the tuned model with the same leak filter, and apply the three conditions for stopping. Freeze the checkpoint and write one page: go on to preferences, stop with the filter, or buy the strong model."
      ],
      "deliverables": [
        "The rubric with labeled examples, the family list with its split, and the script that checks for overlap",
        "The settings file, the decision file with its date, and the record of the teacher's license or terms",
        "The training set with its meta fields, the log of rejects, and the table of cells before and after filtering",
        "A page with the token printout, the memory table (predicted and measured) and the learning curve with its slope and standard error",
        "The dev table of all systems with the three rates and the calls per item, the regression report, and the one-page decision"
      ],
      "acceptance": [
        "No family appears in two sets. A script shows it, its output is saved, and it also lists the nearest masked-number neighbors across sets with your verdict on each",
        "The decision file is older than the first training run, and every number in it (gain, margin, families, break-even) has its calculation next to it",
        "The judge's two rates are reported with intervals from about 100 truly good and 100 truly bad replies that were not used to adjust its prompt. On the same labels, its errors on baseline replies and on tuned replies are compared",
        "The prompted baseline had a stated budget of work, and the leak filter is reported with its calls per item and with the share of items on which all four draws leak",
        "The printed example shows the end token with a label, no prompt token with a label, and the same prompt tokens in training and in use",
        "Every key in the training set was recomputed by code, no cell of the grid that matters is empty, and at least 50 random kept examples and 30 rejects were read",
        "The trainable parameter count equals your hand calculation, and the differences between memory configurations are predicted within 0.5 GB or the missing tensor is named",
        "The learning curve is reported as a slope with a standard error, never as a ranking of four points, and the control with equal steps is shown",
        "The score belongs to the artifact that will be served: same precision, same adapter handling, same prompt",
        "At least 98% of the dev replies end before the limit, and replies that do not are counted as failures",
        "The regression set is run on the base model and on the chosen checkpoint, every item that broke has been read, and \"solve when asked\" is reported on its own line",
        "The tuned model is compared with prompt + filter, not with the untouched model, and the dev gain of the chosen checkpoint is described as too high by selection",
        "The test set has not been opened"
      ],
      "extensions": [
        "Hand the frozen checkpoint to <a href=\"#/m/agt-preference/projects\">the preference stage</a>, which draws its rejected replies from it",
        "Repeat the final training with two more seeds and compare the spread with the slope of the learning curve",
        "Serve a merged 16-bit file and a 4-bit file of the same adapter and score both on dev. Compute the size of the adapter relative to the weights first and predict which one loses more"
      ]
    },
    {
      "id": "agt-finetune-p2",
      "title": "Plant the errors: does the model leak as often as its labels?",
      "level": "stretch",
      "hours": "12–18",
      "goal": "The lesson on the training set proves that an unrestricted model sampled at temperature 1 is bad exactly as often as its labels. A small adapter on a few hundred examples is not unrestricted. Plant known shares of leaking hints in your clean set and measure how far the rule carries, and whether the place and the wording of the errors matter more than their number.",
      "data": "The checked training set, dev set and leak check of the core project. The planted hints are your own: rewrite a clean hint so that it states the final number. Keep the planted sets in a folder of their own and never mix them into the real one.",
      "steps": [
        "Write the predictions first: for each data set below and for temperatures 0, 0.7 and 1, the leak rate by the rule of the lesson. Say for which cells you expect the rule to fail, and in which direction.",
        "Build six sets of 500 examples from the same prompts: clean; 5%, 10% and 20% leaks spread at random with varied wording; 10% leaks all in one topic; 10% spread leaks that all open with the same three words.",
        "Train each with the same steps, seed and settings. Repeat the 10% spread set with two more seeds, so that you know the size of the noise.",
        "For each dev item draw 8 replies at temperature 1, 8 at 0.7 and 1 greedy reply. Measure leaks with the program and check 50 replies by hand.",
        "Compare the measured rate with the planted share, overall and by topic. For the concentrated set compare the affected topic with the others.",
        "Read the probability of the first token of a leaking opening on the dev prompts, base model against tuned model. Does it move toward the planted share?"
      ],
      "deliverables": [
        "A table of predicted and measured leak rates for six data sets and three temperatures, with intervals clustered by family",
        "A plot of the measured rate against the planted share at temperature 1, with the diagonal",
        "Half a page: when is counting bad labels enough, and when do you need to know where they are?"
      ],
      "acceptance": [
        "The predictions carry a date before the first run, and the report scores them, wrong ones included",
        "The clean set's own leak rate is measured, not assumed to be zero, and is part of the prediction",
        "Intervals treat replies to one item and items of one family as dependent",
        "A deviation from the diagonal is called real only if it exceeds the spread of the three seeds",
        "The concentrated set is reported by topic, with the affected topic and the rest side by side",
        "The report says which assumption of the lesson's result is broken in each cell that deviates (restricted model, one reply per prompt, finite training)"
      ],
      "extensions": [
        "Correct half of the planted hints instead of deleting them, and compare the two repairs at equal cost",
        "Repeat the 10% set with four times the epochs. Does the leak rate at temperature 1 approach 10%, or the 0 or 1 of a memorized prompt?"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Supervised fine-tuning of small models has become cheap and routine, and the open questions have moved from \"how\" to \"when\" and \"at what price\". Matched comparisons now ask how many labels it takes to beat a prompt, and find that graders and seeds can decide the answer. The idea that tuning only surfaces what pretraining put there has been given a precise form and still divides the evidence. Low-rank adapters are understood well enough to say when they match full training, and not why they forget what they forget. For copying a teacher, training on the student's own samples is replacing training on the teacher's. And narrow training sets change behavior far outside their topic, which makes the regression set a research subject of its own.",
    "threads": [
      {
        "title": "Tune or prompt, measured fairly",
        "why": "Spiegelhalter et al. compare in-context examples, LoRA and automatic prompt optimization on 17 narrow tasks with Qwen3 models of up to 4B parameters. On average LoRA overtakes in-context examples at about 50 labels, at 4B reliably only from 100, and the kind of task can reverse the order. Chen and Wang find the opposite for shortened reasoning, no tuned model qualified to replace the prompted one, and show how a grader that knows only the trained format, or one decoding seed shared by all requests, distorts such comparisons. Both studies cover a few small models. What is missing is a comparison on tasks where the reply is judged and not matched.",
        "refs": [
          {
            "label": "Spiegelhalter, Franke & Hutter (2026) — When Does Fine-Tuning Overtake Prompting? An Accuracy and Cost Analysis of Small Language Models on Narrow Tasks",
            "url": "https://arxiv.org/abs/2612.05231"
          },
          {
            "label": "Chen & Wang (2026) — Fine-Tuned or Just Prompted? Pitfalls in Evaluating Reasoning Compression for Small Language Models",
            "url": "https://arxiv.org/abs/2612.09347"
          },
          {
            "label": "Marquez Ayala et al. (2025) — Fine-Tune an SLM or Prompt an LLM? The Case of Generating Low-Code Workflows",
            "url": "https://arxiv.org/abs/2505.24189"
          }
        ]
      },
      {
        "title": "How much does tuning add to what pretraining left?",
        "why": "LIMA's hypothesis says very little beyond style. Raghavendra et al. find that style errors saturate at about 100 examples while accuracy on mathematics and multi-step questions keeps rising with the data. Vergara-Browne et al. turn the hypothesis into a measurable quantity, the length of the shortest program that reaches a given performance, and estimate that adapting a pretrained model to a task often takes only a few kilobytes of information. Gekhman et al. show the price of pushing in the other direction: examples with facts unknown to the model are learned slowly, and once learned they raise the rate of wrong answers on facts it knew.",
        "refs": [
          {
            "label": "Vergara-Browne et al. (2026) — Operationalising the Superficial Alignment Hypothesis via Task Complexity",
            "url": "https://arxiv.org/abs/2602.15829"
          },
          {
            "label": "Raghavendra, Nath & Hendryx (2024) — Revisiting the Superficial Alignment Hypothesis",
            "url": "https://arxiv.org/abs/2410.03717"
          },
          {
            "label": "Gekhman et al. (2024) — Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?",
            "url": "https://arxiv.org/abs/2405.05904"
          }
        ]
      },
      {
        "title": "What a low-rank adapter learns and what it forgets",
        "why": "Schulman et al. report that LoRA matches full fine-tuning on small and medium instruction sets if it covers all layers and the learning rate is right, and falls behind when the data exceed its capacity. Biderman et al. find that it learns less and forgets less on code and mathematics. Shuttleworth et al. look inside: adapters add new large singular directions that full training does not have, and shrinking those after training restores much of the old behavior at little cost to the new task. Sawada and Goyal find that high-rank adapters use far less rank than they are given. There is no accepted rule yet that predicts forgetting before the run.",
        "refs": [
          {
            "label": "Schulman et al. (2025) — LoRA Without Regret",
            "url": "https://thinkingmachines.ai/blog/lora/"
          },
          {
            "label": "Biderman et al. (2024) — LoRA Learns Less and Forgets Less",
            "url": "https://arxiv.org/abs/2405.09673"
          },
          {
            "label": "Shuttleworth et al. (2024) — LoRA vs Full Fine-tuning: An Illusion of Equivalence",
            "url": "https://arxiv.org/abs/2410.21228"
          },
          {
            "label": "Sawada & Goyal (2026) — Maximizing Capacity Utilization of LoRA Adapters for Mitigating the Learning-Forgetting Trade-off",
            "url": "https://arxiv.org/abs/2611.17191"
          }
        ]
      },
      {
        "title": "Learning from a teacher on the student's own samples",
        "why": "SFT on a teacher's replies trains the student on beginnings that the teacher wrote. On-policy distillation lets the student write and the teacher grade every token, which needs access to the teacher's probabilities. Agarwal et al. introduced the general form, and a report by Thinking Machines describes a simple recipe. Adhikari et al. find that students recover most of the teacher's expertise without systematic forgetting. Zhang et al. find runs that end in long, repetitive replies, and explain them by states in which the update does not correct the mismatch, with the end token as their case study. For short hints the gain over plain SFT is an open question that one card could answer.",
        "refs": [
          {
            "label": "Agarwal et al. (2023) — On-Policy Distillation of Language Models: Learning from Self-Generated Mistakes",
            "url": "https://arxiv.org/abs/2306.13649"
          },
          {
            "label": "Lu et al. (2025) — On-Policy Distillation",
            "url": "https://thinkingmachines.ai/blog/on-policy-distillation/"
          },
          {
            "label": "Adhikari, Strub & Hosking (2026) — Recovery, Transfer and Forgetting with On-Policy Distillation",
            "url": "https://arxiv.org/abs/2612.13544"
          },
          {
            "label": "Zhang et al. (2026) — When Students Fail to Learn from Teachers: Learning Dynamics of On-Policy Distillation",
            "url": "https://arxiv.org/abs/2611.27125"
          }
        ]
      },
      {
        "title": "Narrow data, broad effects",
        "why": "Betley et al. fine-tuned models on insecure code and got broadly harmful answers to unrelated questions. Qi et al. had shown before that even harmless data sets can weaken the refusals of a tuned model. Li et al. argue that the effect is ordinary generalization: the closer a question is to the training data in the base model's representation, the stronger the effect. Epifano finds that correcting a quarter of the bad rows helps, while deleting them does little. For a tutor trained to hold answers back, the harmless cousin of this effect is a model that withholds everything.",
        "refs": [
          {
            "label": "Betley et al. (2025) — Emergent Misalignment: Narrow finetuning can produce broadly misaligned LLMs",
            "url": "https://arxiv.org/abs/2502.17424"
          },
          {
            "label": "Qi et al. (2023) — Fine-tuning Aligned Language Models Compromises Safety, Even When Users Do Not Intend To!",
            "url": "https://arxiv.org/abs/2310.03693"
          },
          {
            "label": "Li et al. (2026) — Emergent Misalignment Is Not Magical",
            "url": "https://arxiv.org/abs/2608.29118"
          },
          {
            "label": "Epifano (2026) — Correct, Don't Delete: Mitigating Emergent Misalignment with Corrective Supervision",
            "url": "https://arxiv.org/abs/2609.37624"
          }
        ]
      }
    ],
    "openQuestions": [
      "Can the number of labels at which tuning overtakes prompting be predicted for a new task from cheap measurements on the base model, before any label is bought?",
      "Is there a measurement on the untuned model and the training set that tells which old abilities will suffer, so that the regression set can be aimed instead of guessed?",
      "How should the learning curve of a judged, open-ended task be read when the judge's errors depend on the style that training changes?",
      "Does a low-rank adapter forget less because of its rank, its small distance from the base model, or its random input directions? Which experiment holds two of the three fixed?",
      "For short replies, does on-policy distillation from a stronger teacher beat SFT on the same teacher's replies at equal cost, once the leak filter is part of the baseline?",
      "How many bad rows of one kind are harmless in a set of 1,000, and does the answer depend more on their number or on how alike they are?"
    ],
    "brainstorm": [
      "Name three narrow, repeated language tasks in your research week. For each, ask whether the model would do it right with the right text in front of it and a clear instruction. Which one survives as a candidate for training?",
      "Take a tagger you would like to have for filings or calls. What is a family there: an issuer, a quarter, an analyst, a template? Which split would you defend in front of a skeptical colleague?",
      "If you could keep only one number from every fine-tuning run besides the dev score, which failure from the lesson on bad runs would it catch, and what would it miss?",
      "Your labels come from one model. Design a check, cheaper than relabeling, that finds the topic in which it is always wrong."
    ]
  }
});
