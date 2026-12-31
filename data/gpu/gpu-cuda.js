LAB.module("gpu", {
  "id": "gpu-cuda",
  "order": 2,
  "title": "The CUDA programming model",
  "summary": "What a kernel is and how to predict its speed: threads, blocks and grids; which 32 threads move together and what they fetch; what a branch costs; how threads of a block cooperate without losing data. Each mechanism comes with a short proof, a prediction and a measurement on an RTX 3060.",
  "sources": [
    {
      "label": "NVIDIA — CUDA Programming Guide 13.5, §1.2, §2.1, §2.3, §3.2, §5.1, §5.4, §5.8",
      "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/"
    },
    {
      "label": "NVIDIA — CUDA C++ Best Practices Guide, ch. 13",
      "url": "https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html"
    },
    {
      "label": "CuPy — User-Defined Kernels",
      "url": "https://docs.cupy.dev/en/stable/user_guide/kernel.html"
    },
    {
      "label": "Boehm (2022) — How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog",
      "url": "https://siboehm.com/articles/22/CUDA-MMM"
    },
    {
      "label": "NVIDIA — Nsight Compute: Profiling Guide and Compute Triage",
      "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html"
    },
    {
      "label": "Hwu, Kirk & El Hajj — Programming Massively Parallel Processors, ch. 2–6 and 9 (optional, paid)",
      "url": ""
    }
  ],
  "lessons": [
    {
      "id": "gpu-cuda-1",
      "title": "The first kernel: host, device, grid, block, thread",
      "minutes": 70,
      "links": [
        {
          "label": "CPG §1.2: Programming Model",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html"
        },
        {
          "label": "CPG §2.1: Intro to CUDA C++",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/intro-to-cuda-cpp.html"
        },
        {
          "label": "CPG §2.3.1–2.3.2: Basics of SIMT, Thread Hierarchy",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html"
        },
        {
          "label": "CuPy: User-Defined Kernels (raw kernels and arguments)",
          "url": "https://docs.cupy.dev/en/stable/user_guide/kernel.html"
        },
        {
          "label": "PMPP ch. 2 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The kernel has no loop over the array. The launch is the loop, and the index line decides who does what.</li><li>The proof that $i=bB+t$ gives every element exactly one owner, and that $\\lceil n/B\\rceil$ blocks are enough and necessary.</li><li>CuPy takes the grid in blocks and checks nothing. A Python float for a <code>float</code> parameter gives a wrong number without a message.</li><li>The lab on block size: the limit of 16 blocks and 48 warps per SM, combined with Little's law, predicts a curve over a factor of 30.</li></ul><h3>Predict before you read</h3><ol><li>$n=1000$ elements, blocks of 256. Which block and thread compute element 700? How many threads do nothing?</li><li>You pass $n$ in place of $n/256$ as the grid. Is the result wrong, slow, or both?</li><li>A block of one thread is legal. What fraction of the memory bandwidth can such a kernel reach on a card with 28 SMs?</li></ol><h3>Leave with</h3><p>Every kernel starts with three questions: what does one thread own, how many blocks are there, and which 32 threads form a warp?</p><h3>Equity-QR angle</h3><p>For a statistic per stock the natural launch has one thread per stock. With 3,000 stocks that fills 7% of the places on this card. One panel is a small job for a GPU; many variants of it are not.</p>"
    },
    {
      "id": "gpu-cuda-2",
      "title": "Grids and memory order: coalescing, and a panel by date or by stock",
      "minutes": 75,
      "links": [
        {
          "label": "CPG §2.3.4.1: Coalesced Global Memory Access",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html"
        },
        {
          "label": "Boehm (2022): kernels 1 and 2",
          "url": "https://siboehm.com/articles/22/CUDA-MMM"
        },
        {
          "label": "Nsight Compute: memory tables, sectors and requests",
          "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html"
        },
        {
          "label": "CPG §5.1.3: limits and cache sizes, compute capability 8.6",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html"
        },
        {
          "label": "PMPP ch. 3 and 6 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The question changes from “what does this thread read next?” to “what do 32 threads read now?”.</li><li>The proof of $\\min(32,4s)$, and how closely the measured times follow it.</li><li>The good layout for a CPU loop per stock is the bad one for a GPU kernel with one thread per stock.</li><li>Where the simple count fails: caches. A second count, cache lines in use against lines in the caches, says why the penalty jumps as the panel grows. A control shows how far to trust it.</li></ul><h3>Predict before you read</h3><ol><li>A thread reads every fourth float of an array. By what factor does the time per useful number grow? And every sixteenth?</li><li>A panel of 2,520 dates × 3,000 stocks is stored by stock and you want a mean per stock. Is the penalty 8, more, or less? And with 65,536 series?</li><li>You store ten factor exposures per stock-date as records. When does that cost nothing?</li></ol><h3>Leave with</h3><p>Give <code>threadIdx.x</code> the index that is contiguous in memory. The cost of a load is the number of 32-byte sectors its warp touches.</p><h3>Equity-QR angle</h3><p>Most research panels are used in both directions: statistics per stock and regressions per date. Stored by date, both are coalesced with one thread per stock, and both sit well on the GPU.</p>"
    },
    {
      "id": "gpu-cuda-3",
      "title": "Warps and divergence: what a rare branch costs",
      "minutes": 70,
      "links": [
        {
          "label": "CPG §1.2.2.2 and §2.3.1: warps and SIMT",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html"
        },
        {
          "label": "CPG §3.2.2.1: SIMT Execution Model, independent thread scheduling",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html"
        },
        {
          "label": "CUDA C++ Best Practices Guide, ch. 13: Control Flow",
          "url": "https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html"
        },
        {
          "label": "PMPP ch. 4 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>A path costs its full time as soon as one lane of the warp takes it. That single fact gives every formula of the lesson.</li><li>The proof of $1-(1-p)^{32}$ and of its version for clustered flags. Real missing data comes in runs.</li><li>The mean of the maximum of 32 step counts: a warp waits for its slowest lane.</li><li>Short bodies turn into selects and cannot diverge. Look at the four lines of PTX.</li></ul><h3>Predict before you read</h3><ol><li>5% of the values in a panel need an expensive repair, at random places. What share of the warps pays for it?</li><li>The same 5% come in runs of 20 days. Does it matter whether a warp covers 32 days of one stock or 32 stocks of one day?</li><li>Each element needs a random number of iterations, exponentially distributed. What share of the lane time is useful?</li></ol><h3>Leave with</h3><p>The GPU is not bad at branches. It is bad at neighbours that disagree. Estimate the share of paying warps in NumPy before you write a kernel.</p><h3>Equity-QR angle</h3><p>Suspensions, short histories and stops cluster in time and in names. Choosing which index a warp covers, or sorting the stocks by how often they are missing, is often the whole optimisation.</p>"
    },
    {
      "id": "gpu-cuda-4",
      "title": "Shared memory, barriers, races and atomics",
      "minutes": 80,
      "links": [
        {
          "label": "CPG §2.3.3.2 and §2.3.4.2: Shared Memory, access patterns",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html"
        },
        {
          "label": "CPG §2.3.5: Atomics",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html"
        },
        {
          "label": "CPG §5.4.4.1 and §5.4.5.1: __syncthreads, atomic functions",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cpp-language-extensions.html"
        },
        {
          "label": "CPG §5.8: CUDA C++ Memory Model",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cuda-cpp-memory-model.html"
        },
        {
          "label": "PMPP ch. 5 and 9 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Phases: between two barriers no place that one thread writes may be touched by another, except through atomics.</li><li>The wrong histogram keeps 1% of the counts, not the 94% that a single warp would suggest. See where the losses come from.</li><li>The proof that the two-level histogram is exact uses every barrier and every atomic. Remove one and find the broken line.</li><li>Shared memory has a stride too: $\\gcd(s,32)$ rounds, with a surprise at stride 2.</li></ul><h3>Predict before you read</h3><ol><li>Many threads execute <code>h[bin[i]] = h[bin[i]] + 1</code>. With 256 equally likely bins, what share of the counts survives?</li><li>Without the barrier, what share of the elements of a block reversal is wrong?</li><li>You add a million floats with an atomic, twice. Do you get the same sum?</li></ol><h3>Leave with</h3><p>First try to give each output one owner. If that fails, count per block in shared memory and merge once. Use global atomics only for what is left.</p><h3>Equity-QR angle</h3><p>A race does not crash. It returns a plausible number. Compare totals with a CPU reference on data with many elements and few bins, and run the test several times, before a generated kernel enters a research pipeline.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Index map",
      "formula": "i=bB+t,\\quad b=\\lfloor i/B\\rfloor,\\ t=i\\bmod B",
      "note": "Block b, thread t, B threads per block. One owner per element."
    },
    {
      "term": "Number of blocks",
      "formula": "G=\\Big\\lfloor\\frac{n+B-1}{B}\\Big\\rfloor=\\lceil n/B\\rceil",
      "note": "CuPy wants the grid in blocks. Guard with if (i < n)."
    },
    {
      "term": "Thread ID in a block",
      "formula": "\\mathrm{id}=t_x+B_x(t_y+B_y\\,t_z)",
      "note": "x runs fastest. Warp = ⌊id/32⌋, lane = id mod 32."
    },
    {
      "term": "Limits, compute capability 8.6",
      "formula": "\\le1024\\ \\text{threads/block},\\quad\\le16\\ \\text{blocks/SM},\\quad\\le48\\ \\text{warps/SM}",
      "note": "CPG §5.1.3. Also 65,536 registers and up to 100 KB of shared memory per SM. Other generations differ."
    },
    {
      "term": "Blocks resident per SM",
      "formula": "\\min\\Big(16,\\Big\\lfloor\\tfrac{48}{\\lceil B/32\\rceil}\\Big\\rfloor,\\Big\\lfloor\\tfrac{100}{S+1}\\Big\\rfloor\\Big)",
      "note": "S = shared memory per block in KB; the system adds 1 KB per block (counted on this card: 5 blocks at 16 KB, not 6). Registers can lower it further."
    },
    {
      "term": "Throughput from residence",
      "formula": "\\text{bytes/s}\\approx\\frac{\\text{SMs}\\times\\text{threads per SM}\\times\\text{bytes per thread}}{L}",
      "note": "Little's law, up to the memory roof. Measured L for axpy: 0.5–0.75 µs, whole life of a block."
    },
    {
      "term": "Row-major position",
      "formula": "\\mathrm{pos}(r,c)=rC+c",
      "note": "C = number of columns. Default in C, NumPy and CuPy."
    },
    {
      "term": "Sectors per request",
      "formula": "S(s)=\\min(32,4s)",
      "note": "4-byte elements at stride s, aligned. A sector is 32 bytes. For 8-byte elements min(32, 8s)."
    },
    {
      "term": "Time of an uncached pass",
      "formula": "t\\ge\\frac{\\text{requests}\\times S\\times32\\ \\text{bytes}}{B_{\\rm mem}}",
      "note": "Measured sector traffic: about 340 GB/s at every stride."
    },
    {
      "term": "When caches save a bad stride",
      "formula": "\\text{threads per SM}\\times\\text{lines per thread}\\lesssim\\frac{128\\,\\text{KB}}{128\\,\\text{B}}=1024",
      "note": "Measured on this card only: the penalty jumps between 1024 and 1536 lines in use per SM. 1024 is the size of L1, but a control with 28 KB of L1 moved the jump only to about 1200, so L2 (2.25 MB) takes part. Losses start earlier; measure."
    },
    {
      "term": "Warp pays for a branch",
      "formula": "q=1-(1-p)^{32}\\le32p",
      "note": "Independent flags. 5% gives 80.6%; half of the warps pay at p = 2.14%."
    },
    {
      "term": "Clustered flags",
      "formula": "q=1-(1-p)(1-a)^{31},\\quad a=\\frac{p}{(1-p)L}",
      "note": "Markov runs of mean length L. 5% in runs of 20: 12.5%."
    },
    {
      "term": "Time with a branch",
      "formula": "t\\approx t_0+q\\,(t_1-t_0)",
      "note": "t₀: no lane takes it; t₁: all do. Measured low for p below 2%."
    },
    {
      "term": "Lane efficiency of a loop",
      "formula": "e=\\frac{\\overline N}{\\overline{\\max_{32}N}}",
      "note": "Compute it in NumPy: N.mean()/N.reshape(-1,32).max(1).mean()."
    },
    {
      "term": "Maximum of exponential counts",
      "formula": "\\mathbb E\\max_{j\\le32}X_j=\\mu H_{32}=4.058\\,\\mu",
      "note": "Efficiency 24.6%. Sorting the counts restores it."
    },
    {
      "term": "Survivors of a race in one warp",
      "formula": "\\sum_j\\big[1-(1-\\pi_j)^{32}\\big]",
      "note": "Expected distinct bins among 32 lanes: at best this many counts survive. Real losses are far larger, because of other warps."
    },
    {
      "term": "Bank rounds in shared memory",
      "formula": "g=\\gcd(s,32)",
      "note": "Stride s in 4-byte words. Measured cost on this card: proportional to max(2, g)."
    }
  ],
  "flashcards": [
    {
      "q": "What does the host pass to a CuPy kernel as grid and block?",
      "a": "The number of <em>blocks</em> in each dimension, and the number of <em>threads</em> per block, both in the order (x, y, z)."
    },
    {
      "q": "What happens if you pass <code>2.0</code> for a <code>float</code> parameter in CuPy?",
      "a": "It is sent as an 8-byte double. The kernel reads the first four bytes, which are zero, and works with $0.0$. Use <code>np.float32(2.0)</code>."
    },
    {
      "q": "Which data can a raw kernel not see?",
      "a": "Shape and strides of a view. <code>M.T</code> and <code>x[::2]</code> pass only the start address."
    },
    {
      "q": "May block 7 wait for a result of block 6?",
      "a": "No. Blocks may run in any order, even one after another. Split the work into two launches."
    },
    {
      "q": "Which threads form a warp?",
      "a": "32 consecutive thread IDs, with <code>threadIdx.x</code> running fastest. In a block of shape (8, 32) a warp covers four rows of eight."
    },
    {
      "q": "Why does a block size of 1 give 3% of the bandwidth on an RTX 3060?",
      "a": "At most 16 blocks reside on an SM, so only 16 threads per SM have requests in flight where 1536 could."
    },
    {
      "q": "What is a sector?",
      "a": "An aligned piece of 32 bytes, the unit in which global memory is moved. Four sectors form a cache line of 128 bytes."
    },
    {
      "q": "Sectors per load for floats at stride 3, 8 and 100?",
      "a": "12, 32 and 32: $\\min(32,4s)$."
    },
    {
      "q": "One thread per stock, a loop over dates. Which layout?",
      "a": "By date (<code>X[t, i]</code>): neighbouring threads then read neighbouring numbers. By stock is the good layout for the CPU loop."
    },
    {
      "q": "Why was the by-stock panel only 2 times slower with 3,000 stocks but 10 times with 65,536?",
      "a": "With few threads per SM each one's cache line survives until the thread has used it up. On this card the jump came between 1024 and 1536 lines in use per SM: the caches (L1, 128 KB per SM, and L2, 2.25 MB) no longer hold them."
    },
    {
      "q": "What does a warp pay for <code>if</code>/<code>else</code>?",
      "a": "The time of every path that at least one of its lanes takes. Mixed lanes pay for both."
    },
    {
      "q": "5% flagged at random: share of warps that pay? In runs of 20?",
      "a": "80.6% and 12.5%."
    },
    {
      "q": "Which <code>if</code> statements do not diverge?",
      "a": "Those that the compiler turns into a select or predicated instructions (short bodies), and those whose condition is the same for the whole warp."
    },
    {
      "q": "Is a warp guaranteed to run in lockstep?",
      "a": "No. Since compute capability 7.0 threads are scheduled independently. Threads of a warp that exchange data need <code>__syncwarp()</code>."
    },
    {
      "q": "What does <code>__syncthreads()</code> guarantee?",
      "a": "No thread of the block passes before all have arrived, and what was written before is visible after. It says nothing about other blocks."
    },
    {
      "q": "What does an atomic not guarantee?",
      "a": "Order between threads, visibility of other data, and, for floats, the same sum in every run."
    },
    {
      "q": "Fast and exact histogram on a GPU?",
      "a": "Zero a private histogram in shared memory, barrier, count with atomics in shared memory, barrier, add each bin once to the global histogram with an atomic."
    },
    {
      "q": "Which strides are bad in shared memory?",
      "a": "Those with a large $\\gcd(s,32)$: 8, 16, 32. Odd strides are free, which is why arrays are padded to 33 columns."
    }
  ],
  "projects": [
    {
      "id": "gpu-cuda-p1",
      "title": "A performance card of your own GPU",
      "level": "core",
      "hours": "5–8",
      "goal": "Find by experiment the five numbers that govern every kernel of this module on your card: memory roof, sector size, warp width, resident blocks per SM and usable L1 lines. The kernels can be written by an AI assistant. Your part is to predict each curve before the run and to say which part of the machine produces each bend.",
      "data": "None. Arrays of ones. Close programs that use the card, and keep below its free memory.",
      "steps": [
        "Write down the documented limits for your compute capability (nvidia-smi --query-gpu=name,compute_cap, then CPG §5.1.3).",
        "Stride sweep: 2^24 or more reads at strides 1 to 32. Predict min(32, 4s)/4 and find the sector size from the place where the curve stops rising.",
        "Block sweep: axpy with blocks of 1, 2, 4, …, 1024 threads. Fit the latency L from the rising part.",
        "Warp width: a kernel in which threads alternate between a long and a short path in groups of d = 1, 2, 4, …, 128. Predict the time for each d and read off the warp width.",
        "Cache lines: one thread per series on a by-stock panel, T = 2520, with 128 to 3072 series per SM. Plot the ratio to the by-date panel.",
        "Shared memory: the same axpy with an unused shared array of 1 to 48 KB per block of 64 threads. Predict the resident blocks for each size."
      ],
      "deliverables": [
        "One script that prints the five numbers and saves the five curves with the predictions drawn in.",
        "One page: for each curve the prediction, the measurement, and the cause of the difference or “not explained”."
      ],
      "acceptance": [
        "Stride: the time at stride 8 is between 7 and 8.2 times the time at stride 1, and strides 8, 16 and 32 agree within 3%. (Our card: 7.5–7.7 and 0.5%.)",
        "Blocks: throughput roughly doubles from B = 1 to 2 to 4 and is flat within 5% from 64 to 512. (Ours: 10, 20, 38 and 317–331 GB/s.)",
        "Warp width: the time drops by a factor of about 2 between d = 16 and d = 32 and not before. (Ours: 2.98 and 1.52 ms.)",
        "Every measured point has at least 8 repeats, a warm-up and a synchronisation, and a second run on another occasion is shown.",
        "At least one prediction was wrong by more than 20% and the write-up says why, or says that the cause is open."
      ],
      "extensions": [
        "Repeat the stride sweep with 8-byte numbers. Predict min(32, 8s) first.",
        "Repeat the block sweep with a compute-bound kernel. Which bends disappear?"
      ]
    },
    {
      "id": "gpu-cuda-p2",
      "title": "Daily histograms and medians of a cross-section, exact and without global atomics",
      "level": "core",
      "hours": "6–10",
      "goal": "Build a kernel that returns one 256-bin histogram of returns per date for a T × N panel, with one block per date, and derive approximate medians and quantiles from it. Prove that it is exact, break it on purpose in three ways, and show that your test catches each break.",
      "data": "Simulated: T = 2520, N = 3000, Student t with 4 degrees of freedom times 0.012, float32. Then your own daily return panel, with missing values.",
      "steps": [
        "Reference in NumPy: bin index per return with outliers clipped into the end bins, counts per date with np.bincount. Use bins of width 0.001 starting at −0.128.",
        "Predict the time: bytes to read at the measured memory roof, and what else could bind.",
        "Kernel: one block per date; zero, barrier, count with atomics in shared memory, barrier, store the row with plain writes. Explain why no global atomic is needed.",
        "Compare counts bin by bin. Beware of the bin edge: compute (x − lo)/w in float32 on both sides.",
        "Break it: (a) drop the first barrier, (b) replace the shared atomic by +=, (c) pass a grid with one block too few. Record for each whether the total, the bins or neither reveals it, over ten runs.",
        "Medians: first bin at which the cumulative count reaches N/2, bin centre as the estimate. Bound the error and check the bound.",
        "Block size 32, 64, 128, 256: predict the best and measure."
      ],
      "deliverables": [
        "Kernel, reference and test.",
        "The proof of exactness, half a page, naming the line that each step relies on.",
        "Table of the three broken versions and what the test saw."
      ],
      "acceptance": [
        "All 2520 × 256 counts equal the reference, on simulated data and on your own panel.",
        "The median from the histogram differs from np.median by at most half a bin plus the distance between the two middle order statistics; on the simulated panel by less than 0.001 on every date. (Ours: at most 0.00052.)",
        "The kernel is at least 20 times faster than np.bincount on the same machine, with the panel already on the card. (Ours: 0.11–0.12 ms against 71–83 ms.) State the time including the transfer as well.",
        "Broken version (b) is caught in every run. (Ours: every date had a wrong total; 61% of the counts survived.) Version (a) is judged by reading, not by testing: in our three runs it gave correct counts every time, although it is a race."
      ],
      "extensions": [
        "Add 5% missing values as NaN. Where does the comparison with NaN send them, and what do you want?",
        "Use the histogram to winsorise each date at its 1% and 99% quantiles in a second kernel."
      ]
    },
    {
      "id": "gpu-cuda-p3",
      "title": "Implied volatility for four million options: predict the cost of divergence",
      "level": "stretch",
      "hours": "8–14",
      "goal": "Solve for implied volatility with a safeguarded Newton iteration, one thread per option. The number of iterations differs from option to option, so warps wait for their slowest lane. Predict the loss from the iteration counts alone, then reduce it by reordering, and explain what the reordering can and cannot recover.",
      "data": "Simulated, forward price 1 and no discounting: log-strike normal with standard deviation 0.15, maturity uniform on 0.02–2 years, volatility uniform on 0.1–0.8, 2²² draws. Keep options with vega above 0.02. Prices from the Black formula in float64, stored as float32.",
      "steps": [
        "Kernel: Newton from 0.5, bisection when the step leaves the bracket, stop at a price error below 2e-6 or when the iterate no longer moves. Return the volatility and the number of iterations.",
        "Compute the lane efficiency N.mean()/N.reshape(-1, 32).max(1).mean() from the returned counts.",
        "Predict the speed-up from sorting the options by their iteration count, as a ratio of efficiencies. Measure it. This is an upper bound, since the counts are not known in advance.",
        "Sort by something you know in advance, such as |log K|/√τ. Predict from the efficiency, then measure.",
        "Include the cost of sorting and of moving the data. From how many iterations per option does it pay?",
        "Compare the accuracy with the true volatility and relate the largest errors to vega and to float32."
      ],
      "deliverables": [
        "Kernel with the iteration count as an output.",
        "Table: order, efficiency, predicted speed-up, measured speed-up.",
        "A note on when you would leave the order alone."
      ],
      "acceptance": [
        "Largest volatility error below 2e-4 for the kept options. (Ours: 1.0e-4; 99.9% below 4.5e-5.)",
        "Iteration counts have a mean of about 3.3 and a maximum near 8, and the efficiency in random order is 0.62 ± 0.02.",
        "Sorting by the count is predicted to give a factor of 1.61 and the measured factor is within 10% of it. (Ours: 1.57.)",
        "Sorting by |log K|/√τ is predicted to give 1.12 and the measured factor lies between 1.05 and 1.2. (Ours: 1.09–1.12.)",
        "The write-up says whether the sort pays for itself on your card, with the sort included. (Ours: it does not. The solve takes 0.67 ms, sorting by the true count would save 0.24 ms, and one argsort with three gathers takes 4.7 ms.)"
      ],
      "extensions": [
        "Fit a small regression that predicts the iteration count from strike, maturity and price. How close to 1.61 can you get?",
        "Replace the loop by a fixed number of iterations for everybody. What is lost, what is gained?"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Two things are moving. NVIDIA now offers a second way to write kernels, in which the programmer describes operations on tiles for a whole block and the compiler assigns the threads. And language models write kernels in minutes, which shifts the work from writing to checking: races, reads beyond the array and quietly degraded algorithms pass the usual tests. The thread-level model of this module is what you need to judge both.",
    "threads": [
      {
        "title": "Tiles in place of threads",
        "why": "In CUDA Tile a block runs one logical thread that loads, combines and stores tiles; there is no thread index and, inside the block, no divergence for the programmer to manage. It is available in Python as cuTile and, from CUDA Toolkit 13.3, in C++. cuTile lists compute capability 8.x and Windows as supported, so it can be tried on an RTX 3060. NVIDIA's guide presents it as an addition: thread-level code remains for fine-grained control.",
        "refs": [
          {
            "label": "CUDA Programming Guide 13.5, §2.4 Writing Tile Kernels (2026)",
            "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-tile-kernels.html"
          },
          {
            "label": "cuTile Python documentation",
            "url": "https://docs.nvidia.com/cuda/cutile-python/"
          }
        ]
      },
      {
        "title": "Kernels that pass the tests and are still wrong",
        "why": "Ibn Ziad et al. (December 2026) examine test-passing kernels written by eight models and report that about one in seventeen reads out of bounds, reads uninitialised memory or has a data race. Half of the violations occur only at inputs that were not tested. Sarkar (2026) shows on a small corpus of Triton and CPU kernels with seeded errors how checks at one fixed shape certify wrong kernels, and how varied shapes and a float64 reference catch them. Both are preprints.",
        "refs": [
          {
            "label": "Ibn Ziad et al. (2026) — Correct but Unsafe: Memory- and Thread-Safety Violations in LLM-Generated CUDA Kernels",
            "url": "https://arxiv.org/abs/2612.06798"
          },
          {
            "label": "Sarkar (2026) — The Correctness Illusion in LLM-Generated GPU Kernels",
            "url": "https://arxiv.org/abs/2606.20128"
          }
        ]
      },
      {
        "title": "Finding races by tool",
        "why": "A test finds a race only if it shows up in that run. HiRace instruments the source and compresses each location's access history into a small state machine; HGRD analyses the code without running it and uses the host program to learn which parameter values are possible. The two abstracts show the trade: runtime tools miss races that do not occur, static ones raise false alarms.",
        "refs": [
          {
            "label": "Jacobson, Burtscher & Gopalakrishnan (2024) — HiRace: Accurate and Fast Source-Level Race Checking of GPU Programs",
            "url": "https://arxiv.org/abs/2401.04701"
          },
          {
            "label": "Nayak, Ghosh & Basu (2026) — Towards an Accurate GPU Data Race Detector",
            "url": "https://arxiv.org/abs/2604.02106"
          }
        ]
      },
      {
        "title": "Results that change from run to run",
        "why": "Sums with floating-point atomics depend on the order in which threads arrive. Shanmugavelu et al. measure this variability, replace atomics by deterministic alternatives and check the deterministic options of PyTorch and their documentation. For research code the question is where bitwise reproducibility is worth its price.",
        "refs": [
          {
            "label": "Shanmugavelu et al. (2024) — Impacts of floating-point non-associativity on reproducibility for HPC and deep learning applications",
            "url": "https://arxiv.org/abs/2408.05148"
          }
        ]
      }
    ],
    "openQuestions": [
      "Can a layout and a thread assignment be derived automatically from the access pattern of a set of kernels, when the kernels want different ones?",
      "How should a test suite for generated kernels choose shapes and data so that races and out-of-range reads become likely?",
      "How much of the hand-made advice in this module (warps, coalescing, padding) survives when the compiler assigns the threads?"
    ],
    "brainstorm": [
      "Take the slowest pandas or NumPy step of your research pipeline. What would one thread own? Which index would a warp cover, and is it contiguous in memory?",
      "Estimate from your own panel how missing values are clustered: mean run length in time, and the share of groups of 32 neighbouring stocks with at least one missing value on a date. Which layout do the numbers suggest?",
      "Ask an AI assistant for a rolling-volatility kernel and check it with the four race questions and the five launch checks. What did it get wrong, and would your usual test have noticed?",
      "Which numbers in your backtests must be identical from run to run, and which only need to agree to a stated tolerance?"
    ]
  }
}
);
