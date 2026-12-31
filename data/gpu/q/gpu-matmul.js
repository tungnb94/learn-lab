LAB.extend("gpu-matmul", {
  "questions": [
    {
      "id": "gpu-matmul-q1",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Everything in this module was measured on an RTX 3060: 28 SMs at about 1.92 GHz, 334 GB/s. Boehm's RTX A6000 has the same compute capability, 84 SMs, an advertised 768 GB/s and an advertised 38.7 TFLOP/s, which corresponds to a clock of 1.8 GHz.</p><ol><li>Build the ruler for his card: how many TFLOP/s does a kernel reach that costs $\\kappa$ cycles of the load unit per warp multiply-add?</li><li>Predict his kernels 1, 2, 4 and 5 from the values $\\kappa=34,\\,4,\\,1.25,\\,0.375$.</li><li>He reports 0.31, 1.99, 8.47 and 15.97 TFLOP/s. Where does the model transfer, where does it fail, and is it the same failure as on the RTX 3060?</li><li>Which of the two cards has more memory bandwidth per SM and cycle? What does this imply for the block tile?</li></ol>",
      "whyItMatters": "A model that was fitted on one card earns trust on another. You will often read a benchmark from hardware you do not own.",
      "hints": [
        "A warp multiply-add is 64 FLOP.",
        "$64\\cdot84\\cdot1.8\\cdot10^9/\\kappa$.",
        "The largest register tile is limited by something that the load count does not contain."
      ],
      "keyPoints": [
        "$64\\cdot84\\cdot1.8\\cdot10^9=9.68\\cdot10^{12}$, so $9.68/\\kappa$ TFLOP/s.",
        "Predicted: 0.28, 2.4, 7.7 and 25.8.",
        "Kernel 1 within 8%, kernel 2 too fast by 22%, kernel 4 too slow by 9%, kernel 5 too fast by 60%. On our card kernel 5 also took about 1.6 times the predicted time. The same failure: waiting for global loads that do not overlap.",
        "Bytes per SM and cycle: $768/(84\\cdot1.8)=5.1$ against $334/(28\\cdot1.92)=6.2$, with one advertised and one measured number. Similar, so similar tiles; the A6000 needs slightly larger ones if anything.",
        "Caution: his kernels are different code, with other thread and tile sizes. Agreement of a few per cent is partly luck."
      ],
      "followUps": [
        "Which single measurement on the A6000 would you ask for to test the explanation of kernel 5?",
        "How would the four numbers change on a card with twice the clock and the same memory?"
      ],
      "source": {
        "label": "Boehm (2022), table of kernels 1–10",
        "url": "https://siboehm.com/articles/22/CUDA-MMM",
        "relation": "adapted from"
      }
    },
    {
      "id": "gpu-matmul-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A pull request reads: \"Replaced <code>cp.matmul</code> by a custom kernel. 8.3 against 7.7 TFLOP/s at $N=4096$, best of five, results agree to $10^{-3}$. Eight per cent faster matrix products everywhere.\" The module in question multiplies panels of 2520 by 3000.</p><ol><li>List what the evidence shows and what it does not show.</li><li>Which three checks would you ask for first, and what do you expect them to find?</li><li>Suppose all checks pass. Would you merge?</li></ol>",
      "whyItMatters": "Kernels with a claimed gain over a library will arrive more often now that they can be generated. The burden of proof is the same as for a backtest: chosen sample, best of many, cost of maintenance.",
      "hints": [
        "Neither 2520 nor 3000 is a multiple of 128.",
        "How many variants were tried before this one was reported?",
        "What share of the pipeline's time is the product?"
      ],
      "keyPoints": [
        "Shown: one square size, one card, one precision, minimum of five. The size is a multiple of every tile and was probably the one used for tuning.",
        "Not shown: other shapes. On our card the library wins at 256, 1024 and 8192, where it reaches 9.6 TFLOP/s; the kernel of the lesson reads beyond the matrix unless the sizes are multiples of its tile.",
        "Check 1: the real shape, with a guard test on the memory behind the arrays. Check 2: a sweep of sizes. Check 3: the share of total time. If the product takes 10% of the run, 8% of it is less than 1% in all.",
        "An absolute error of $10^{-3}$ is right for entries of size 64, as for normal inputs with $N=4096$, and meaningless without that scale.",
        "Even if all pass: the tuning is for one card, the library improves with each version, and somebody must maintain the kernel. Merge only if the operation is hot and the gain holds at the shapes used."
      ],
      "followUps": [
        "Which result would make you change your mind?",
        "How would you write the acceptance test so that a generated kernel cannot pass it by reading out of range?"
      ],
      "source": {
        "label": "Boehm (2022), comparison across matrix sizes",
        "url": "https://siboehm.com/articles/22/CUDA-MMM",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-matmul-q3",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>For $C=X^\\top X$ with $X$ of $K$ dates by $N$ stocks, $C$ is symmetric. A kernel computes only the blocks on and above the diagonal, with $T\\times T$ tiles and $T$ dividing $N$. A block on the diagonal notices that it needs only one set of columns.</p><ol><li>Count exactly the elements loaded from global memory, and compare with the kernel that ignores symmetry.</li><li>Count the multiply-adds, if diagonal blocks are computed in full. For which $N/T$ is the total work within 5% of half?</li><li>Does the balance condition for $T$ change? Prove your answer or give the exception.</li><li>Use the argument of the lower bound: does symmetry lower the bound on the traffic, and by which factor at least must it remain of the same order?</li></ol>",
      "whyItMatters": "Covariance matrices are the most common product in equity research, and half of the work is redundant. The derivation shows what symmetry saves and what it does not.",
      "hints": [
        "With $n=N/T$ there are $n(n-1)/2$ blocks above the diagonal and $n$ on it.",
        "Compare loads per multiply-add of an off-diagonal block with the general case.",
        "The bound counts products. How many different products are left?"
      ],
      "keyPoints": [
        "Loads: $K\\big[2T\\cdot\\frac{n(n-1)}2+T\\cdot n\\big]=KTn^2=\\frac{KN^2}T$, exactly half of $\\frac{2KN^2}T$.",
        "Multiply-adds: $KT^2\\frac{n(n+1)}2=\\frac{KN^2}2\\big(1+\\frac1n\\big)$. Within 5% of half for $n\\ge20$.",
        "An off-diagonal block has the same ratio $2T:T^2$ as before, so the condition $T\\ge4F/\\beta$ is unchanged. A diagonal block loads half as much for the same work, so it is better balanced.",
        "At least $KN(N+1)/2$ products $x_{ki}x_{kj}$ with $i\\le j$ remain. In a segment of $M$ transfers at most $2M$ elements of $X$ (playing both roles) and $2M$ sums are touched, so the product count per segment is still at most $(2M)^{3/2}$. The bound becomes $\\frac{KN^2}{4\\sqrt2\\sqrt M}-M$, half of the general one. The order $KN^2/\\sqrt M$ stays.",
        "The saving is a factor of 2 in work and traffic, never more, by this route."
      ],
      "followUps": [
        "Which library routine uses the symmetry? Look up what it writes into the other triangle.",
        "A full product at 7.6 TFLOP/s competes with a symmetric one at 5. Which finishes first?"
      ],
      "source": {
        "label": "Smith et al. (2019), A Tight I/O Lower Bound for Matrix Multiplication",
        "url": "https://arxiv.org/abs/1702.02017",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-matmul-q4",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>\"Of two correct kernels for the same task on the same card, the one with the higher FLOP rate finishes first.\"</p><ol><li>Give a counterexample with numbers in which both kernels are sensible.</li><li>Give a second one in which the precision differs, and say why \"correct\" is then the weak word.</li><li>Under which condition is the statement true? What should be reported in place of TFLOP/s?</li></ol>",
      "whyItMatters": "TFLOP/s is the unit of this module and of every hardware advertisement. It measures how busy the card is, not how soon you get the answer.",
      "hints": [
        "Time is work divided by rate. The statement compares only the rates.",
        "Symmetry, or a method with fewer products.",
        "$X^\\top X$ for 2520 dates and 3000 stocks: 45 GFLOP in full."
      ],
      "keyPoints": [
        "Symmetric product: the full kernel does 45.4 GFLOP at, say, 7.6 TFLOP/s, 6.0 ms. A kernel for one triangle does about 23 GFLOP at 5 TFLOP/s, 4.6 ms. Lower rate, earlier finish.",
        "One level of Strassen's method is another: seven half-size products in place of eight.",
        "Precision: TF32 reaches a higher rate and finishes earlier, so it does not contradict the statement; but a kernel in FP32 with refinement may be needed to reach the same accuracy. Two kernels are comparable only at a stated error.",
        "True if both do the same number of operations. Report the time for the task, with sizes and error; use TFLOP/s to see the distance to the roof.",
        "The same trap: counting operations that a better method would avoid, such as recomputing a rolling sum."
      ],
      "followUps": [
        "Find the analogue in a backtest report: a rate that improves while the result gets worse.",
        "How would you count FLOP for a kernel whose loop length depends on the data?"
      ],
      "source": {
        "label": "Strassen (1969), Gaussian elimination is not optimal",
        "url": "https://doi.org/10.1007/BF02165411",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-matmul-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the computation of pairwise covariances for 3,000 stocks over 2,520 dates when 8% of the returns are missing. Each pair must use exactly the dates on which both exist, with the means of those dates. No Python loop over pairs or dates.</p><ol><li>Write every quantity you need as a matrix product. How many products, and which are symmetric?</li><li>Estimate time and memory on a card with 12 GB at 7.6 TFLOP/s for products of this shape.</li><li>Which of the products must not be computed in FP16, and why? Is FP32 exact for any of them?</li><li>Name two statistical consequences of pairwise deletion that no kernel can repair, and what you would do.</li><li>When would you write your own kernel instead?</li></ol>",
      "whyItMatters": "Missing values are the usual excuse for a custom kernel. Often a mask turned into a matrix does the job with the library.",
      "hints": [
        "Let $M$ be the 0/1 mask and $X_0$ the returns with zeros in the gaps.",
        "$\\sum_t m_{ti}m_{tj}x_{ti}$ is an entry of $X_0^\\top M$.",
        "Which integers can FP16 represent without gaps?"
      ],
      "keyPoints": [
        "$n=M^\\top M$ (symmetric), $s=X_0^\\top M$ (not symmetric; $s^\\top$ gives the other mean), $p=X_0^\\top X_0$ (symmetric). Then $c_{ij}=\\big(p_{ij}-s_{ij}s_{ji}/n_{ij}\\big)/(n_{ij}-1)$. Three products.",
        "45.4 GFLOP each, 6 ms each, about 18 ms in all. Memory: inputs $2\\cdot30$ MB, each result 36 MB. No problem on 12 GB.",
        "The counts: integers above 2048 are not all representable in FP16, and $n_{ij}$ reaches 2520. FP32 is exact for the counts, since integers up to $2^{24}$ are represented exactly. Centre the returns roughly first, so that $p-ss/n$ does not cancel.",
        "The matrix need not be positive semidefinite, and its entries rest on different samples and have different errors. Shrink, clip eigenvalues, or use a model for the gaps. If gaps depend on returns (suspensions, listings), the estimates are biased.",
        "Own kernel only if the rule per pair is not a sum of products: a median, a robust weight that depends on the pair, or a lag rule per pair."
      ],
      "followUps": [
        "Extend the design to exponential weights. How many products now?",
        "A pair has 30 common dates. What should the output contain?"
      ],
      "source": {
        "label": "Module text; our own design task",
        "url": "https://siboehm.com/articles/22/CUDA-MMM",
        "relation": "original"
      }
    },
    {
      "id": "gpu-matmul-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>CPU libraries solved this problem first. Goto and van de Geijn (2008) describe the structure still used today, and Low et al. (2016) show how to compute its sizes from the machine's data without a search.</p><ol><li>Draw the correspondence: micro-kernel, L1, L2, L3 on the CPU; register tile, shared memory, L2, threads and blocks on the GPU. Where does it break?</li><li>CPU libraries copy (\"pack\") pieces of the matrices into contiguous buffers before use. Which step of our kernels does this, and why is it needed in both?</li><li>We needed a search for the last 20 to 30%, and Boehm for his last 5 to 8%. Why might a formula be enough on a CPU and not on a GPU?</li></ol>",
      "whyItMatters": "The idea of nested tiles outlives each generation of hardware. Seeing it twice tells you which part is principle and which is accident.",
      "hints": [
        "Who decides what stays in a CPU cache, and who in shared memory?",
        "How many resident blocks share a register file? What is the analogue on a CPU core?",
        "Think of the bank conflicts of the naive kernel at $N=4096$."
      ],
      "keyPoints": [
        "Register tile to micro-kernel tile; piece in shared memory to packed piece in cache; in both, partial sums sit in registers.",
        "Breaks: the CPU cache is managed by hardware, shared memory by the program. A core runs one or two threads with fixed registers; an SM divides its registers among as many threads as the program asks for, so tile size and parallelism compete.",
        "Packing is the copy into shared memory (and the transposition of the piece of A). It gives unit stride, avoids many lines or banks that collide, and turns repeated slow reads into one.",
        "On the GPU occupancy is a step function of registers and shared memory, compiler decisions change the register count, and the overlap of loading and computing depends on scheduling that is not documented. The analytical model has fewer unknowns on a CPU.",
        "Open: nobody has shown that a GPU formula is impossible. The evidence is only that ours fails for some tiles."
      ],
      "followUps": [
        "What would be needed to make the prediction for the 8×8 tile right without fitting?",
        "Where is the analogue of NUMA on a multi-GPU machine?"
      ],
      "source": {
        "label": "Goto & van de Geijn (2008), Anatomy of high-performance matrix multiplication; Low et al. (2016)",
        "url": "https://doi.org/10.1145/1356052.1356053",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-matmul-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Is the vendor library close to the best possible for matrix products, so that generated kernels should aim elsewhere? CUDA-L2 (2025) reports gains of 19.2% over cuBLAS on average for half precision. AdaExplore (2026) reports that its best Triton matrix product reaches 0.42 of cuBLAS on a B200.</p><ol><li>Can both be true? Compare precision, language, search budget and what is averaged.</li><li>Make the strongest case for each side.</li><li>Which result would settle the question for the products in your own research?</li></ol>",
      "whyItMatters": "You will have to decide where to spend search effort, yours or a model's. The answer depends on the baseline more than on the method.",
      "hints": [
        "One system is trained for a single operation. The other is a general agent.",
        "A library serves all shapes with a limited set of kernels.",
        "What does our own table by matrix size show?"
      ],
      "keyPoints": [
        "Both can be true: a specialised search with a large budget on one operation in CUDA, against a general agent with 100 steps in a language that hides warps and shared memory.",
        "For “there is room”: the library must cover every shape and chooses among prepared kernels; a kernel per configuration can be better. Our own tuned FP32 kernel was 4 to 10% faster at one size.",
        "For “close to the best”: our kernel lost at most other sizes; the general agent stays far behind; a gain measured as the best of many timed candidates is biased upwards.",
        "Both papers are reports by the authors of the systems. Independent repetition would weigh more.",
        "For research work the product is rarely the bottleneck, and transfer and precision matter more. A settling test: own shapes, fixed library version, fresh timings of the selected kernel, end-to-end time."
      ],
      "followUps": [
        "How would you correct a reported gain for the number of candidates that were timed?",
        "For which operation in your pipeline is the baseline weakest?"
      ],
      "source": {
        "label": "CUDA-L2, arXiv 2512.02551; AdaExplore, arXiv 2604.16625",
        "url": "https://arxiv.org/abs/2512.02551",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "There is room above the library: a search per configuration finds faster kernels, because a library must serve all shapes with a limited set.",
          "refs": [
            {
              "label": "CUDA-L2: Surpassing cuBLAS Performance for Matrix Multiplication through Reinforcement Learning (2025)",
              "url": "https://arxiv.org/abs/2512.02551"
            }
          ]
        },
        {
          "position": "The library is a strong baseline that general kernel generation does not reach. The effort pays where no tuned routine exists.",
          "refs": [
            {
              "label": "AdaExplore: Failure-Driven Adaptation and Diversity-Preserving Search for Efficient Kernel Generation (2026)",
              "url": "https://arxiv.org/abs/2604.16625"
            }
          ]
        }
      ]
    }
  ],
  "projects": [],
  "problems": [
    {
      "id": "gpu-matmul-x1",
      "title": "Factor returns to stock returns",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Smith et al. (2019), tiles and lower bound",
        "url": "https://arxiv.org/abs/1702.02017",
        "relation": "motivated by"
      },
      "stem": "<p>Common returns $C=AB$: $A$ holds $K$ factor returns on $M=2520$ dates, $B$ the exposures of $N=3000$ stocks to the $K$ factors. All numbers are float32. Roofs: $F=13.4$ TFLOP/s, $B_m=334$ GB/s, so $F/B_m=40.1$ FLOP per byte.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "For $K=50$ compute the FLOP, the smallest number of bytes that must move, and the two least times. Which roof decides?",
          "hints": [
            "$2MNK$ and $4(MK+KN+MN)$."
          ],
          "solution": "<p>$2\\cdot2520\\cdot3000\\cdot50=756$ MFLOP, $0.056$ ms. Bytes: $4(126{,}000+150{,}000+7{,}560{,}000)=31.3$ MB, $0.094$ ms. Memory decides, by a factor of 1.7. Almost all of the traffic is the output.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "756 MFLOP and 0.056 ms"
            },
            {
              "pts": 1,
              "item": "31.3 MB and 0.094 ms"
            },
            {
              "pts": 1,
              "item": "Memory binds; the output dominates"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "From which $K$ on is the arithmetic the limit, if every element moves only once?",
          "hints": [
            "Set $\\frac{2MNK}{4(MK+KN+MN)}=40.1$ and solve for $K$."
          ],
          "solution": "<p>$MNK=80.24\\,(K(M+N)+MN)$, so $K\\,(MN-80.24(M+N))=80.24\\,MN$. With $M+N=5520$ and $MN=7.56\\cdot10^6$:</p>$$K=\\frac{80.24\\cdot7.56\\cdot10^6}{7.56\\cdot10^6-442{,}925}=85.2.$$<p>With 86 factors or more the arithmetic decides. A model with 50 factors is limited by writing the result.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct equation"
            },
            {
              "pts": 1,
              "item": "Solution near 85"
            },
            {
              "pts": 1,
              "item": "Interpretation: small $K$ means memory-bound, whatever the kernel"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Now let $K$ be large, and store $B$ in half precision (2 bytes) while $A$ stays at 4 bytes. A block computes a tile with $T_r$ rows and $T_c$ columns, $T_rT_c=R$ fixed. Find the tile with the fewest bytes loaded, and the saving against the square tile. Prove that it is optimal.",
          "hints": [
            "An element of $A$ serves $T_c$ products, an element of $B$ serves $T_r$.",
            "Minimise $\\frac\\alpha{T_c}+\\frac\\beta{T_r}$ with a fixed product."
          ],
          "solution": "<p>Per product the block loads $\\frac\\alpha{T_c}+\\frac\\beta{T_r}$ bytes with $\\alpha=4$, $\\beta=2$. By the inequality of the means this is at least $2\\sqrt{\\alpha\\beta/(T_rT_c)}=2\\sqrt{\\alpha\\beta/R}$, with equality if and only if $\\frac\\alpha{T_c}=\\frac\\beta{T_r}$, that is $T_c/T_r=\\alpha/\\beta=2$.</p><p>So the best tile is twice as wide as high. It loads $2\\sqrt{8/R}=5.657/\\sqrt R$ bytes per product, the square one $6/\\sqrt R$. The saving is 5.7%.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Cost $\\alpha/T_c+\\beta/T_r$ with the right assignment"
            },
            {
              "pts": 2,
              "item": "Bound and equality case proved"
            },
            {
              "pts": 1,
              "item": "Ratio 2 and saving of 5.7%"
            }
          ]
        }
      ],
      "takeaway": "For few factors the output decides. For many, the tile should be longer on the side that saves the more expensive input, but the square is hard to beat by much."
    },
    {
      "id": "gpu-matmul-x2",
      "title": "Two tiles of equal size",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Boehm (2022), kernels 4 and 5",
        "url": "https://siboehm.com/articles/22/CUDA-MMM",
        "relation": "motivated by"
      },
      "stem": "<p>Two register tiles hold 32 partial sums: $m\\times n=4\\times8$ and $8\\times4$. Blocks have $16\\times16$ threads and pieces of depth 16, $N=4096$. On our card a narrow word from shared memory costs 2 cycles per warp, a word that is part of a wide load 1 cycle. The compiler merges the loads of $A$ (along $k$) but not those of $B$. One cycle per warp multiply-add is 40 ms. A step loads $m$ words of $A$ and $n$ words of $B$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Predict both times from the loads from shared memory. Why do they differ, although both tiles load 12 words per step?",
          "hints": [
            "Cycles per step: $m\\cdot1+n\\cdot2$, divided by $mn$."
          ],
          "solution": "<p>$4\\times8$: $(4+16)/32=0.625$ cycles, 25 ms. $8\\times4$: $(8+8)/32=0.5$ cycles, 20 ms. The number of words is the same. The tall tile takes more of them from $A$, where they are cheap.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "25 ms"
            },
            {
              "pts": 1,
              "item": "20 ms"
            },
            {
              "pts": 1,
              "item": "Reason: words of $B$ cost twice as much"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "How long do the loads from global memory take for both, at the 480 GB/s we observed for tiles of this order? And the arithmetic?",
          "hints": [
            "Block tiles are $64\\times128$ and $128\\times64$.",
            "$N^3(1/T_r+1/T_c)$ elements of 4 bytes."
          ],
          "solution": "<p>Both: $4096^3\\,(1/64+1/128)\\cdot4=6.44$ GB, $13.4$ ms at 480 GB/s. The arithmetic: 10.3 ms at 13.4 TFLOP/s.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Block tiles 64 by 128"
            },
            {
              "pts": 1,
              "item": "6.44 GB and 13.4 ms"
            },
            {
              "pts": 1,
              "item": "10.3 ms"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Measured: 30.5-31.3 ms for $4\\times8$ and 24.0-24.1 ms for $8\\times4$. Compare with the longest of the three jobs and with their sum. What does the ranking tell you, and what the level? Suggest one change to the kernel that would help both.",
          "hints": [
            "Neither the maximum nor the sum fits. How far is each measurement from the maximum?"
          ],
          "solution": "<p>Longest job: 25 and 20 ms. Sums: 48.7 and 43.7 ms. The measurements are 5.5-6.3 and 4.0-4.1 ms above the longest job, and far below the sum. So most of the work overlaps and part of it does not. The ranking and the difference (predicted 5 ms, measured about 7) follow the loads from shared memory, which therefore still bind.</p><p>Change: store the pieces of $A$ transposed and use wide loads on both sides. The count becomes $12/32=0.375$ cycles, 15 ms, for both tiles. Double buffering or more resident blocks would attack the remaining 4 to 6 ms.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Maximum and sum computed"
            },
            {
              "pts": 2,
              "item": "Ranking explained by shared loads, excess by partial overlap"
            },
            {
              "pts": 1,
              "item": "A change with a reason"
            }
          ]
        }
      ],
      "takeaway": "Counting instructions by price ranks variants well, even where the absolute level is off."
    },
    {
      "id": "gpu-matmul-x3",
      "title": "Why did the kernel get slower?",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "CPG §5.1.3; Nsight Compute Triage §3.8",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html",
        "relation": "motivated by"
      },
      "stem": "<p>Compute capability 8.6: per SM at most 16 blocks, 48 warps, 65,536 registers and 100 KB of shared memory. Registers are handed out in multiples of 8 per thread, and each block takes 1 KB of shared memory in addition to its own. A kernel for rolling statistics uses blocks of 192 threads, 40 registers and 10 KB of shared memory. After a harmless-looking change it uses 56 registers.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the resident blocks before and after. Which limit binds in each case?",
          "hints": [
            "Four numbers for each version."
          ],
          "solution": "<p>Warps: $48/6=8$. Shared memory: $\\lfloor100/11\\rfloor=9$. Registers before: $65{,}536/(192\\cdot40)=8.5$, 8 blocks. After: $65{,}536/(192\\cdot56)=6.1$, 6 blocks. Before: warps and registers bind together, 8 blocks, 100% occupancy. After: registers, 6 blocks, 36 warps, 75%. (We counted 8 and 6 on our card.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "8 before"
            },
            {
              "pts": 1,
              "item": "6 after"
            },
            {
              "pts": 1,
              "item": "Limits named, occupancy 100% and 75%"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "A colleague proposes blocks of 96 threads with the same 56 registers and the same 10 KB per block. How many blocks and warps are resident now? Is this better?",
          "hints": [
            "The limit on shared memory is per block."
          ],
          "solution": "<p>Warps: 16. Registers: $65{,}536/(96\\cdot56)=12.2$, 12 blocks. Shared memory: 9 blocks. So 9 blocks, only 27 warps, 56%. Worse: each block still takes 11 KB and now carries half as many threads. (Counted: 9.) It would help only if the shared memory per block shrank with the block.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Shared memory binds, 9 blocks"
            },
            {
              "pts": 1,
              "item": "27 warps, 56%"
            },
            {
              "pts": 1,
              "item": "Reason: shared memory per thread doubled"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The kernel ran 30% slower after the change. Give two explanations: one in which occupancy is the cause, and one in which it is not. Describe an experiment for each that changes nothing else.",
          "hints": [
            "How can you change the number of resident blocks without touching the code of the loop?",
            "What else could 16 more registers be a sign of?"
          ],
          "solution": "<p><strong>Occupancy:</strong> with fewer warps the SM idles while all wait for memory. Test: take the <em>old</em> version and give it unused shared memory, so that only 6 blocks fit ($\\lfloor100/(S+1)\\rfloor=6$, for example $S=15$ KB). If it slows down by the same 30%, occupancy explains it.</p><p><strong>Not occupancy:</strong> the change added work, for example more loads per step, and the registers are only a by-product. Test: run the <em>new</em> version with unused shared memory for 3 to 5 blocks. If its time hardly changes between 5 and 6 blocks, the number of blocks is not the limit. Counting loads in the source, or switching off the new part, then finds the cause.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mechanism of occupancy"
            },
            {
              "pts": 1,
              "item": "Test by padding the old version, with a valid $S$"
            },
            {
              "pts": 1,
              "item": "An alternative cause"
            },
            {
              "pts": 1,
              "item": "A test that separates it"
            }
          ]
        }
      ],
      "takeaway": "Compute the four limits before and after each change. Then test whether the number of blocks matters at all."
    },
    {
      "id": "gpu-matmul-x4",
      "title": "Prices, half precision and the mean",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "PyTorch 2.11, CUDA semantics: TF32",
        "url": "https://docs.pytorch.org/docs/2.11/notes/cuda.html",
        "relation": "motivated by"
      },
      "stem": "<p>TF32 rounds each input of a product to 10 bits of fraction: a number in $[2^e,2^{e+1})$ is rounded to a multiple of $2^{e-10}$. The sums are kept in FP32. Take $x_{ti}=100+z_{ti}$, a price-like series, with independent standard normal $z$ and $T=2520$ dates. We want the covariance matrix of the series, which is close to the identity.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "What is the spacing of TF32 numbers near 100? Treat the rounding error $\\varepsilon$ as uniform and compute its standard deviation. By how much does it raise the variance of a series?",
          "hints": [
            "$64\\le100\\lt128$.",
            "A uniform error of width $h$ has standard deviation $h/\\sqrt{12}$."
          ],
          "solution": "<p>$e=6$, spacing $h=2^{-4}=0.0625$. Standard deviation $0.0625/\\sqrt{12}=0.0180$. The variance rises by $0.018^2=3.3\\cdot10^{-4}$, relative to 1. Harmless.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Spacing 1/16"
            },
            {
              "pts": 1,
              "item": "0.018"
            },
            {
              "pts": 1,
              "item": "3.3e-4"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "The program computes $\\hat c_{ij}=\\frac1T\\sum_t\\hat x_{ti}\\hat x_{tj}-\\mu_i\\mu_j$, where $\\hat x=x+\\varepsilon$ is rounded inside the product and the means $\\mu$ were computed in FP32 from the unrounded data. Estimate the size of the error of an off-diagonal element, and compare with the sampling error of a covariance.",
          "hints": [
            "Write $\\hat x_{ti}\\hat x_{tj}-x_{ti}x_{tj}\\approx x_{ti}\\varepsilon_{tj}+x_{tj}\\varepsilon_{ti}$, with $x\\approx100$.",
            "The error is a sum of two averages of $T$ independent terms."
          ],
          "solution": "<p>The leading error is $100\\,(\\bar\\varepsilon_i+\\bar\\varepsilon_j)$. Each average has standard deviation $0.0180/\\sqrt{2520}=3.6\\cdot10^{-4}$. So the error has standard deviation $100\\cdot\\sqrt2\\cdot3.6\\cdot10^{-4}=0.051$. The sampling error of a covariance of unit-variance series is $1/\\sqrt{2520}=0.020$. The rounding error is 2.5 times as large as the noise in the data. (Simulation with 400 series: 0.052.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Error term: 100 times the average rounding errors"
            },
            {
              "pts": 1,
              "item": "Averages 3.6e-4"
            },
            {
              "pts": 1,
              "item": "About 0.051"
            },
            {
              "pts": 1,
              "item": "Larger than the sampling error 0.020"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Give two remedies: one that changes the order of the operations and one that changes only which mean is subtracted. Estimate the error of the first. Would FP16 also work for the original data, or for daily prices in Vietnamese dong?",
          "hints": [
            "After centring, the relative error per element is about $3\\cdot10^{-4}$ and errors average out over $T$.",
            "The largest FP16 number is 65,504."
          ],
          "solution": "<p><strong>Centre first.</strong> The inputs are then of size 1 with a relative error of $2.1\\cdot10^{-4}$. The error of an average of 2520 products with two such factors is about $\\sqrt2\\cdot2.1\\cdot10^{-4}/\\sqrt{2520}=5.9\\cdot10^{-6}$ (simulation: $5.9\\cdot10^{-6}$).</p><p><strong>Subtract the means of the rounded data,</strong> $\\bar{\\hat x}_i\\bar{\\hat x}_j$. Then $\\hat c$ is the exact covariance of $\\hat x$, the large term cancels, and what is left is of order $\\sqrt2\\cdot0.018/\\sqrt{2520}=5\\cdot10^{-4}$ (simulation with exact sums: $5.1\\cdot10^{-4}$). This remedy has a weakness: the two terms are near $10^4$, where FP32 numbers are $10^{-3}$ apart, so with sums in FP32 the difference carries a second error of that size (simulation: $1.2\\cdot10^{-3}$ in all). Centring is the better remedy.</p><p>FP16 has the same 10 bits, so near 100 it rounds in the same way, but a sum of 2520 products of $10^4$ is $2.5\\cdot10^7$ and overflows if the output is FP16 too. Prices in dong are often above 65,504 and overflow at the input. Centred and scaled returns are fine.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Centre first"
            },
            {
              "pts": 1,
              "item": "Error about 6e-6"
            },
            {
              "pts": 1,
              "item": "Means of the rounded data, with the reason"
            },
            {
              "pts": 1,
              "item": "FP16: overflow named"
            }
          ]
        }
      ],
      "takeaway": "Low precision is a question of centring and scale before it is a question of bits."
    },
    {
      "id": "gpu-matmul-x5",
      "title": "Four dots on a roofline",
      "points": 10,
      "difficulty": 1,
      "source": {
        "label": "Nsight Compute Profiling Guide §2.9",
        "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html",
        "relation": "motivated by"
      },
      "stem": "<p>A profiler gives these four kernels of a research pipeline. The roofs are 334 GB/s and 13.4 TFLOP/s.</p><table><thead><tr><th>Kernel</th><th>FLOP per byte</th><th>TFLOP/s</th><th>Time per day, s</th></tr></thead><tbody><tr><td>P: cross-sectional z-scores</td><td>0.5</td><td>0.15</td><td>40</td></tr><tr><td>Q: covariance, own kernel</td><td>32</td><td>2.5</td><td>25</td></tr><tr><td>R: Monte Carlo paths</td><td>500</td><td>12.3</td><td>30</td></tr><tr><td>S: rolling regression</td><td>4</td><td>0.20</td><td>15</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the bound and the share of it for each kernel. Which two are close to their roof?",
          "hints": [
            "Bound $=\\min(13.4,\\ 0.334\\,I)$ TFLOP/s."
          ],
          "solution": "<p>P: bound 0.167, share 90%. Q: 10.7, 23%. R: 13.4, 92%. S: 1.34, 15%. P is at the memory roof, R at the arithmetic roof.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Four bounds"
            },
            {
              "pts": 1,
              "item": "Four shares"
            },
            {
              "pts": 1,
              "item": "P and R"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "You can work on one kernel. How many seconds per day can you save at most by getting closer to the roof, for each? Which do you choose, and what would you look at first?",
          "hints": [
            "Saved time $=t\\,(1-\\text{share})$."
          ],
          "solution": "<p>P: 4 s. Q: $25\\cdot(1-0.234)=19$ s. R: 2.5 s. S: $15\\cdot(1-0.150)=12.8$ s. Choose Q. First step: replace it by the library product. Then S: count its loads and check occupancy and spills, since the dot lies far below both roofs.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Savings of about 4, 19, 2.5 and 13 s"
            },
            {
              "pts": 1,
              "item": "Q, with a sensible first step"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A new card has twice the memory bandwidth and the same arithmetic. Which kernels gain for certain, which probably, which not? How else could P become faster on the old card?",
          "hints": [
            "What does each kernel wait for?"
          ],
          "solution": "<p>P gains almost a factor of 2, since it waits for memory. R gains nothing. Q and S are far below the memory roof, so they do not wait for bandwidth in the first place; they gain only as far as their global loads are part of the waiting. That must be measured.</p><p>On the old card P can only move to the right: fewer bytes for the same result, for example by fusing it with the next kernel that reads the same panel, or by a smaller data type.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "P gains, R does not"
            },
            {
              "pts": 1,
              "item": "Q and S uncertain, with the reason"
            },
            {
              "pts": 1,
              "item": "Raise the intensity of P"
            }
          ]
        }
      ],
      "takeaway": "Close to a roof, change the algorithm or the card. Far below it, find out what the kernel waits for."
    },
    {
      "id": "gpu-matmul-x6",
      "title": "Twenty factors, a hundred thousand dates",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "cuBLAS documentation §2.1.10, split K",
        "url": "https://docs.nvidia.com/cuda/cublas/index.html",
        "relation": "motivated by"
      },
      "stem": "<p>From minute data you need $F^\\top F$ for 20 factor series with $K=100{,}000$ observations each, in float32. That is a product of a $20\\times K$ and a $K\\times20$ matrix. The card has 28 SMs, 13.4 TFLOP/s and 334 GB/s.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the FLOP and the bytes, treating the two factors as separate inputs, and both least times. Which roof decides, and why is this product different from a square one?",
          "hints": [
            "$2\\cdot400\\cdot K$ FLOP."
          ],
          "solution": "<p>80 MFLOP, $6.0$ µs. $2\\cdot20\\cdot10^5\\cdot4=16$ MB, $47.9$ µs. Memory decides: 5 FLOP per byte. The intensity is $T/4$ with $T\\le20$, because an input can serve at most 20 results. No kernel can change this.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "6 µs"
            },
            {
              "pts": 1,
              "item": "48 µs"
            },
            {
              "pts": 1,
              "item": "Intensity limited by the 20 results per input"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The tiled kernel of the lessons gives each block a tile of $C$. With tiles of $32\\times32$, how many SMs work? What does this do to the arithmetic time? Propose a scheme that uses all SMs and count its extra operations and memory.",
          "hints": [
            "The result has only 400 elements.",
            "Cut the sum over $k$ into $S$ pieces."
          ],
          "solution": "<p>All 400 results fit in one tile, so there is one block and one SM of 28 works. Its arithmetic roof is $13.4/28=0.479$ TFLOP/s, so at least $167$ µs, more than three times the memory time.</p><p>Split $k$ into $S$ pieces, one block each: $C=\\sum_{s}C^{(s)}$ with $C^{(s)}$ the product over piece $s$. Then add the $S$ partial results. For $S=56$: $55\\cdot400=22{,}000$ extra additions, against $8\\cdot10^7$ operations, and $56\\cdot400\\cdot4=90$ KB. Negligible.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "One block, one SM"
            },
            {
              "pts": 1,
              "item": "167 µs"
            },
            {
              "pts": 1,
              "item": "Split along $k$ and add"
            },
            {
              "pts": 1,
              "item": "Extra cost counted"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Is the split result identical bit by bit to the unsplit one? Which way of adding is more accurate, and does this matter for the use as a covariance? The library took 88 to 102 µs on our card. Is anything left to gain?",
          "hints": [
            "Floating-point addition is not associative.",
            "Compare with the bound from (a), and with the cost of a call."
          ],
          "solution": "<p>No: the order of the additions changes, so the last bits differ. The split sum is usually the more accurate one, since each piece accumulates fewer rounding errors. The difference is of relative order $10^{-7}$ to $10^{-6}$, far below the sampling error. It matters only for tests that compare bits.</p><p>88 to 102 µs is about twice the bound of 48 µs, and a call alone costs some 15 µs. With $K=10^6$ we measured 0.55 ms against a bound of 0.48 ms, so the library is close to the roof when the job is large enough. Nothing worth writing a kernel for.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Not identical, with the reason"
            },
            {
              "pts": 1,
              "item": "Accuracy and relevance"
            },
            {
              "pts": 1,
              "item": "Judgement against the bound"
            }
          ]
        }
      ],
      "takeaway": "With few outputs, parallelism must come from the summed index, and memory bandwidth sets the limit."
    },
    {
      "id": "gpu-matmul-x7",
      "title": "Does one level of Strassen pay?",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Strassen (1969), Gaussian elimination is not optimal",
        "url": "https://doi.org/10.1007/BF02165411",
        "relation": "motivated by"
      },
      "stem": "<p>Strassen's method computes a product of two $N\\times N$ matrices from 7 products of size $N/2$ and 18 additions or subtractions of matrices of size $N/2$. Use the library for the 7 products. Model: a product of size $n$ takes $2n^3/F$ with $F=7.7$ TFLOP/s for every $n$; an addition reads two matrices and writes one, at $B=334$ GB/s, in float32.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write the time of one Strassen level and of the direct product. Show that the method pays if and only if $N\\gt216\\,F/B$, and evaluate. ($F$ in FLOP/s, $B$ in bytes/s.)",
          "hints": [
            "$7\\cdot2(N/2)^3=\\frac78\\cdot2N^3$.",
            "An addition moves $12(N/2)^2=3N^2$ bytes."
          ],
          "solution": "<p>Direct: $2N^3/F$. Strassen: $\\frac{7}{8}\\cdot\\frac{2N^3}F+\\frac{18\\cdot3N^2}{B}$. It pays if $\\frac{N^3}{4F}\\gt\\frac{54N^2}B$, that is $N\\gt216\\,F/B$. With $F/B=23.05$ FLOP per byte: $N\\gt4980$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "7/8 of the product time"
            },
            {
              "pts": 1,
              "item": "$54N^2$ bytes of additions"
            },
            {
              "pts": 1,
              "item": "Threshold about 4980"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "We measured (direct against Strassen, ms): $N=4096$: 17.0 and 18.9; $N=6144$: 60.5 and 59.8; $N=8192$: 114 and 138. Compare with the model. Which assumption fails at 8192? (A direct product of size 4096 took 17.25 ms in the same run.)",
          "hints": [
            "Compute $7\\cdot17.25$ and the additions for $N=8192$.",
            "What $F$ does the direct product reach at 8192?"
          ],
          "solution": "<p>Model at 4096: $17.8$ against $15.6+2.7=18.3$ ms: loses, as measured. At 6144: $60.2$ against $52.7+6.1=58.8$ ms: a gain of 2%, measured 1%. At 8192 the model says $142.8$ against $124.9+10.9=135.8$ ms, a gain of 5%, and the measurement shows a loss of 21%.</p><p>The Strassen time itself is right: $7\\cdot17.25+10.9=131.6$ ms, measured 138. The direct product is much faster than assumed: $2\\cdot8192^3/0.114\\,\\text{s}=9.6$ TFLOP/s. The library is faster at this size than at 4096; we do not know why (it may choose another kernel). The assumption of one $F$ for all $n$ fails, in the baseline.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Model agrees at 4096"
            },
            {
              "pts": 1,
              "item": "Model agrees at 6144"
            },
            {
              "pts": 2,
              "item": "At 8192: the baseline reaches 9.6 TFLOP/s; $F$ is not constant"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Let $W(n)$ be the number of multiplications if the method is applied recursively down to size 1, $n=2^p$. Derive $W$. Why does this not contradict the lower bound $N^3/(2\\sqrt2\\sqrt M)-M$ for the traffic? Name the step of its proof that fails. Finally: the largest relative error grew from $5.7\\cdot10^{-7}$ to $1.6\\cdot10^{-6}$ in our test at 4096. Give the reason in one sentence.",
          "hints": [
            "$W(n)=7W(n/2)$.",
            "Which products does the bound count?",
            "What happens to the size of the numbers when blocks are added before multiplying?"
          ],
          "solution": "<p>$W(1)=1$ and $W(n)=7W(n/2)$ give $W(2^p)=7^p=n^{\\log_27}\\approx n^{2.807}$.</p><p>The bound assumes that all $N^3$ products $a_{ik}b_{kj}$ are computed. Strassen's method computes fewer products, and of sums of elements. The first step, \\u201c$N^3$ products divided by the products per segment\\u201d, fails. So does the geometric step: a product $(a+a')(b+b')$ is not a point $(i,j,k)$, so the inequality for shadows does not apply. The bound says nothing about the method.</p><p>The error grows because the method multiplies sums of blocks, which are larger than the blocks, and then subtracts large intermediate results from each other; the rounding errors of the large numbers stay in the small difference.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$n^{\\log_27}$ derived"
            },
            {
              "pts": 2,
              "item": "The counting of $N^3$ products, or the point $(i,j,k)$, named as the failing step"
            },
            {
              "pts": 1,
              "item": "Larger intermediate values and cancellation"
            }
          ]
        }
      ],
      "takeaway": "Fewer operations pay only if the extra traffic is cheaper than the operations saved, and against a baseline that may move."
    }
  ]
});
