LAB.module("gpu", {
  "id": "gpu-quant",
  "order": 5,
  "title": "Numbers, randomness and quant workloads",
  "summary": "What the machine does to the numbers of a quant, and which quant jobs belong on it. When FP32 is enough and what FP64 costs; random numbers as a function of an address; Monte Carlo on the fly; all splits of a backtest from block sums; and a decision sheet. Every speed-up is measured against a compiled, vectorised CPU version, which wins several of the comparisons.",
  "sources": [
    {
      "label": "NVIDIA — CUDA Programming Guide 13.5, §5.6 Floating-Point Computation and §5.1.3",
      "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/mathematical-functions.html"
    },
    {
      "label": "Higham (1993) — The Accuracy of Floating Point Summation",
      "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf"
    },
    {
      "label": "Salmon, Moraes, Dror & Shaw (2011) — Parallel Random Numbers: As Easy as 1, 2, 3",
      "url": "https://www.thesalmons.org/john/random123/papers/random123sc11.pdf"
    },
    {
      "label": "Giles — Course on CUDA Programming, Oxford, Practical 2",
      "url": "https://people.maths.ox.ac.uk/gilesm/cuda/"
    },
    {
      "label": "GPU Gems 3, ch. 37 — Efficient Random Number Generation and Application Using CUDA",
      "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-37-efficient-random-number-generation-and-application"
    },
    {
      "label": "Bailey, Borwein, López de Prado & Zhu — The Probability of Backtest Overfitting",
      "url": "https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf"
    }
  ],
  "lessons": [
    {
      "id": "gpu-quant-1",
      "title": "Precision: when FP32 is enough, and what FP64 costs",
      "minutes": 75,
      "links": [
        {
          "label": "CUDA Programming Guide §5.6, Floating-Point Computation",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/mathematical-functions.html"
        },
        {
          "label": "CUDA Programming Guide §5.1.3, FP32 to FP64 throughput",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html"
        },
        {
          "label": "Higham (1993), §1–§3",
          "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>FP64 costs a factor of 2 where memory is the limit and up to 64 where arithmetic is. The lab walks from one end to the other.</li><li>The proof that the condition number $\\kappa=\\sum|x_i|/|\\sum x_i|$ measures how much a sum magnifies errors in its terms, whatever the algorithm.</li><li>The second proof: in units of the standard error, the mean return drops out and only $\\gamma_h\\sqrt n$ remains.</li><li>One prediction in the summation lab fails by 80%, and a small experiment finds the forgotten operation.</li><li>The FP64 matrix product, which the CPU wins at every size.</li></ul><h3>Predict before you read</h3><ol><li>A kernel reads a double, does 16 multiply-adds and writes a double. How much slower is it than the FP32 version on a card with a 64:1 ratio?</li><li>A kernel for floats contains the constant <code>0.1</code> without an <code>f</code>. What happens to the time? And with <code>0.25</code>?</li><li>You add ten years of daily returns in an FP32 loop. Is the rounding error larger or smaller than the standard error of the mean, and by what factor?</li></ol><h3>Leave with</h3><p>Three separate numbers decide: $\\kappa$ belongs to the data, $h$ to the algorithm, $u$ to the format. Compare the resulting error with the noise of the estimate before paying for FP64.</p><h3>Equity-QR angle</h3><p>FP32 is enough for returns and signals. It is not enough for dates stored as integers, for money, or for ill-conditioned covariance matrices. The third is the one that produces plausible portfolios from meaningless digits.</p>"
    },
    {
      "id": "gpu-quant-2",
      "title": "Random numbers in parallel: a number is a function of its address",
      "minutes": 50,
      "links": [
        {
          "label": "Salmon et al. (2011), §2 and §4.3",
          "url": "https://www.thesalmons.org/john/random123/papers/random123sc11.pdf"
        },
        {
          "label": "cuRAND — Host API overview (orderings)",
          "url": "https://docs.nvidia.com/cuda/curand/host-api-overview.html"
        },
        {
          "label": "cuRANDDx — device API",
          "url": "https://docs.nvidia.com/cuda/curanddx/index.html"
        },
        {
          "label": "CuPy — Random sampling",
          "url": "https://docs.cupy.dev/en/stable/reference/random.html"
        },
        {
          "label": "NumPy — Parallel random number generation",
          "url": "https://numpy.org/doc/stable/reference/random/parallel.html"
        }
      ],
      "focus": "<h3>The problem</h3>\n<p>A classical generator is a chain. It keeps a state, each call changes the state and returns a number, and number 1,000 needs the 999 before it. On a GPU 43,000 threads want numbers at the same time. One state for all is a queue. One state per thread takes memory traffic, and somebody must make sure that the sequences do not overlap.</p>\n<h3>A number as a function</h3>\n<p>Salmon, Moraes, Dror and Shaw (2011) drop the chain. In their <strong>counter-based</strong> generators (§2) the state is a plain counter, and all the work is in the output function:</p>\n$$x=b_k(c),\\qquad c\\ \\text{a counter},\\ k\\ \\text{a key},$$\n<p>where each $b_k$ is a bijection that scrambles its input, like a cheap cipher. Any number can be computed at any time by anybody, without the others. In Philox-4×32 a counter has four 32-bit words and a key two; so there are $2^{64}$ keys, and each gives $2^{128}$ blocks of four numbers. One round consists of two multiplications, whose high and low halves are mixed with exclusive-or.</p>\n<pre><code class=\"language-python\">PHILOX = r'''\nstruct u4 { unsigned x, y, z, w; };\n__device__ u4 philox(u4 c, unsigned k0, unsigned k1) {              // Philox-4x32, 10 rounds\n  for (int r = 0; r &lt; 10; r++) {\n    unsigned long long p = 0xD2511F53ull * c.x, q = 0xCD9E8D57ull * c.z;\n    u4 d = { (unsigned)(q &gt;&gt; 32) ^ c.y ^ k0, (unsigned)q, (unsigned)(p &gt;&gt; 32) ^ c.w ^ k1, (unsigned)p };\n    c = d; k0 += 0x9E3779B9u; k1 += 0xBB67AE85u;\n  }\n  return c;\n}\n'''\nW = kernels(PHILOX + r'''\n__global__ void words(unsigned* out, int n, unsigned first, unsigned seed) {      // n blocks of four numbers\n  unsigned i = blockIdx.x * blockDim.x + threadIdx.x; if (i &gt;= n) return;\n  u4 c = { first + i, 0, 0, 0 }; c = philox(c, seed, 0);\n  out[4 * i] = c.x; out[4 * i + 1] = c.y; out[4 * i + 2] = c.z; out[4 * i + 3] = c.w;\n}''')(\"words\")\ndef words(n, first=0, seed=0, B=256):\n    o = cp.empty(4 * n, cp.uint32); W(((n + B - 1) // B,), (B,), (o, i32(n), np.uint32(first), np.uint32(seed))); return o\nprint([f\"{int(v):08x}\" for v in words(1)])                          # 6627e8d5 e169c58d bc57ac4c 9b00dbd8\na = words(10**6, seed=7)\nprint(bool((a == words(10**6, seed=7, B=64)).all()),               # another block size: True\n      bool((a[4 * 600000:] == words(400000, 600000, seed=7)).all()))  # only the last part, on its own: True</code></pre>\n<p>(The helpers <code>kernels</code>, <code>i32</code> and the imports are those of the previous lesson.) The first line is a known answer: the authors publish test vectors with their library Random123, and ours agree with all three for this variant. Test this before anything else. A wrong constant gives numbers that look just as random.</p>\n<div class=\"thm\"><p><strong>Result (no collisions).</strong> For a fixed key, two different counters never give the same block of four numbers.</p></div>\n<p><em>Proof.</em> We show that one round can be undone; then ten rounds can. The round maps $(x,y,z,w)$ to $(\\mathrm{hi}(bz)\\oplus y\\oplus k_0,\\ \\mathrm{lo}(bz),\\ \\mathrm{hi}(ax)\\oplus w\\oplus k_1,\\ \\mathrm{lo}(ax))$, with odd constants $a,b$. An odd number has an inverse modulo $2^{32}$, so $\\mathrm{lo}(bz)$ determines $z$. Then $\\mathrm{hi}(bz)$ is known, and the first output gives $y$. In the same way the last two outputs give $x$ and $w$. $\\blacksquare$</p>\n<p>This proves that streams with one key and different counters do not overlap. It does not prove that the numbers look random. That is a matter of statistical tests: the authors report that seven rounds already pass the large test suites and recommend ten as a safety margin.</p>\n<h3>Addresses in place of streams</h3>\n<p>So the design question becomes: what is the address of a random number? Give each word one meaning.</p>\n<table><thead><tr><th>Word</th><th>Meaning in a Monte Carlo study</th></tr></thead><tbody>\n<tr><td>counter 0</td><td>path (or stock)</td></tr>\n<tr><td>counter 1</td><td>day (four days share one block)</td></tr>\n<tr><td>counter 2</td><td>purpose: 0 = return, 1 = volatility shock, 2 = default, …</td></tr>\n<tr><td>counter 3</td><td>free, for instance the attempt in a rejection method</td></tr>\n<tr><td>key</td><td>seed, experiment number</td></tr></tbody></table>\n<p>Three things follow without further effort.</p>\n<ul>\n<li><strong>The result does not depend on how the work is divided:</strong> not on block size, on batches, or on whether it ran on the CPU. We computed 67 million numbers in blocks of 64, 256 and 1,024 threads and once more in Numba on the CPU. All bits agree. (The integers. After a logarithm, rounding differs.)</li>\n<li><strong>You can look at one path.</strong> If path 713,204 has an odd drawdown, compute that path alone.</li>\n<li><strong>Common random numbers are free.</strong> For the difference of two variants $X-Y$ the variance is $\\sigma_X^2+\\sigma_Y^2-2\\,\\mathrm{Cov}(X,Y)$. Give both the same seed and the same addresses, and the covariance is large. The next lesson measures a factor of 132.</li></ul>\n<p>The third point needs the \"purpose\" word. Suppose variant B draws one more number per day than variant A. With a chain, all later numbers shift and the two runs share nothing. With addresses, the extra number has its own purpose, and all others stay in place.</p>\n<h3>By hand: how not to seed</h3>\n<p>A colleague starts 10,000 workers, each with a random 32-bit seed. What is the probability that two of them do the same work? There are $\\binom{10{,}000}2\\approx5\\cdot10^7$ pairs, and each agrees with probability $2^{-32}$:</p>\n$$\\frac{5\\cdot10^7}{4.29\\cdot10^9}=1.2\\%.$$\n<p>Run 100 such studies, and one of them probably contains a duplicate, without any message. With worker numbers as part of the counter or key the probability is zero. If you must combine seeds in NumPy, its documentation on parallel generation recommends <code>[worker_id, root_seed]</code>, which is hashed to 128 bits, or <code>SeedSequence.spawn</code>.</p>\n<h3>What it costs</h3>\n<p>All in FP32 or 32-bit integers, best of several runs, $2^{26}$ numbers or more; the NumPy rows use $2^{24}$.</p>\n<table><thead><tr><th>Generator</th><th>Numbers per second</th></tr></thead><tbody>\n<tr><td>GPU, Philox, stored in memory</td><td>84 billion (337 GB/s)</td></tr>\n<tr><td>GPU, Philox, used inside the kernel</td><td><strong>270 billion</strong></td></tr>\n<tr><td>CuPy <code>default_rng</code> (XORWOW), normals</td><td>76 billion</td></tr>\n<tr><td>CuPy <code>Philox4x3210</code>, normals</td><td>70-71 billion</td></tr>\n<tr><td>CuPy <code>RandomState</code>, normals</td><td>52-56 billion</td></tr>\n<tr><td>CPU, Philox in Numba, 20 threads, vectorised, used at once</td><td>13-17 billion</td></tr>\n<tr><td>NumPy normals, one thread, PCG64; SFC64</td><td>0.16; 0.19-0.20 billion</td></tr></tbody></table>\n<p><em>Read the first two rows together.</em> The stored version runs at the roof of the memory: 337 GB/s, whatever the generator does. Used on the spot, the same function is 3.2 times faster. So a GPU program should not have an array of random numbers. The factor between the card and a vectorised CPU is 16 to 21, not the 500 that a comparison with one NumPy thread suggests.</p>\n<h3>What the libraries promise</h3>\n<ul>\n<li><strong>CuPy.</strong> <code>cp.random.default_rng()</code> uses XORWOW, a generator with a state. The same seed and the same calls repeat the numbers, but one call for 1,000 numbers and two calls for 500 do not: only the first 500 agree. The reference page also warns that the numbers may change between major versions.</li>\n<li><strong>cuRAND, host calls.</strong> Results come in an <em>ordering</em> that you choose; the documentation says which orderings stay the same between releases.</li>\n<li><strong>cuRAND, device calls.</strong> Older courses, including the one in the next lesson, call cuRAND inside kernels. NVIDIA now offers cuRANDDx for this and calls the older device functions out of date.</li>\n<li><strong>NumPy's</strong> <code>Philox</code> is the 4×64 variant. It will not reproduce the numbers of a 4×32 kernel.</li></ul>\n<h3>Decision: which one?</h3>\n<p>For a quick panel of noise, <code>cp.random</code> is fine. For a study that you will compare across variants, split into batches or have to repeat in a year, put the ten lines above into the kernel, write the address table into the docstring, and store the seed with the result.</p>\n<h3>Leave with</h3><p>A random number is a function of its address. Give path, day and purpose their own words, and reproducibility, batching and common random numbers follow.</p>\n<h3>Equity-QR angle</h3><p>When you compare two versions of a strategy on simulated markets, the two must see the <em>same</em> markets. Before trusting a small difference, ask how the random numbers were addressed. If nobody can say, the difference may be noise from two sets of draws.</p>"
    },
    {
      "id": "gpu-quant-3",
      "title": "Monte Carlo: ten years of drawdown, a million times",
      "minutes": 85,
      "links": [
        {
          "label": "Giles — Practical 2: Monte Carlo, mathematical notes",
          "url": "https://people.maths.ox.ac.uk/gilesm/cuda/prac2/MC_notes.pdf"
        },
        {
          "label": "GPU Gems 3, ch. 37",
          "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-37-efficient-random-number-generation-and-application"
        },
        {
          "label": "Microsoft — TDR registry keys",
          "url": "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/tdr-registry-keys"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The memory budget: storing the random numbers of $2^{20}$ paths takes 10.6 GB, the state of the simulation 4 MB.</li><li>A case with a known answer, proved first: without drift the expected maximum drawdown is $\\sqrt{\\pi n/2}$ in continuous time.</li><li>Four CPU versions of the same simulation. The GPU is 700 times faster than the first and 14 times faster than the last.</li><li>The theorem on time to accuracy, $T=cv/\\varepsilon^2$: machine and method count equally.</li></ul><h3>Predict before you read</h3><ol><li>$2^{20}$ paths of 2,520 steps. How long does it take to write and read back all the normal numbers at 334 GB/s?</li><li>The array of normals has the shape (paths, days) instead of (days, paths), and one thread follows one path. What does this cost?</li><li>A strategy has a Sharpe ratio of 1. How large is the median of its worst drawdown in ten years, in units of its annual volatility?</li></ol><h3>Leave with</h3><p>Do not store what you can compute. Improve the estimator, then the baseline, then the hardware.</p><h3>Equity-QR angle</h3><p>The distribution of the maximum drawdown tells you which loss is ordinary for a good strategy. With independent normal days it is easy to compute; the real question is how much volatility clusters and fat tails add, and the kernel is fast enough to ask it.</p>"
    },
    {
      "id": "gpu-quant-4",
      "title": "Backtest statistics: 184,756 splits from twenty sums",
      "minutes": 85,
      "links": [
        {
          "label": "Bailey et al., §2.2, Algorithm 2.3 (CSCV)",
          "url": "https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf"
        },
        {
          "label": "What PBO means: Effective number of trials and PBO via CSCV",
          "url": "#/m/fml-backtest-overfitting/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The proof that every statistic of the form $g(\\sum\\varphi(r_t))$ needs the data only once, however many splits there are.</li><li>The count by hand before the port: the job shrinks by a factor of 400, and the CPU can do what is left in about 2 ms.</li><li>Where the speed-up comes from: theorem, compiler, card, in this order.</li><li>The kernel misses its prediction. A first experiment clears the wrong suspect. A second one, which changes only the number of loads, shows that loads from the cache add to the rest of the work.</li><li>PBO on pure noise: a wide distribution around one half.</li></ul><h3>Predict before you read</h3><ol><li>1,000 strategies, 2,560 days, 12,870 splits. How many bytes does the direct method read in total?</li><li>Which of these can be computed from block sums: Sharpe ratio, median return, maximum drawdown, hit rate, alpha against a benchmark?</li><li>One hundred strategies are pure noise. In what share of such samples would you see a PBO below 0.25?</li></ol><h3>Leave with</h3><p>Look for sufficient sums before you look for a faster machine. Then spend the speed on the uncertainty of the statistic.</p><h3>Equity-QR angle</h3><p>A PBO without its distribution under noise is hard to read. For 100 independent worthless strategies one report in twenty shows 0.25 or less.</p>"
    },
    {
      "id": "gpu-quant-5",
      "title": "Should this go on the GPU? A decision sheet",
      "minutes": 45,
      "links": [
        {
          "label": "CuPy — Performance Best Practices",
          "url": "https://docs.cupy.dev/en/stable/user_guide/performance.html"
        },
        {
          "label": "Numba — Performance Tips",
          "url": "https://numba.readthedocs.io/en/stable/user/performance-tips.html"
        },
        {
          "label": "cuSPARSE documentation",
          "url": "https://docs.nvidia.com/cuda/cusparse/index.html"
        }
      ],
      "focus": "<h3>The baseline comes first</h3>\n<p>Before any question about the GPU: is the CPU version compiled, vectorised and running on all cores? In this module the step from NumPy to such a version was worth a factor of 50 for drawdowns and also about 50 for backtest splits, after the algorithm had been improved. It takes an afternoon. Only what is left is a question for the card.</p>\n<h3>Seven questions</h3>\n<table><thead><tr><th>Question</th><th>Compute</th><th>On this PC (RTX 3060, i5-14500)</th></tr></thead><tbody>\n<tr><td>1. How large is the part?</td><td>Speed-up of the whole: $1/(1-p+p/s)$</td><td>60% of the time made 14 times faster gives 2.3</td></tr>\n<tr><td>2. Bytes or arithmetic?</td><td>FLOP per byte against the ridge</td><td>GPU over CPU: at most 16-18 by bandwidth, 12 by FP32 arithmetic</td></tr>\n<tr><td>3. How often is the data used after the trip?</td><td>Passes against break-even, <a href=\"#/m/gpu-machine/learn/4\">Moving data</a></td><td>one to three passes with pinned memory, more with ordinary arrays</td></tr>\n<tr><td>4. Which precision?</td><td>Rounding error against standard error</td><td>FP64 matrix products: the CPU is 1.3-2.5 times faster</td></tr>\n<tr><td>5. How many independent items at once?</td><td>Items in one launch</td><td>below about 10,000 the card is not full</td></tr>\n<tr><td>6. How regular?</td><td>Lane efficiency, sectors per load</td><td>table below</td></tr>\n<tr><td>7. Does it pay?</td><td>Time saved per year against days of work</td><td>last section</td></tr></tbody></table>\n<p>Question 2 deserves a sentence. Against a good CPU version, this card can win by about 12 to 18, whichever resource is the limit. If somebody reports 100, look for a weak baseline, a better algorithm on one side, or a missing wait.</p>\n<h3>Question 6: irregular and sparse work</h3>\n<p>Take a sparse matrix with $2^{20}$ rows and 32 entries per row in CSR format, times a vector: a factor exposure matrix, a graph of holdings, a constraint matrix. Every entry needs 8 bytes (value and column), so $2^{25}\\cdot8=268$ MB and at least 0.80 ms. In addition each entry reads one number of the vector. If the columns are neighbours, these reads cost almost nothing. If the columns are random, each read fetches a sector of 32 bytes for 4 useful ones; without any help from the cache that is $2^{25}\\cdot40$ bytes, 4.0 ms.</p>\n<pre><code class=\"language-python\">import cupyx.scipy.sparse as sp, numba as nb\n@nb.njit(parallel=True, fastmath=True)\ndef spmv(ptr, col, val, x, y):\n    for i in nb.prange(len(ptr) - 1):\n        s = np.float32(0)\n        for j in range(ptr[i], ptr[i + 1]): s += val[j] * x[col[j]]\n        y[i] = s\nn, k = 1 &lt;&lt; 20, 32; rng = np.random.default_rng(0)\nptr = np.arange(0, n * k + 1, k, dtype=np.int32); val = rng.standard_normal(n * k, dtype=np.float32)\nx = rng.standard_normal(n, dtype=np.float32); y = np.empty(n, np.float32)\nband = np.minimum(np.arange(n)[:, None] + np.arange(k), n - 1); rand = np.sort(rng.integers(0, n, (n, k)), axis=1)\nfor name, col in ((\"banded\", band), (\"random\", rand)):\n    col = col.astype(np.int32).ravel(); X = cp.asarray(x); spmv(ptr, col, val, x, y); t = 9\n    A = sp.csr_matrix((cp.asarray(val), cp.asarray(col), cp.asarray(ptr)), shape=(n, n))\n    for _ in range(8): t0 = time.perf_counter(); spmv(ptr, col, val, x, y); t = min(t, time.perf_counter() - t0)\n    print(f\"{name}: CPU {t * 1e3:.1f} ms, GPU {best(lambda: A @ X):.2f} ms\")</code></pre>\n<table><thead><tr><th>Columns</th><th>CPU, Numba</th><th>GPU, cuSPARSE via CuPy</th><th>GPU, simple kernel of our own</th><th>Bound</th></tr></thead><tbody>\n<tr><td>Banded</td><td>12.6-18 ms</td><td>1.2 ms</td><td>1.50 ms</td><td>0.80 ms</td></tr>\n<tr><td>Random</td><td>13.7-27 ms</td><td>3.7-3.9 ms</td><td>6.8-7.0 ms</td><td>4.0 ms without cache</td></tr></tbody></table>\n<p>On a quiet PC irregular access costs the CPU 10 to 20%, since a vector of 4 MB fits into its caches (the high values were measured while other programs ran). It costs the GPU a factor of 3 and shrinks its advantage from 11 to 4. The GPU still wins, if the matrix stays on the card: sending it takes about 40 ms, the time of two or three products on the CPU. One product: CPU. An iterative solver with a hundred products: GPU. We used rows of equal length; with a few very long rows, one thread per row would wait for the longest, and a library that balances the load is the better choice.</p>\n<h3>By hand: four jobs, four decisions</h3>\n<p>Start-up on our PC: importing CuPy 0.3 s, context 0.1 s, compiling a kernel for the first time about 0.1 s. Say $s=0.5$ s per process. If a call costs $c$ on the CPU and $g$ on the GPU, transfers included, the card pays off after</p>\n$$k=\\frac s{c-g}\\ \\text{calls}.$$\n<ol>\n<li><strong>PBO, 1,000 strategies, 16 blocks.</strong> $c=2.5$ ms, $g=1.5$ ms. $k=0.5/0.001=500$ calls. You make one. <strong>CPU.</strong></li>\n<li><strong>PBO on 10,000 noise panels of 100 strategies.</strong> $c=0.8$, $g=0.13$ ms, $k\\approx750$ calls. You make 10,000: 8 s against 1.8 s with the start-up. A win, by 4 rather than by 6, and nobody would notice it once. <strong>GPU if it is repeated for many settings</strong>, otherwise stay.</li>\n<li><strong>Covariance of 4,096 series in FP64, then a solve.</strong> The products take 0.55 s on the CPU and 0.75 s on the GPU. <strong>CPU</strong>, without discussion.</li>\n<li><strong>Drawdown distribution on a grid:</strong> 200 combinations of Sharpe ratio, volatility persistence and tails, a million paths each. Suppose the richer model costs as much per step as ours. CPU: $200\\cdot0.375=75$ s. GPU: $200\\cdot0.0266+0.5=5.8$ s. Interactive in place of a coffee break. <strong>GPU</strong>, and common random numbers would let both do it with far fewer paths.</li></ol>\n<p>Note what the first two have in common: the same kernel, the same card. The decision depends on the number of calls.</p>\n<h3>Question 7: engineering time</h3>\n<p>Suppose a port takes two working days, 57,600 s, and saves 1 ms per call. At 1,000 calls per day it saves one second a day and pays after 158 years. If it saves 70 s per run and you run it 40 times a day while you explore, it saves 47 minutes a day and pays in three weeks. An AI assistant shortens the writing. It does not shorten the checking: a known answer, a comparison with the CPU in FP64, odd shapes, missing data. Count these hours, and count them again whenever the kernel changes.</p>\n<p>There is an argument on the other side. A run that falls from an hour to a minute changes what you ask. Then compare not the time saved but the questions you would otherwise not try, and remember that more trials also mean more overfitting.</p>\n<h3>The order of work</h3>\n<ol>\n<li>Profile. Find $p$.</li>\n<li>Improve the algorithm: sufficient sums, better estimators, fewer passes.</li>\n<li>Compile and vectorise on the CPU. Measure.</li>\n<li>Predict the GPU time from bytes and operations. If the bound including transfers is not at least three times better, stop.</li>\n<li>Try the library (CuPy, cuSPARSE, PyTorch) before writing a kernel.</li>\n<li>Write the kernel, test it against step 3, and report both times and the baseline.</li></ol>\n<p>The threshold of three in step 4 is our judgement, not a theorem. Our predictions in this module were wrong by up to 1.8, for a simple kernel and for the complicated one alike, so a smaller predicted gain can vanish.</p>\n<h3>Leave with</h3><p>Most of a \"GPU speed-up\" is usually a better algorithm and a compiled baseline. What the card itself adds here is about 12 to 18 on large, regular FP32 work that stays on the card, and less than 1 on FP64 matrix products.</p>\n<h3>Equity-QR angle</h3><p>A daily job on one panel almost never needs a GPU. Research that repeats the same calculation for thousands of variants, simulated markets or bootstrap samples often does. The dividing line is the number of variants, not the size of the data.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Unit roundoff",
      "formula": "u=2^{-24}\\approx6\\cdot10^{-8}\\ (\\text{FP32}),\\quad2^{-53}\\ (\\text{FP64})",
      "note": "Largest relative error of rounding to nearest."
    },
    {
      "term": "Price of FP64",
      "formula": "2\\ \\le\\ t_{64}/t_{32}\\ \\le\\ 64",
      "note": "On compute capability 8.6: 2 when memory is the limit, up to 64 when arithmetic is. Border at 0.55 FLOP per byte."
    },
    {
      "term": "Condition number of a sum",
      "formula": "\\kappa=\\dfrac{\\sum|x_i|}{|\\sum x_i|}",
      "note": "Relative errors ε in the terms become at most εκ in the sum, and the bound is attained."
    },
    {
      "term": "κ of a mean return",
      "formula": "\\kappa\\approx0.8\\,\\sigma/|\\mu|",
      "note": "Normal returns, long sample, σ much larger than |μ|. About 32 for μ = 0.05%, σ = 2%."
    },
    {
      "term": "Computed sum",
      "formula": "\\dfrac{|\\widehat S-S|}{|S|}\\le\\gamma_h\\kappa,\\quad\\gamma_h=\\dfrac{hu}{1-hu}",
      "note": "h: longest chain of additions. n − 1 in order, ⌈log₂ n⌉ for a tree."
    },
    {
      "term": "Rounding against noise",
      "formula": "\\dfrac{|\\widehat r-\\bar r|}{\\mathrm{SE}}\\le\\gamma_h\\sqrt n\\,\\sqrt{1+\\bar r^2/s^2}",
      "note": "In order it reaches 1 at n = 2¹⁶ in FP32. With a tree it is 1.3% at n = 2²⁶."
    },
    {
      "term": "Conversion",
      "formula": "\\text{float}\\to\\text{double}\\approx1\\ \\text{FP64 operation}",
      "note": "Measured on our card. Count it."
    },
    {
      "term": "Counter-based generator",
      "formula": "x=b_k(c)",
      "note": "c: counter (path, day, purpose). k: key (seed). For a fixed key different counters give different blocks."
    },
    {
      "term": "Duplicate seeds",
      "formula": "P\\approx\\dfrac{m^2}{2\\cdot2^{32}}",
      "note": "m workers with random 32-bit seeds. 1.2% for m = 10,000."
    },
    {
      "term": "Drawdown recursion",
      "formula": "D_t=\\max(D_{t-1}-r_t,0)",
      "note": "The maximum of D is the maximum drawdown. Two numbers of state per path."
    },
    {
      "term": "Drawdown without drift",
      "formula": "\\mathbb E\\,\\mathrm{MDD}\\approx\\sqrt{\\pi n/2}-1.165",
      "note": "In daily standard deviations. The first term is proved for continuous time, the correction is a heuristic good to 0.1% for n ≥ 1,000."
    },
    {
      "term": "Time to accuracy",
      "formula": "T=a+\\dfrac{c\\,v}{\\varepsilon^2}",
      "note": "c: time per output (machine). v: variance (method). ε: standard error."
    },
    {
      "term": "Common random numbers",
      "formula": "\\mathrm{Var}(X-Y)=\\sigma_X^2+\\sigma_Y^2-2\\,\\mathrm{Cov}(X,Y)",
      "note": "Same seed and addresses for both variants. A factor of 132 in our example."
    },
    {
      "term": "All splits",
      "formula": "\\text{IS}=AB,\\quad\\text{OOS}=B_{\\text{tot}}-AB",
      "note": "For statistics g(Σφ(r)). A: splits × blocks, 0 or 1. B: block sums of φ."
    },
    {
      "term": "Sharpe ratio from sums",
      "formula": "\\mathrm{SR}=\\dfrac{a}{\\sqrt{hb-a^2}}",
      "note": "h rows, a = Σr, b = Σr². Per period."
    },
    {
      "term": "Number of splits",
      "formula": "\\tbinom{16}{8}=12{,}870,\\quad\\tbinom{20}{10}=184{,}756",
      "note": "Half of them are enough, since a split and its complement exchange roles."
    },
    {
      "term": "Start-up",
      "formula": "k=\\dfrac{s}{c-g}",
      "note": "Calls needed before the card has earned its start-up s. c, g: time per call on CPU and GPU, transfers included."
    }
  ],
  "flashcards": [
    {
      "q": "Why is FP64 sometimes only twice as slow on a card with a 64:1 ratio?",
      "a": "Because memory is the limit. Twice the bytes, twice the time. The 64 appears only when the arithmetic is the limit, above about 0.55 FLOP per byte on our card."
    },
    {
      "q": "What does a constant <code>0.1</code> without <code>f</code> do in an FP32 kernel?",
      "a": "It forces an FP64 operation and conversions. Our kernel became 27 times slower. For a constant that is exact in FP32, such as 0.25, the compiler could remove the detour."
    },
    {
      "q": "What is the condition number of a sum, and who can improve it?",
      "a": "$\\kappa=\\sum|x_i|/|\\sum x_i|$. No algorithm can: it belongs to the data. An algorithm only changes the factor $\\gamma_h$ in front."
    },
    {
      "q": "Why does the mean return drop out when rounding is compared with sampling noise?",
      "a": "The relative rounding error grows like $\\sigma/|\\mu|$ and so does the relative standard error. The ratio is at most $\\gamma_h\\sqrt n$, nearly independent of $\\mu$."
    },
    {
      "q": "From which sample size does an FP32 loop in order have no useful guarantee for a mean?",
      "a": "From $n=u^{-2/3}=2^{16}=65{,}536$, where the bound reaches one standard error. The actual error is usually much smaller."
    },
    {
      "q": "Why did the FP64 accumulator take 1.45 ms where 0.80 ms was predicted?",
      "a": "The conversion from float to double uses a slot of the FP64 units too. Two slots per element, not one."
    },
    {
      "q": "What makes a counter-based generator suit a GPU?",
      "a": "It has no state. A number is a function of key and counter, so any thread can compute any number, without memory traffic or coordination."
    },
    {
      "q": "Why can two different counters never collide in Philox?",
      "a": "Each round is a bijection: the odd multiplier is invertible modulo $2^{32}$, so every round can be undone."
    },
    {
      "q": "What belongs into the counter of a simulation?",
      "a": "Path, day and purpose, each in its own word. Seed and experiment go into the key."
    },
    {
      "q": "How much memory traffic does a stored normal number cost?",
      "a": "8 bytes: written once, read once. On our card that takes longer than computing it: 63 against 26 ms for 2.6 billion steps, simulation included."
    },
    {
      "q": "Why Box-Muller and not the ziggurat on a GPU?",
      "a": "The ziggurat has a slow path in about 2% of cases. A warp needs it with probability $1-0.98^{32}=48\\%$. Box-Muller has no branch."
    },
    {
      "q": "When does one combination of machine and method beat another for every accuracy?",
      "a": "When its product of time per output and variance, $cv$, is smaller (fixed costs aside)."
    },
    {
      "q": "Which statistics can be computed for all CSCV splits from block sums?",
      "a": "Those that are a function of the number of rows and of sums $\\sum\\varphi(r_t)$: mean, Sharpe, Sortino, hit rate, alpha. Not the median, not the maximum drawdown."
    },
    {
      "q": "Why is no sort needed to find the rank of the winner?",
      "a": "Its rank is one plus the number of strategies with a smaller out-of-sample value. That is a count."
    },
    {
      "q": "A GPU version of PBO is 100,000 times faster than a Python loop. What did the card contribute?",
      "a": "A factor below 2 at 16 blocks. The rest came from the block sums and from compiled, vectorised loops."
    },
    {
      "q": "The loads of the split kernel were predicted at 4.3 ms, and the kernel took 7.4. What was wrong with the prediction?",
      "a": "Not the loads: they cost 3.5 ms. A load from the cache is an instruction of the SM, so its time adds to the other instructions (3.9 ms). The larger-of-two rule of the roofline holds for main memory against arithmetic, not inside the SM."
    },
    {
      "q": "What PBO do 100 independent worthless strategies produce?",
      "a": "One half on average, with a standard deviation of 0.15 ($T=2560$, $S=16$, normal returns). Five per cent of samples show 0.25 or less."
    },
    {
      "q": "What is the largest advantage you should believe for this card over a good CPU version?",
      "a": "About 12 to 18 for large FP32 work: the ratio of the compute roofs is 12, that of the bandwidths 16 to 18."
    }
  ],
  "projects": [
    {
      "id": "gpu-quant-p1",
      "title": "A null distribution for your own PBO",
      "level": "core",
      "hours": "6–9",
      "goal": "Give a PBO its missing error bar. Take the correlation matrix of a real set of trials, simulate panels without any skill but with this correlation, and find out which values of PBO would be surprising.",
      "data": "The return matrix of one of your own parameter searches (dates × trials), or a grid of 100 moving-average rules on any index. Synthetic noise for the rest. An AI assistant may write the code; you explain why each step is valid.",
      "steps": [
        "Take the block-sum version of the lesson on backtest statistics, CPU or GPU. Check it against a direct loop on a small panel with S = 6 and N = 7.",
        "Independent noise, $T=2560$, $N=100$, $S=16$, at least 4,000 panels. Compare with the table of the lesson.",
        "Correlated noise: multiply the panel by a Cholesky factor of the correlation matrix. Try one common factor ($\\rho=0.5$ and $0.9$) and neighbours with $0.95^{|i-j|}$. Before running, predict for each whether the spread of PBO grows, shrinks or stays.",
        "Use the correlation matrix of your own trials. Report the 5% point.",
        "Power: give one of 100 independent strategies a true annual Sharpe ratio of 0.5, 1, 1.5, 2. How often does PBO fall below the 5% point of the null?",
        "Write down what this null leaves out: fat tails, volatility clusters, selection before the grid was fixed."
      ],
      "deliverables": [
        "One plot: the null histograms for independent, neighbour-correlated and your own trials, with your observed PBO marked.",
        "A table of power against the true Sharpe ratio.",
        "Half a page: what your PBO says after this, and what it does not."
      ],
      "acceptance": [
        "The fast version and the direct loop give the same number of overfit splits on the small panel in FP64.",
        "Independent noise: mean within 0.01 of one half, standard deviation 0.15, 5% point 0.25 to 0.26 (ours, three seeds).",
        "One common factor changes nothing visible (ours: standard deviation 0.149 for $\\rho=0.5$ and $0.9$), and the report explains why. Neighbours with 0.95 widen the spread (ours: 0.22, 5% point 0.14).",
        "Power at a Sharpe ratio of 1 and ten years: our PBO fell below 0.25 in 43% of the samples, at 1.5 in 89%.",
        "Computing time is reported for a CPU version and, if used, a GPU version, with transfers included."
      ],
      "extensions": [
        "Replace normal returns by a stationary block bootstrap of your own demeaned returns.",
        "Repeat with $S=8,12,20$. Does the spread fall as the number of splits explodes?"
      ]
    },
    {
      "id": "gpu-quant-p2",
      "title": "What volatility clusters do to the worst drawdown",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Extend the drawdown kernel to GARCH(1,1) volatility with the same long-run variance, and measure the effect with common random numbers. You choose the design and defend it; the kernel may be written by an assistant.",
      "data": "None for the simulation. For the last step, daily returns of one strategy or index.",
      "steps": [
        "State: $D_t$, the maximum so far, and the variance $v_t=\\omega+\\alpha e_{t-1}^2+\\beta v_{t-1}$ with $\\omega=1-\\alpha-\\beta$. Write down the memory per path and the traffic, and predict the time from the time of the simple kernel.",
        "Test 1: $\\alpha=\\beta=0$ must reproduce the simple kernel path by path. Test 2: no drift and $\\alpha=\\beta=0$ must give $\\sqrt{\\pi n/2}-1.165$.",
        "Run $(\\alpha,\\beta)=(0.05,0.90),(0.05,0.94),(0.10,0.88)$ at a Sharpe ratio of 1, 2,520 days, with the seed of the simple model.",
        "Compute the variance of the difference with common and with independent numbers. Explain why the gain shrinks as clusters become stronger.",
        "Write a CPU version with 64 lanes. Report both times at equal standard error.",
        "Fit the parameters to your own series and state the 95% and 99% points."
      ],
      "deliverables": [
        "A table: mean and 50%, 95%, 99% points of the maximum drawdown for each parameter pair, with standard errors.",
        "The address table of the random numbers, and a proof in two lines that the two models see the same normals.",
        "One page with times, predictions and gaps."
      ],
      "acceptance": [
        "Test 1 holds within 0.001 on every path. Test 2 holds within 0.15%.",
        "At $(0.05,0.94)$ the mean is 30.1 and the 99% point 69, against 28.3 and 57 with constant volatility; at $(0.10,0.88)$ 30.7 to 30.8 and 74 (ours, $2^{20}$ paths).",
        "The gain from common numbers falls from about 28 at $(0.05,0.90)$ to between 2 and 3 at $(0.10,0.88)$.",
        "The report says in which units the results are, and that the unconditional variance is the same in all models."
      ],
      "extensions": [
        "Add Student-t shocks. Which word of the counter do the extra numbers use?",
        "Add a stop rule at twice the median drawdown. How often does it end a good strategy?"
      ]
    },
    {
      "id": "gpu-quant-p3",
      "title": "How many rounds does Philox need?",
      "level": "replication",
      "hours": "5–8",
      "paper": {
        "label": "Salmon, Moraes, Dror & Shaw (2011) — Parallel Random Numbers: As Easy as 1, 2, 3",
        "url": "https://www.thesalmons.org/john/random123/papers/random123sc11.pdf"
      },
      "goal": "Rebuild the generator from the paper's description, confirm it with the published test vectors, and examine the claim that seven rounds suffice and ten are a margin, with a test you can explain: flip one input bit and count the output bits that change.",
      "data": "The file of known-answer vectors in the authors' Random123 repository.",
      "steps": [
        "Read §2 and §4.3. Write Philox-4×32 with the number of rounds as a parameter, in NumPy. Check the three vectors for ten rounds.",
        "Write the inverse of one round and test that it undoes the round. This is the proof of the lesson as code.",
        "Take 4,096 ordinary counters 0, 1, 2, … with a fixed key. For each of the 128 input bits, flip it and record how often each of the 128 output bits changes, for 1 to 10 rounds.",
        "Before running: how many rounds are needed at least for a bit in the first word to reach all four output words? Draw the path through the round function.",
        "Add a chi-square test of the top byte of the first word over consecutive counters.",
        "Write the kernel for the GPU and compare the bits with NumPy."
      ],
      "deliverables": [
        "A 128 × 128 picture of flip frequencies for 2, 4, 6 and 10 rounds.",
        "A table: rounds, average number of flipped bits, number of input-output pairs outside 0.46 to 0.54.",
        "A paragraph on what this test can and cannot show compared with the test suites of the paper."
      ],
      "acceptance": [
        "All three vectors for ten rounds match, on the CPU and on the GPU.",
        "The inverse restores 10⁶ random inputs without an error.",
        "The average number of flipped bits rises from about 10 after one round to 64 after five or six; pairs outside 0.46 to 0.54 fall from 608 (five rounds) to 6 (six) and 0 (seven). Ours, for key (1, 0) and counters $(i,7,0,0)$.",
        "The report does not claim that passing this test makes a generator good."
      ],
      "extensions": [
        "Repeat with Threefry from the same paper.",
        "Measure the GPU rate against the number of rounds. Is seven worth the risk?"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The arithmetic of this module is old; its use is moving. Double precision comes back to consumer cards through integer units, random numbers get names in place of positions, market simulators run inside one kernel, and searches by language models make the number of trials, and so the statistics of backtests, a computing problem. The papers below are recent preprints. We read their abstracts, not their code.",
    "threads": [
      {
        "title": "Random numbers named after events",
        "why": "Buffalo, Pearson and Klein (March 2026) argue that reusing a seed does not give common random numbers once an intervention changes the course of a simulation: the draw index shifts, and the comparison loses its causal meaning. Their remedy is a counter-based generator such as Philox with an identifier of the event as input. This is the address table of our second lesson, with a theory behind it. Backtests that compare two rules on simulated markets have the same problem.",
        "refs": [
          {
            "label": "Buffalo, Pearson & Klein (2026) — Realizing Common Random Numbers",
            "url": "https://arxiv.org/abs/2603.11084"
          }
        ]
      },
      {
        "title": "Double precision for consumer cards",
        "why": "A scheme by Ozaki and co-authors emulates FP64 matrix products with 8-bit integer tensor cores. Kawai, Ozaki and Ōno (November 2026) put it into a physics code and report diagonalisation 1.5 to 2.1 times faster than native FP64 on an RTX 5080, and little gain on an H100, which has fast FP64 units. Uchino, Ozaki and Imamura (March 2026) move the scheme to FP8 units, because INT8 is being cut back on newer chips. It could change our result that FP64 products belong on the CPU. We have not tested it on an RTX 3060.",
        "refs": [
          {
            "label": "Kawai, Ozaki & Ōno (2026) — GPU Acceleration of OpenMX with GEMMul8",
            "url": "https://arxiv.org/abs/2611.11860"
          },
          {
            "label": "Uchino, Ozaki & Imamura (2026) — Double-Precision Matrix Multiplication Emulation via Ozaki-II Scheme with FP8 Quantization",
            "url": "https://arxiv.org/abs/2603.10634"
          }
        ]
      },
      {
        "title": "Order books inside one kernel",
        "why": "KineticSim (June 2026) keeps the state of many simulated order books in shared memory across time steps, so that global memory traffic does not grow with the number of steps. The authors report 3,406 times the speed of NumPy, 28 times that of a PyTorch version and 8.4 times that of a naive CUDA version. Read the three numbers with the lesson on Monte Carlo in mind: the last one measures the design. A compiled CPU version is not among the baselines named in the abstract.",
        "refs": [
          {
            "label": "Jayakody & Jayakody (2026) — KineticSim",
            "url": "https://arxiv.org/abs/2606.21784"
          }
        ]
      },
      {
        "title": "Searches that count their own trials",
        "why": "Gençay (August 2026) records every trial of a language-model search and deflates the results by their number. A deliberately leaky oracle with a Sharpe ratio of 35 passes both the deflated Sharpe ratio and the PBO: these tests do not detect leakage. A second paper (October 2026) puts the correction inside the search and shows that near-duplicate candidates can lower the bar. In it, a hundred trials amount to 6 to 8 independent return streams, which is why our null distribution must use the correlation of the trials.",
        "refs": [
          {
            "label": "Gençay (2026) — What survives honest evaluation?",
            "url": "https://arxiv.org/abs/2608.27734"
          },
          {
            "label": "Gençay (2026) — Can a search hold its own bar?",
            "url": "https://arxiv.org/abs/2611.14539"
          }
        ]
      },
      {
        "title": "The same bits on a CPU",
        "why": "Hawkeye (March 2026) finds out by systematic tests how NVIDIA's tensor cores round and in which order they add, and then repeats their matrix products on a CPU without any difference. It covers Ampere, Hopper and Lovelace and formats below FP32. The purpose is auditing: a third party can check a computation without the same hardware.",
        "refs": [
          {
            "label": "Badash, Boneh, Komargodski & Srivastava (2026) — Hawkeye",
            "url": "https://arxiv.org/abs/2603.20421"
          }
        ]
      }
    ],
    "openQuestions": [
      "How wide is the distribution of PBO for the correlated, fat-tailed trials of a real search, and is there a usable formula for it?",
      "Would emulated FP64 beat a desktop CPU for covariance matrices of a few thousand series on a card with 64:1 throughput?",
      "In the split kernel of this module, why do the first loads cost less than the later ones, and why is the time per Sharpe pair twice as high for 1,536 strategies as for 1,024? Instruction and cache counters from a profiler could decide it."
    ],
    "brainstorm": [
      "Compute the null distribution of a whole backtest report, not of one statistic: Sharpe ratio, drawdown, turnover and PBO from the same simulated panels.",
      "Give every random draw in a backtester an address (date, stock, purpose), and test whether comparing two execution rules needs fewer paths.",
      "Write the decision sheet as a script that measures your PC and answers for a given job: CPU, GPU or do not bother."
    ]
  }
});
