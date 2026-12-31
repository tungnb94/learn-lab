LAB.module("gpu", {
  "id": "gpu-matmul",
  "order": 3,
  "title": "One kernel made fast: matrix multiply",
  "summary": "One operation, six kernels, a factor of seventy. Each step names the unit that limits the kernel, predicts the gain, and measures it on an RTX 3060: load patterns, shared-memory tiles with a proof of their traffic, register tiles, wide loads, occupancy. At the end stand tensor cores, the library, and a rule for when to use which.",
  "sources": [
    {
      "label": "Boehm (2022) — How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog",
      "url": "https://siboehm.com/articles/22/CUDA-MMM"
    },
    {
      "label": "NVIDIA — CUDA Programming Guide 13.5, §2.3, §5.1, §5.4",
      "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/"
    },
    {
      "label": "NVIDIA — Nsight Compute: Profiling Guide and Compute Triage",
      "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html"
    },
    {
      "label": "NVIDIA — CUTLASS: Efficient GEMM in CUDA",
      "url": "https://github.com/NVIDIA/cutlass/blob/main/media/docs/cpp/efficient_gemm.md"
    },
    {
      "label": "NVIDIA — cuBLAS documentation",
      "url": "https://docs.nvidia.com/cuda/cublas/index.html"
    },
    {
      "label": "Smith, Lowery, Langou & van de Geijn (2019) — A Tight I/O Lower Bound for Matrix Multiplication",
      "url": "https://arxiv.org/abs/1702.02017"
    },
    {
      "label": "Irony, Toledo & Tiskin (2004) — Communication lower bounds for distributed-memory matrix multiplication",
      "url": "https://doi.org/10.1016/j.jpdc.2004.03.021"
    },
    {
      "label": "GPU MODE lectures — lecture 23, Tensor Cores",
      "url": "https://github.com/gpu-mode/lectures"
    }
  ],
  "lessons": [
    {
      "id": "gpu-matmul-1",
      "title": "From naive to tiled",
      "minutes": 80,
      "links": [
        {
          "label": "Boehm (2022): kernels 1–3",
          "url": "https://siboehm.com/articles/22/CUDA-MMM"
        },
        {
          "label": "Nsight Compute: Compute Triage §3.5, access patterns, wavefronts and banks",
          "url": "https://docs.nvidia.com/nsight-compute/ComputeTriage/index.html"
        },
        {
          "label": "CPG §2.3.4: coalesced access and shared memory banks",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html"
        },
        {
          "label": "Smith, Lowery, Langou & van de Geijn (2019): A Tight I/O Lower Bound for Matrix Multiplication",
          "url": "https://arxiv.org/abs/1702.02017"
        },
        {
          "label": "Irony, Toledo & Tiskin (2004): Communication lower bounds for distributed-memory matrix multiplication",
          "url": "https://doi.org/10.1016/j.jpdc.2004.03.021"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The first account, bytes over bandwidth, is wrong by a factor of five for the naive kernels. The second, load instructions, is right to within about 12%.</li><li>Loads that hit in the cache are not free: 2 cycles per warp for neighbours, up to 32 for a column.</li><li>The proof that $T\\times T$ tiles ask for $2N^3/T$ elements, and that squares are best.</li><li>A trick that does what its theorem promises and hardly makes the kernel faster. The lesson says why.</li></ul><h3>Predict before you read</h3><ol><li>$N=4096$, float32, 13.4 TFLOP/s and 334 GB/s. How long must the product take at least, and which of the two roofs decides?</li><li>The naive kernel runs with its warps down the columns of $A$. Is it faster for $N=4096$ or for $N=4097$?</li><li>A block computes a $32\\times32$ tile and loads its inputs once into shared memory. By what factor do the loads from global memory fall? And the time?</li></ol><h3>Leave with</h3><p>One ruler for all kernels of the module: at $N=4096$ every cycle that the load unit spends per warp multiply-add costs 40 ms. The arithmetic costs 10 ms. Find out what you are waiting for before you remove anything.</p><h3>Equity-QR angle</h3><p>Covariances, factor exposures times returns, and the P&amp;L of many strategies are matrix products. The three questions at the end of the lesson apply to any kernel over a panel.</p>"
    },
    {
      "id": "gpu-matmul-2",
      "title": "Register tiles",
      "minutes": 80,
      "links": [
        {
          "label": "Boehm (2022): kernels 4–6",
          "url": "https://siboehm.com/articles/22/CUDA-MMM"
        },
        {
          "label": "NVIDIA CUTLASS: Efficient GEMM in CUDA (block, warp and thread level)",
          "url": "https://github.com/NVIDIA/cutlass/blob/main/media/docs/cpp/efficient_gemm.md"
        },
        {
          "label": "CPG §5.4.9.1: #pragma unroll",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cpp-language-extensions.html"
        },
        {
          "label": "CPG §5.1.3: limits and register counts, compute capability 8.6",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The same theorem one level further in: a thread that owns an $m\\times n$ tile loads $1/m+1/n$ words per multiply-add.</li><li>One kernel source with five numbers covers kernels 3, 4 and 5. Read it by phases.</li><li>The rule $\\kappa=1/n+2/m$ predicts tall tiles and squares and fails for wide strips and for the largest tile. Both failures are reported.</li><li>The lab that switches parts of a kernel off. It needs no profiler.</li></ul><h3>Predict before you read</h3><ol><li>A thread has room for 64 partial sums. How many words does it load per multiply-add with a strip $64\\times1$, and with a square $8\\times8$?</li><li>Shared memory delivers 6.9 TB/s, global memory 334 GB/s, and the arithmetic runs at 13.4 TFLOP/s. How large must the tiles at the two levels be?</li><li>Wide loads replace four instructions by one. The kernel becomes slower. Name one possible reason.</li></ol><h3>Leave with</h3><p>Reuse beats bandwidth. Put the partial sums where they are cheapest to reach, make the tile square, and check that nothing was spilled.</p><h3>Equity-QR angle</h3><p>One thread that computes several statistics of the same series loads the series once. Eight parameter sets on one signal belong in one thread.</p>"
    },
    {
      "id": "gpu-matmul-3",
      "title": "Occupancy and reading a profile",
      "minutes": 45,
      "links": [
        {
          "label": "CPG §2.3.7: Kernel Launch and Occupancy",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html"
        },
        {
          "label": "CPG §5.1.3: compute capabilities, Tables 33–35",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html"
        },
        {
          "label": "CPG §5.4.3.2–5.4.3.3: launch bounds and __maxnreg__",
          "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cpp-language-extensions.html"
        },
        {
          "label": "Nsight Compute: Profiling Guide §2.9, Roofline Charts",
          "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html"
        },
        {
          "label": "Nsight Compute: Compute Triage §3.7.3 and §3.8, spills and occupancy",
          "url": "https://docs.nvidia.com/nsight-compute/ComputeTriage/index.html"
        }
      ],
      "focus": "<p>Kernel 6 loads less than kernel 5 and yet runs slower. The reason is the number of blocks that fit on an SM at once. This lesson computes that number, checks it by counting, and says when it matters.</p>\n<h3>Four limits</h3>\n<p><strong>Occupancy</strong> is the number of resident warps on an SM divided by the maximum, 48 on compute capability 8.6 (CPG §2.3.7 for the definition, §5.1.3, Table 33 for the number). A block is resident as a whole or not at all, so we count blocks. For a kernel with $P$ threads per block (a multiple of 32), $r$ registers per thread and $S$ KB of shared memory per block:</p>\n$$b=\\min\\Big(16,\\ \\Big\\lfloor\\frac{48}{P/32}\\Big\\rfloor,\\ \\Big\\lfloor\\frac{65{,}536}{P\\,\\lceil r\\rceil_8}\\Big\\rfloor,\\ \\Big\\lfloor\\frac{100}{S+1}\\Big\\rfloor\\Big).$$\n<p>The first two are the limits on blocks and warps. The third shares out the register file, and the fourth the 100 KB of shared memory. Two details are not in the CPG tables. $\\lceil r\\rceil_8$ means $r$ rounded up to a multiple of 8, and the 1 is a kilobyte that the system adds to every block (CuPy shows it as the device attribute <code>ReservedSharedMemoryPerBlock</code>, 1024 bytes). Boehm uses both in his occupancy calculation. We tested them.</p>\n<h3>Worked calculation: 42 registers or 40?</h3>\n<p>An SM has 65,536 registers and room for 1,536 threads. $65{,}536/1{,}536=42.7$. So a kernel with up to 42 registers per thread can fill the SM. Can it?</p>\n<p>Take blocks of 128 threads. With 42 registers, plain division gives $65{,}536/(128\\cdot42)=12.2$, hence 12 blocks, 48 warps, full. If registers are handed out in steps of 8, 42 counts as 48: $65{,}536/(128\\cdot48)=10.7$, hence 10 blocks, 40 warps, 83%. This can be decided by an experiment. Let every block add 1 to a global counter when it starts and subtract 1 when it ends, and keep the maximum.</p>\n<pre><code class=\"language-python\">import numpy as np, cupy as cp\nSRC = r\"\"\"\nextern \"C\" __global__ CAP void count(int* now, int* peak, float* out, int steps) {\n  __shared__ float s[WORDS];\n  int t = threadIdx.x;\n  if (t == 0) { int a = atomicAdd(now, 1) + 1; atomicMax(peak, a); }      // sign in\n  __syncthreads();\n  float v[36];  s[t % WORDS] = t;\n  #pragma unroll\n  for (int j = 0; j &lt; 36; j++) v[j] = s[(t + j) % WORDS] * 0.001f + j;\n  for (int k = 0; k &lt; steps; k++)                                        // stay a while\n    #pragma unroll\n    for (int j = 0; j &lt; 36; j++) v[j] = v[j] * 0.999f + v[(j + 1) % 36] * 0.001f;\n  float r = 0;\n  #pragma unroll\n  for (int j = 0; j &lt; 36; j++) r += v[j];\n  if (r == 12345.0f) out[0] = r;\n  __syncthreads();\n  if (t == 0) atomicSub(now, 1);                                         // sign out\n}\"\"\"\nSMS, B = 28, 128                                                         # your number of SMs\nnow, peak, out = cp.zeros(1, cp.int32), cp.zeros(1, cp.int32), cp.zeros(1, cp.float32)\ndef blocks_per_sm(cap, words=2):\n    head = f\"#define CAP __maxnreg__({cap})\\n#define WORDS {words}\\n\"\n    f = cp.RawModule(code=head + SRC).get_function(\"count\")\n    now.fill(0); peak.fill(0)\n    f((SMS * 40,), (B,), (now, peak, out, np.int32(20000)))\n    return f.num_regs, int(peak[0]) / SMS\nfor cap in (40, 41, 42, 43, 48): print(cap, blocks_per_sm(cap))\nfor kb in (8, 16, 24): print(kb, \"KB shared:\", blocks_per_sm(40, kb * 256))</code></pre>\n<table><thead><tr><th>Registers per thread</th><th>40</th><th>41</th><th>42</th><th>43</th><th>48</th></tr></thead><tbody>\n<tr><td>Blocks per SM, counted</td><td>12</td><td>10</td><td>10</td><td>10</td><td>10</td></tr></tbody></table>\n<p>So the true limit for full occupancy is <strong>40</strong>. The step from 40 to 41 costs two blocks, and the steps from 41 to 48 cost nothing. The Compute Triage guide gives the matching advice: remove registers only if you sit just above a step (§3.8.1). The same lab confirms the kilobyte. With 8 KB of shared memory per block we counted 11 blocks, with 24 KB 4, and with 16 KB 5, where $100/16$ would give 6. In about forty combinations of $P$, $r$ and $S$ the formula was never wrong on our card.</p>\n<h3>Repairing kernel 6</h3>\n<p>Kernel 6 has blocks of 256 threads and 163 registers per thread. That counts as 168: $65{,}536/(256\\cdot168)=1.5$, one block. Each time this block waits for its pieces of $A$ and $B$, the SM has nothing to do. At 128 registers there are exactly two blocks. The attribute <code>__maxnreg__(128)</code> in front of <code>void</code> tells the compiler to stay within 128.</p>\n<table><thead><tr><th>Kernel, $N=4096$</th><th>Registers</th><th>Blocks per SM</th><th>Occupancy</th><th>Spilled, bytes</th><th>TFLOP/s</th></tr></thead><tbody>\n<tr><td>6, as compiled</td><td>163</td><td>1</td><td>17%</td><td>0</td><td>4.5-4.8</td></tr>\n<tr><td>6, cap 128</td><td>128</td><td>2</td><td>33%</td><td>0</td><td>6.5-6.9</td></tr>\n<tr><td>6, cap 80</td><td>80</td><td>3</td><td>50%</td><td>112</td><td>2.6</td></tr>\n<tr><td>Tuned kernel: $8\\times16$ threads, tiles $16\\times8$</td><td>168</td><td>3</td><td>25%</td><td>0</td><td>8.0-8.6</td></tr>\n<tr><td>The same, cap 80</td><td>80</td><td>5</td><td>42%</td><td>1624</td><td>0.11</td></tr></tbody></table>\n<p>Read the table twice. The second row says that occupancy matters. The third and the last say that it is not a goal. The kernel needs 64 partial sums (128 in the tuned one), plus inputs and addresses. If the cap does not leave room, the compiler <em>spills</em>: it keeps some values in local memory, which is device memory, and reloads them inside the innermost loop. The last row lost a factor of 75. And the best kernel of all runs at 25%.</p>\n<h3>How many blocks are enough?</h3>\n<p>To separate the number of blocks from everything else, we gave one kernel ($8\\times8$ threads, tiles $8\\times8$, 128 registers) some shared memory that it never uses. The code is the same in each column.</p>\n<table><thead><tr><th>Blocks per SM</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr></thead><tbody>\n<tr><td>TFLOP/s</td><td>3.9</td><td>5.5</td><td>6.1</td><td>6.0</td><td>6.4</td><td>6.6</td></tr></tbody></table>\n<p>The gain is large up to 5 blocks and small after that. The Compute Triage guide sorts kernels by two numbers, occupancy and use of the pipelines or the memory (§3.8.1):</p>\n<ul><li>Low occupancy, low use: find the limit that keeps blocks out. This was kernel 6.</li><li>Low occupancy, high use: leave it alone. This is the tuned kernel.</li><li>High occupancy, low use: warps are there but wait. More warps will not help; give each warp more independent work.</li><li>High on both: the machine is full. Reduce the work.</li></ul>\n<h3>Reading a roofline chart</h3>\n<p>Nsight Compute, NVIDIA's profiler, draws the roofline of the kernel it has measured: intensity across, FLOP/s upwards, both logarithmic, with a dot for the achieved value (Profiling Guide §2.9). You can place our kernels by hand. A block tile of side $T$ gives an intensity of $T/4$ FLOP per byte requested, and the roofs are 334 GB/s and 13.4 TFLOP/s.</p>\n<table><thead><tr><th>Kernel</th><th>Intensity</th><th>Bound, TFLOP/s</th><th>Measured</th><th>Share</th></tr></thead><tbody>\n<tr><td>3 ($T=32$)</td><td>8</td><td>2.7</td><td>0.97</td><td>36%</td></tr>\n<tr><td>4 ($T=64$)</td><td>16</td><td>5.3</td><td>2.5</td><td>47%</td></tr>\n<tr><td>5 ($T=128$)</td><td>32</td><td>10.7</td><td>5.7</td><td>53%</td></tr>\n<tr><td>6, cap 128</td><td>32</td><td>10.7</td><td>6.8</td><td>64%</td></tr>\n<tr><td>Tuned</td><td>32</td><td>10.7</td><td>8.3</td><td>78%</td></tr></tbody></table>\n<p>All dots lie well below the roof. The chart then tells you that <em>something else</em> binds, and not what. For kernels 3 and 4 it was the load unit, which appears only if you draw a second roof for shared memory. For kernel 6 it was waiting, which no roofline shows. The profiler's stall reasons and occupancy are the next place to look. Note also that a profiler counts the bytes that really left the memory. Hits in L2 move the dot to the right of our hand-made one.</p>\n<p>We have not run Nsight Compute ourselves. The version we looked up, 2026.2.1, lists Windows 10 and 11 as supported. All statements about our kernels come from timings and from the counting lab.</p>\n<h3>Leave with</h3><p>Compute the blocks per SM from the four limits, with registers rounded up to 8 and one extra kilobyte. Raise the number when an SM idles while it waits. Do not pay for it with spills.</p><h3>Equity-QR angle</h3><p>A generated kernel with an array of 200 floats per thread, say a rolling window, can fall to a few resident blocks or spill without any message. Print <code>num_regs</code>, <code>shared_size_bytes</code> and <code>local_size_bytes</code> of the kernel object. The three numbers cost one line and explain most sudden slowdowns.</p>"
    },
    {
      "id": "gpu-matmul-4",
      "title": "Warp tiles, autotuning, tensor cores: use the library",
      "minutes": 45,
      "links": [
        {
          "label": "Boehm (2022): kernels 9 and 10",
          "url": "https://siboehm.com/articles/22/CUDA-MMM"
        },
        {
          "label": "NVIDIA CUTLASS: Efficient GEMM in CUDA",
          "url": "https://github.com/NVIDIA/cutlass/blob/main/media/docs/cpp/efficient_gemm.md"
        },
        {
          "label": "cuBLAS documentation §2.1.4 reproducibility, §2.1.11 tensor cores",
          "url": "https://docs.nvidia.com/cuda/cublas/index.html"
        },
        {
          "label": "PyTorch 2.11: CUDA semantics, TF32 on Ampere and later",
          "url": "https://docs.pytorch.org/docs/2.11/notes/cuda.html"
        },
        {
          "label": "GPU MODE lectures: lecture 23, Tensor Cores",
          "url": "https://github.com/gpu-mode/lectures"
        }
      ],
      "focus": "<p>Two steps separate our kernels from Boehm's last one: a tile for the warp and a search over the sizes. After them comes the hardware that a CUDA C++ kernel of this kind never touches. The lesson ends with a rule for daily work.</p>\n<h3>Warp tiles</h3>\n<p>Between the block tile and the register tile there is a natural third level. The 32 threads of a warp issue their loads together, so it matters which 32 register tiles they own. If a warp covers a compact rectangle, for example 4 by 8 threads, its loads from shared memory touch few different words, and conflicts between banks can be avoided. Boehm's kernel 10 does this and goes from 19.7 to 21.8 TFLOP/s in his table, 94% of cuBLAS. CUTLASS, NVIDIA's open library of such kernels, is organised in the same three levels.</p>\n<p>We tried 2, 4 and 8 rows of threads per warp in our kernel. The times differed by at most 4%. A trick that gave another kernel 10% need not give yours anything.</p>\n<h3>Autotuning</h3>\n<p>Five sizes describe our kernel: threads per block in two directions, the register tile in two directions, and the depth $K$. The models of this module exclude the bad half of the space, but the last 30% come from details we cannot predict. So we searched: 166 shapes, then 55 variants of the best ones with different numbers of blocks per SM.</p>\n<table><thead><tr><th>$N=4096$</th><th>TFLOP/s</th></tr></thead><tbody><tr><td>Slowest shape</td><td>2.4</td></tr><tr><td>Median shape</td><td>5.6</td></tr><tr><td>Best of the first round</td><td>7.7</td></tr><tr><td>Best of the second round: $8\\times16$ threads, tiles $16\\times8$, $K=16$, 168 registers</td><td>8.0-8.6</td></tr><tr><td>cuBLAS</td><td>7.5-8.0</td></tr></tbody></table>\n<p>All of these compute the same thing with the same source. On an A100, the sizes that Boehm had found best for his A6000 were 6% slower than the best sizes for that card. A tuned kernel is tuned for a card.</p>\n<p>Did we beat cuBLAS, then? At this one size, by 4 to 10%. Look at others:</p>\n<table><thead><tr><th>$N$</th><th>256</th><th>1024</th><th>2048</th><th>4096</th><th>6144</th><th>8192</th></tr></thead><tbody><tr><td>Our tuned kernel, TFLOP/s</td><td>0.66</td><td>6.3</td><td>7.7</td><td>8.3</td><td>8.1</td><td>8.0</td></tr><tr><td>cuBLAS, TFLOP/s</td><td>1.44</td><td>7.2</td><td>7.8</td><td>7.7</td><td>7.6</td><td>9.6</td></tr></tbody></table>\n<p>Ours was tuned at 4096. It works only if $N$ is a multiple of 128, and it reads beyond the matrix otherwise. cuBLAS takes every shape and chooses among many kernels. Boehm counted 16 different ones up to 4096. A claim to have beaten the library should come with a table like this one.</p>\n<h3>Tensor cores</h3>\n<p>Since the Volta generation an SM has separate units that multiply small matrices in one operation. They take inputs of reduced precision and add in FP32. On this card (CPG §5.1.3, Table 36, and PyTorch's names):</p>\n<ul><li><strong>FP16</strong>: 10 bits of fraction, 5 of exponent. Largest number 65,504.</li><li><strong>BF16</strong>: 7 bits of fraction, the exponent range of FP32.</li><li><strong>TF32</strong>: 10 bits of fraction, the exponent range of FP32. Inputs and outputs are stored as FP32. Each input is rounded on the way in.</li></ul>\n<p>Our measurements, $N=4096$, independent normal entries, through PyTorch. The error is the root mean square of the error divided by that of $C$.</p>\n<table><thead><tr><th>Precision</th><th>Time, ms</th><th>TFLOP/s</th><th>Relative error</th></tr></thead><tbody><tr><td>FP64 (reference)</td><td>753</td><td>0.18</td><td></td></tr><tr><td>FP32</td><td>17.1</td><td>8.0</td><td>5.7e-7</td></tr><tr><td>TF32</td><td>10.8</td><td>12.8</td><td>2.9e-4</td></tr><tr><td>FP16</td><td>5.3</td><td>25.8</td><td>3.6e-4</td></tr><tr><td>BF16</td><td>5.4</td><td>25.6</td><td>2.9e-3</td></tr></tbody></table>\n<p>cuBLAS uses tensor cores wherever it can (§2.1.11), but it does not turn FP32 into TF32 on its own. PyTorch has also left TF32 off by default since version 1.12. <code>torch.set_float32_matmul_precision(\"high\")</code> allows it.</p>\n<h3>Worked calculation: is TF32 good enough for a covariance matrix?</h3>\n<p>With 10 bits of fraction, a number between $2^e$ and $2^{e+1}$ is rounded by at most $2^{-11}\\cdot2^e$. Treat the error as uniform in this range: its root mean square is $2^{-11}2^e/\\sqrt3$. For normal data the root mean square of $2^e$ is 0.74 of that of the number itself. So each input carries a relative error of $2^{-11}\\cdot0.74/\\sqrt3=2.07\\cdot10^{-4}$. In a sum of products the errors of both factors enter, independent of each other:</p>\n$$\\sqrt2\\cdot2.07\\cdot10^{-4}=2.9\\cdot10^{-4}.$$\n<p>This is the measured value. Now the use. Take 2520 days of 3000 stocks, centred and scaled to variance 1. With TF32 the largest error of any correlation was $8.5\\cdot10^{-5}$ in our test. The sampling error of a correlation from 2520 days is about $1/\\sqrt{2520}=0.02$, over two hundred times as large. For looking at correlations TF32 is good enough. It is not good enough by default if you then invert the matrix. When the smallest eigenvalues are of order $10^{-4}$, an error of this size can change them completely.</p>\n<p>And the gain? On the card FP32 took 5.2 ms and TF32 4.2 ms. With the transfers from and to NumPy the FP32 job takes about 15 ms, against 57 ms for NumPy itself. Saving one millisecond is no reason to think about precision.</p>\n<h3>What to do on Monday</h3>\n<ol><li><strong>Write it as a matrix product and call the library.</strong> <code>X.T @ X</code> in CuPy or PyTorch is one line and runs within 10% of anything we could build.</li><li><strong>Batch small products.</strong> A single call costs about 15 µs here, however small the matrix. 4096 products of $64\\times64$ matrices took 61 ms in a Python loop and 1.2 ms as one <code>torch.bmm</code>.</li><li><strong>Change precision on purpose,</strong> with an error calculation, one place in the code at a time.</li><li><strong>Write a kernel only if the operation is not a product.</strong> Missing values with a rule of their own, a maximum in place of the sum, path dependence. Then the tiles of this module are your tools.</li></ol>\n<p>What you give up with the library: you cannot see which kernel ran; results are bit-for-bit the same only within one toolkit version, one architecture and one number of SMs (§2.1.4); and symmetry or sparsity is used only if you call a routine that knows about it. One practical warning: on our Windows machine, importing CuPy and PyTorch into the same process led to a cuBLAS error, because each brings its own version. We ran them in separate processes.</p>\n<h3>Leave with</h3><p>The value of building the kernel is that you can predict what the library will do. The value of the library is that you need not build the kernel.</p><h3>Equity-QR angle</h3><p>Before asking for more speed, ask how often the product runs. One covariance matrix a day needs no GPU. A rolling estimate for 455 windows, or thousands of bootstrap samples, is a batch of products, and there the card earns its place.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Work of a matrix product",
      "formula": "2MNK\\ \\text{FLOP}\\quad(M\\times K\\ \\text{times}\\ K\\times N)",
      "note": "One multiplication and one addition per term. N = 4096 cubed: 137 GFLOP."
    },
    {
      "term": "Least time",
      "formula": "t\\ge\\max\\Big(\\frac{2MNK}{F},\\ \\frac{4(MK+KN+MN)}{B}\\Big)",
      "note": "F: measured arithmetic roof (13.4 TFLOP/s here). B: measured memory roof (334 GB/s here). float32."
    },
    {
      "term": "The 40 ms ruler",
      "formula": "t=\\kappa\\cdot\\frac{N^3}{32\\cdot28\\cdot1.92\\cdot10^9\\,\\text{s}^{-1}}=\\kappa\\cdot40\\ \\text{ms}",
      "note": "N = 4096, 28 SMs. κ: cycles per warp multiply-add of the unit that binds. Arithmetic alone: κ = 1/4."
    },
    {
      "term": "Price of a warp load that hits in L1",
      "formula": "\\approx\\max\\big(2,\\ \\tfrac{\\text{lines}}4,\\ \\gcd(\\text{stride},32)\\big)\\ \\text{cycles}",
      "note": "Stride in 4-byte words. Fitted to our RTX 3060; for gcd up to 8 we measured 9 to 13, not 8."
    },
    {
      "term": "Words from shared memory",
      "formula": "\\text{2 cycles narrow},\\quad\\text{1 cycle wide}",
      "note": "Per warp and word. Wide: 64 or 128 bits per lane. Measured on compute capability 8.6."
    },
    {
      "term": "Traffic of block tiles",
      "formula": "Q_{\\text{in}}=N^3\\Big(\\frac1{T_r}+\\frac1{T_c}\\Big),\\quad Q_{\\text{in}}=\\frac{2N^3}T",
      "note": "Elements requested from global memory. Upper bound on DRAM traffic: L2 serves part."
    },
    {
      "term": "Loads per multiply-add in a thread",
      "formula": "w=\\frac1m+\\frac1n\\ \\ge\\ \\frac2{\\sqrt{mn}}",
      "note": "Register tile with m rows and n columns. Equality for a square."
    },
    {
      "term": "Lower bound on traffic",
      "formula": "Q\\ \\ge\\ \\frac{N^3}{2\\sqrt2\\sqrt M}-M",
      "note": "Fast memory of M words, all N³ products computed. The sharp leading term is 2N³/√M (Smith et al., 2019)."
    },
    {
      "term": "Balance of a level",
      "formula": "t\\ge\\frac{4F}{\\beta}",
      "note": "Tile side at which 4-byte inputs over bandwidth β take no longer than the arithmetic at F FLOP/s. Here 8 for registers, 112 to 160 for blocks."
    },
    {
      "term": "Global intensity of a tiled product",
      "formula": "I=\\frac T4\\ \\text{FLOP/byte}",
      "note": "Inputs only, float32, square tile of side T."
    },
    {
      "term": "Resident blocks per SM (cc 8.6)",
      "formula": "b=\\min\\Big(16,\\Big\\lfloor\\frac{48}{P/32}\\Big\\rfloor,\\Big\\lfloor\\frac{65536}{P\\lceil r\\rceil_8}\\Big\\rfloor,\\Big\\lfloor\\frac{100}{S+1}\\Big\\rfloor\\Big)",
      "note": "P threads per block, r registers per thread rounded up to a multiple of 8, S KB of shared memory plus 1 KB overhead."
    },
    {
      "term": "Registers at full occupancy",
      "formula": "r\\le40",
      "note": "65,536/1,536 = 42.7, but registers come in steps of 8."
    },
    {
      "term": "Cap on registers",
      "formula": "\\texttt{\\_\\_maxnreg\\_\\_(R)}",
      "note": "Placed before void. Check local_size_bytes afterwards: anything above 0 is a spill. Cannot be combined with __launch_bounds__."
    },
    {
      "term": "Rounding error of a TF32 or FP16 input",
      "formula": "\\frac{2^{-11}}{\\sqrt3}\\cdot0.74=2.1\\cdot10^{-4}",
      "note": "Relative, root mean square, for normal data. A product of two such inputs: √2 times as much."
    },
    {
      "term": "Three numbers to print",
      "formula": "\\texttt{num\\_regs},\\ \\texttt{shared\\_size\\_bytes},\\ \\texttt{local\\_size\\_bytes}",
      "note": "Attributes of a CuPy kernel. They give the occupancy and reveal spills."
    }
  ],
  "flashcards": [
    {
      "q": "Why does the naive kernel run faster at $N=4097$ than at $N=4096$?",
      "a": "A warp walks down a column with stride $N$. At 4096, a multiple of 32, all lanes hit the same bank and queue for 32 cycles. At 4097 the banks differ and about 8 to 12 cycles suffice."
    },
    {
      "q": "Tiling cut the traffic by a factor of 32 and the time by at most 1.4. Why?",
      "a": "Global traffic was not the limit. Each multiply-add still needed two loads, now from shared memory, at the same price per load."
    },
    {
      "q": "How many elements do $T\\times T$ tiles load, and why?",
      "a": "$2N^3/T$. A block does $T^2$ multiply-adds per step for $2T$ loaded elements: area against edge."
    },
    {
      "q": "Does the depth $K$ of the pieces change the traffic?",
      "a": "No. It sets the shared memory of a block ($8TK$ bytes) and how often the threads meet at a barrier."
    },
    {
      "q": "Which numbers should stay in the fastest memory during a matrix product?",
      "a": "The partial sums. They are read and written at every step; an input is only read."
    },
    {
      "q": "Why is an $8\\times8$ register tile better than $64\\times1$?",
      "a": "Both hold 64 partial sums. The square loads $1/8+1/8=0.25$ words per multiply-add, the strip $1/64+1=1.02$."
    },
    {
      "q": "When does a local array stay in registers?",
      "a": "When every index is known at compile time, usually after full unrolling. Otherwise it goes to local memory, which is device memory. Check <code>local_size_bytes</code>."
    },
    {
      "q": "What does a cast to <code>float4*</code> promise?",
      "a": "That the address is a multiple of 16 bytes. The compiler cannot check it for global pointers."
    },
    {
      "q": "What is the idea of the Hong–Kung bound?",
      "a": "Cut the run into segments of $M$ transfers. Each touches at most $2M$ elements of each matrix, so it contains at most $(2M)^{3/2}$ products. Count the segments."
    },
    {
      "q": "What does the bound not cover?",
      "a": "Methods with fewer products, such as Strassen's, and time. It counts words moved for the $N^3$ products of the definition."
    },
    {
      "q": "How do you find the bottleneck without a profiler?",
      "a": "Switch off one part at a time (global loads, shared loads, arithmetic) and time the rest. The outputs are wrong; only the time counts."
    },
    {
      "q": "How many registers per thread allow full occupancy on compute capability 8.6?",
      "a": "40. Division gives 42.7, but registers are allocated in steps of 8."
    },
    {
      "q": "Kernel 6 loads less than kernel 5 but ran slower. Why?",
      "a": "It used 163 registers in place of 128, so only one block of 256 threads fitted on an SM. While it waited for data, nothing else could compute."
    },
    {
      "q": "What is a spill?",
      "a": "The compiler runs out of registers and keeps values in local memory. In an inner loop this can cost far more than low occupancy: a factor of 75 in our worst case."
    },
    {
      "q": "Is higher occupancy always faster?",
      "a": "No. It helps when an SM idles while warps wait. Our fastest kernel runs at 25%."
    },
    {
      "q": "What does TF32 round, and what not?",
      "a": "The inputs, to 10 bits of fraction, inside the multiplication. Storage and accumulation stay in FP32."
    },
    {
      "q": "Why batch small matrix products?",
      "a": "A single library call costs about 15 µs on our system, more than the arithmetic of a $64\\times64$ product by far. One batched call pays it once."
    }
  ],
  "projects": [
    {
      "id": "gpu-matmul-p1",
      "title": "Climb the ladder on your own card",
      "level": "core",
      "hours": "6–10",
      "goal": "Run kernels 1 to 6 on your GPU, predict each time before the run, and explain every gap above 20%. An AI assistant may write the kernels. You must be able to say which unit limits each one.",
      "data": "Two random normal matrices, float32, N = 4096 (201 MB for the three). No other data.",
      "steps": [
        "Write down SMs, clock under load (nvidia-smi during a long kernel), measured memory roof and measured arithmetic roof. Compute your own version of the 40 ms ruler.",
        "Measure the price of a warp load that hits: same word, 32 neighbours, a column with row length 4096, 4104 and 4112.",
        "Predict and run the naive kernel in both orientations at N = 4096 and N = 4097.",
        "Run the tiled kernel and the register-tile kernel for the shapes 1×1, 4×1, 2×2, 4×4 and 8×8. Predict each from the load prices.",
        "Add wide loads and the transposed piece of A (kernel 6). Print num_regs, shared_size_bytes and local_size_bytes, compute the blocks per SM, and repair the kernel if it needs it.",
        "Switch off global loads, shared loads and both. Say what overlaps with what.",
        "Compare with cp.matmul at N = 1024, 2048, 4096 and 8192."
      ],
      "deliverables": [
        "One script and one table: predicted, measured, ratio, binding unit.",
        "One page on the two largest gaps: the cause, how you tested it, or “not explained”."
      ],
      "acceptance": [
        "Every kernel agrees with cp.matmul to within 0.01 in every element for standard normal inputs at N = 4096. (Ours: 0.0011.)",
        "The naive kernel in its bad orientation is at least twice as fast at N = 4097 as at N = 4096. (Ours: 3.3 times.)",
        "At least three of the five register tiles are predicted within 20%. (Ours: four of five; 8×8 took 1.6 times the prediction.)",
        "The best kernel reaches at least 60% of cuBLAS at N = 4096 with no spills. (Ours: kernel 6 with a cap of 128 registers, 87%.)",
        "The table for four sizes is shown even where your kernel loses."
      ],
      "extensions": [
        "Double buffering: load the next pieces while computing with the current ones. How much of the global wait disappears?",
        "Repeat the counting lab for resident blocks on your compute capability."
      ]
    },
    {
      "id": "gpu-matmul-p2",
      "title": "Rolling covariance matrices as one batch",
      "level": "core",
      "hours": "6–10",
      "goal": "Estimate covariance matrices of 500 stocks over 455 rolling windows of 250 days in four ways, predict which is fastest, and decide which one you would run every day.",
      "data": "Simulated: 2520 days, 500 stocks, three factors plus Student t noise, daily volatility near 2%. Then your own return panel.",
      "steps": [
        "Count the work: 455 products of 500 × 250 by 250 × 500. Count the output as well (float32).",
        "Reference: NumPy in float64, each window centred by its own mean.",
        "Version A: a Python loop on the GPU, one product per window. Version B: one torch.bmm over all windows. Version C: batches of 32 windows. Predict the difference between A and B from the cost of a call.",
        "Version D: second moments of 5-day chunks, cumulated over time, and differences of the cumulated matrices. Count its FLOP and its bytes, and predict whether it wins.",
        "Repeat A and B with TF32 allowed. Report the largest error of any correlation for every version.",
        "Add 3% missing values. State a rule for them and say which versions survive it."
      ],
      "deliverables": [
        "A table: version, predicted time, measured time, peak memory, largest correlation error.",
        "A half-page decision with the condition under which it would change."
      ],
      "acceptance": [
        "Versions A to D agree with the float64 reference to within 1e-4 in every correlation. (Ours: 6e-7 for A to C and 7.5e-6 for D.)",
        "The batch is at least 1.3 times as fast as the loop on the GPU. (Ours: 16 against 27–29 ms; NumPy 266–379 ms.)",
        "The report explains why D does fewer operations than B and is still slower. (Ours: 23 ms.)",
        "The TF32 error is stated next to the sampling error of a correlation from 250 days, 0.06. (Ours: 5e-4.)",
        "Peak memory stays below that of your card; for N = 2000 stocks the script chooses the batch size itself."
      ],
      "extensions": [
        "Exponential weights in place of windows: which version still applies?",
        "Shrink each matrix towards a one-factor model inside the batch."
      ]
    },
    {
      "id": "gpu-matmul-p3",
      "title": "Repeat Boehm's table and tune for your card",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Boehm (2022) — How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog",
        "url": "https://siboehm.com/articles/22/CUDA-MMM"
      },
      "goal": "Reproduce the shape of the worklog's scoreboard, each kernel as a share of cuBLAS, on a card the author did not use. Then search over the tile sizes and find out whether his best sizes are yours.",
      "data": "None beyond random matrices. The author's code is public; use it for comparison only after your own version runs.",
      "steps": [
        "Tabulate the author's GFLOP/s as shares of cuBLAS. Predict your shares: which should carry over to a card with fewer SMs, and which depend on memory bandwidth per SM?",
        "Run your six kernels and fill in the table.",
        "Parameterise the vectorised kernel by threads per block (2), register tile (2), depth and register cap. Exclude shapes that cannot fit.",
        "Before the search, write down the shape you expect to win, and why.",
        "Search in runs of under a minute, in random order, and re-measure the best ten on another occasion.",
        "Test the winner at N = 1024, 2048, 3072, 6144 and 8192 without tuning again."
      ],
      "deliverables": [
        "The two scoreboards side by side.",
        "A plot of all shapes: resident blocks against TFLOP/s, spilled kernels marked.",
        "A paragraph on how far the best result of a search overstates the typical one."
      ],
      "acceptance": [
        "Kernels 1 to 6 are in the same order as in the worklog, with kernel 6 after its register repair.",
        "For kernels 1 to 4 your shares of cuBLAS are within a factor of 1.5 of the author's. (Ours: 1.3, 10, 12 and 32% against 1.3, 8.5, 12.8 and 36.5%.)",
        "The search covers at least 100 shapes, and the best is at least 1.2 times the median. (Ours: 166 shapes; median 5.6, best of the first round 7.7 TFLOP/s.)",
        "The final claim about cuBLAS is stated for all five sizes, not for the best one."
      ],
      "extensions": [
        "Allow sizes that are not multiples of the tile, by a guard or by padding. What does it cost?",
        "Warp tiles: change the rectangle of threads that a warp covers. We saw at most 4%; the author saw about 10%."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Matrix multiplication is where new ways of producing kernels are tested, because the baseline is strong and the answer can be checked. Three developments meet here. Search with language models now claims gains over the vendor library for half precision, while other agents remain far behind it. Tensor cores for low precision are used to emulate double precision. And writing kernels at the level of tiles is moving from C++ templates into Python.",
    "threads": [
      {
        "title": "Learned search against the vendor library",
        "why": "CUDA-L2 trains a language model with execution speed as the reward and reports 19.2% more speed than cuBLAS on average over 1,000 half-precision configurations, when kernels run back to back. If it holds, the library is not at the limit even for its most important routine. The result concerns FP16 products on data-centre cards, one configuration at a time.",
        "refs": [
          {
            "label": "CUDA-L2 (December 2025)",
            "url": "https://arxiv.org/abs/2512.02551"
          }
        ]
      },
      {
        "title": "Agents that write kernels in higher-level languages",
        "why": "AdaExplore generates Triton kernels and reports mean speed-ups of 2.90 and 1.70 on two levels of KernelBench. In its appendix the best generated matrix product still reaches only 0.42 of cuBLAS on a B200. CuTeGen works on the CuTe layer and reports 1.71 on average over PyTorch on 209 tasks. The averages come from operations where the baseline is weak; the matrix product shows the distance where it is strong.",
        "refs": [
          {
            "label": "AdaExplore (April 2026)",
            "url": "https://arxiv.org/abs/2604.16625"
          },
          {
            "label": "CuTeGen (April 2026)",
            "url": "https://arxiv.org/abs/2604.01489"
          }
        ]
      },
      {
        "title": "Double precision from low-precision units",
        "why": "On consumer cards FP64 is slow: 0.18 TFLOP/s on ours. Splitting each number into slices and multiplying the slices on tensor cores gives FP64 accuracy at a higher speed. The authors report up to 2.3 times the native FP64 rate on a GB200 and 13.2 times on an RTX Pro 6000. cuBLAS documents its own fixed-point emulation. For ill-conditioned covariance matrices this could make FP64 affordable. We could not test it with our toolkit version.",
        "refs": [
          {
            "label": "Guaranteed DGEMM Accuracy While Using Reduced Precision Tensor Cores (November 2025)",
            "url": "https://arxiv.org/abs/2511.13778"
          },
          {
            "label": "cuBLAS documentation §1.5, floating-point emulation (read December 2026)",
            "url": "https://docs.nvidia.com/cuda/cublas/index.html"
          }
        ]
      },
      {
        "title": "Tiles in Python: CUTLASS DSL",
        "why": "NVIDIA's CuTe DSL lets you write layouts, tiles and tensor-core instructions in Python and compiles them. The current documentation (4.9) lists Linux and Windows. It is the shortest route from this module to a kernel that uses tensor cores. We have not tried it.",
        "refs": [
          {
            "label": "CUTLASS DSL quick start (read December 2026)",
            "url": "https://docs.nvidia.com/cutlass/latest/media/docs/pythonDSL/quick_start.html"
          }
        ]
      },
      {
        "title": "Fewer multiplications",
        "why": "AlphaEvolve, an agent that evolves programs, found a way to multiply two 4×4 complex matrices with 48 multiplications, one fewer than Strassen's method applied twice. Such results change the count of products, which the communication bound of this module takes as fixed. Whether they pay on a GPU is a question of extra traffic, as a problem of this module shows for one level of Strassen.",
        "refs": [
          {
            "label": "AlphaEvolve (June 2025)",
            "url": "https://arxiv.org/abs/2506.13131"
          }
        ]
      }
    ],
    "openQuestions": [
      "What keeps cuBLAS at about 60% of the multiply-add roof for FP32 on compute capability 8.6, on our card and on Boehm's?",
      "Can the best tile sizes be computed from a machine model, as has been done for CPUs, so that no search is needed?",
      "How large is the selection effect when a search reports the best of many timed kernels, and how should it be corrected?",
      "Which matrix products in a research pipeline are limited by precision and which by speed? Few pipelines measure this."
    ],
    "brainstorm": [
      "Covariance with a mask: three products give all pairwise counts, sums and cross products. Is there a register tile that computes them together with fewer loads?",
      "A product in which the sum is replaced by a maximum, for the largest joint loss of two positions. No library has it. How fast could the tiles of this module make it?",
      "Estimate the cost of an extra decimal: at which precision does the ranking of 1,000 strategies by Sharpe ratio change?"
    ]
  }
});
