LAB.extend("gpu-cuda", {
  "questions": [
    {
      "id": "gpu-cuda-q1",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>An assistant writes a 20-day rolling volatility for a panel of $T=2520$ dates and $N=3000$ stocks. One thread per stock-date $(i,t)$ reads the 20 returns ending at $t$, computes the standard deviation and writes one number. The panel is stored by stock, and the threads of a block run along time.</p><ol><li>For one load of one warp, how many sectors are touched? How many loads does a thread make?</li><li>Bound the memory traffic from above (no cache) and from below (perfect cache). Turn both into times on a card with a measured roof of 334 GB/s.</li><li>Which of the two is closer to the truth, and what would you measure to find out?</li><li>Now let the threads of a block run across stocks, with the same storage. What changes?</li></ol>",
      "whyItMatters": "Rolling statistics are the most common kernel a quant asks for. The two bounds tell you whether the cache is doing your work and what a better algorithm could still gain.",
      "hints": [
        "Lane $j$ reads position $t+j-19+m$ at step $m$. What is the stride in $j$?",
        "Consecutive steps shift the same 32 elements by one.",
        "A block of 256 threads needs only $256+19$ numbers. Compare with the L1 cache."
      ],
      "keyPoints": [
        "Along time each load has stride 1: 4 sectors if aligned, 5 otherwise. There are 20 loads per thread.",
        "Upper bound: $20\\times$ the panel ($30.24$ MB) at the 4.875 sectors that an average alignment gives, about $737$ MB, plus $30$ MB written: about 2.3 ms. Lower bound: panel read once and written once, $60.5$ MB, 0.18 ms.",
        "The working set of a block is about 1.1 KB, so L1 should serve almost all repeats: memory traffic near the lower bound, while the kernel still issues 20 requests per output and may be limited by L1 or arithmetic. Compare the measured time with 0.18 ms, and vary the window: if memory binds, the time hardly depends on it.",
        "Across stocks each load has stride $T=2520$: 32 sectors, and a warp holds 32 different lines. Reuse now needs those lines to survive.",
        "The work is still $O(\\text{window})$ per output. A prefix-sum version, in a later module, makes it independent of the window, at a price in rounding error."
      ],
      "followUps": [
        "With a window of 250 days, at which point would the prefix sum win even if every repeat hits in the cache?",
        "Where do the first 19 dates go, and does the guard cause divergence?"
      ],
      "source": {
        "label": "CPG §2.3.4.1, Coalesced Global Memory Access",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-cuda-q2",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A team lets a language model write CUDA kernels. A kernel is accepted if its output agrees with NumPy, within a tolerance of $10^{-5}$, on one random input of fixed shape. “We have run this for months without a single failure.”</p><ol><li>Name four kinds of defect from this module that such a test can miss, and for each a kernel line that has it.</li><li>For each defect say which change of shape, data, launch or repetition would make it likely to show.</li><li>One of the defects cannot be found reliably by any number of runs. Which, and what do you do instead?</li><li>Sarkar (2026) and Ibn Ziad et al. (2026) study this question. What do their abstracts establish, and what not?</li></ol>",
      "whyItMatters": "The cost of a kernel has moved from writing to checking. A test that cannot fail is not evidence.",
      "hints": [
        "Think of the guard when $n$ is a multiple of the block size.",
        "A race needs collisions. When are they rare?",
        "In one of our labs a missing barrier gave correct results in every run."
      ],
      "keyPoints": [
        "Missing guard: invisible if $n$ is a multiple of $B$. Use $n=B\\cdot k+1$ and a sentinel behind the array.",
        "Unprotected update: rare collisions if there are many bins or few elements. Use few bins and far more elements than threads, and compare totals.",
        "Missing barrier: depends on timing. It can be correct in all runs. Read the phases, or use a race checker.",
        "Dtype or stride mismatch, layout assumption, integer overflow of an index: vary dtype, use non-square shapes, a transposed view, and arrays above $2^{31}$ elements where memory allows.",
        "Slow kernels pass too: a grid of $n$ blocks or a bad stride changes only the time. Test against a predicted time.",
        "The abstracts: Sarkar uses 26 operations, written in Triton or as CPU stand-ins, with errors seeded on purpose, and says explicitly that this is not a bug rate of deployed models. Ibn Ziad et al. give a rate, about one in seventeen test-passing kernels, for the models, benchmarks and tools they studied. Both are preprints; neither speaks about your kernels."
      ],
      "followUps": [
        "Write the shortest test plan that would catch all but the timing-dependent defect.",
        "What would a lower tolerance add, and what would it break when float atomics are involved?"
      ],
      "source": {
        "label": "Sarkar (2026), arXiv 2606.20128; Ibn Ziad et al. (2026), arXiv 2612.06798",
        "url": "https://arxiv.org/abs/2606.20128",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-cuda-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“If every write to a shared location is atomic, the kernel is correct.”</p><ol><li>Give a kernel of at most five lines in which every write is an atomic and the result is nevertheless wrong. Do not use floating point.</li><li>Give a second one in which the sum is right and another piece of data is not.</li><li>Give a third in which nothing is wrong but two runs differ.</li><li>State a condition on the operations under which “all updates atomic” does imply a unique result, and prove it.</li></ol>",
      "whyItMatters": "Atomics protect one update of one word. Most algorithms need more than that, and the difference is where generated code goes wrong.",
      "hints": [
        "Check, then act.",
        "What does a thread know about <code>data[k]</code> when it sees a new value of <code>count[k]</code>?",
        "For (4), think of what a commutative and associative operation does to the order."
      ],
      "keyPoints": [
        "Check then act: <code>if (h[k] &lt; cap) atomicAdd(&amp;h[k], 1);</code> Many threads see $h[k]=cap-1$ and all add. The cap is exceeded although each write is atomic. Repair: use the returned old value or a compare-and-swap.",
        "Message passing: write <code>data[k]</code>, then <code>atomicAdd(&amp;ready[k], 1)</code>; another thread sees <code>ready</code> and reads <code>data</code>. The legacy atomics have relaxed ordering and provide no fence, so the data may not be visible.",
        "Float sums, or tickets used as positions in an output list: a valid result, in an order that changes.",
        "If the only accesses during the phase are updates $x\\leftarrow x\\circ a_i$ with an exact, associative and commutative operation, and nobody uses the returned values, then every order gives $x_0\\circ a_1\\circ\\dots\\circ a_n$. Proof by exchanging neighbours in the order. Integer addition (also modulo $2^{32}$), min, max and bitwise operations qualify; rounded addition does not."
      ],
      "followUps": [
        "The two-level histogram uses returned values nowhere. Where does the proof of its exactness use the condition from (4)?",
        "How would you make the output list of (3) deterministic?"
      ],
      "source": {
        "label": "CPG §5.4.5.1, Legacy Atomic Functions; §5.8, CUDA C++ Memory Model",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cuda-cpp-memory-model.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-cuda-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>$n=32W$ elements need $N_1,\\dots,N_n$ iterations. A warp takes as long as its largest member. You may assign the elements to warps as you like.</p><ol><li>Prove that sorting is optimal: no assignment has a smaller sum of warp maxima than the sorted one.</li><li>Sorting everything is expensive. Bound the loss if you sort only within groups of $m=32k$ elements.</li><li>You do not know $N_i$, only a prediction $\\widehat N_i$. What property of the prediction matters: small error, or correct order?</li><li>Is the sum of maxima the right objective if 48 warps share an SM? Give a case in which the sorted order is <em>slower</em> in wall time.</li></ol>",
      "whyItMatters": "Reordering is the main remedy for divergent loops. The proof shows what it can achieve; the last part shows what the model leaves out.",
      "hints": [
        "Order the warp maxima $M_1\\ge M_2\\ge\\dots\\ge M_W$. How many elements are at most $M_k$, $M_{k+1}$, …?",
        "Elements that are larger than $M_k$ can only sit in the first $k-1$ warps.",
        "For (4) think of what happens when all long warps start last."
      ],
      "keyPoints": [
        "Let $N_{(1)}\\ge N_{(2)}\\ge\\dots$. Any element larger than $M_k$ lies in one of the $k-1$ warps with larger maximum, so there are at most $32(k-1)$ of them, and $N_{(32(k-1)+1)}\\le M_k$. The left side is the $k$-th maximum in sorted order. Sum over $k$.",
        "Within a group the same result holds for the group. The loss comes from the first warp of each group: it is at most the sum over groups of (largest minus smallest element of the group), by telescoping, against a lower bound of the mean.",
        "Only the order matters for the assignment. A monotone transformation of the counts is a perfect predictor.",
        "Wall time also depends on how warps and blocks are packed on SMs and on the tail: if the block with the longest warps starts last, the rest of the card is idle at the end. Longest first is a good order; sorted within blocks and long blocks first combines both.",
        "The cost of sorting and of moving the inputs belongs in the account."
      ],
      "followUps": [
        "For exponential counts with mean $\\mu$ and groups of 1024, estimate the efficiency and compare with the lesson, where the count on the actual data gave 1.15 and the measured time 1.26.",
        "Would you sort if each element is visited in 100 successive kernels with similar counts?"
      ],
      "source": {
        "label": "CUDA C++ Best Practices Guide, §13.1 Branching and Divergence",
        "url": "https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-cuda-q5",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>A research database holds 10 daily fields for 5,000 stocks and 5,000 dates in float32, 1 GB in all. Three kinds of kernel run on it: (a) per-stock rolling statistics of one field; (b) per-date regressions of returns on all 10 fields; (c) a per-stock-date signal that reads 3 of the fields.</p><ol><li>For each kind write down who a thread and a warp should be, and the stride, for the orders [field, date, stock], [date, stock, field] and [stock, date, field].</li><li>Choose one order for the card. Would you keep two copies?</li><li>8% of the values are missing, mostly in long runs at the start of a stock's history. Does that change your choice of warp for (a)?</li><li>Which measurement would make you change your mind?</li></ol>",
      "whyItMatters": "The layout is decided once and paid for in every kernel. The sector count lets you decide it on paper.",
      "hints": [
        "For each access write the position as a function of the thread index and take its coefficient.",
        "1 GB fits twice into 12 GB. What does a transpose cost at the measured rates?",
        "Clustering in time is seen by a warp that runs along time."
      ],
      "keyPoints": [
        "[field, date, stock]: threads over stocks have stride 1 in (a), (b) and (c), 4 sectors per load. Good for all three.",
        "[date, stock, field]: stride 10 over stocks, one sector per lane. Fine for (b), where all fields are used; wasteful for (a) and (c): 10 fields fetched for 1 or 3 used (up to the 32-byte sector).",
        "[stock, date, field]: with warps across stocks stride 50,000; with warps along dates stride 10.",
        "A second copy costs 1 GB and one transpose, roughly one uncoalesced pass; worthwhile only if many kernels need warps along time.",
        "Missing values: with warps across stocks the share of paying warps follows from the share of short histories in each group of 32. Sorting the stocks by listing date makes the runs line up across lanes, which removes most of the divergence without a second copy.",
        "Evidence that would change the choice: measured times against the predicted memory time for the kernels that dominate the total."
      ],
      "followUps": [
        "How does the answer change if the universe differs from date to date and the panel is stored as a list of (date, stock) pairs?",
        "What would you store in half precision?"
      ],
      "source": {
        "label": "Original",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "gpu-cuda-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>A language model serves a batch of 32 requests. In the simplest scheme the batch is held until the longest answer is finished. A warp with 32 lanes in a loop behaves in the same way.</p><ol><li>Write the efficiency of both with one formula. What are the lanes, the steps and the “mask” in each case?</li><li>If answer lengths are exponential with mean $\\mu$, how does the efficiency fall with the batch size? What does it do for lengths that are nearly constant?</li><li>Serving systems replace a finished request by a new one in the middle of the batch. Could a kernel do the same with its lanes? Sketch it and name the price.</li><li>Find a third example in your own work, not on a GPU.</li></ol>",
      "whyItMatters": "“Everybody waits for the slowest” is one phenomenon with one formula. Remedies found in one field carry over to the others, with different costs.",
      "hints": [
        "Efficiency is the mean over the mean of the maximum.",
        "$H_m\\approx\\ln m+0.577$.",
        "A lane that is done could fetch the next element index from an atomic counter."
      ],
      "keyPoints": [
        "Efficiency $=\\overline N/\\,\\overline{\\max N}$. Lanes are requests, steps are generated tokens, the mask is padding.",
        "Exponential lengths: $1/H_m$, 24.6% at $m=32$ and 16.3% at $m=256$: a logarithmic decline. Nearly constant lengths: close to 1 at every size.",
        "Refilling lanes: a loop in which a finished thread takes the next index from a counter (<code>atomicAdd</code>) and continues. It raises lane use, at the price of atomics, a changing access pattern (coalescing is lost, since neighbouring lanes hold unrelated elements), a branch in every step, and results that arrive in no fixed order.",
        "In serving, the memory for each request's cache plays the role of registers and limits how many can be resident.",
        "Other examples: synchronous parallel jobs on a cluster, a committee waiting for the last report, a portfolio trade held until the least liquid leg is filled."
      ],
      "followUps": [
        "Under which distribution of $N$ is sorting better than refilling?",
        "The refill loop visits elements in random order. Use the sector formula to estimate what this costs if each element needs one load per step."
      ],
      "source": {
        "label": "Original; for serving see the module on inference and architecture (AI System Design)",
        "url": "#/m/asd-inference-arch",
        "relation": "original"
      }
    },
    {
      "id": "gpu-cuda-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Can language models already write kernels that beat the library? KernelBench (Ouyang et al., 2025) measures generated kernels against PyTorch and counts those that are correct and faster. KernelBench-Verified (Zhang et al., 2026) repeats such an evaluation with a stronger baseline and hidden tests, and arrives at a different picture for the same models.</p><ol><li>List the ways in which a kernel can score well in a benchmark without being a better kernel. Use what you know from this module.</li><li>Make the strongest case for each side.</li><li>Which experiment, on your own workload, would settle whether to accept a generated kernel?</li></ol>",
      "whyItMatters": "You will be offered kernels with a claimed speed-up. The claim has a numerator, a baseline and a test set, and each can be wrong.",
      "hints": [
        "What was the baseline allowed to use? Tensor cores?",
        "Which inputs can be recognised and short-cut?",
        "A predicted time from sectors and flops is an independent check of a claimed one."
      ],
      "keyPoints": [
        "Weak baseline, for instance a library run at a precision setting that leaves fast hardware unused; timing without synchronisation; special-casing the test distribution; dropped work; one shape only.",
        "For: benchmarks with execution feedback show that iteration improves kernels; for operations without a library routine there is no strong baseline to lose against.",
        "Against: under the verified protocol the abstract reports 0.88× as the geometric mean speed-up of the best of seven models, against 1.43× under the standard one, and no model consistently ahead of PyTorch. Safety violations come on top (Ibn Ziad et al., 2026).",
        "KernelBench's own 2025 abstract is modest too: the best models matched the baseline in fewer than 20% of the cases. The dispute is about later claims.",
        "Settling test for your workload: fixed baseline with all options on, hidden shapes and data, race check, a predicted time from the machine model, and repeated runs."
      ],
      "followUps": [
        "For which of your kernels does no library routine exist? What is then the right baseline?",
        "Would you accept a kernel that is 3 times faster and that nobody in the team can explain?"
      ],
      "source": {
        "label": "Ouyang et al. (2025), arXiv 2502.10517; Zhang et al. (2026), arXiv 2607.16241",
        "url": "https://arxiv.org/abs/2607.16241",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Generated kernels are useful now: performance improves with execution and profiling feedback, and many operations have no tuned library version.",
          "refs": [
            {
              "label": "Ouyang et al. (2025) — KernelBench: Can LLMs Write Efficient GPU Kernels?",
              "url": "https://arxiv.org/abs/2502.10517"
            }
          ]
        },
        {
          "position": "Reported gains are inflated by weak baselines and narrow tests; with a fair protocol the library still wins on average.",
          "refs": [
            {
              "label": "Zhang et al. (2026) — KernelBench-Verified: Do LLM-Generated Kernels Actually Beat PyTorch?",
              "url": "https://arxiv.org/abs/2607.16241"
            },
            {
              "label": "Ibn Ziad et al. (2026) — Correct but Unsafe",
              "url": "https://arxiv.org/abs/2612.06798"
            }
          ]
        }
      ]
    }
  ],
  "projects": [],
  "problems": [
    {
      "id": "gpu-cuda-x1",
      "title": "One launch, taken apart",
      "points": 11,
      "difficulty": 1,
      "source": {
        "label": "CPG §2.3.2 Thread Hierarchy; §5.1.3, Tables 33–34",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html",
        "relation": "motivated by"
      },
      "stem": "<p>An elementwise kernel with the usual index line and guard is launched on $n=10^6$ floats with $B=192$ threads per block, on a card of compute capability 8.6 with 28 SMs. It uses few registers and no shared memory.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "How many blocks are needed? How many threads of the last block do useful work, and how many of its warps have at least one active lane?",
          "hints": [
            "$5208\\cdot192=999{,}936$."
          ],
          "solution": "<p>$G=\\lceil10^6/192\\rceil=5209$, since $5208\\cdot192=999{,}936\\lt10^6$. The last block, number 5208, starts at element $999{,}936$ and has $10^6-999{,}936=64$ useful threads: exactly 2 full warps of its 6. The other 128 threads fail the guard.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$G=5209$"
            },
            {
              "pts": 1,
              "item": "64 useful threads"
            },
            {
              "pts": 1,
              "item": "2 active warps of 6"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Which block, thread, warp and lane compute element 777,777?",
          "hints": [
            "Divide with remainder twice."
          ],
          "solution": "<p>$777{,}777=4050\\cdot192+177$: block 4050, thread 177. $177=5\\cdot32+17$: warp 5, lane 17.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Block 4050, thread 177"
            },
            {
              "pts": 1,
              "item": "Warp 5, lane 17"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "How many blocks can be resident on the card at once? How many “rounds” would the launch need if all blocks took equally long? Which limit binds, and what would $B=48$ change?",
          "hints": [
            "Limits per SM: 16 blocks, 48 warps."
          ],
          "solution": "<p>$B=192$ is 6 warps. $\\lfloor48/6\\rfloor=8\\le16$ blocks per SM, so the warp limit binds: $28\\cdot8=224$ blocks, $43{,}008$ threads. $5209/224=23.3$, so 24 rounds in the idealised picture (the real scheduler refills places one by one).</p><p>With $B=48$ a block needs 2 warps, the second only half filled. By warps 24 blocks would fit, but the block limit of 16 binds: 32 warps, and only $16\\cdot48=768$ threads per SM instead of 1536.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "8 blocks per SM, 224 on the card"
            },
            {
              "pts": 1,
              "item": "About 23.3, that is 24 rounds"
            },
            {
              "pts": 2,
              "item": "$B=48$: block limit binds, 768 threads per SM"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "A colleague drops the guard “because 192 divides almost everything”. Exactly which elements are written that should not be, and why might no error appear?",
          "hints": [
            "Compute $GB$."
          ],
          "solution": "<p>$GB=5209\\cdot192=1{,}000{,}128$. Threads write elements $10^6$ to $1{,}000{,}127$: 128 floats, 512 bytes beyond the end. The memory behind an array usually belongs to the same process, because a memory pool hands out larger pieces. So the kernel damages some other array, or unused space, without a message. The error shows up elsewhere or not at all.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "128 elements, $10^6$ to 1,000,127"
            },
            {
              "pts": 1,
              "item": "Silent: the address is often valid, another array may be damaged"
            }
          ]
        }
      ],
      "takeaway": "Every quantity of a launch follows from division with remainder and three limits per SM."
    },
    {
      "id": "gpu-cuda-x2",
      "title": "Sectors for other shapes and types",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "CPG §2.3.4.1 Coalesced Global Memory Access",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html",
        "relation": "motivated by"
      },
      "stem": "<p>Global memory moves in aligned sectors of 32 bytes. A warp is 32 consecutive thread IDs, with <code>threadIdx.x</code> running fastest.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove that for 8-byte elements at stride $s\\ge1$ (position 0 at a sector boundary) a warp touches $\\min(32,8s)$ sectors. What is the smallest useful share of the traffic?",
          "hints": [
            "Lane $j$ is in sector $\\lfloor sj/4\\rfloor$."
          ],
          "solution": "<p>Lane $j$ reads bytes $8sj$ to $8sj+7$. As $8sj$ is a multiple of 8, they lie in the one sector $k_j=\\lfloor8sj/32\\rfloor=\\lfloor sj/4\\rfloor$. For $s\\ge4$ we have $s(j+1)/4\\ge sj/4+1$, so all $k_j$ differ: 32 sectors, and $8s\\ge32$. For $s\\le4$ successive $k_j$ grow by at most 1, so no sector is skipped and their number is $k_{31}+1=\\lfloor8s-s/4\\rfloor+1$. Because $0\\lt s/4\\le1$, the floor is $8s-1$, and the count is $8s$.</p><p>A warp uses 256 bytes. At 32 sectors it moves 1024, so the useful share is never below $1/4$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Each element lies in one sector, $\\lfloor sj/4\\rfloor$"
            },
            {
              "pts": 1,
              "item": "Case $s\\ge4$"
            },
            {
              "pts": 1,
              "item": "Case $s\\le4$ with the floor evaluated"
            },
            {
              "pts": 1,
              "item": "Worst share 1/4"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "A block of shape $(w,256/w)$, $w\\in\\{1,2,4,8,16,32\\}$, processes a tile of a row-major float array with <code>threadIdx.x</code> along the columns. The tile starts at a sector boundary for $w\\ge8$; for smaller $w$ assume that a row piece does not cross a sector boundary. How many sectors does one warp touch, as a function of $w$? Which is the smallest $w$ without waste?",
          "hints": [
            "A warp covers $32/w$ rows, $w$ elements in each."
          ],
          "solution": "<p>A warp covers $32/w$ rows and in each of them $w$ neighbouring floats, $4w$ bytes. Rows are far apart, so sectors are not shared between them. A row piece needs $\\lceil w/8\\rceil$ sectors. In total</p>$$S(w)=\\frac{32}w\\Big\\lceil\\frac w8\\Big\\rceil=32,\\,16,\\,8,\\,4,\\,4,\\,4\\quad\\text{for }w=1,2,4,8,16,32.$$<p>From $w=8$ on there is no waste: a piece of 8 floats fills a sector. A warp need not lie in one row.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$32/w$ rows of $w$ elements"
            },
            {
              "pts": 2,
              "item": "$S(w)=\\frac{32}{w}\\lceil w/8\\rceil$ and the six values"
            },
            {
              "pts": 1,
              "item": "$w=8$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "We measured an elementwise kernel (one read, one write) on an $8192\\times8192$ array: 7.49, 3.76, 1.83, 1.73, 1.68, 1.66 ms for $w=1,2,4,8,16,32$. Compare with (b), relative to $w=32$. Where does the count fail, and why?",
          "hints": [
            "Who needs the other half of the sector when $w=4$?"
          ],
          "solution": "<p>Predicted ratios: 8, 4, 2, 1, 1, 1. Measured: $4.5,\\,2.3,\\,1.10,\\,1.04,\\,1.01,\\,1$. The order is right and the wide blocks behave as predicted. For $w\\le4$ the count overstates the time by a factor near 1.8. The unused part of each sector belongs to the neighbouring block in the row. If that block runs at nearly the same time, it finds the sector in a cache, or its write is merged there, and memory is not asked twice. The count assumes that nobody else uses the wasted bytes; it is an upper bound on memory traffic.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Predicted 8, 4, 2, 1, 1, 1 against measured 4.5, 2.3, 1.1, 1.04, 1.01, 1"
            },
            {
              "pts": 2,
              "item": "Neighbouring blocks reuse the sectors through the cache; the count is an upper bound"
            }
          ]
        }
      ],
      "takeaway": "Count sectors per warp for the actual shape and element size, then ask who else needs the wasted bytes."
    },
    {
      "id": "gpu-cuda-x3",
      "title": "When does splitting a kernel pay?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "CUDA C++ Best Practices Guide, §13.1",
        "url": "https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html",
        "relation": "motivated by"
      },
      "stem": "<p>A kernel takes $t_0$ if no element needs a repair and $t_1=t_0+D$ if all do. A share $p$ of the elements needs it, independently. Alternative: a cheap kernel for all ($t_0$), then a list of the flagged elements (time $c$, taken as constant), then a second kernel on the list, in which all lanes work ($pD$).</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Give both expected times. Show that splitting pays if and only if $q(p)-p\\gt c/D$, with $q(p)=1-(1-p)^{32}$.",
          "hints": [
            "Use the share of paying warps."
          ],
          "solution": "<p>Simple kernel: $t_0+q(p)D$. Split: $t_0+c+pD$. The split is faster if and only if $c+pD\\lt q(p)D$, that is $q(p)-p\\gt c/D$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both times"
            },
            {
              "pts": 1,
              "item": "Condition"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For which $p$ is the gain $q(p)-p$ largest, and how large is it? Prove that it is a maximum.",
          "hints": [
            "Set the derivative to zero. What is the sign of $q''$?"
          ],
          "solution": "<p>$q'(p)-1=32(1-p)^{31}-1=0$ gives $p^\\star=1-32^{-1/31}=0.1058$. Since $q''(p)=-992(1-p)^{30}\\lt0$ for $p\\lt1$, the function is strictly concave and this is its only maximum. There $q=0.9721$ and the gain is $0.8663$ of $D$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$p^\\star=1-32^{-1/31}\\approx0.106$"
            },
            {
              "pts": 1,
              "item": "Concavity"
            },
            {
              "pts": 1,
              "item": "Gain 0.866 $D$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "In the lesson's lab $D=3$ ms, and building the list cost about $c=0.22$ ms. Between which values of $p$ does the split pay? (For small $p$ use $q\\approx32p-496p^2$; for large $p$ use $q\\approx1$.)",
          "hints": [
            "$c/D=0.0733$."
          ],
          "solution": "<p>$c/D=0.0733$. Small $p$: $31p-496p^2=0.0733$. The leading term gives $p\\approx0.00237$; with the quadratic term $p\\approx0.00246$. (The exact root is $0.00246$.) Large $p$: $1-p=0.0733$, so $p\\approx0.927$. The split pays between about $0.25\\%$ and $93\\%$.</p><p>Both ends are limits of the model, not of the card. In the lab the simple kernel was slower than $t_0+qD$ for $p$ below 2% (a time share of 0.20 at $p=0.5\\%$, where $q=0.148$), which moves the lower limit down. And $c$ is not constant: a list of 93% of the elements costs more to build and to use than one of 5%, which moves the upper limit down as well.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$c/D=0.0733$"
            },
            {
              "pts": 1,
              "item": "Lower limit about 0.25%"
            },
            {
              "pts": 1,
              "item": "Upper limit about 93%"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Your flags come in long runs. Which side of the comparison changes, and what do you conclude for a panel in which $q=0.125$ at $p=0.05$?",
          "hints": [
            "The split does not care where the flags are."
          ],
          "solution": "<p>The split costs the same, since the list packs the flagged elements whatever their position. The simple kernel becomes cheaper: the gain is $q-p=0.125-0.05=0.075$, against a break-even of $0.0733$. The two are practically equal, and the simple kernel is preferable because it is simpler. With independent flags the same $p$ gives a gain of $0.756$. So measure the clustering before you split.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Only $q$ changes"
            },
            {
              "pts": 1,
              "item": "0.075 against 0.0733: no real gain"
            },
            {
              "pts": 1,
              "item": "Conclusion: count paying warps first"
            }
          ]
        }
      ],
      "takeaway": "Splitting saves the difference between the share of paying warps and the share of flagged elements. Clustering can remove that difference before you do."
    },
    {
      "id": "gpu-cuda-x4",
      "title": "Loops with unequal length",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "CPG §3.2.2.1 SIMT Execution Model",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html",
        "relation": "motivated by"
      },
      "stem": "<p>Each lane of a warp runs its own number of loop steps $N$, independently. The warp runs $\\max N$ steps. The lane efficiency is $e=\\mathbb E N/\\mathbb E\\max_{j\\le32}N_j$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Let $N$ be spread uniformly on $[0,m]$ (treat it as continuous). Compute $e$ for a warp of 32.",
          "hints": [
            "$\\Pr(\\max\\le x)=(x/m)^{32}$."
          ],
          "solution": "<p>$\\mathbb E\\max=\\int_0^m\\big(1-(x/m)^{32}\\big)dx=m\\big(1-\\tfrac1{33}\\big)=\\tfrac{32}{33}m$. With $\\mathbb EN=m/2$, $e=\\frac{33}{64}=0.516$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mathbb E\\max=\\frac{32}{33}m$"
            },
            {
              "pts": 1,
              "item": "$e=33/64$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now $N=1$ with probability $0.99$ and $N=100$ with probability $0.01$: a root search that nearly always succeeds at once. Compute $e$. Compare with the uniform case and explain.",
          "hints": [
            "The maximum is 100 if at least one lane is slow."
          ],
          "solution": "<p>$\\mathbb EN=0.99+1=1.99$. The maximum is 100 with probability $q=1-0.99^{32}=0.2750$ and 1 otherwise: $\\mathbb E\\max=1+99\\cdot0.2750=28.2$. So $e=1.99/28.2=7.1\\%$.</p><p>The slow lanes are rare, but more than a quarter of the warps contain one, and those run a hundred times longer. For the uniform distribution the maximum is only twice the mean. What hurts is a rare and long tail, not variance as such.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mathbb EN=1.99$"
            },
            {
              "pts": 2,
              "item": "$\\mathbb E\\max=28.2$ and $e=7.1\\%$"
            },
            {
              "pts": 1,
              "item": "Rare long tail explained"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "You cap the first kernel at 1 step and send the unfinished elements to a second kernel through a list. What is the total number of warp-steps per 32 elements, compared with (b)? What does this leave out?",
          "hints": [
            "1% of the elements need 99 more steps."
          ],
          "solution": "<p>First kernel: 1 warp-step per 32 elements. Second: $0.01$ of the elements, packed into full warps, 99 further steps each: $0.99$ warp-steps per 32 original elements. Total $1.99$, against $28.2$: a factor of 14, and the efficiency is 1 in this count.</p><p>Left out: building the list, saving and reloading the state of the unfinished elements, scattered loads and stores (neighbours in the list are not neighbours in memory, so up to 32 sectors per request), and a second launch.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$1+0.99=1.99$ warp-steps, a factor of about 14"
            },
            {
              "pts": 1,
              "item": "Names at least two omitted costs, among them the list and scattered access"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "A colleague proposes to run a fixed number of steps for everyone, “to avoid divergence”. When is that a good idea?",
          "hints": [
            "Compare $\\max$ over the warp with $\\max$ over everything."
          ],
          "solution": "<p>With a fixed count $M$ for all, each warp runs $M$ steps, which must cover the largest $N$ of the whole data set. That is never fewer warp-steps than stopping when the warp is done. In (b) it would be 100 for every warp instead of 28.2 on average. It helps only if the counts are nearly equal, so that the test for stopping costs more than it saves, or if a fixed count allows the compiler to unroll the loop. Divergence is avoided in name; the wasted lane time is larger.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Never fewer warp-steps; 100 against 28.2"
            },
            {
              "pts": 1,
              "item": "Useful when counts are nearly equal"
            }
          ]
        }
      ],
      "takeaway": "Efficiency is the mean over the mean maximum. Rare long tails are the worst case, and splitting them off is the remedy."
    },
    {
      "id": "gpu-cuda-x5",
      "title": "Three errors in a profit kernel",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "CPG §2.3.3.2 Shared Memory; §2.3.5 Atomics; §5.4.4.1",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html",
        "relation": "motivated by"
      },
      "stem": "<p>Weights <code>W</code> and returns <code>R</code> are stored by date. The kernel is launched with one block per date and should give the P&amp;L of each date and the total. The launch uses $T=2520$ blocks of 256 threads.</p><pre><code>__global__ void pnl(const float* W, const float* R, float* pnl, float* total, int N) {\n  __shared__ float part[128];\n  int d = blockIdx.x; float v = 0;\n  for (int i = threadIdx.x; i &lt; N; i += blockDim.x) v += W[d*N + i] * R[d*N + i];\n  part[threadIdx.x] = v;\n  if (threadIdx.x == 0) {\n    float s = 0; for (int j = 0; j &lt; blockDim.x; j++) s += part[j];\n    pnl[d] = s;\n    total[0] += s;\n  }\n}</code></pre>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Find the three errors. For each, say which threads collide and whether <code>pnl</code>, <code>total</code> or both can be wrong.",
          "hints": [
            "Compare the array size with the launch. Then look for a value read by a thread that did not write it. Then for a place with several owners."
          ],
          "solution": "<p><strong>1. Array too small.</strong> <code>part</code> has 128 places, but threads 128 to 255 write to <code>part[128..255]</code>, outside the array. Undefined; both outputs can be wrong.</p><p><strong>2. Missing barrier.</strong> Thread 0 reads <code>part[j]</code>, written by thread $j$, with nothing in between that ensures the write has happened. Thread 0 may read old contents. Both outputs can be wrong.</p><p><strong>3. Race on the total.</strong> The first threads of all blocks execute read, add, write on <code>total[0]</code>. Updates get lost. Only <code>total</code> is affected. (Also, <code>total[0]</code> must be zero before the launch.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Array of 128 with 256 threads"
            },
            {
              "pts": 2,
              "item": "Missing barrier before the loop of thread 0, both outputs affected"
            },
            {
              "pts": 2,
              "item": "Race between blocks on total[0], only the total affected"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Repair the kernel with as few changes as possible, and argue that <code>pnl[d]</code> is then the sum of all $N$ products, up to rounding.",
          "hints": [
            "Phases and owners."
          ],
          "solution": "<p>Changes: <code>part[256]</code>; <code>__syncthreads();</code> after the line <code>part[threadIdx.x] = v;</code>; <code>atomicAdd(total, s);</code>.</p><p>Every $i\\lt N$ is $t+256m$ for exactly one thread $t$ and one $m\\ge0$, so each product enters exactly one $v$. In the first phase each thread writes only its own place of <code>part</code>. After the barrier all 256 values are visible and nobody writes them. Thread 0 adds them all, and it is the only thread of the grid that writes <code>pnl[d]</code>, since $d$ is the block number.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Three correct changes"
            },
            {
              "pts": 1,
              "item": "Each product counted once"
            },
            {
              "pts": 1,
              "item": "Phase argument and single owner of pnl[d]"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "We ran the repaired kernel several times with 128 threads per block. <code>pnl</code> was identical bit for bit in all runs; the totals were 0.0096495096, 0.0096495068 and 0.0096495114. With 256 threads per block only 187 of 2520 values of <code>pnl</code> agreed bit for bit with those for 128. Explain all three observations. How do you get a total that does not change from run to run?",
          "hints": [
            "Which sums have a fixed order of additions?"
          ],
          "solution": "<p><strong>pnl repeats.</strong> For a fixed block size each thread adds the same products in the same order, and thread 0 adds the partial sums in the order $j=0,1,\\dots$. The rounding errors are the same each time.</p><p><strong>The total varies.</strong> The atomic additions happen in the order in which blocks finish, which changes, and rounded addition is not associative.</p><p><strong>Another block size, other bits.</strong> With 256 threads the products are grouped differently into partial sums, hence other roundings. The values agree to about $10^{-10}$; neither version is “the” right one.</p><p><strong>Remedy.</strong> Leave the total out of this kernel. Compute it afterwards from <code>pnl</code> in a fixed order: a second launch with a fixed pattern of additions, or a sum of 2520 numbers on the host.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Fixed order within a block"
            },
            {
              "pts": 1,
              "item": "Atomics arrive in varying order, addition not associative"
            },
            {
              "pts": 1,
              "item": "Block size changes the grouping"
            },
            {
              "pts": 1,
              "item": "Second step with a fixed order"
            }
          ]
        }
      ],
      "takeaway": "List the owner of each write and the phase of each read. What remains after that is rounding, and it is reproducible only if the order of additions is fixed."
    },
    {
      "id": "gpu-cuda-x6",
      "title": "The shared memory budget of a histogram",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "CPG §2.3.7 Kernel Launch and Occupancy; §5.1.3",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html",
        "relation": "motivated by"
      },
      "stem": "<p>Compute capability 8.6: at most 16 blocks and 48 warps per SM; 100 KB of shared memory per SM; 48 KB per block as a fixed array, up to 99 KB with an opt-in. A block of 256 threads keeps a private histogram of $k$ counters of 4 bytes, counts <code>per</code> observations and then adds its counters to the global histogram. (1 KB = 1024 bytes. Ignore small overheads and registers.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "How many blocks fit on an SM as a function of $k$? What is the largest $k$ that does not reduce the number below what the warps allow?",
          "hints": [
            "256 threads are 8 warps."
          ],
          "solution": "<p>By warps: $48/8=6$ blocks. By shared memory: $\\lfloor100\\cdot1024/(4k)\\rfloor=\\lfloor25{,}600/k\\rfloor$. So $\\min(6,\\lfloor25{,}600/k\\rfloor)$. Six blocks need $k\\le25{,}600/6=4266.7$: at most $4266$ counters.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "6 blocks by warps"
            },
            {
              "pts": 1,
              "item": "$\\lfloor25600/k\\rfloor$ by shared memory"
            },
            {
              "pts": 1,
              "item": "$k\\le4266$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Fill in blocks per SM and warps in use for $k=4096$, $8192$, $12{,}288$ and $20{,}000$. Which of them needs the opt-in?",
          "hints": [
            "$k=20{,}000$ is 78.1 KB."
          ],
          "solution": "<table><thead><tr><th>$k$</th><th>KB per block</th><th>Blocks per SM</th><th>Warps in use of 48</th></tr></thead><tbody><tr><td>4,096</td><td>16</td><td>6</td><td>48</td></tr><tr><td>8,192</td><td>32</td><td>3</td><td>24</td></tr><tr><td>12,288</td><td>48</td><td>2</td><td>16</td></tr><tr><td>20,000</td><td>78.1</td><td>1</td><td>8</td></tr></tbody></table><p>Only $k=20{,}000$ exceeds 48 KB and needs dynamic shared memory with the opt-in.</p><p>The overhead that the problem told you to ignore is 1 KB per block on this card. With it the count is $\\lfloor100/(S+1)\\rfloor$, and the first row becomes 5 blocks and 40 warps: we counted 5 at 16 KB. The other rows stay.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Blocks 6, 3, 2, 1"
            },
            {
              "pts": 1,
              "item": "Warps 48, 24, 16, 8"
            },
            {
              "pts": 1,
              "item": "Opt-in for 20,000 only"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "For $n=2^{24}$ observations and $k=8192$, how large must <code>per</code> be so that the merging needs at most one global atomic for every ten observations, in the worst case? How many blocks are then launched, and is that enough to fill a card with 28 SMs?",
          "hints": [
            "Merging costs at most $k$ atomics per block."
          ],
          "solution": "<p>Atomics: at most $Gk$ with $G=n/\\texttt{per}$. The condition $Gk\\le n/10$ means $\\texttt{per}\\ge10k=81{,}920$. Then $G=\\lceil2^{24}/81{,}920\\rceil=205$. The card holds $28\\cdot3=84$ blocks at once, so 205 blocks fill it for a little over two rounds. That is enough to use the card, though with so few rounds the last one leaves SMs idle.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\texttt{per}\\ge10k=81{,}920$"
            },
            {
              "pts": 1,
              "item": "205 blocks"
            },
            {
              "pts": 1,
              "item": "84 resident blocks, 2.4 rounds"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "At $k=10^6$ the private histogram is impossible. Give one argument for plain global atomics and one alternative.",
          "hints": [
            "How likely is it that two of 43,008 threads want the same bin?"
          ],
          "solution": "<p>If the bins are used evenly, collisions are rare: with $43{,}008$ threads in flight and $10^6$ bins a given thread meets another in its bin with probability of about $4\\%$ ($1-(1-10^{-6})^{43007}=0.042$). So the queueing at one place, which made atomics slow for few bins, mostly disappears. The random access to memory remains. If the data are concentrated in few bins, this argument fails.</p><p>Alternative: sort the bin numbers and count the length of each run, which needs no atomics; or cut the range of bins into pieces that fit, and make one pass per piece.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Collisions rare for evenly used bins, about 4%"
            },
            {
              "pts": 1,
              "item": "Sort and count runs, or several passes"
            }
          ]
        }
      ],
      "takeaway": "Shared memory per block, blocks per SM and merging cost pull against each other. Three divisions give the workable range."
    },
    {
      "id": "gpu-cuda-x7",
      "title": "Padding a tile",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "CPG §2.3.4.2 Shared Memory Access Patterns",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html",
        "relation": "motivated by"
      },
      "stem": "<p>Shared memory has 32 banks; the 4-byte word number $w$ lies in bank $w\\bmod32$. A bank serves one word per round. A tile is held as <code>float s[32][D]</code>, so element $(r,c)$ with $c\\lt32$ is word $rD+c$. One warp reads 32 elements at once.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "For $D=32$, give the number of rounds when the warp reads (i) a row, (ii) a column, (iii) the main diagonal $r=c$.",
          "hints": [
            "Find the stride in words and use $\\gcd(\\cdot,32)$."
          ],
          "solution": "<p>(i) Stride 1: 1 round. (ii) Stride 32: all in one bank, 32 rounds. (iii) Words $33r$, stride 33: $\\gcd(33,32)=1$, 1 round.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Row 1, column 32"
            },
            {
              "pts": 1,
              "item": "Diagonal 1"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Now pad to $D=33$. Show that element $(r,c)$ lies in bank $(r+c)\\bmod32$, and that rows and columns are free of conflicts.",
          "hints": [
            "$33\\equiv1$."
          ],
          "solution": "<p>$33r+c\\equiv r+c\\pmod{32}$. In a row $r$ is fixed and $c$ runs through $0,\\dots,31$, so $r+c$ takes 32 consecutive values, all different modulo 32. In a column the same holds with $r$ and $c$ exchanged.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$33r+c\\equiv r+c$"
            },
            {
              "pts": 1,
              "item": "Row and column hit 32 different banks"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Padding does not remove conflicts, it moves them. Find the rounds for the main diagonal and for the antidiagonal $r+c=31$ with $D=33$.",
          "hints": [
            "Use the bank formula from (b)."
          ],
          "solution": "<p>Main diagonal: bank $2r\\bmod32$ takes 16 values, each twice: 2 rounds. Antidiagonal: bank $31$ for all 32 elements: 32 rounds, the worst case. With $D=32$ the antidiagonal has words $32r+31-r=31r+31$, stride 31, and no conflict.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Main diagonal 2 rounds"
            },
            {
              "pts": 1,
              "item": "Antidiagonal 32 rounds"
            },
            {
              "pts": 1,
              "item": "With $D=32$ the antidiagonal was free"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "On our card the measured time was proportional to $\\max(2,g)$ for $g$ rounds. A transpose of a tile writes it by rows and reads it by columns. By which factor does padding speed up the shared memory part according to the simple count, and according to the measured rule?",
          "hints": [
            "Add the cost of the write and of the read."
          ],
          "solution": "<p>Simple count: unpadded $1+32=33$, padded $1+1=2$: a factor of $16.5$. Measured rule: unpadded $2+32=34$, padded $2+2=4$: a factor of $8.5$. The whole kernel gains less, because loads and stores in global memory take time as well and padding does not change them.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "16.5 by the simple count"
            },
            {
              "pts": 1,
              "item": "8.5 by the measured rule"
            },
            {
              "pts": 1,
              "item": "Global memory part unchanged"
            }
          ]
        }
      ],
      "takeaway": "Banks are arithmetic modulo 32. Choose the padding for the access patterns the kernel really uses."
    }
  ]
}
);
