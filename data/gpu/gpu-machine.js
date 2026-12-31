LAB.module("gpu", {
  "id": "gpu-machine",
  "order": 1,
  "title": "How a GPU gets its speed",
  "summary": "Why a GPU is fast in bulk and slow for one thread, and how to predict its speed with a pencil: Amdahl's law, Little's law, the roofline and the cost of the trip over the bus. Every prediction is tested on an RTX 3060, and every gap is explained or marked as open.",
  "sources": [
    {
      "label": "NVIDIA — CUDA Programming Guide 13.5, §1.1–1.2, §2.3, §2.5–2.6, §3.2, §5.1",
      "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/"
    },
    {
      "label": "NVIDIA — Ampere GA102 GPU Architecture (white paper)",
      "url": "https://www.nvidia.com/content/PDF/nvidia-ampere-ga-102-gpu-architecture-whitepaper-v2.pdf"
    },
    {
      "label": "Williams, Waterman & Patterson (2008) — Roofline: An Insightful Visual Performance Model",
      "url": "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.pdf"
    },
    {
      "label": "Austin et al. (2025) — How to Scale Your Model, ch. 1 and 12",
      "url": "https://jax-ml.github.io/scaling-book/"
    },
    {
      "label": "Horace He (2022) — Making Deep Learning Go Brrrr From First Principles",
      "url": "https://horace.io/brrr_intro.html"
    },
    {
      "label": "Little (2011) — Little's Law as Viewed on Its 50th Anniversary",
      "url": "https://people.cs.umass.edu/~emery/classes/cmpsci691st/readings/OS/Littles-Law-50-Years-Later.pdf"
    },
    {
      "label": "Stanford CS149 (fall 2025) — Parallel Computing, lectures 2, 6 and 7",
      "url": "https://gfxcourses.stanford.edu/cs149/fall25/lecture/multicore1/"
    },
    {
      "label": "Hwu, Kirk & El Hajj — Programming Massively Parallel Processors (optional, paid)",
      "url": ""
    }
  ],
  "lessons": [
    {
      "id": "gpu-machine-1",
      "title": "Throughput against latency: what a GPU can and cannot speed up",
      "minutes": 75,
      "links": [
        {
          "label": "CPG §1.1.2: The Benefits of Using GPUs",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/introduction.html"
        },
        {
          "label": "Stanford CS149 (fall 2025), lecture 2, slides 62–95: hiding stalls with threads",
          "url": "https://gfxcourses.stanford.edu/cs149/fall25/lecture/multicore1/"
        },
        {
          "label": "Gustafson (1988): Reevaluating Amdahl's Law",
          "url": "http://www.johngustafson.net/pubs/pub13/amdahl.htm"
        },
        {
          "label": "Hill & Marty (2008): Amdahl's Law in the Multicore Era",
          "url": "https://research.cs.wisc.edu/multifacet/papers/ieeecomputer08_amdahl_multicore.pdf"
        },
        {
          "label": "Amdahl (1967), reprint",
          "url": "https://www3.cs.stonybrook.edu/~rezaul/Spring-2012/CSE613/reading/Amdahl-1967.pdf"
        },
        {
          "label": "PMPP, introduction (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>A single dependent step is slower on the GPU than on the CPU. The table in the first section says by how much.</li><li>The assumptions of Amdahl's law: same work, no overlap, nothing added. A transfer breaks the last one and counts as serial.</li><li>The proof that Amdahl and Gustafson are one identity, with the serial share read from two different clocks.</li><li>The last lab. The same GPU code is 25 times faster than one CPU program and 1.7 times faster than another.</li></ul><h3>Predict before you read</h3><ol><li>For $y=1.5x$ on float32 values, from which length does the GPU beat one NumPy thread: a thousand, a hundred thousand, ten million?</li><li>A program is 9% serial, and the rest becomes 25 times faster. What is the total speed-up?</li><li>Afterwards, which share of the time is serial? Would you now improve the kernel or the loop?</li></ol><h3>Leave with</h3><p>Measure the profile, compute $1/s$, and remove serial work before touching a kernel.</p><h3>Equity-QR angle</h3><p>A backtest has a parallel axis almost everywhere: stocks, dates, parameters, paths. The parts that remember yesterday (stops, inventory, turnover limits) are serial along time only. Put them on another axis before you call them serial.</p>"
    },
    {
      "id": "gpu-machine-2",
      "title": "Inside the chip: SMs, warps, registers, caches and Little's law",
      "minutes": 80,
      "links": [
        {
          "label": "CPG §1.2: Programming Model (hardware model, memory)",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html"
        },
        {
          "label": "CPG §3.2.2: Hardware Implementation",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html"
        },
        {
          "label": "CPG §5.1.3: Features and Technical Specifications",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html"
        },
        {
          "label": "Scaling Book, ch. 12: How to Think About GPUs",
          "url": "https://jax-ml.github.io/scaling-book/gpus/"
        },
        {
          "label": "Stanford CS336 (2026), lecture 5: GPUs",
          "url": "https://github.com/stanford-cs336/lectures/blob/main/lecture_05.pdf"
        },
        {
          "label": "Little (2011): Little's Law as Viewed on Its 50th Anniversary",
          "url": "https://people.cs.umass.edu/~emery/classes/cmpsci691st/readings/OS/Littles-Law-50-Years-Later.pdf"
        },
        {
          "label": "PMPP, GPU compute architecture (optional, paid)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Threads resident against lanes: 1,536 and 128 per SM. The surplus is there to wait.</li><li>The proof of $L=\\lambda W$ is one exchange of a sum and an integral. No probability is involved.</li><li>The two uses of the law: 1,344 warps to fill the memory, 16 warps per SM to fill the arithmetic units.</li><li>What the bandwidth lab tests. The law cannot fail; the assumption of a constant latency can, and does.</li></ul><h3>Predict before you read</h3><ol><li>How long does a load take from the L1 cache of a GPU, compared with 1.4 ns on a CPU?</li><li>At 0.5 µs per load and 128 bytes per warp, how many warps must wait at the same time to use 360 GB/s?</li><li>One warp alone on an SM computes a dependent chain. Fifteen more warps join. How much slower does the first one become?</li></ol><h3>Leave with</h3><p>A GPU does not shorten waiting. It hides waiting behind other threads, and Little's law tells you how many.</p><h3>Equity-QR angle</h3><p>One thread per stock gives 94 warps for 3,000 names, 7% of the places on this card. Universe-sized problems are too small. Universe × dates or universe × parameters is the right size.</p>"
    },
    {
      "id": "gpu-machine-3",
      "title": "Timing honestly",
      "minutes": 40,
      "links": [
        {
          "label": "CPG §2.5: Asynchronous Execution",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/asynchronous-execution.html"
        },
        {
          "label": "CuPy: Performance Best Practices",
          "url": "https://docs.cupy.dev/en/stable/user_guide/performance.html"
        },
        {
          "label": "PyTorch: CUDA semantics, Asynchronous execution",
          "url": "https://docs.pytorch.org/docs/2.11/notes/cuda.html"
        },
        {
          "label": "GPU MODE lecture 1 (profiling) and lecture 8 (performance checklist)",
          "url": "https://github.com/gpu-mode/lectures"
        }
      ],
      "focus": "<h3>The call returns before the work is done</h3>\n<p>A kernel launch is <strong>asynchronous</strong>. The CPU puts the work into a queue, which the CUDA guide calls a stream, and continues at once (§2.5). CuPy and PyTorch behave the same way: <code>y = cp.tanh(x)</code> returns an array whose contents may not exist yet. This is good for speed, because CPU and GPU work side by side. It makes the naive stopwatch meaningless.</p>\n<p>Some operations wait. <code>cp.asnumpy(y)</code>, <code>float(y.sum())</code>, <code>print(y)</code> and <code>if y.max() &gt; 0:</code> all need the value on the host, so they wait for everything queued before them. In a profile by line, such an innocent line is then charged with the time of ten kernels above it. We launched the expression below 200 times without waiting. The launches took 10 to 28 ms. The work was finished after 727 ms.</p>\n<h3>Four things that spoil a measurement</h3>\n<ul>\n<li><strong>No synchronisation.</strong> You measure the launch. Wait for the device before the first and before the second clock reading: <code>cp.cuda.Device().synchronize()</code>, or <code>torch.cuda.synchronize()</code>. The first wait matters as well; otherwise you are charged for work that was queued earlier.</li>\n<li><strong>The first call.</strong> It includes one-time costs: creating the CUDA context (80 to 176 ms on our PC) and compiling the kernel. CuPy compiles on first use and keeps the result on disk, so the first call of the first run ever is slower than the first call of today's run.</li>\n<li><strong>The transfer.</strong> If the function takes a NumPy array and returns one, two trips over the bus are inside. That may be exactly what you want to know. Decide, and say which one you report.</li>\n<li><strong>Short kernels.</strong> A launch with a wait costs about 9 µs. A kernel of 20 µs then looks 45% slower than it is. Launch it $k$ times, wait once, and divide by $k$: the overhead per kernel becomes $9/k$ µs.</li>\n</ul>\n<h3>One expression, six numbers</h3>\n<p>The array has 2,520 days × 10,000 stocks in float32, 101 MB. <em>Predict before looking.</em> CuPy evaluates <code>tanh(R) * R + sqrt(abs(R))</code> one operation at a time, and each writes a new array:</p>\n<table><thead><tr><th>Operation</th><th>Reads</th><th>Writes</th><th>Bytes per element</th></tr></thead><tbody>\n<tr><td>tanh(R)</td><td>1</td><td>1</td><td>8</td></tr><tr><td>· R</td><td>2</td><td>1</td><td>12</td></tr><tr><td>abs(R)</td><td>1</td><td>1</td><td>8</td></tr><tr><td>sqrt(·)</td><td>1</td><td>1</td><td>8</td></tr><tr><td>+</td><td>2</td><td>1</td><td>12</td></tr>\n<tr><td>together</td><td></td><td></td><td>48</td></tr></tbody></table>\n<p>So $48\\times25.2\\cdot10^6=1.21$ GB must move. At the 330 GB/s that this RTX 3060 reaches in practice, that is $3.67$ ms. For <code>tanh</code> alone: $8\\times25.2\\cdot10^6/330\\cdot10^9=0.61$ ms. We assume that arithmetic is not the limit; a later lesson says when this is justified.</p>\n<pre><code class=\"language-python\">import time, numpy as np, cupy as cp\nsync = cp.cuda.Device().synchronize\ndef ms(f, wait=True):\n    sync(); t0 = time.perf_counter(); f()\n    if wait: sync()\n    return (time.perf_counter() - t0) * 1e3\nR = cp.random.standard_normal((2520, 10000), dtype=cp.float32)     # 10 years x 10,000 stocks, 101 MB\nf = lambda: cp.tanh(R) * R + cp.sqrt(cp.abs(R))\nprint(\"first call            %8.2f ms\" % ms(f))\nprint(\"second call           %8.2f ms\" % ms(f))\nprint(\"clock without waiting %8.2f ms\" % min(ms(f, False) for _ in range(20)))\nt = [ms(f) for _ in range(200)]\nprint(\"200 calls: min %.2f  median %.2f  95%% %.2f  max %.2f ms\" % (min(t), np.median(t), np.percentile(t, 95), max(t)))\nh = cp.asnumpy(R)\nprint(\"tanh alone            %8.2f ms\" % min(ms(lambda: cp.tanh(R)) for _ in range(20)))\nprint(\"copy in, tanh, copy out %6.2f ms\" % min(ms(lambda: cp.asnumpy(cp.tanh(cp.asarray(h)))) for _ in range(20)))</code></pre><table><thead><tr><th>What is measured (three runs)</th><th>Result</th></tr></thead><tbody><tr><td>First call, kernels never compiled before</td><td>480 ms</td></tr><tr><td>First call, kernels cached on disk</td><td>13 to 46 ms</td></tr><tr><td>Second call</td><td>3.7 ms</td></tr><tr><td>Clock read without waiting</td><td>0.05 ms</td></tr><tr><td>200 calls: minimum; median; maximum</td><td>3.65; 3.65 to 3.70; 3.8 to 4.3 ms</td></tr><tr><td>tanh alone, best of 20</td><td>0.62 ms (predicted 0.61)</td></tr><tr><td>Copy in, tanh, copy out, ordinary arrays</td><td>35 to 41 ms</td></tr></tbody></table><p>The prediction of 3.67 ms agrees with the honest numbers. The dishonest ones are wrong by a factor of 74 in one direction and up to 130 in the other. <strong>How to notice without knowing the truth?</strong> Divide bytes by time. Without waiting, 1.21 GB in 0.05 ms would be 24,000 GB/s, on a card with 360. A time below bytes over bandwidth is not a fast kernel. It is a broken measurement.</p><p>The last row is the one to show to somebody who asks whether to port a single function. The kernel takes 0.62 ms; the trip takes about sixty times as long.</p><h3>Which statistic?</h3><p>For a kernel that does the same work every time, disturbances only add time: another program, the desktop, a clock that has not yet risen. The minimum of many calls is then the best estimate of what the kernel needs, and it is what the models of this module predict. Report the median next to it. If the two differ by more than a few per cent, find out why. For a whole pipeline that must finish before the open, neither is the right number: look at the slow tail.</p><p>Also repeat the experiment another day, with new arrays. Within a run everything may agree to 1% and still move by a third between runs, when an array lies elsewhere in host memory.</p><h3>Other tools</h3><ul><li><code>cupyx.profiler.benchmark(f, args, n_repeat=…)</code> warms up, waits, and reports CPU and GPU time separately.</li><li>CUDA events record a time stamp inside the stream (§2.5.3.3). They time a kernel without stopping the CPU.</li><li><code>CUDA_LAUNCH_BLOCKING=1</code> makes every launch wait. Use it to find the line that really fails or really costs. Do not time a finished program with it, because it also removes the overlap between CPU and GPU.</li></ul><h3>Decision: is the new version faster?</h3><p>An assistant proposes a kernel and reports \"0.4 ms instead of 3.7 ms\". Before you look at the code, compute the floor. The result needs one read and one write per element, 8 bytes, so at least $0.2016/330=0.61$ ms. Therefore 0.4 ms is impossible on this card, and the test is wrong: a missing wait, a smaller array, or output that is not used. Had the report said 0.65 ms, it would be believable and close to the best possible.</p><h3>Leave with</h3><p>Wait, warm up, repeat, and compare with bytes over bandwidth. The fourth step finds the mistakes in the other three.</p><h3>Equity-QR angle</h3><p>A timing is a small empirical study, with the usual sins: a sample of one, a hidden start-up period, and a winner picked from many tries. Write down before the run what you expect, just as you would for a signal.</p>"
    },
    {
      "id": "gpu-machine-4",
      "title": "The roofline: which resource is the limit?",
      "minutes": 80,
      "links": [
        {
          "label": "Williams, Waterman & Patterson (2008): Roofline, §3–4 (technical report)",
          "url": "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.pdf"
        },
        {
          "label": "Scaling Book, ch. 1: All About Rooflines",
          "url": "https://jax-ml.github.io/scaling-book/roofline/"
        },
        {
          "label": "Stanford CS149 (fall 2025), lecture 6, slides 54–57",
          "url": "https://gfxcourses.stanford.edu/cs149/fall25/lecture/perfopt2/"
        },
        {
          "label": "Nsight Compute: Profiling Guide, Roofline Charts",
          "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The bound $t\\ge\\max(W/F,Q/B)$ is two inequalities. The factor of 2 in the other direction needs an extra assumption; find it.</li><li>$Q$ counts bytes after the caches. For a rolling mean that decides everything.</li><li>The measured compute roof lies above the data sheet. Which of the two numbers was wrong, and why?</li><li>The rolling mean with a window of 60 sits left of the ridge and is not limited by memory bandwidth.</li></ul><h3>Predict before you read</h3><ol><li>How many operations must a kernel do per float32 before the arithmetic of a 12.7 TFLOP/s, 360 GB/s card becomes the limit?</li><li>A kernel does 64 multiply-adds per element instead of one. How much longer does it take?</li><li>Rolling means with windows of 20 and 250: by what factor does the time grow?</li></ol><h3>Leave with</h3><p>Count operations and bytes before you run anything. A point far below the roof means a resource you have not counted.</p><h3>Equity-QR angle</h3><p>Almost all panel arithmetic (demeaning, scaling, combining signals) has an intensity below 1 and is limited by bandwidth. Fusing steps and using float32 help there. A faster chip with the same memory does not.</p>"
    },
    {
      "id": "gpu-machine-5",
      "title": "Moving data: PCIe, pinned memory and when the trip pays",
      "minutes": 75,
      "links": [
        {
          "label": "CPG §2.6: Unified and System Memory",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/understanding-memory.html"
        },
        {
          "label": "Horace He (2022): Making Deep Learning Go Brrrr From First Principles",
          "url": "https://horace.io/brrr_intro.html"
        },
        {
          "label": "CUDA Runtime API: API Synchronization Behavior",
          "url": "https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html"
        },
        {
          "label": "PyTorch tutorial: pin_memory() and non_blocking",
          "url": "https://docs.pytorch.org/tutorials/intermediate/pinmem_nonblock.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The road to the GPU is about as fast as the host's own memory. That coincidence decides the break-even.</li><li>In the break-even formula the size of the array cancels, and the speed of the GPU hardly matters.</li><li>“Three passes” is one case of four. Count the bytes of a pass: reading, updating in place, or writing elsewhere.</li><li>The assumption that passes are not fused. A good CPU programmer removes it, and with it the GPU's advantage.</li></ul><h3>Predict before you read</h3><ol><li>Ordinary memory is copied to a pinned buffer at 10.7 GB/s and sent at 22.3 GB/s. What rate do you see if the steps do not overlap?</li><li>With 24 GB/s on the host and on the bus and 360 GB/s on the card: how many in-place updates of an array make the trip worthwhile?</li><li>64 operations per element, fused into one pass over the data. Who wins?</li></ol><h3>Leave with</h3><p>Charge the job for the road once, count the bytes of each pass, and compare with a CPU version that is as good as yours.</p><h3>Equity-QR angle</h3><p>Parameter sweeps fit perfectly: one upload of the panel, many passes, a small table back. A function that takes and returns NumPy arrays, called once per signal, is the opposite.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Break-even size",
      "formula": "n^\\star=\\frac{a_g-a_c}{1/r_c-1/r_g}",
      "note": "Model $t=a+n/r$. About 100,000 to 300,000 float32 values for one array operation against one NumPy thread, data already on the card."
    },
    {
      "term": "Amdahl's law",
      "formula": "A=\\frac1{s+(1-s)/S}\\le\\frac1s",
      "note": "$s$: serial share of the time on the old machine. Fixed problem, no overlap, no added cost."
    },
    {
      "term": "Work needed for a share φ of the limit",
      "formula": "S=\\frac{1-s}{s}\\cdot\\frac{\\varphi}{1-\\varphi}",
      "note": "For $s=0.1$ and 90% of the limit: $S=81$."
    },
    {
      "term": "Gustafson's law",
      "formula": "G=s'+(1-s')S",
      "note": "$s'$: serial share on the <em>fast</em> machine. Equal to Amdahl's value for the same problem."
    },
    {
      "term": "Little's law",
      "formula": "L=\\lambda W",
      "note": "Mean number inside = rate × mean stay. An identity for a window that starts and ends empty."
    },
    {
      "term": "Bandwidth from concurrency",
      "formula": "\\text{bandwidth}\\le\\min\\Big(\\frac{N_{\\max}b}{W_0},B\\Big)",
      "note": "$N_{\\max}$ requests of $b$ bytes in flight, idle latency $W_0$."
    },
    {
      "term": "Places on the RTX 3060",
      "formula": "28\\text{ SMs}\\times48\\text{ warps}\\times32=43{,}008\\text{ threads}",
      "note": "1,344 warps. At most 16 blocks per SM (compute capability 8.6)."
    },
    {
      "term": "Registers at full occupancy",
      "formula": "\\left\\lfloor\\frac{65{,}536}{1{,}536}\\right\\rfloor=42",
      "note": "32-bit registers per thread. A thread may use up to 255, but then fewer threads fit."
    },
    {
      "term": "Latencies, RTX 3060",
      "formula": "20\\;/\\;112\\;/\\;270\\ \\text{ns}",
      "note": "L1, L2, graphics memory, idle card. Measured by pointer chasing; about 510 ns with all warps loading."
    },
    {
      "term": "Warps to fill the arithmetic units",
      "formula": "w\\ge p\\,\\ell=4\\times4=16\\text{ per SM}",
      "note": "4 schedulers, multiply-add latency of 4 clocks (measured 4.1). Only for dependent chains."
    },
    {
      "term": "Roofline",
      "formula": "t\\ge\\max\\Big(\\frac WF,\\frac QB\\Big),\\quad P\\le\\min(F,B\\,I)",
      "note": "$W$ operations, $Q$ bytes to or from main memory after caches, $I=W/Q$."
    },
    {
      "term": "Ridge, RTX 3060",
      "formula": "\\frac{F}{B}=\\frac{12.74\\text{ TFLOP/s}}{360\\text{ GB/s}}=35.4\\ \\text{FLOP/byte}",
      "note": "From measured roofs (13.2 and 0.33): 40. About 142 operations per float32. In FP64: 0.55."
    },
    {
      "term": "Memory-bound time",
      "formula": "t\\approx\\frac{\\text{bytes read}+\\text{bytes written}}{330\\text{ GB/s}}",
      "note": "Count every temporary array. Good to a few per cent for simple array operations."
    },
    {
      "term": "Two copies in sequence",
      "formula": "\\Big(\\frac1{B_1}+\\frac1{B_2}\\Big)^{-1}",
      "note": "10.7 and 22.3 GB/s give 7.2: why ordinary (pageable) arrays travel slowly."
    },
    {
      "term": "Break-even passes",
      "formula": "k^\\star=\\frac{(D_{\\text{in}}+D_{\\text{out}})/B_p}{q_h/B_h-q_g/B_g}",
      "note": "Bandwidth-bound, unfused, no overlap. With 24, 24, 360 GB/s: 2.14 (read-only passes, array out), 1.07 (in place or reductions)."
    },
    {
      "term": "Small transfers",
      "formula": "n_{1/2}=a\\,B\\approx245\\text{ KB}",
      "note": "Below this size start-up (8 to 12 µs; up to 27 µs on the way out on one of two days) is more than half of the time."
    }
  ],
  "flashcards": [
    {
      "q": "Why is a GPU slower than a CPU for one dependent task?",
      "a": "Its area goes into arithmetic units and registers for many threads, not into large caches, branch prediction and out-of-order execution. Measured on our PC: a dependent multiply and add takes 2.1 against 1.4 ns, a dependent memory load 270 against 93 ns."
    },
    {
      "q": "State the three assumptions of Amdahl's law.",
      "a": "The serial part runs at the old speed; the rest runs $S$ times faster; the parts do not overlap, the work is the same, and nothing is added. Then the speed-up is $1/(s+(1-s)/S)$."
    },
    {
      "q": "How do Amdahl's and Gustafson's laws fit together?",
      "a": "For one and the same problem they give the same number. Amdahl measures the serial share on the slow machine, Gustafson on the fast one. Gustafson's further point is that the parallel part usually grows with the machine."
    },
    {
      "q": "What is a warp, and what does switching between warps cost?",
      "a": "32 threads that issue the same instruction together. Switching costs nothing, because the state of every resident warp stays on the chip."
    },
    {
      "q": "Why does an SM keep 1,536 threads if it has 128 lanes?",
      "a": "To hide latency. While some warps wait for memory or arithmetic results, others issue instructions."
    },
    {
      "q": "Prove Little's law in one line.",
      "a": "With indicators $\\mathbf 1_i(t)$ for item $i$ being inside, $\\frac1T\\int\\sum_i\\mathbf 1_i\\,dt=\\frac1T\\sum_iW_i=\\frac NT\\cdot\\frac1N\\sum_iW_i$. The window must start and end empty."
    },
    {
      "q": "With one 128-byte load per warp, what latency can the RTX 3060 hide at full bandwidth?",
      "a": "$1{,}344\\times128/360\\cdot10^9=478$ ns. The measured latency under full load is about 515 ns, so the card just misses its data-sheet bandwidth in this pattern."
    },
    {
      "q": "When does raising occupancy not help?",
      "a": "When a resource is already full: with 16 warps per SM the arithmetic units are busy, with about 1,000 loads in flight the memory nearly is. More warps then only wait longer."
    },
    {
      "q": "Name four ways to mistime a GPU kernel.",
      "a": "Reading the clock without waiting; timing the first call, with context creation and compilation; including or excluding transfers without saying so; timing a kernel of a few microseconds one launch at a time."
    },
    {
      "q": "How can you tell that a timing is too good to be true?",
      "a": "Divide the bytes the job must move by the time. If the result exceeds the memory bandwidth, the measurement is wrong."
    },
    {
      "q": "Which part of the roofline theorem needs an assumption about overlap?",
      "a": "Only the upper bound $t\\le W/F+Q/B$, which assumes that the machine is always busy with one of the two at full rate. The lower bound needs only the two maximal rates."
    },
    {
      "q": "A straight rolling mean with window 60 reaches 31% of the roofline bound. Why?",
      "a": "Every addition needs a load, and most loads are served by L1. An SM executes one warp load per two clocks, whatever the number of warps and the width of the values: $0.86\\cdot10^{12}$ loads per second for the chip (3.45 TB/s in float32). That allows 0.86 TFLOP/s for any window. The rate of loads is the ceiling, not main memory."
    },
    {
      "q": "Why do ordinary host arrays reach only 7 GB/s over a link that gives 22?",
      "a": "The driver first copies them into a pinned staging buffer. Two steps in sequence have rate $(1/B_1+1/B_2)^{-1}$."
    },
    {
      "q": "When does one pass over the data justify the trip to the GPU?",
      "a": "When the pass is limited by arithmetic: above about 100 FLOP per byte on our PC. A bandwidth-bound pass gives at best a tie."
    },
    {
      "q": "What does Windows do when a program needs more than the card's memory?",
      "a": "Managed memory cannot exceed it there. Ordinary allocations may be placed partly in host memory without an error, and the program becomes slow. Set the fallback policy to “Prefer No Sysmem Fallback” before measuring."
    }
  ],
  "projects": [
    {
      "id": "gpu-machine-p1",
      "title": "A performance card for your own GPU",
      "level": "core",
      "hours": "6–9",
      "goal": "Replace the data sheet by one page of numbers you measured and understand: latencies, bandwidth, compute roof, bus. Then show that the page predicts the time of array code it has never seen.",
      "data": "None; synthetic arrays. Use “CuPy with the CUDA toolkit wheels” (<code>pip install \"cupy-cuda12x[ctk]\" numba</code>). Close other programs that use the GPU.",
      "steps": [
        "From the guide's table for your compute capability and from the driver (<code>cp.cuda.Device().attributes</code>), write down SMs, warps, registers, caches, bus width and clocks. Compute both roofs, the ridge and the number of warps needed at an assumed latency of 0.5 µs.",
        "Predict, then run the four measurements of the lessons: pointer chase, bandwidth against loads in flight, multiply-add sweep, transfers. Note the clocks reported by <code>nvidia-smi</code> while they run.",
        "Explain every deviation above 10% from the data sheet in one sentence, or mark it as unexplained.",
        "Pick eight CuPy operations on a panel of 2,520 × 20,000 float32 values: a product, a clip, a sum, means along both axes, demeaning by date, <code>cp.where(Y &gt; 0, X, 0)</code> and a cumulative sum along dates. Predict each time from bytes and your measured bandwidth. Count the temporary arrays, including Boolean ones.",
        "Measure. For the operations that miss, find out which assumption failed."
      ],
      "deliverables": [
        "One page: table of limits, four measured numbers with ranges, a roofline plot.",
        "A table of eight predictions and measurements with a sentence for each miss.",
        "The script, which runs in under a minute."
      ],
      "acceptance": [
        "Two complete runs agree within 5% on memory latency, bandwidth and the compute roof, and within 15% on the latencies of L1 and L2, which follow the core clock (ours: 20 to 22 ns and 107 to 122 ns).",
        "The product, the clip, both means, the sum, the demeaning and the masked copy are predicted within 10%. On our card the errors were between −1% and +8% (the masked copy only when its Boolean temporary is counted: 14 bytes, not 12).",
        "The cumulative sum is not predicted by bytes (we measured 18 times the simple count of 8 bytes). The report says so and names a tested or testable reason."
      ],
      "extensions": [
        "Repeat with float64. Which predictions double, and which would change by a factor of 64?",
        "Give the card, not the code, to an assistant and let it predict three kernels. Grade the predictions."
      ]
    },
    {
      "id": "gpu-machine-p2",
      "title": "Price a research pipeline before porting it",
      "level": "core",
      "hours": "6–10",
      "goal": "Decide with a pencil whether a small pipeline should move to the GPU, then port it and see how good the decision was. The product is the estimate, not the port.",
      "data": "Simulated daily returns, 2,520 dates × 10,000 stocks, float32, normal with standard deviation 2%. Real prices work as well but add nothing to the question.",
      "steps": [
        "Write the pipeline once for both libraries (<code>xp = np</code> or <code>cp</code>): cross-sectional z-score per date, position $-\\tanh(z)$, demean per date, profit of the next day per date.",
        "Profile the NumPy version by step.",
        "Count bytes per element for every array operation on the GPU, temporaries included. Predict kernel time, upload time from pinned memory, and the total. Compute the break-even.",
        "State in advance: the expected speed-up, the largest remaining part, and what you would do about it.",
        "Port, time each part honestly, and compare. Check that both versions agree.",
        "Write a compiled, multi-threaded CPU version that fuses the steps per date. Report the GPU's advantage against both CPU versions."
      ],
      "deliverables": [
        "The estimate, dated before the first GPU run.",
        "A table with predicted and measured time per part, for NumPy, compiled CPU and GPU.",
        "Half a page: port or not, for this size, for a tenth of it and for ten times as many dates."
      ],
      "acceptance": [
        "Kernel time and total time are each predicted within 25%. Our count of 72 bytes per element gave 5.5 ms against 6.0 measured, and 10.0 ms with the upload against 10.6.",
        "Daily profits of both versions agree to $10^{-5}$ in absolute value.",
        "The report quotes at least two speed-ups and names the baseline of each (against plain NumPy ours was 22 times)."
      ],
      "extensions": [
        "Add 200 parameter values. How does the break-even change, and what is now the largest part?",
        "Fuse the elementwise steps into one kernel, predict the gain first."
      ]
    },
    {
      "id": "gpu-machine-p3",
      "title": "Rebuild the roofline paper on your CPU",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "Williams, Waterman & Patterson (2008/2009) — Roofline: An Insightful Visual Performance Model",
        "url": "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.pdf"
      },
      "goal": "Repeat the paper's method on a machine it never saw: the CPU in your PC. Measure bandwidth and peak, add ceilings, place kernels, and compare its ridge with that of your GPU.",
      "data": "None; synthetic arrays larger than the last-level cache.",
      "steps": [
        "Read §3 and §4. Write down which numbers the authors measured and which they took from manuals.",
        "With Numba, sweep the number $K$ of multiply-adds per element in one parallel pass from $x$ to $y$. Work on 64 elements side by side, so that the compiler can use vector instructions and dependent operations overlap. Count 12 bytes per element, since an ordinary store reads its line first.",
        "Remove one feature at a time, as in §4: no vectorisation, one thread, one element at a time. Draw each result as a ceiling.",
        "Measure bandwidth a second time with a different kernel (scaling an array in place). Compare.",
        "Place three of your own kernels. Draw the GPU's roofline into the same plot."
      ],
      "deliverables": [
        "One plot with both rooflines and at least two CPU ceilings.",
        "A table of roofs, ridge and ceilings with their sources: measured, or manual.",
        "A paragraph: which conclusions of the paper's comparison of machines still hold on yours?"
      ],
      "acceptance": [
        "Bandwidth from the sweep at $K=1$ and from the second kernel agree within 15% (ours: 19 to 21 GB/s in both).",
        "Without vectorisation and interleaving the performance at $K=1024$ is at least 10 times lower (ours: 21 to 23 against 970 to 1,070 GFLOP/s).",
        "The report states both ridges. On our PC the CPU's, about 50 FLOP per byte, lies to the right of the GPU's 40, and the report must explain what this means for the sentence “GPUs are for compute-heavy work”."
      ],
      "extensions": [
        "Allocate the arrays ten times and show how much the bandwidth depends on the allocation.",
        "Add the L2 and L3 bandwidths as further slanted roofs."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Simple models are back in use because kernels are increasingly written by machines, and a machine-written kernel needs an independent standard. At the same time the hardware has moved: memory bandwidth in data-centre GPUs has grown faster than instruction throughput, so code that was limited by memory for a decade is meeting other limits. The work below measures new chips, repairs the roofline where it is too coarse, or uses it as a yardstick.",
    "threads": [
      {
        "title": "How far do two numbers go?",
        "why": "Two recent papers attack the roofline from different sides. One builds detailed analytical models from microbenchmarks for NVIDIA's B200 and AMD's MI300A and reports about 1% mean error, where a naive roofline misses by more than 95% on the same kernels. The other shows on an Intel card that matrix products differing by one step of 128 in size can differ by 30% in throughput, which no smooth bound explains.",
        "refs": [
          {
            "label": "Jarmusch & Chandrasekaran (May 2026) — Microbenchmark-Driven Analytical Performance Modeling Across Modern GPU Architectures",
            "url": "https://arxiv.org/abs/2605.04178"
          },
          {
            "label": "Chatterjee (May 2026) — From Roofline to Ruggedness",
            "url": "https://arxiv.org/abs/2605.29752"
          }
        ]
      },
      {
        "title": "From the memory wall to the instruction wall",
        "why": "A study of GPU database kernels compares two cards of which one has 13.4 times the memory bandwidth but 2.5 times the instruction throughput. A standard query benchmark ran only 5.2 times faster. The authors find that kernels become limited by compute once bandwidth is plentiful, and recommend better use of caches, higher occupancy and fewer instructions per access. Data-frame style research code is close to this workload.",
        "refs": [
          {
            "label": "Hepkema et al. (August 2026) — Over the Memory Wall, Into the Instruction Wall",
            "url": "https://arxiv.org/abs/2608.13696"
          },
          {
            "label": "Gholami et al. (2024) — AI and Memory Wall",
            "url": "https://arxiv.org/abs/2403.14123"
          }
        ]
      },
      {
        "title": "Bounds as judges of machine-written kernels",
        "why": "Speed-up over a baseline rewards weak baselines. SOL-ExecBench scores 235 CUDA problems by the distance to an analytically derived hardware bound instead, and adds clock locking, cache clearing and checks against cheating. It is the discipline of this module, turned into a test for agents.",
        "refs": [
          {
            "label": "Lin et al. (March 2026) — SOL-ExecBench: Speed-of-Light Benchmarking for Real-World GPU Kernels",
            "url": "https://arxiv.org/abs/2603.19173"
          },
          {
            "label": "Ouyang et al. (2025) — KernelBench: Can LLMs Write Efficient GPU Kernels?",
            "url": "https://arxiv.org/abs/2502.10517"
          }
        ]
      },
      {
        "title": "Measuring what vendors do not publish",
        "why": "Latencies and cache behaviour are still found by outside microbenchmarks, generation by generation. The papers on Volta, Hopper and Blackwell use refined versions of the pointer chase in this module. Compare their methods before trusting any single number, including ours.",
        "refs": [
          {
            "label": "Jarmusch & Chandrasekaran (December 2025) — Microbenchmarking NVIDIA's Blackwell Architecture",
            "url": "https://arxiv.org/abs/2512.02189"
          },
          {
            "label": "Luo et al. (2025) — Dissecting the NVIDIA Hopper Architecture through Microbenchmarking",
            "url": "https://arxiv.org/abs/2501.12084"
          },
          {
            "label": "Jia et al. (2018) — Dissecting the NVIDIA Volta GPU Architecture via Microbenchmarking",
            "url": "https://arxiv.org/abs/1804.06826"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which third number improves the roofline most for irregular data work: a cache bandwidth, an instruction rate or a latency with a limit on concurrency?",
      "Can a bound be computed automatically and safely enough to reject wrong timings reported by an agent?",
      "If bandwidth keeps growing faster than instruction throughput, which common panel operations stop being limited by memory first?"
    ],
    "brainstorm": [
      "Take the slowest array operation in your own research code and compute its floor in milliseconds. How far above the floor are you, and what is the uncounted resource?",
      "Collect three speed-up claims from papers or posts. For each, find the baseline and estimate the factor against a compiled, multi-threaded CPU version.",
      "List the serial steps of a backtest you know. For each, name another axis along which it is parallel."
    ]
  }
});
