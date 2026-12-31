LAB.module("gpu", {
  "id": "gpu-patterns",
  "order": 4,
  "title": "Parallel patterns",
  "summary": "Four patterns carry most numerical code on a GPU: reduction, scan, rolling windows and sorting. For each: the proof that it may be computed in parallel, the count of work, depth and passes over memory that predicts its time, what rounding does to it, and a measurement on an RTX 3060 against the libraries.",
  "sources": [
    {
      "label": "Brent (1974) — The Parallel Evaluation of General Arithmetic Expressions, JACM 21(2)",
      "url": "https://maths-people.anu.edu.au/~brent/pd/rpb022.pdf"
    },
    {
      "label": "Blelloch (1990) — Prefix Sums and Their Applications, CMU-CS-90-190",
      "url": "https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf"
    },
    {
      "label": "Harris, Sengupta & Owens (2007) — Parallel Prefix Sum (Scan) with CUDA, GPU Gems 3, ch. 39",
      "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda"
    },
    {
      "label": "Higham (1993) — The Accuracy of Floating Point Summation, SIAM J. Sci. Comput. 14(4)",
      "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf"
    },
    {
      "label": "Merrill & Garland (2016) — Single-pass Parallel Prefix Scan with Decoupled Look-back",
      "url": "https://research.nvidia.com/publication/2016-03_single-pass-parallel-prefix-scan-decoupled-look-back"
    },
    {
      "label": "Adinets & Merrill (2022) — Onesweep: A Faster Least Significant Digit Radix Sort for GPUs",
      "url": "https://arxiv.org/abs/2206.01784"
    },
    {
      "label": "NVIDIA — CUDA Programming Guide 13.5, §5.4.6, §5.6",
      "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/"
    },
    {
      "label": "Hwu, Kirk & El Hajj — Programming Massively Parallel Processors, ch. 7–8, 10, 11, 13 (optional, paid)",
      "url": ""
    }
  ],
  "lessons": [
    {
      "id": "gpu-patterns-1",
      "title": "Reduction: many numbers into one",
      "minutes": 65,
      "links": [
        {
          "label": "Brent (1974), Lemma 2",
          "url": "https://maths-people.anu.edu.au/~brent/pd/rpb022.pdf"
        },
        {
          "label": "Higham (1993), §1–§3",
          "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf"
        },
        {
          "label": "CPG §5.4.6: Warp Functions",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cpp-language-extensions.html"
        },
        {
          "label": "CUB: Determinism",
          "url": "https://nvidia.github.io/cccl/unstable/cub/determinism.html"
        },
        {
          "label": "GPU MODE lecture 9: Reductions",
          "url": "https://github.com/gpu-mode/lectures"
        },
        {
          "label": "PMPP ch. 10 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>What a piece must report so that two pieces can be combined. A mean alone is not enough.</li><li>The proof of Brent's bound, $T_p\\le W/p+D$: one rounding per round.</li><li>One path argument that gives the rounding error of <em>every</em> order of summation. Depth is both the delay and the error.</li><li>The row of the lab whose time is bad and whose answer is worse.</li></ul><h3>Predict before you read</h3><ol><li>How long does it take to add $2^{26}$ floats on a card that reads 334 GB/s?</li><li>You add 1 to a float32 accumulator, 33 million times. What does it show?</li><li>Which has the smaller rounding error, the serial loop or the parallel tree?</li></ol><h3>Leave with</h3><p>Loop per thread, shuffle per warp, shared memory per block, a second launch for the grid. A tree is faster than a loop and more accurate, for the same reason.</p><h3>Equity-QR angle</h3><p>One cross-section of 3,000 names is too small to be summed quickly: the launch costs more than the sum. All dates in one launch took 0.10 ms; date by date it took 30.</p>"
    },
    {
      "id": "gpu-patterns-2",
      "title": "Scan: every partial result",
      "minutes": 70,
      "links": [
        {
          "label": "GPU Gems 3, ch. 39: §39.1–§39.2 and §39.3.1",
          "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda"
        },
        {
          "label": "Blelloch (1990), §1.1–§1.2 and §1.5",
          "url": "https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf"
        },
        {
          "label": "Merrill & Garland (2016): Decoupled look-back",
          "url": "https://research.nvidia.com/publication/2016-03_single-pass-parallel-prefix-scan-decoupled-look-back"
        },
        {
          "label": "GPU MODE lecture 24: Scan at the Speed of Light",
          "url": "https://github.com/gpu-mode/lectures"
        },
        {
          "label": "PMPP ch. 11 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Two proofs, two bargains: $\\log_2n$ rounds with $n\\log_2n$ work, or twice the rounds with $2n$ work.</li><li>Why the wasteful algorithm wins inside a block and loses on the array.</li><li>Counting passes over memory: 4, 3 or 2. One measured time contradicts the count, and the source code explains it.</li><li>The exclusive scan as an address machine: stream compaction.</li></ul><h3>Predict before you read</h3><ol><li>A cumulative sum of $2^{26}$ floats must read and write the array once. What is the least time at 334 GB/s?</li><li>You run <code>cumsum</code> twice on the same float32 data on the same GPU. Are the results equal bit for bit?</li><li>Every thread wants to write 0 or 1 items into a common list. How does it know where?</li></ol><h3>Leave with</h3><p>A scan turns counts into addresses. For long arrays the number of passes over memory decides, not the number of additions.</p><h3>Equity-QR angle</h3><p>An equity curve from a GPU <code>cumsum</code> is not bit-identical from run to run. If your tests compare hashes or your search breaks near ties, you need to know this before you look for a bug.</p>"
    },
    {
      "id": "gpu-patterns-3",
      "title": "Rolling windows and stencils",
      "minutes": 75,
      "links": [
        {
          "label": "GPU Gems 3, §39.3.2: Summed-Area Tables",
          "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda"
        },
        {
          "label": "Blelloch (1990), §1.4: Recurrence Equations",
          "url": "https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf"
        },
        {
          "label": "Higham (1993), §2",
          "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf"
        },
        {
          "label": "Lemire (2006): Streaming Maximum-Minimum Filter",
          "url": "https://arxiv.org/abs/cs/0610046"
        },
        {
          "label": "PMPP ch. 7–8 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The cache calculation that predicts where the brute-force window collapses.</li><li>Restarting: cutting the time axis with a halo. It gives more threads and stops the growth of errors at once.</li><li>The proof about rounding: running sums carry small errors for ever, prefix differences carry few errors that are large.</li><li>Why $y_t=a_ty_{t-1}+b_t$ is a scan. Composition of maps is associative.</li></ul><h3>Predict before you read</h3><ol><li>A rolling mean over 60 days for 65,536 series, computed from scratch for each window: fast or slow, and why?</li><li>A float32 prefix sum of tick volumes has reached $10^7$. How precise is a 20-tick window taken from it?</li><li>How far back must an EWMA with a span of 60 start so that float32 cannot tell the difference?</li></ol><h3>Leave with</h3><p>In a panel, threads run along the series, time is a loop, and long histories are cut. Subtract a constant before you form a variance.</p><h3>Equity-QR angle</h3><p>Rolling volatility from prices, prefix sums and float32 produced negative variances in 37% of the windows of our test. The same data as returns had an error of a few parts in a million.</p>"
    },
    {
      "id": "gpu-patterns-4",
      "title": "Sorting and ranking",
      "minutes": 35,
      "links": [
        {
          "label": "GPU Gems 3, §39.3.3: Radix Sort",
          "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda"
        },
        {
          "label": "Adinets & Merrill (2022): Onesweep",
          "url": "https://arxiv.org/abs/2206.01784"
        },
        {
          "label": "CuPy: argsort",
          "url": "https://docs.cupy.dev/en/stable/reference/generated/cupy.argsort.html"
        },
        {
          "label": "PyTorch: torch.sort",
          "url": "https://docs.pytorch.org/docs/2.16/generated/torch.sort.html"
        },
        {
          "label": "PMPP ch. 13 (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>What a sort does in memory</h3>\n<p>A cross-sectional rank needs an order, and on a GPU large arrays are ordered by <strong>radix sort</strong>. It never compares two keys. It looks at a few bits of every key at a time, a <em>digit</em>, and moves the keys into bins. For 8-bit digits there are 256 bins. One pass counts the keys per bin, turns the counts into start positions by an exclusive scan, and moves every key to its place. This is the compaction of an earlier lesson with 256 lists in place of one. The passes run from the lowest digit to the highest (LSD, least significant digit first).</p>\n<p>Why does starting with the <em>least</em> important digit work? Because each pass is <strong>stable</strong>: keys with equal digits keep their order.</p>\n<div class=\"thm\"><p><strong>Result.</strong> If every pass is stable, then after pass $j$ the keys are sorted by their lowest $j$ digits.</p></div>\n<p><em>Proof.</em> Induction. After pass $j$ the keys are sorted by digit $j$. Two keys with the same digit $j$ stand in the order they had before the pass, which by assumption is the order of the lower $j-1$ digits. So any two keys are in the right order with respect to the lowest $j$ digits. For $j=1$ there is nothing below. $\\blacksquare$</p>\n<p>The proof has a practical twin. To sort by date and, within a date, by value, you may sort by value first and then <em>stably</em> by date. The last sort is the most important key.</p>\n<p>Floats are sorted as integers after a change of bits: flip the sign bit of positive numbers and all bits of negative ones. Then the integer order is the numerical order. CUB, the library behind CuPy, does this for you.</p>\n<h3>Worked calculation: what should a sort cost?</h3>\n<p>The current library algorithm, <a href=\"https://arxiv.org/abs/2206.01784\">Onesweep</a> (Adinets and Merrill, 2022), builds all histograms in one reading pass and then moves the data once per digit. With $n$ keys of $k$ bytes, a payload of $v$ bytes and $p$ digit passes,</p>\n$$\\text{bytes}\\approx nk+2p\\,n(k+v).$$\n<ul>\n<li>$2^{26}$ integers of 32 bits, $p=4$: $9\\cdot4=36$ bytes per key, 2.4 GB, at 334 GB/s <strong>7.2 ms</strong>. Measured with <code>cp.sort</code>: 9.5 ms. A sort of $n$ numbers costs about twelve sums.</li>\n<li><code>cp.argsort</code> of a 2520 × 3000 panel in float32, flattened to one long array: CuPy carries an 8-byte position with each key, so $4+8\\cdot12=100$ bytes per key, <strong>2.3 ms</strong>. Measured: 2.8 ms.</li>\n</ul>\n<p>Carrying the position along nearly triples the traffic. Ask whether you need the order or only the sorted values.</p>\n<h3>Lab: ranks per date</h3>\n<p>Now the real task: for each of 2,520 dates the rank of 3,000 stocks. <em>Predict before reading on:</em> how much does it cost to sort 2,520 rows of 3,000, compared with one array of 7.56 million?</p>\n<p>In theory less, since a row fits in shared memory (12 KB). In practice it depends on the library. All methods below gave identical ranks on a panel without ties. RTX 3060, best of 5 calls.</p>\n<table><thead><tr><th>Method</th><th>ms</th></tr></thead><tbody>\n<tr><td><code>cp.argsort(cp.argsort(X, axis=1), axis=1)</code></td><td>39</td></tr>\n<tr><td>count the smaller values, $N^2$ comparisons, reading global memory</td><td>27</td></tr>\n<tr><td><code>cp.argsort(X, axis=1)</code>, then a scatter</td><td>21</td></tr>\n<tr><td>count the smaller values, row copied to shared memory</td><td>16</td></tr>\n<tr><td>flat sort by value, then stable sort by date</td><td>10.3</td></tr>\n<tr><td>flat sort of one 64-bit key, date in the high bits</td><td>9.6</td></tr>\n<tr><td><code>torch.argsort(X, dim=1)</code>, then a scatter</td><td>2.5</td></tr>\n<tr><td>CPU: <code>np.argsort(X, axis=1)</code>; Numba on 20 threads with ranks</td><td>110-131; 26-47</td></tr></tbody></table>\n<p><strong>Why is CuPy's row sort so slow?</strong> <a href=\"https://github.com/cupy/cupy/blob/v14.3.0/cupy/cuda/cupy_thrust.cu\">Its source</a> shows it: for an array with rows it attaches the row number to every element and runs one sort with a special comparison over all 7.56 million elements. Thrust can use its radix sort only for plain numbers with the plain comparison; for anything else it falls back on a <em>merge sort</em>. The rows are not used as independent small problems. <a href=\"https://github.com/pytorch/pytorch/blob/v2.11.0/aten/src/ATen/native/cuda/Sort.cpp\">PyTorch's source</a> describes another route: a segmented sort for long rows and a sort in place for short ones. Same task, same card, a factor of ten.</p>\n<p><strong>The counting kernel</strong> deserves a look, because it is the one an assistant likes to write. The rank of a stock is the number of smaller values in its row: no sort, ten lines, perfectly parallel. It performs $2520\\cdot3000^2=2.3\\cdot10^{10}$ comparisons. At some three instructions each on 3,584 lanes at 1.9 GHz that is 10 ms; we measured 16. The work grows with $N^2$: 0.5 ms for 500 stocks, 63 ms for 6,000. PyTorch took 0.4 and 8.8 ms for the same sizes. Counting is fine for a sector and wrong for a universe.</p>\n<pre><code class=\"language-python\">import torch\ndef ranks(X):                                    # X: dates x stocks on the GPU, no ties, no NaN; ranks 0 ... N-1\n    T, N = X.shape\n    order = torch.argsort(X, dim=1)              # order[t, k] = stock at place k\n    place = torch.arange(N, device=X.device).expand(T, N)\n    return torch.empty_like(order).scatter_(1, order, place)   # rank[t, order[t, k]] = k</code></pre>\n<p>The scatter inverts the permutation. It costs one write per element, where the second <code>argsort</code> of the popular double-argsort idiom costs a whole sort. As printed the function takes 3.1 ms, because its ranks are 64-bit integers in a new array; the 2.5 ms of the table are for 16-bit ranks in a reused one.</p>\n<h3>Ties and missing values</h3>\n<p>Speed is the easy part. The two questions that change a signal are these.</p>\n<ul>\n<li><strong>Ties.</strong> An argsort gives equal values different ranks. A stable sort orders them by column, so stocks that come first in your table get the lower rank every day: a small systematic bet on the alphabet. PyTorch's sort is stable only if you pass <code>stable=True</code>; without it the order of ties is not promised at all (for the date $[2,1,2,5]$ below, our run without it gave the ranks $2,0,1,3$). For a signal with ties (analyst ratings, rounded returns, zero volume) use the average rank of the group. One date $[2,1,2,5]$: stable ranks $1,0,2,3$; average ranks $1.5,0,1.5,3$.</li>\n<li><strong>NaN.</strong> CuPy documents that <code>argsort</code> puts NaN last. In our tests PyTorch did the same, but its page does not say so. A missing stock then receives the <em>highest</em> rank and looks like the best one. Count the valid stocks per date, rank only them, divide by their number, and write NaN for the rest.</li>\n</ul>\n<p>A project of this module builds a rank with both. It needs 3.1 ms for the panel, against about 250 ms for a NumPy loop.</p>\n<h3>Decide</h3>\n<ul>\n<li>Only the top $k$, or a threshold? Do not sort. Use <code>torch.topk</code>, or a count.</li>\n<li>One long array: the library's radix sort. Fewer key bits mean fewer passes.</li>\n<li>Many short rows: <code>torch.sort</code> along the row. If you must stay in CuPy, flatten and put the date in the high bits of the key.</li>\n<li>Copying the panel to the card took 3.6 to 3.9 ms, longer than the ranks. If the panel is not already there, the whole trip costs about 6 ms, still well below the CPU times above.</li>\n</ul>\n<h3>Leave with</h3><p>Sorting is a few scans and moves; its cost is passes times bytes. Per-date ranks are many small sorts, and the library that knows this wins by a factor of ten. Then settle ties and NaN, because no speed-up corrects a biased rank.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Work, depth, Brent's bound",
      "formula": "\\max\\Big(\\frac Wp,D\\Big)\\le T_p\\le\\frac Wp+D",
      "note": "W operations, longest chain D, p processors. Data movement not counted."
    },
    {
      "term": "Tree reduction",
      "formula": "W=n-1,\\qquad D=\\lceil\\log_2n\\rceil",
      "note": "Needs an associative operation. Interleaved elements also need commutativity."
    },
    {
      "term": "Accumulated rounding",
      "formula": "\\Big|\\prod_{i\\le k}(1+\\delta_i)-1\\Big|\\le\\gamma_k=\\frac{ku}{1-ku}",
      "note": "For |δᵢ| ≤ u and ku < 1. float32: u = 2⁻²⁴ ≈ 6·10⁻⁸."
    },
    {
      "term": "Error of a sum",
      "formula": "|\\widehat S-S|\\le\\gamma_h\\sum|x_i|",
      "note": "h = longest path of additions: n − 1 in order, ⌈log₂n⌉ for a tree."
    },
    {
      "term": "Stagnation",
      "formula": "\\mathrm{fl}(2^{24}+1)=2^{24}",
      "note": "A single float32 accumulator, or atomic, stops growing for addends up to 1."
    },
    {
      "term": "Cost of a launch in data",
      "formula": "12\\ \\mu\\text{s}\\times334\\ \\text{GB/s}\\approx4\\ \\text{MB}",
      "note": "Below about a million floats the call costs more than the sum. Our card and driver."
    },
    {
      "term": "Hillis–Steele scan",
      "formula": "W=n\\log_2n-(n-1),\\quad D=\\log_2n",
      "note": "Inclusive. Wins when there are as many threads as elements."
    },
    {
      "term": "Blelloch scan",
      "formula": "W=2(n-1),\\quad D=2\\log_2n",
      "note": "Exclusive. Up-sweep, clear the last place, down-sweep."
    },
    {
      "term": "Traffic of a scan of n values",
      "formula": "4n\\ \\to\\ 3n\\ \\to\\ 2n",
      "note": "Scan-then-propagate, reduce-then-scan, single pass with look-back."
    },
    {
      "term": "Compaction",
      "formula": "\\text{out}\\big[\\textstyle\\sum_{j\\lt i}f_j\\big]=i\\quad\\text{if }f_i=1",
      "note": "Flags, exclusive scan, scatter. Keeps the order."
    },
    {
      "term": "Segmented scan",
      "formula": "(f_1,x_1)\\circ(f_2,x_2)=(f_1\\lor f_2,\\ f_2\\,?\\,x_2:x_1+x_2)",
      "note": "Flag 1 starts a new segment."
    },
    {
      "term": "Window from two scans",
      "formula": "x_s\\circ\\dots\\circ x_t=h_s\\circ g_t,\\quad s=t-w+1",
      "note": "Blocks of w dates. If s starts a block, take g_t alone. No inverse needed: works for max."
    },
    {
      "term": "Direct window fits in L1",
      "formula": "\\text{threads per SM}\\times4w\\lesssim128\\ \\text{KB}",
      "note": "1536 threads: w = 20 fits, w = 60 does not."
    },
    {
      "term": "Error of rolling sums, worst case",
      "formula": "wu,\\qquad2tu,\\qquad tu",
      "note": "Direct, running, prefix difference; relative to a window of positive values after t steps. Typical growth: none, √t, t/√w."
    },
    {
      "term": "Variance from raw moments",
      "formula": "\\frac{\\text{rel. error of }\\sigma^2}{\\text{rel. error of }\\overline{x^2}}\\approx1+\\frac{\\mu^2}{\\sigma^2}",
      "note": "Subtract a constant first."
    },
    {
      "term": "Recurrence as a scan",
      "formula": "(a_1,b_1)\\circ(a_2,b_2)=(a_1a_2,\\ a_2b_1+b_2)",
      "note": "For yₜ = aₜyₜ₋₁ + bₜ. Identity (1, 0). Not commutative."
    },
    {
      "term": "Halo of an EWMA",
      "formula": "K\\ge\\frac{24\\ln2}{-\\ln\\lambda}\\approx8.3\\times\\text{span}",
      "note": "Pushes the start-up error below 2⁻²⁴."
    },
    {
      "term": "Traffic of a radix sort",
      "formula": "nk+2pn(k+v)",
      "note": "p digit passes (4 for 32 bits), k bytes per key, v bytes per payload. Onesweep."
    }
  ],
  "flashcards": [
    {
      "q": "What must an operation satisfy to be reduced in parallel, and what more if elements are interleaved among threads?",
      "a": "Associative, with an identity for idle threads. Interleaving also needs commutativity."
    },
    {
      "q": "Why can a mean not be reduced as a mean?",
      "a": "The mean of two means is wrong for pieces of different size. Carry (sum, count) and divide at the end."
    },
    {
      "q": "State Brent's bound and its message.",
      "a": "$T_p\\le W/p+D$. Running the rounds in order is at most twice as slow as the best schedule. Large problems are limited by work, small ones by depth."
    },
    {
      "q": "What determines the rounding error of a sum?",
      "a": "The longest path $h$: $|\\widehat S-S|\\le\\gamma_h\\sum|x_i|$. A loop has $h=n-1$, a tree $\\lceil\\log_2n\\rceil$."
    },
    {
      "q": "A float32 loop adds $2^{25}$ ones. Result?",
      "a": "$2^{24}=16{,}777{,}216$. There the spacing is 2, and $2^{24}+1$ rounds back to $2^{24}$."
    },
    {
      "q": "What does <code>__shfl_down_sync(mask, v, d)</code> return?",
      "a": "The value of <code>v</code> in the lane <code>d</code> places higher in the same warp. Lanes without such a partner get their own value."
    },
    {
      "q": "Hillis–Steele or Blelloch: which one inside a warp, which one for a long array, and why?",
      "a": "Inside a warp Hillis–Steele: a thread per element, so depth counts. For a long array work counts, and in practice the number of passes over memory."
    },
    {
      "q": "What does an exclusive scan of counts give?",
      "a": "The start position of each thread's output: no gaps, no overlaps, original order."
    },
    {
      "q": "Compaction by atomic tickets: what do you gain and lose?",
      "a": "About three times faster than the library in our lab. The order is that of arrival and changes from run to run."
    },
    {
      "q": "Why can a float <code>cumsum</code> on a GPU differ from run to run?",
      "a": "The single-pass scan takes finished partial sums from earlier tiles, and which ones are ready depends on timing. The brackets change, so the rounding changes."
    },
    {
      "q": "Is a library <code>sum</code> on the GPU reproducible?",
      "a": "In CUB yes by default: same result from run to run on the same GPU. Not promised across GPU models unless you ask for it."
    },
    {
      "q": "Running sum or prefix difference: whose error grows faster with a long history of positive data?",
      "a": "The prefix difference, like $t/\\sqrt w$ in practice; the running sum like $\\sqrt t$."
    },
    {
      "q": "What does restarting a running sum every L dates achieve?",
      "a": "L times fewer steps in a row, many more threads, and an error that no longer grows. Price: w extra reads per segment."
    },
    {
      "q": "How do you compute a rolling maximum with a cost independent of the window?",
      "a": "Blocks of w dates, a scan from the left and one from the right in each. Each window is the end of one block combined with the beginning of the next."
    },
    {
      "q": "Why is an EWMA a scan?",
      "a": "Each step is a map $y\\mapsto ay+b$, and composition of maps is associative. Scan the pairs $(a,b)$."
    },
    {
      "q": "Why must each pass of an LSD radix sort be stable?",
      "a": "Ties in the current digit must keep the order that the lower digits produced."
    },
    {
      "q": "Double argsort for ranks: what is the cheaper second step?",
      "a": "A scatter: rank[order[k]] = k. It inverts the permutation with one write per element."
    },
    {
      "q": "Two traps of a rank from argsort.",
      "a": "Ties get different ranks by column order, and NaN sorts last, so a missing stock looks like the best."
    }
  ],
  "projects": [
    {
      "id": "gpu-patterns-p1",
      "title": "Maximum drawdown as a reduction",
      "level": "core",
      "hours": "4–6",
      "goal": "Compute the maximum drawdown of one very long profit path on the GPU. The running maximum looks sequential. Find a state of fixed size that makes it a reduction, prove that the join is associative, and build it. An assistant may write the kernel; the state, the proof and the tests are yours.",
      "data": "Simulated increments, normal with standard deviation 2·10⁻⁴, lengths 1, 5, 257, 100,003 and 2²⁶.",
      "steps": [
        "Define the state of a piece from what a neighbour on the left and one on the right need to know. Start from: total, highest and lowest prefix sum, drawdown inside.",
        "Write the join and prove that it is associative. Find the identity. Show with two pieces of length 1 that it is not commutative.",
        "Predict the time for 2²⁶ values from the traffic and state what could make it slower.",
        "Build the kernel: rows of 256 consecutive values, shuffles with d = 1, 2, 4, 8, 16, then the eight warps in order, then the rows in order.",
        "Swap the shuffle order to 16, …, 1 on purpose and find a test that catches it.",
        "Compare with a sequential float64 loop."
      ],
      "deliverables": [
        "The proof on half a page.",
        "A script with kernel, reference, five lengths and timing.",
        "One page: predicted time, measured time, explanation of the gap, and the test that catches the wrong order."
      ],
      "acceptance": [
        "Relative difference from the float64 loop below 10⁻⁶ at all five lengths. (Ours: at most 1.1·10⁻⁷.)",
        "Length 2²⁶ in less than 4 passes over memory. (Ours: 2.45–2.46 ms, one pass 0.80 ms; the CPU loop 68–74 ms.)",
        "The kernel with the reversed shuffle order fails at least one test. (Ours failed at length 5 already: 0.000315 in place of 0.000475.)",
        "Two runs give identical bits."
      ],
      "extensions": [
        "Return the dates of the peak and the trough as well. What must the state carry, and what about ties?",
        "Many strategies at once: one block per path."
      ]
    },
    {
      "id": "gpu-patterns-p2",
      "title": "Rolling volatility that survives real data",
      "level": "core",
      "hours": "5–8",
      "goal": "A rolling volatility for a return panel with missing values and a minimum number of observations that is fast at the real size and accurate for long histories.",
      "data": "Simulated returns: Student t with 4 degrees of freedom, scaled to a standard deviation of 2%, mean 0.05%, 5% missing. Two shapes: 2520 × 3000 (days) and 50,400 × 500 (minutes).",
      "steps": [
        "Fix the conventions first: divisor c − 1 with c valid values, NaN if c is below 10, short windows at the start allowed.",
        "Write the reference on the CPU in float64, from scratch for each window.",
        "Choose the segment length L with a small model: number of threads, steps per thread, extra reading w/L. Predict the best L before measuring.",
        "Build the kernel with one thread per stock and segment. Measure L = 63, 252 and no cut at all, for w = 20, 60, 250.",
        "Plot the largest and the median relative error against the date, with and without cutting.",
        "Replace the returns by prices near 100 and look at the result. Repair it without float64."
      ],
      "deliverables": [
        "Kernel, reference and test.",
        "A table of time and error for two shapes, three windows and three segment lengths, with predictions.",
        "Half a page on which setting you would use in production and what it does not protect against."
      ],
      "acceptance": [
        "The NaN pattern equals the reference exactly.",
        "With L = 252 the largest relative error is below 2·10⁻⁴ and the median below 10⁻⁶ on both shapes. (Ours: 9.9·10⁻⁵ and 1.4·10⁻⁷.)",
        "At 2520 × 3000 the cut version is at least 3 times faster than the uncut one. (Ours: 0.32–0.38 against 1.4–2.0 ms.)",
        "At 50,400 × 500 at least 10 times. (Ours: 1.1–1.9 against 27–31 ms.)",
        "The write-up explains one prediction that failed."
      ],
      "extensions": [
        "Rolling beta to an index: which sums does it need, and how large is the amplification of rounding?",
        "Rolling maximum with missing values by two scans per block."
      ]
    },
    {
      "id": "gpu-patterns-p3",
      "title": "Cross-sectional ranks with ties and missing stocks",
      "level": "core",
      "hours": "3–5",
      "goal": "Average ranks per date, scaled to (0, 1) by the number of valid stocks, fast enough to be called inside a parameter search.",
      "data": "2520 × 3000 simulated returns rounded to 0.001, so that most values are tied; 5% missing; one date without any valid stock and one on which all values are equal.",
      "steps": [
        "Write the definition: average rank of the tied group, plus one half, divided by the number of valid stocks. Show that the mean over the valid stocks is exactly 1/2.",
        "Write the NumPy reference for one date.",
        "Predict the time: sort, then one kernel that finds the group borders in the sorted row.",
        "Build it on torch.sort along the row. In the kernel, find the number of valid stocks and both ends of a tied group by binary search.",
        "Test the two special dates and a date with one valid stock.",
        "Measure the bias of the naive version: correlate the naive rank with the column number on tied data."
      ],
      "deliverables": [
        "Function, reference, tests.",
        "A table of time per part, including the transfer.",
        "A short note on what the naive version did to the special dates."
      ],
      "acceptance": [
        "Equal to the reference within 10⁻⁶ on every date, same NaN pattern. (Ours: no difference in float32.)",
        "The mean over valid stocks is 0.5 on every date that has one.",
        "The naive rank (stable argsort) has a positive mean correlation with the column number. (Ours: 0.014 without missing values; 0 would be unbiased.)",
        "Under 6 ms for the panel, without the transfer, on a card like ours. (Ours: 3.1 ms, of which the sort 2.0; a NumPy loop 243–263 ms; the transfer 3.6–3.9 ms.)"
      ],
      "extensions": [
        "Ranks within sectors: put the sector into the key. How many extra radix passes would a flat sort need?",
        "Map the ranks to normal scores and compare the time of the inverse normal with that of the sort."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The basic patterns are mature, and the open questions have moved to their edges: bit-identical results as an option with a known price, sorts that use what is known about the keys, primitives that work for any operation and any vendor, and scans over richer objects than numbers, such as Kalman filters. For research the first and the last matter most.",
    "threads": [
      {
        "title": "Reproducibility you can order",
        "why": "NVIDIA's CUB now lets the caller choose a level: no guarantee, the same result from run to run, or the same bits on any GPU model. The strictest level for float sums uses a reproducible accumulator and costs 20–30% more time for large inputs on an H200, according to NVIDIA's own measurements. The defaults differ: a reduction repeats its result, a scan does not have to.",
        "refs": [
          {
            "label": "Al Awar & Singanaboina (2026) — Controlling Floating-Point Determinism in NVIDIA CCCL",
            "url": "https://developer.nvidia.com/blog/controlling-floating-point-determinism-in-nvidia-cccl"
          },
          {
            "label": "CUB documentation — Determinism",
            "url": "https://nvidia.github.io/cccl/unstable/cub/determinism.html"
          }
        ]
      },
      {
        "title": "Sorting keys from a small range",
        "why": "General radix sort ignores that ranks, buckets or quantised signals take few values. Ando et al. (September 2026, preprint) cut the value range into tiles whose histogram fits in shared memory and write the output from its prefix sum. They report up to 4.39 times the speed of the best competitor on an RTX 4090. The sort is not stable, and at 2¹⁸ different values it always lost to at least one competitor.",
        "refs": [
          {
            "label": "Ando, Takase, Fujimoto & Wada (2026) — Shared-Memory Range-Tiled CDF Sort for Small-Range Integer Keys on GPUs",
            "url": "https://arxiv.org/abs/2609.00843"
          },
          {
            "label": "Adinets & Merrill (2022) — Onesweep",
            "url": "https://arxiv.org/abs/2206.01784"
          }
        ]
      },
      {
        "title": "Kalman filters as scans",
        "why": "The affine maps of the EWMA generalise. Särkkä and García-Fernández showed that the filtering and smoothing recursions of a linear Gaussian model have an associative form, so a single long series can be filtered in logarithmic depth. Their 2025 paper compares several scan algorithms for this on real GPUs, by operation counts and by run time.",
        "refs": [
          {
            "label": "Särkkä & García-Fernández (2019) — Temporal Parallelization of Bayesian Smoothers",
            "url": "https://arxiv.org/abs/1905.13002"
          },
          {
            "label": "Särkkä & García-Fernández (2025) — On the Performance of Prefix-Sum Parallel Kalman Filters and Smoothers on GPUs",
            "url": "https://arxiv.org/abs/2511.10363"
          }
        ]
      },
      {
        "title": "Fast primitives for any operation, on any card",
        "why": "Vendor libraries are fastest for the operations their authors tuned. KernelForge.jl generates scan and reduction for arbitrary types from portable building blocks and is reported to match or exceed CUB on an A40 (preprint, one author, one NVIDIA card).",
        "refs": [
          {
            "label": "Pilliat (2026) — High-Performance Portable GPU Primitives for Arbitrary Types and Operators in Julia",
            "url": "https://arxiv.org/abs/2603.18695"
          }
        ]
      },
      {
        "title": "Rounding by chance",
        "why": "Stagnation, the sum that stops at 2²⁴, disappears on average if each addition is rounded up or down at random with the right probability. El Arar et al. analyse this for pairwise summation when the hardware keeps only a few extra bits. It matters for low-precision training more than for float32 research code.",
        "refs": [
          {
            "label": "El Arar, Fasi, Filip & Mikaitis (2026) — Probabilistic Error Analysis of Limited-Precision Stochastic Rounding",
            "url": "https://arxiv.org/abs/2603.24161"
          }
        ]
      }
    ],
    "openQuestions": [
      "For which statistics of a price path does a small associative state exist, and how do you prove that none exists?",
      "Which numbers in a research pipeline need equal bits, and which only an error bar?",
      "At what length of a single series does a parallel Kalman filter on a GPU beat a good sequential one on a CPU?"
    ],
    "brainstorm": [
      "List the ten statistics you compute most often. For each, write the state that two pieces must exchange. Which have none of fixed size?",
      "Take one nightly report and mark every number that could change in the last digits between two runs. Who would notice?",
      "Your features need windows from 5 to 250 days. Design one kernel that serves all of them in as few passes as possible.",
      "Where in your code does a rank depend on the order of the columns?"
    ]
  }
});
