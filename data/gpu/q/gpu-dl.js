LAB.extend("gpu-dl", {
  "questions": [
    {
      "id": "gpu-dl-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Fused attention kernels in BF16 are the default in most training runs. Are their gradients good enough, or is a known numerical defect being accepted for speed?</p><ol><li>The gradient at the scores of one row, $D_{ij}=p_{ij}\\,g_i\\cdot(v_j-o_i)$, has an exact property that rounding destroys. Which one, and what does its loss do to the gradient of the query if all keys share a large common part?</li><li>What kind of evidence does each side offer: error on one call, loss after fixed steps, loss after fixed time? Which of these would change your decision?</li><li>Propose a check for your own training runs that costs less than 1% of the time.</li></ol>",
      "whyItMatters": "The choice of backend is silent, and a slow drift of the gradient looks like an ordinary failed experiment.",
      "hints": [
        "Sum $D_{ij}$ over $j$.",
        "Write $k_j=\\bar k+\\tilde k_j$ and put it into $\\partial\\mathcal L/\\partial q_i=\\sum_jD_{ij}k_j$.",
        "A small error of one call can still be systematic. Which statistic distinguishes noise from bias?"
      ],
      "keyPoints": [
        "$\\sum_jD_{ij}=g_i\\cdot\\sum_jp_{ij}v_j-g_i\\cdot o_i=0$. The query gradient therefore does not depend on a common part $\\bar k$ of the keys.",
        "If rounding leaves a sum $\\varepsilon_i\\ne0$, the gradient receives the extra term $\\varepsilon_i\\bar k$. It grows with $\\bar k$, while the true gradient does not. That is the mechanism described in the 2026 preprint.",
        "For fused BF16: FlashAttention-3 reports errors no worse than those of other implementations in its tests, and the same type of kernel trains large models. Against: a run that was healthy for 25 billion tokens and then diverged, and a second preprint in which the math backend in a few layers was better in equal time on one model, but not on another.",
        "A comparison at equal steps favours accuracy, one at equal time favours speed. The person who pays for the card decides at equal time.",
        "A cheap check: every few hundred steps recompute the attention gradient of one batch in FP32 for the last layers and log the relative difference and the largest score. An alarm on the trend, not on one value."
      ],
      "followUps": [
        "Would FP16 with loss scaling have the same defect? Its significand is three bits longer.",
        "For a small model on daily data, would you use a fused BF16 kernel at all?"
      ],
      "source": {
        "label": "Chen et al. (2026), Broken Symmetry in BF16 Attention; Wang et al. (2026), Slower Where It Counts",
        "url": "https://arxiv.org/abs/2609.34272",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Fused 16-bit attention is accurate enough. Errors are those of the format, and speed buys more steps.",
          "refs": [
            {
              "label": "Shah et al. (2024) — FlashAttention-3",
              "url": "https://arxiv.org/abs/2407.08608"
            },
            {
              "label": "Dao et al. (2022) — FlashAttention",
              "url": "https://arxiv.org/abs/2205.14135"
            }
          ]
        },
        {
          "position": "The kernels introduce a systematic error in the gradients that can surface late in training. Repair the kernel or use a more accurate backend in selected layers.",
          "refs": [
            {
              "label": "Chen et al. (2026) — Broken Symmetry in BF16 Attention",
              "url": "https://arxiv.org/abs/2609.34272"
            },
            {
              "label": "Wang et al. (2026) — Slower Where It Counts",
              "url": "https://arxiv.org/abs/2612.44163"
            }
          ]
        }
      ]
    },
    {
      "id": "gpu-dl-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A note in your team's channel: “GPU utilisation is at 97%, so our training is efficient. I also moved to BF16 and <code>torch.compile</code>: <strong>9× faster</strong>, 1.1 s to 0.12 s per step.” The old number is the first step after start, in FP32 with the loss printed in every step. The new one is the average over 1,000 steps at a batch four times as large, with the time read after the last <code>loss.backward()</code>.</p><ol><li>What does the utilisation prove, and what not?</li><li>List every reason why 1.1 and 0.12 cannot be compared. For each say in which direction it distorts the factor.</li><li>Give the shortest set of runs that would establish what BF16 and compilation contributed.</li></ol>",
      "whyItMatters": "Such notes decide on hardware budgets. Each of these errors is common, and some of them cancel.",
      "hints": [
        "What does nvidia-smi count as busy?",
        "A first step contains one-time costs. A time without a wait contains only launches of the last step.",
        "Change one thing at a time, and include the order in which they are changed."
      ],
      "keyPoints": [
        "Utilisation is the share of time in which some kernel ran. A single small kernel counts fully. It rules out gross overhead and says nothing about the share of the peak.",
        "The first step includes the start of the CUDA context, library set-up and the first allocation: it makes the old number too large. Compilation is also excluded from the new average only if the first steps are dropped; over 1,000 steps it is diluted.",
        "The missing wait at the end is a small error here: over 1,000 steps at most the work of a queue. It would be a large one for a single step.",
        "The batch differs by a factor of 4. Per sample the reported gain is even larger, 36 times, which should raise suspicion. The two distortions act in opposite directions if one compares per step.",
        "Runs: same batch, warm-up dropped, wait at both ends, median of several steps; four versions (FP32 or BF16, compiled or not), so that an interaction is visible. State the compile time separately."
      ],
      "followUps": [
        "Suppose the four versions take 100, 45, 80 and 40 ms. How much is due to BF16 and how much to compilation?",
        "Which share of the peak would you accept as efficient for a transformer block, and why not 100%?"
      ],
      "source": {
        "label": "Horace He (2022), sections on overhead and bandwidth",
        "url": "https://horace.io/brrr_intro.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-dl-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You rent an H100 for a night. Assume the following rates. Per clock and SM it does 4,096 FLOP in 16-bit matrix products, against 1,024 on the RTX 3060; 16 exponentials on both. It has 132 SMs at about 1.8 GHz against 28 at 1.9 GHz, and about 3.35 TB/s of memory bandwidth against 0.36.</p><ol><li>Predict the speed-up for: the slow training loop of the first lesson at batch 1,024; the same loop at batch 65,536 in BF16; standardising a panel with five separate operations; attention with $d=16$ and with $d=128$.</li><li>Which of these predictions are you least sure of, and which measurement on the small card would help most?</li><li>The night costs money. Which of the five would you run there?</li></ol>",
      "whyItMatters": "Moving a job to a larger card is a prediction about which resource binds.",
      "hints": [
        "Name the binding resource first. For overhead it is not on the card at all.",
        "Ratios: matrix units about 18, ordinary arithmetic or exponentials about 4.5, bandwidth about 9.",
        "At small head size our lab found a floor per entry that neither the products nor the exponential explains."
      ],
      "keyPoints": [
        "Ratios: matrix rate $\\frac{4096\\cdot132\\cdot1.8}{1024\\cdot28\\cdot1.9}=17.9$; exponentials $\\frac{132\\cdot1.8}{28\\cdot1.9}=4.5$; bandwidth $9.3$.",
        "Slow loop: about 1, or slower if the rented machine has a slower CPU core. The card was busy for less than a third of the time.",
        "Large batch in BF16: matrix products two thirds of the step (9.4 of 14.6 ms), the rest mostly bytes. Between 9 and 18: $14.6/(9.4/17.9+5.2/9.3)=13.5$, if the overhead does not take over. The step would then last 1.1 ms, below the launch time of 1.4 ms on our PC, so the batch must grow again.",
        "Panel: about 9, until the launches bind. Five operations on 98 MB take 2.4 ms here and 0.26 ms there, which is still above the launch cost.",
        "Attention: at $d=128$ products bind on both cards, but on the H100 the exponentials reach 50% of them; between 9 and 18. At $d=16$ per-entry work binds: nearer 4 to 5. This is the least certain, since the cause of the floor was not found."
      ],
      "followUps": [
        "Which change of the model would make better use of the larger card at no loss of quality?",
        "At which price ratio per hour does the small card win for each of the five jobs?"
      ],
      "source": {
        "label": "Dao (2023), FlashAttention-2, §3; Shah et al. (2024), §1 and §4",
        "url": "https://arxiv.org/abs/2307.08691",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-dl-q4",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“Checkpoint every $\\sqrt n$ layers. That is the optimal trade of memory for time.”</p><ol><li>Construct a network of $n$ layers for which $\\sqrt n$ equal segments need more memory than another number of segments. Give numbers.</li><li>Construct one for which no checkpointing at all saves anything at the peak of the training step, although the activations are not small.</li><li>Which assumptions of the theorem did you break? State the version of the rule that you would give a colleague.</li></ol>",
      "whyItMatters": "Rules with a square root in them sound universal. Each has a list of assumptions.",
      "hints": [
        "Let the boundary between two groups of layers be small and the inside large.",
        "What else is in memory at the peak? Think of one layer that dominates.",
        "Compare the memory of a segment with that of its boundary."
      ],
      "keyPoints": [
        "A transformer: $L=12$ blocks with 16 vectors inside and 1 at the boundary, in FP32. Three segments hold $3+64=67$ vectors, four hold $4+48=52$. Twelve segments hold $12+16=28$.",
        "In general minimise $kb+La/k$ with boundary cost $b$ and inside cost $a$ per block: $k=\\sqrt{La/b}$, here $\\sqrt{192}=13.9$, beyond the number of blocks. So one checkpoints every block.",
        "No saving: one layer whose own activation is as large as all others together, for instance attention with stored scores at a large $N$. Recomputing its segment brings the full matrix back, and the peak occurs there. Another case: a model with many weights and a small batch, whose peak is set by weights, gradients and optimiser state.",
        "Broken: equal activations, equal cost per layer, and the assumption that activations are the only memory.",
        "A usable rule: cut at the thinnest places of the network, checkpoint so that the largest recomputed segment is about as large as all the stored boundaries, and measure the peak."
      ],
      "followUps": [
        "How would you choose boundaries for a chain with arbitrary activation sizes? Sketch a dynamic programme.",
        "Selective checkpointing recomputes only cheap operations. For which operations of a transformer block is recomputation cheapest per byte saved?"
      ],
      "source": {
        "label": "Chen et al. (2016), §4.3–4.4",
        "url": "https://arxiv.org/abs/1604.06174",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-dl-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>The memory-efficient attention kernel on our card takes about 10 ps per score entry for head sizes 16 and 32, 13 ps for 64, 35 ps for 128 and 84 ps for 256. Matrix products at the rate of the library would need 2.4, 4.8, 9.6, 19 and 38 ps; one exponential 1.2 ps. We do not know what limits it at either end.</p><p>Design experiments that decide between four explanations: memory bandwidth, the rate of exponentials and other per-entry operations, traffic between shared memory and registers, and too few active thread blocks. You may write kernels of your own and call the library kernel, but you cannot see its source.</p><ol><li>For each explanation give a prediction that the others do not make.</li><li>Which experiment comes first, and why?</li><li>What result would leave the question open?</li></ol>",
      "whyItMatters": "Our lesson stops at “not separated”. This is how one would go on.",
      "hints": [
        "Which quantities can you change from outside? $N$, $H$, $d$, the type, the mask, the clocks.",
        "Bandwidth: how many bytes per entry does a tile of 64 queries read, and how does that scale with $d$?",
        "Memory clock and core clock can be changed separately."
      ],
      "keyPoints": [
        "Bandwidth: with tiles of $b_q$ queries an entry costs $2d/b_q$ numbers, so $4d/b_q$ bytes in FP16. That is proportional to $d$ and contradicts a constant 10 ps from $d=16$ to 32. For $d\\ge64$ it stays possible: at $b_q=64$, $d=128$ it gives 8 bytes, 24 ps, of the 35 observed.",
        "Changing one clock separates the groups: time that follows the memory clock is bandwidth; time that follows the core clock is on the chip. This experiment is cheap and comes first, if the driver allows setting clocks.",
        "Per-entry operations: write a kernel that does only the exponential, maximum and sums on tiles already in registers, without memory. Its time per entry is a lower bound for the floor. If it is near 10 ps, that explains the floor.",
        "Too few blocks: vary $H$ and $N$ at fixed total entries. The time per entry should fall until the card is full. We saw 22 ps for one head and 13 to 14 for 8 and more, at $d=64$.",
        "Open: if two resources have nearly the same bound, each experiment shows a partial effect. Then report shares and not a cause."
      ],
      "followUps": [
        "FP32 inputs double the bytes and change the unit for the products. What would you expect at $d=16$?",
        "How would a profiler with hardware counters shorten this plan?"
      ],
      "source": {
        "label": "The lab of the lesson on FlashAttention-2 and -3; Dao (2023), §3",
        "url": "https://arxiv.org/abs/2307.08691",
        "relation": "original"
      }
    },
    {
      "id": "gpu-dl-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>The state $(m,l,o)$ of online softmax can be merged like the state (count, mean, sum of squares) of an online variance.</p><ol><li>Write the merge of two states $(m_1,l_1,o_1)$ and $(m_2,l_2,o_2)$ that were computed on disjoint sets of keys. Is it associative and commutative, and what is its neutral element?</li><li>Which other quantity in quantitative finance has the form “weights that need a normalising sum, used once and thrown away”? Name at least three, and say for each what the online form would save.</li><li>Why does floating-point arithmetic break the associativity, and does it matter here?</li></ol>",
      "whyItMatters": "Recognising a reduction turns an algorithm for one chip into one for many, and a memory problem into a loop.",
      "hints": [
        "Take the maximum of the two maxima and rescale each side.",
        "Think of likelihoods in log space, of particle weights, of kernel regressions.",
        "Compare with the reductions of the module on parallel patterns."
      ],
      "keyPoints": [
        "$m=\\max(m_1,m_2)$, $l=e^{m_1-m}l_1+e^{m_2-m}l_2$, the same for $o$. The state represents the set of keys: $l\\,e^m=\\sum e^{s_j}$ and $o\\,e^m=\\sum e^{s_j}v_j$. Since unions of sets are associative and commutative, so is the merge in exact arithmetic. Neutral: $(-\\infty,0,0)$.",
        "So attention over keys that live on several cards is a reduction: each computes its state for the same queries, and the states are merged.",
        "Examples: responsibilities of a mixture model ($N\\times K$); weights of a particle filter in log space, where the estimate is $o/l$; a kernel regression over all past days (Nadaraya–Watson) with a Gaussian kernel; exponentially weighted averages with data-dependent weights. In each the matrix of weights need not be stored if only weighted sums are wanted.",
        "Not saved: cases that need the weights themselves, such as resampling in a particle filter or inspecting which past days were similar.",
        "Rounding depends on the order, so results differ in the last digits. The subtraction inside the exponent is small and the terms are of one sign for $l$, so $l$ is accurate; $o$ can suffer from cancellation, as in any order."
      ],
      "followUps": [
        "Write the merge for a softmax-weighted variance of $v$ as well.",
        "A particle filter needs the effective sample size $(\\sum w)^2/\\sum w^2$. Which state is needed?"
      ],
      "source": {
        "label": "Milakov & Gimelshein (2018), §3; Dao et al. (2022), §3.1",
        "url": "https://arxiv.org/abs/1805.02867",
        "relation": "original"
      }
    },
    {
      "id": "gpu-dl-q7",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>A chain of $n$ layers has a tensor $x_0$ at its input and activations $x_1,\\dots,x_n$ of one unit each. Assume that running a layer forward costs 1, that the backward pass visits layers from last to first, and that the backward step of layer $i$ needs $x_{i-1}$. At most $c$ activations may be held at any time in addition to $x_0$ (gradients and the activation just being computed do not count).</p><ol><li>With $c=0$, how many forward evaluations does the backward pass need, in addition to the first pass of $n$? With $c=n$?</li><li>Let $T(n,c)$ be the least number of evaluations needed to run the backward steps of all layers, given that $x_0$ is in memory. Explain the recursion $T(n,c)=\\min_{1\\le j\\lt n}\\{\\,j+T(n-j,c-1)+T(j,c)\\,\\}$ for $c\\ge1$, with $T(1,c)=0$.</li><li>Use it for $n=4$, $c=1$. Compare with two equal segments of the lesson.</li></ol>",
      "whyItMatters": "The theorem of the lesson fixes a simple schedule. The question is what the best schedule does.",
      "hints": [
        "Backward step $i$ needs $x_{i-1}$, which takes $i-1$ evaluations from $x_0$.",
        "Store $x_j$ first. Which part of the chain is then treated with one slot less, and when does the slot become free again?",
        "Fill a small table by hand."
      ],
      "keyPoints": [
        "$c=0$: backward step $i$ recomputes $x_{i-1}$ from $x_0$, so $\\sum_{i=1}^n(i-1)=n(n-1)/2$ evaluations beyond the first pass. $c=n$: none, since the first pass kept everything. $T$ below counts differently: it starts from $x_0$ alone and leaves out the evaluation of the last layer, which only the loss needs. So $T(n,0)=n(n-1)/2$, and $T(n,c)=n-1$ for $c\\ge n-1$.",
        "To run the backward steps of $n$ layers from $x_0$: compute $x_j$ ($j$ evaluations) and keep it. The layers behind it form a chain of length $n-j$ starting at $x_j$ with $c-1$ free slots. Afterwards $x_j$ is dropped, and the first $j$ layers are treated from $x_0$ with all $c$ slots. Choosing $j$ as the position of the first stored activation covers all schedules that store something; storing nothing is no better.",
        "$T(\\cdot,0)$: 0, 1, 3, 6 for $n=1,\\dots,4$. $T(2,1)=1+0+0=1$. $T(3,1)=\\min\\{1+T(2,0)+0,\\ 2+0+T(2,1)\\}=\\min\\{2,3\\}=2$. $T(4,1)=\\min\\{1+T(3,0),\\ 2+T(2,0)+T(2,1),\\ 3+T(3,1)\\}=\\min\\{4,4,5\\}=4$.",
        "The two segments of the lesson keep all activations of a segment while it is processed; with $n=4$, $k=2$ they hold $x_2$ and then $x_3$ or $x_1$, two slots, and by the same count need $2+1+1=4$ evaluations. The best schedule reaches 4 with one slot, and with two slots it needs only $T(4,2)=3$, as many as with unlimited memory.",
        "The lesson: storing few points and moving them during the backward pass beats a fixed grid. The price is a more complicated schedule; frameworks offer the simple one."
      ],
      "followUps": [
        "Compute $T(8,2)$ with a short program. How does the number of extra evaluations grow if $c$ stays fixed and $n$ doubles?",
        "How does the answer change if layers have different costs and sizes?"
      ],
      "source": {
        "label": "Chen et al. (2016), §4.4 (recursive view)",
        "url": "https://arxiv.org/abs/1604.06174",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "gpu-dl-x1",
      "title": "The big kernel first or last?",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Horace He (2022), section on overhead",
        "url": "https://horace.io/brrr_intro.html",
        "relation": "motivated by"
      },
      "stem": "<p>One step of a training loop launches 40 kernels. Each launch takes the CPU 0.03 ms. One kernel runs for 2 ms, the other 39 for 0.005 ms each. The assumptions of the launch-queue theorem hold.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "The loop waits for the GPU after every step (<code>loss.item()</code>). How long is a step if the big kernel comes first, and if it comes last?",
          "hints": [
            "Try $j=1$ and $j=40$ in the maximum. Which $j$ in between can win?"
          ],
          "solution": "<p>The sum $\\sum_{i\\le j}\\lambda_i+\\sum_{i\\ge j}\\tau_i$ grows by $0.03-\\tau_j$ when $j$ increases by one. For small kernels this is positive, for the big one negative. So only the big kernel and the last one are candidates.</p><p>First: $j=1$ gives $0.03+2+39\\cdot0.005=2.225$ ms; $j=40$ gives $1.2+0.005=1.205$. The step takes 2.225 ms.</p><p>Last: $j=40$ gives $1.2+2=3.2$ ms, and every other $j$ less. The step takes 3.2 ms.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "2.225 ms with the big kernel first"
            },
            {
              "pts": 2,
              "item": "3.2 ms with the big kernel last"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The wait is removed. What is the time per step in a long run, for both orders?",
          "hints": [
            "Compute Λ and T."
          ],
          "solution": "<p>$\\Lambda=40\\cdot0.03=1.2$ ms, $T=2+0.195=2.195$ ms. By the corollary the time per step tends to $\\max(\\Lambda,T)=2.195$ ms, whatever the order.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "max(1.2, 2.195) = 2.195 ms"
            },
            {
              "pts": 1,
              "item": "Independent of the order"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The loss is read every $r$ steps, with the big kernel last. Show that $r$ steps take $1.2+2+(r-1)\\cdot2.195$ ms, and find the smallest $r$ for which the wait costs less than 2% per step.",
          "hints": [
            "After the first big kernel the GPU never waits again. Check that with the launch times.",
            "Average: $2.195+1.005/r$."
          ],
          "solution": "<p>The candidates for the critical kernel are the big ones, at $j=40q$: value $1.2q+2+(r-q)\\cdot2.195$. (After big kernel $q$ come the kernels of $r-q$ full steps.) This decreases in $q$, since $1.2\\lt2.195$. So $q=1$: $E=1.2+2+(r-1)\\cdot2.195$.</p><p>Per step: $2.195+(3.2-2.195)/r=2.195+1.005/r$. Less than 2% means $1.005/r\\lt0.0439$, so $r\\ge23$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Critical path through the first big kernel"
            },
            {
              "pts": 1,
              "item": "2.195 + 1.005/r per step"
            },
            {
              "pts": 1,
              "item": "r = 23"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Before its launches each step now needs 1.8 ms of work on the CPU for the batch. The loop does not wait. How long is a step, and which of these helps most: a kernel twice as fast, launches twice as fast, preparing batches in a second process?",
          "hints": [
            "Add the preparation to the launch side."
          ],
          "solution": "<p>The launch side is now $1.8+1.2=3.0$ ms per step, the GPU side 2.195. A step takes 3.0 ms.</p><p>A big kernel of 1 ms: still 3.0. Launches at 0.015 ms: $1.8+0.6=2.4$ ms. Preparation in parallel: the launch side falls to 1.2 and the step to 2.195 ms, if the other process keeps up (it does, 1.8 ms per batch). The last helps most, and after it the kernel is the limit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "3.0 ms"
            },
            {
              "pts": 2,
              "item": "Compares 3.0, 2.4 and 2.195 ms"
            }
          ]
        }
      ],
      "takeaway": "Without waits only the two totals matter. With a wait in every step the order of the kernels matters too."
    },
    {
      "id": "gpu-dl-x2",
      "title": "Six functions in a row, forward and backward",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Horace He (2022), section on bandwidth and fusion",
        "url": "https://horace.io/brrr_intro.html",
        "relation": "motivated by"
      },
      "stem": "<p>A network applies six elementwise functions one after another, $y=f_6(\\dots f_1(x))$, to an array of $n$ float32 numbers. Each function and each derivative costs 10 FLOP per number. In eager mode each forward operation reads and writes one array and keeps its input for the backward pass. Its backward operation reads the kept input and the incoming gradient and writes one array. Use 330 GB/s, a ridge of 35.4 FLOP per byte and 20 µs per launch.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Bytes moved per number in the forward and in the backward pass, and arrays kept, in eager mode. Then the time for $n=1.34\\cdot10^8$ ($65{,}536\\times2{,}048$).",
          "hints": [
            "8 bytes per forward operation, 12 per backward operation."
          ],
          "solution": "<p>Forward $6\\cdot8=48$ bytes, backward $6\\cdot12=72$, together 120. Six arrays are kept (the inputs of the six functions, $x$ included). Time: $1.342\\cdot10^8\\cdot120/330\\cdot10^9=48.8$ ms.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "48 and 72 bytes"
            },
            {
              "pts": 1,
              "item": "Six arrays kept"
            },
            {
              "pts": 1,
              "item": "48.8 ms"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Now two fused kernels: the forward one keeps only $x$; the backward one reads $x$ and the incoming gradient, recomputes everything and writes the gradient of $x$. Bytes, time, memory?",
          "hints": [
            "Forward: one read, one write. Backward: two reads, one write."
          ],
          "solution": "<p>8 and 12 bytes, together 20: a sixth, 8.1 ms. One array is kept in place of six. Both memory and time fall, although the functions are now computed twice.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "20 bytes per number"
            },
            {
              "pts": 1,
              "item": "8.1 ms"
            },
            {
              "pts": 1,
              "item": "One array kept; recomputation is no loss"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Is the fused backward kernel still bound by bandwidth? For how many functions $m$ in a row would arithmetic become the limit? Count one extra multiplication per function for the chain rule.",
          "hints": [
            "FLOP per number: $10m$ to recompute, $10m$ for derivatives, $m$ for the products."
          ],
          "solution": "<p>For $m=6$: $21\\cdot6=126$ FLOP on 12 bytes, $I=10.5$, below 35.4: bound by bandwidth. In general $I=21m/12=1.75m$. This reaches the ridge at $m=20.2$. Up to 20 functions the recomputation costs no time by the roofline bound; from 21 on it does.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "I = 10.5 FLOP per byte, below the ridge"
            },
            {
              "pts": 2,
              "item": "m = 21 is the first compute-bound length"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A research model has $n=2\\cdot10^5$. Give the time of both versions, with launches, and the reason for the gain.",
          "hints": [
            "12 launches against 2. How long does one kernel run?"
          ],
          "solution": "<p>One eager kernel runs for $8\\cdot2\\cdot10^5/330\\cdot10^9=4.8$ µs (backward 7.3), less than its launch. So the launches bind: $12\\cdot20=240$ µs against $2\\cdot20=40$ µs, plus the end of the last kernel (about 7 µs). Again a factor of about 5 to 6, but now because of overhead.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "About 240 against 40 µs"
            },
            {
              "pts": 1,
              "item": "Overhead binds, not bandwidth"
            }
          ]
        }
      ],
      "takeaway": "Recomputing inside a fused kernel can be cheaper than reading a stored result. Fusion helps small arrays and large ones, for different reasons."
    },
    {
      "id": "gpu-dl-x3",
      "title": "How many dates fit?",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Chen et al. (2016), §4.3; PyTorch documentation of checkpointing",
        "url": "https://arxiv.org/abs/1604.06174",
        "relation": "motivated by"
      },
      "stem": "<p>A transformer with $d=256$ and $L=12$ blocks reads one token per stock and lets the 3,000 stocks of a date attend to each other, with fused attention. The loss is a rank correlation per date, so a date cannot be split. A block saves $64d$ bytes per token in FP32 and $36d$ under autocast; the input of a block is one vector of $d$ numbers. A block has $12d^2+13d$ weights. The optimiser is Adam. You may use $10^{10}$ bytes, and temporaries are ignored.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Memory of weights, gradients and Adam state.",
          "hints": [
            "16 bytes per weight."
          ],
          "solution": "<p>$12\\cdot(12\\cdot65{,}536+13\\cdot256)=12\\cdot789{,}760=9.48$ million weights, 16 bytes each: 152 MB.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "9.48 million weights"
            },
            {
              "pts": 1,
              "item": "152 MB"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "How many dates fit in a batch in FP32, and in BF16? (Ignore the cached weight copies.)",
          "hints": [
            "Bytes per token times 3,000."
          ],
          "solution": "<p>FP32: $64\\cdot256\\cdot12=196{,}608$ bytes per token, 590 MB per date. $(10{,}000-152)/589.8=16.7$: 16 dates. BF16: $36\\cdot256\\cdot12=110{,}592$ bytes, 332 MB per date, $9{,}848/331.8=29.7$: 29 dates. (The cached copies, 19 MB, do not change this.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "16 dates in FP32"
            },
            {
              "pts": 2,
              "item": "29 dates in BF16"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "BF16 with a checkpoint per block. How many dates? What costs the additional time?",
          "hints": [
            "Stored: 12 block inputs of $2d$ bytes. Recomputed: one block at a time."
          ],
          "solution": "<p>Per token $12\\cdot512+36\\cdot256=6{,}144+9{,}216=15{,}360$ bytes, 46.1 MB per date. $9{,}848/46.08=213.7$: 213 dates. The price is one more forward pass through the blocks: about a quarter of the step in our lab, up to a third by the rule $b=2f$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "15,360 bytes per token"
            },
            {
              "pts": 1,
              "item": "213 dates"
            },
            {
              "pts": 1,
              "item": "One extra forward pass"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "With $k$ segments of $L/k$ blocks the memory per token is $2dk+36d\\,L/k$. For which $k$ is it smallest? Decide for $L=12$ and for $L=72$.",
          "hints": [
            "Arithmetic and geometric mean, with different weights."
          ],
          "solution": "<p>$2dk+36dL/k\\ge2\\sqrt{72d^2L}$, with equality at $k=\\sqrt{18L}$. For $L=12$ this is 14.7, more than the number of blocks. The function decreases up to there, so $k=12$ is best among whole blocks: one checkpoint per block.</p><p>For $L=72$: $k=\\sqrt{1296}=36$, segments of two blocks: $72d+72d=144d$ bytes against $144d+36d=180d$ per block, a fifth less. The rule $\\sqrt L\\approx8$ would have given $16d+324d=340d$ (with 9 blocks per segment).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$k=\\sqrt{18L}$"
            },
            {
              "pts": 1,
              "item": "L = 12: every block"
            },
            {
              "pts": 1,
              "item": "L = 72: 36 segments of two blocks"
            }
          ]
        }
      ],
      "takeaway": "Count bytes per token, then divide. The best cut depends on the ratio of a block's inside to its boundary."
    },
    {
      "id": "gpu-dl-x4",
      "title": "What a scaler does all day",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Micikevicius et al. (2018), §3.2–3.3; PyTorch GradScaler",
        "url": "https://arxiv.org/abs/1710.03740",
        "relation": "motivated by"
      },
      "stem": "<p>FP16 has 11 significant bits, a largest number of 65,504 and a smallest normal number of $2^{-14}$; BF16 has 8 significant bits. Values of 65,520 or more are rounded to infinity in FP16. Rounding is to the nearest, ties to even.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "A program adds 4,096 losses, each exactly 1.0, one after another in an FP16 variable. What is the result, and what in BF16? Prove it from the theorem on lost updates or directly.",
          "hints": [
            "When is the sum $s+1$ a tie?",
            "What is the spacing of FP16 numbers at 2,048?"
          ],
          "solution": "<p>Integers up to $2^{11}=2{,}048$ are exact in FP16, so the sum is correct up to there. Between $2^{11}$ and $2^{12}$ the spacing is 2, so $2{,}049$ is a tie between 2,048 and 2,050. The significand of 2,048 is even, so the result is 2,048. (The theorem on lost updates is silent here: the update 1 lies between its two thresholds, $2^{-12}\\cdot2{,}048=0.5$ and $2^{-11}\\cdot2{,}048=1$, and the tie rule decides.) From then on nothing changes. Result: 2,048, half of the truth. In BF16 the same happens at $2^8$: the result is 256.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "2,048, with the tie argument"
            },
            {
              "pts": 1,
              "item": "256 in BF16"
            },
            {
              "pts": 1,
              "item": "Exact up to the threshold"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Give two remedies, and say why one of them is exact here.",
          "hints": [
            "Change the accumulator, or the order."
          ],
          "solution": "<p>Accumulate in FP32, as the paper prescribes for statistics and reductions; all partial sums are integers below $2^{24}$, so this is exact. Or add in pairs: $1+1=2$, $2+2=4$, up to $2^{12}$; every partial sum is a power of two and exact even in BF16.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "FP32 accumulator"
            },
            {
              "pts": 1,
              "item": "Pairwise sum, or another valid remedy, with a reason"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "The largest gradient entry of a network is always 3.0 before scaling. The scaler starts at $2^{16}$, halves the scale and skips the update after an overflow, and doubles it after 2,000 good updates in a row. How does the scale develop, and how many of the first 10,000 updates are skipped?",
          "hints": [
            "$3S\\lt65{,}520$.",
            "After a skipped step the counter starts again."
          ],
          "solution": "<p>$3S\\lt65{,}520$ requires $S\\lt21{,}840$, so the largest admissible power of two is $2^{14}$. Steps 1 and 2 overflow ($3\\cdot2^{16}$ and $3\\cdot2^{15}=98{,}304$) and are skipped. Steps 3 to 2,002 succeed at $2^{14}$. The scale doubles, step 2,003 overflows, the scale returns to $2^{14}$. This repeats every 2,001 steps: skips at 1, 2, 2,003, 4,004, 6,005 and 8,006. Six skipped updates, 0.06%.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Admissible scale $2^{14}$"
            },
            {
              "pts": 2,
              "item": "Period of 2,001 steps"
            },
            {
              "pts": 1,
              "item": "Six skips"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "At this scale, below which size are gradient entries rounded to zero? Another layer has entries near $10^{-13}$. What do you suggest?",
          "hints": [
            "Half of the smallest positive number, $2^{-25}$, divided by $S$."
          ],
          "solution": "<p>Zero below $2^{-25}/2^{14}=2^{-39}=1.8\\cdot10^{-12}$; full precision only from $2^{-14}/2^{14}=2^{-28}=3.7\\cdot10^{-9}$. Entries of $10^{-13}$ vanish, and no single scale serves both layers: they are $3\\cdot10^{13}$ apart, while FP16 spans from $6\\cdot10^{-8}$ to $6.5\\cdot10^4$, about $10^{12}$. Suggest BF16 for the forward and backward pass with weights in FP32, or ask why one entry is so large, for instance an outlier in the target.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$1.8\\cdot10^{-12}$"
            },
            {
              "pts": 1,
              "item": "No single scale can serve both"
            },
            {
              "pts": 1,
              "item": "BF16, or treat the outlier"
            }
          ]
        }
      ],
      "takeaway": "FP16 needs a manager for its range; both formats need a wider accumulator."
    },
    {
      "id": "gpu-dl-x5",
      "title": "Checkpoints inside checkpoints",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Chen et al. (2016), §4.4",
        "url": "https://arxiv.org/abs/1604.06174",
        "relation": "adapted from"
      },
      "stem": "<p>A chain of $n$ equal layers is cut into $k_1$ outer segments. When a segment is recomputed, it is again cut, into $k_2$ inner segments, whose inputs are kept while the segment is treated. An inner segment is then recomputed with all its $n/(k_1k_2)$ activations. Assumptions as in the lesson. A forward pass takes $f$, the backward pass $b$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the memory is at most $k_1+k_2+\\dfrac n{k_1k_2}$ activations and that every layer is evaluated three times.",
          "hints": [
            "What is held at the moment when an inner segment is treated?",
            "Follow one layer through the three levels."
          ],
          "solution": "<p>While an inner segment is treated, memory holds the $k_1$ outer inputs, the $k_2$ inner inputs of the current outer segment and the activations of the inner segment. At other moments one of these terms is missing.</p><p>A layer is evaluated in the first forward pass, once when its outer segment is recomputed to obtain the inner inputs, and once when its inner segment is recomputed. Since the segments partition the chain, exactly three times.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The three terms of the memory"
            },
            {
              "pts": 2,
              "item": "Three evaluations, with the reason"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Minimise the memory over real $k_1,k_2$. Give the value for $n=512$ and compare with one level.",
          "hints": [
            "Arithmetic and geometric mean of three numbers. What is their product?"
          ],
          "solution": "<p>The three terms have the product $n$. By the inequality of arithmetic and geometric means their sum is at least $3n^{1/3}$, with equality exactly when all three equal $n^{1/3}$. For $n=512$: $k_1=k_2=8$, 24 activations. One level needs at least $2\\sqrt{512}=45.3$, with whole segments of equal length 48 ($k=16$ or 32).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$3n^{1/3}$ with the condition for equality"
            },
            {
              "pts": 1,
              "item": "24"
            },
            {
              "pts": 1,
              "item": "48 (or 45.3) with one level"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "In our lab $b=1.74f$. How much longer is a step with one and with two levels, compared with no checkpoints?",
          "hints": [
            "Add one or two forward passes."
          ],
          "solution": "<p>Without: $2.74f$. One level: $3.74/2.74=1.36$. Two levels: $4.74/2.74=1.73$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "2.74f"
            },
            {
              "pts": 1,
              "item": "1.36"
            },
            {
              "pts": 1,
              "item": "1.73"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "With $r$ levels of cutting the bound becomes $(r+1)\\,n^{1/(r+1)}$ for $r$ extra forward passes. For which real $s=r+1$ is it smallest, and what does this say for $n=512$? Would you use it?",
          "hints": [
            "Differentiate $\\ln s+\\frac{\\ln n}s$."
          ],
          "solution": "<p>The derivative $\\frac1s-\\frac{\\ln n}{s^2}$ vanishes at $s=\\ln n$, negative before and positive after, so this is the minimum, with value $e\\ln n$. For $n=512$, $\\ln n=6.24$: the best whole number is $s=6$, five extra passes, with $6\\cdot512^{1/6}=17.0$. Two levels give 24. The step would take $(2.74+5)/2.74=2.8$ times as long to save 7 activations out of 512. Hardly ever worth it.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$s=\\ln n$, value $e\\ln n$"
            },
            {
              "pts": 1,
              "item": "17.0 at s = 6"
            },
            {
              "pts": 1,
              "item": "Judgement: small gain, high price"
            }
          ]
        }
      ],
      "takeaway": "Each level costs one forward pass and takes a higher root. The first level brings most of the gain."
    },
    {
      "id": "gpu-dl-x6",
      "title": "Rescale only when you must",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Zadouri et al. (2026), FlashAttention-4, §3.1.4",
        "url": "https://arxiv.org/abs/2603.05451",
        "relation": "adapted from"
      },
      "stem": "<p>FlashAttention-4 skips the correction factor when the maximum has risen only a little. For one query let $M_t$ be the largest score in block $t$ and $\\delta\\gt0$. Start with $r_1=M_1$. For $t\\ge2$: if $M_t\\gt r_{t-1}+\\delta$, set $r_t=M_t$ and multiply $l$ and $o$ by $e^{r_{t-1}-r_t}$; otherwise keep $r_t=r_{t-1}$ and do nothing. Then add $\\sum_{j\\in B_t}e^{s_j-r_t}$ to $l$ and $\\sum_{j\\in B_t}e^{s_j-r_t}v_j$ to $o$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove that $o/l$ at the end is the exact attention output, in exact arithmetic.",
          "hints": [
            "Which invariant replaces $m_t=\\max$?",
            "The reference need not be the maximum."
          ],
          "solution": "<p>Invariant: $l=\\sum_{j\\in A_t}e^{s_j-r_t}$ and $o=\\sum_{j\\in A_t}e^{s_j-r_t}v_j$, with $A_t$ the keys seen so far. It holds for $t=1$. If $r$ is unchanged, the new terms are simply added. If $r$ changes, the factor $e^{r_{t-1}-r_t}$ turns each old $e^{s_j-r_{t-1}}$ into $e^{s_j-r_t}$, and the new terms are added. At the end the common factor $e^{-r}$ cancels in $o/l$. The proof never uses that $r$ is the maximum.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Invariant with a general reference"
            },
            {
              "pts": 1,
              "item": "Both cases of the step"
            },
            {
              "pts": 1,
              "item": "Cancellation in the quotient"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that every exponential that is added is at most $e^\\delta$ and that $1\\le l\\le|A_t|e^\\delta$. Is there a danger of overflow in FP32 with $\\delta=8\\ln2$ and $N=10^6$ keys? And if the weights $p$ are converted to FP16?",
          "hints": [
            "Show $s_j\\le r_t+\\delta$ for all $j\\in A_t$."
          ],
          "solution": "<p>For $j$ in block $t$: $s_j\\le M_t\\le r_t+\\delta$ in both cases. For older $j$ this holds because $r$ never decreases. So all terms are at most $e^\\delta$, and $l\\le|A_t|e^\\delta$. When $r$ was last set, a key had $s_j=r$ and contributes exactly 1 since then; the others are positive, so $l\\ge1$.</p><p>$e^\\delta=256$, $l\\le2.56\\cdot10^8$, far below $3.4\\cdot10^{38}$. In FP16 single weights up to 256 are below 65,504, so the conversion is safe; the sums must stay in FP32, because $l$ itself could exceed 65,504.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$s_j\\le r_t+\\delta$, hence the bounds"
            },
            {
              "pts": 1,
              "item": "FP32 is safe"
            },
            {
              "pts": 1,
              "item": "FP16 for the weights, not for the sum"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "How often can rescaling happen for one query, at most, if all scores lie in an interval of length $R$? Why does the paper decide per warp and not per query?",
          "hints": [
            "By how much does $r$ rise each time?"
          ],
          "solution": "<p>Each rescaling raises $r$ by more than $\\delta$, and $r$ stays inside the interval. So there are fewer than $R/\\delta$ rescalings. With $R=20$ and $\\delta=8\\ln2=5.55$ at most 3, however many blocks there are.</p><p>The 32 lanes of a warp share the instruction stream. If one query needs the factor and another does not, the warp takes both paths. Deciding for the whole warp avoids the divergence; rescaling a query that does not need it does no harm, by part (a), if the new reference is used consistently.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Fewer than $R/\\delta$"
            },
            {
              "pts": 1,
              "item": "Warp divergence"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Two cards process disjoint sets of keys for the same query and end with $(r_1,l_1,o_1)$ and $(r_2,l_2,o_2)$. Give the merged state and the final output. How many numbers does a query send?",
          "hints": [
            "Choose the larger reference."
          ],
          "solution": "<p>$r=\\max(r_1,r_2)$, $l=e^{r_1-r}l_1+e^{r_2-r}l_2$, $o=e^{r_1-r}o_1+e^{r_2-r}o_2$, output $o/l$. By the invariant each state represents $\\sum e^{s_j}$ and $\\sum e^{s_j}v_j$ over its keys, so the merge represents the union. A query sends $d+2$ numbers, however many keys there are.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct merge and output"
            },
            {
              "pts": 1,
              "item": "$d+2$ numbers"
            }
          ]
        }
      ],
      "takeaway": "The reference of an online softmax may be any number that is close enough to the maximum. The proof needs only that it cancels."
    },
    {
      "id": "gpu-dl-x7",
      "title": "The shape of a tile",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Dao et al. (2022), §3.2 and appendix C",
        "url": "https://arxiv.org/abs/2205.14135",
        "relation": "motivated by"
      },
      "stem": "<p>A thread block holds, for one head with $d=64$: a tile of $b_q$ queries, a tile of $b_k$ keys and one of $b_k$ values, $b_q\\times b_k$ scores and the partial sums $o$ of $b_q$ queries. Everything is counted in numbers, and at most $M=49{,}152$ numbers fit (192 KB in FP32). The small quantities $m$ and $l$ are ignored. $N$ is large.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write the memory condition and solve it for $b_q$. Compute the largest $b_q$ for $b_k=16,64,128,256$.",
          "hints": [
            "$d\\,b_q+2d\\,b_k+b_qb_k+d\\,b_q\\le M$."
          ],
          "solution": "<p>$b_q(2d+b_k)+2db_k\\le M$, so $b_q\\le\\dfrac{M-128b_k}{128+b_k}$. For 16: $47{,}104/144=327$. For 64: $40{,}960/192=213$. For 128: $32{,}768/256=128$. For 256: $16{,}384/384=42$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Condition"
            },
            {
              "pts": 2,
              "item": "327, 213, 128, 42"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "How many numbers of $K$ and $V$ are read from graphics memory per pair (query, key), as a function of the tile? Which $b_k$ minimises this traffic?",
          "hints": [
            "Each query tile reads all keys and values."
          ],
          "solution": "<p>All $2Nd$ numbers are read for each of $N/b_q$ tiles: $2dN^2/b_q$, per pair $2d/b_q=128/b_q$. This depends on $b_k$ only through $b_q$, which falls as $b_k$ grows. So the smallest $b_k$ is best for traffic: 0.39 for $b_k=16$, 0.60 for 64, 1.0 for 128, 3.0 for 256.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$2d/b_q$ per pair"
            },
            {
              "pts": 1,
              "item": "Small $b_k$, with values"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Rescaling $o$ costs $d$ multiplications per query and key tile, on the ordinary units. Give this cost per pair for the four choices. Why does it speak against small $b_k$?",
          "hints": [
            "$N/b_k$ rescalings of $d$ numbers for each of $N$ queries."
          ],
          "solution": "<p>$d/b_k$ per pair: 4, 1, 0.5, 0.25. At $b_k=16$ there are four more ordinary multiplications per pair, comparable to the comparison, subtraction, exponential and addition that each pair needs anyway. Matrix units also want large inner sizes. So small key tiles save bytes and spend scarce ordinary arithmetic.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "4, 1, 0.5, 0.25"
            },
            {
              "pts": 1,
              "item": "Ordinary units are the scarce resource"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "The RTX 3060 has 334 GB/s. At $b_q=128$ and FP16 inputs, how long does the traffic take per pair, and how does it compare with 9.6 ps for the matrix products? How large must $b_q$ be at least for the traffic to take less time than the products?",
          "hints": [
            "2 bytes per number."
          ],
          "solution": "<p>One number, 2 bytes per pair: $2/334\\cdot10^9=6.0$ ps, 62% of the products. In general $256/b_q$ bytes, that is $766/b_q$ ps. This is below 9.6 for $b_q\\ge80$. With 64 queries the traffic takes 12 ps and would be the limit, if nothing else is cached.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "6.0 ps against 9.6"
            },
            {
              "pts": 2,
              "item": "$b_q\\ge80$"
            }
          ]
        }
      ],
      "takeaway": "Query tiles pay for traffic, key tiles for rescaling. Matrix units, ordinary units and the bus pull the shape in different directions."
    }
  ]
});
