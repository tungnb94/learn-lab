LAB.module("gpu", {
  "id": "gpu-dl",
  "order": 6,
  "title": "GPUs for deep learning",
  "summary": "What training libraries do with the card, explained and measured: where the time of a training step goes, what fills the memory, why 16 bits work and where they fail, how fusion saves passes over memory, and how FlashAttention computes exact attention without ever storing the attention matrix.",
  "sources": [
    {
      "label": "Horace He (2022) — Making Deep Learning Go Brrrr From First Principles",
      "url": "https://horace.io/brrr_intro.html"
    },
    {
      "label": "Micikevicius et al. (2018) — Mixed Precision Training",
      "url": "https://arxiv.org/abs/1710.03740"
    },
    {
      "label": "Chen, Xu, Zhang & Guestrin (2016) — Training Deep Nets with Sublinear Memory Cost",
      "url": "https://arxiv.org/abs/1604.06174"
    },
    {
      "label": "Dao et al. (2022) — FlashAttention",
      "url": "https://arxiv.org/abs/2205.14135"
    },
    {
      "label": "Dao (2023) — FlashAttention-2",
      "url": "https://arxiv.org/abs/2307.08691"
    },
    {
      "label": "Shah et al. (2024) — FlashAttention-3",
      "url": "https://arxiv.org/abs/2407.08608"
    },
    {
      "label": "Triton documentation, tutorials 1–3 and 6",
      "url": "https://triton-lang.org/main/getting-started/tutorials/01-vector-add.html"
    },
    {
      "label": "PyTorch 2.11 documentation: profiler, amp, checkpoint, torch.compile",
      "url": "https://docs.pytorch.org/docs/2.11/profiler.html"
    },
    {
      "label": "Stanford CS336 (spring 2026), lecture 6",
      "url": "https://github.com/stanford-cs336/lectures"
    },
    {
      "label": "NVIDIA — Ampere GA102 GPU Architecture (white paper)",
      "url": "https://www.nvidia.com/content/PDF/nvidia-ampere-ga-102-gpu-architecture-whitepaper-v2.pdf"
    }
  ],
  "lessons": [
    {
      "id": "gpu-dl-1",
      "title": "Compute, bandwidth, overhead",
      "minutes": 80,
      "links": [
        {
          "label": "Horace He (2022) — Making Deep Learning Go Brrrr From First Principles",
          "url": "https://horace.io/brrr_intro.html"
        },
        {
          "label": "PyTorch 2.11: torch.profiler",
          "url": "https://docs.pytorch.org/docs/2.11/profiler.html"
        },
        {
          "label": "PyTorch recipe: Profiler",
          "url": "https://docs.pytorch.org/tutorials/recipes/recipes/profiler_recipe.html"
        },
        {
          "label": "PyTorch: Performance Tuning Guide",
          "url": "https://docs.pytorch.org/tutorials/recipes/recipes/tuning_guide.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The total time is a longest path through launches and kernels, not a sum. Find the assumption that makes this true.</li><li>Which of the four repairs changes nothing visible, and why the same repair matters at twice the batch.</li><li>A card can be busy 100% of the time and still use a small part of its arithmetic. The third test separates the two.</li><li>Wall time comes from a run without the profiler, kernel time from a run with it.</li></ul><h3>Predict before you read</h3><ol><li>A small network trains on batches of 1,024. The kernels of a step need 1 ms in total, and there are about 100 of them. How long does the step take on a PC that needs 30 µs per launch?</li><li>You double the batch and the step takes 10% longer. Which regime? What would you expect from the next doubling?</li><li>A step on a large batch switches from FP32 to BF16. By which factor do matrix products and elementwise operations speed up, and for which two reasons?</li></ol><h3>Leave with</h3><p>First the regime, then the remedy. Without waits, a long loop costs $\\max(\\Lambda,T)$ per step: launch time or GPU time, whichever is larger.</p><h3>Equity-QR angle</h3><p>Models on daily equity data are small, so research loops are often bound by overhead and the card idles. Before renting a larger card, move the panel to graphics memory and train several seeds or feature sets in one batch. Remember that cheaper runs also mean more trials to account for in the final test.</p>"
    },
    {
      "id": "gpu-dl-2",
      "title": "Memory and mixed precision",
      "minutes": 90,
      "links": [
        {
          "label": "Micikevicius et al. (2018) — Mixed Precision Training",
          "url": "https://arxiv.org/abs/1710.03740"
        },
        {
          "label": "Chen, Xu, Zhang & Guestrin (2016) — Training Deep Nets with Sublinear Memory Cost",
          "url": "https://arxiv.org/abs/1604.06174"
        },
        {
          "label": "Kalamkar et al. (2019) — A Study of BFLOAT16 for Deep Learning Training",
          "url": "https://arxiv.org/abs/1905.12322"
        },
        {
          "label": "PyTorch 2.11: Automatic Mixed Precision",
          "url": "https://docs.pytorch.org/docs/2.11/amp.html"
        },
        {
          "label": "PyTorch 2.11: Automatic Mixed Precision examples",
          "url": "https://docs.pytorch.org/docs/2.11/notes/amp_examples.html"
        },
        {
          "label": "PyTorch 2.11: torch.utils.checkpoint",
          "url": "https://docs.pytorch.org/docs/2.11/checkpoint.html"
        },
        {
          "label": "PyTorch 2.11: Understanding CUDA Memory Usage",
          "url": "https://docs.pytorch.org/docs/2.11/torch_cuda_memory.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The account per token: 16 vectors of size $d$ for one transformer block. Check each row of the table against the derivative of the operation.</li><li>There are two failures of 16-bit formats, one of precision and one of range. BF16 repairs only one of them.</li><li>Loss scaling is exact, not approximate. The proof needs one assumption on the range.</li><li>In the checkpointing theorem the extra time does not depend on the number of segments.</li></ul><h3>Predict before you read</h3><ol><li>A chain of 64 equal layers is trained with 8 checkpointed segments. How many activations does the peak hold, and how much longer does the step take?</li><li>A return forecast is trained with a mean squared error over a million stock-days in FP16 without scaling. What happens to the gradient of the first layer, and what does the loss curve look like?</li><li>Weights of size 0.02 are kept in BF16 and updated by $10^{-5}$ per step. How many of them ever move?</li></ol><h3>Leave with</h3><p>Activations are the large item. Halve them with 16 bits, or trade them for one more forward pass; keep the weights in FP32.</p><h3>Equity-QR angle</h3><p>Daily returns are about $10^{-2}$, and squared errors averaged over a panel give gradients near $10^{-8}$. That is the edge of FP16. Standardise the target, use BF16, and check the share of zero gradients per layer once at the start of every new project.</p>"
    },
    {
      "id": "gpu-dl-3",
      "title": "Fusion, torch.compile and reading a Triton kernel",
      "minutes": 45,
      "links": [
        {
          "label": "Stanford CS336 (spring 2026), lecture 6: Kernels, Triton (lecture_06.py)",
          "url": "https://github.com/stanford-cs336/lectures"
        },
        {
          "label": "Triton tutorial 1: Vector Addition",
          "url": "https://triton-lang.org/main/getting-started/tutorials/01-vector-add.html"
        },
        {
          "label": "Triton tutorial 2: Fused Softmax",
          "url": "https://triton-lang.org/main/getting-started/tutorials/02-fused-softmax.html"
        },
        {
          "label": "Triton tutorial 3: Matrix Multiplication",
          "url": "https://triton-lang.org/main/getting-started/tutorials/03-matrix-multiplication.html"
        },
        {
          "label": "PyTorch 2.11: torch.compiler",
          "url": "https://docs.pytorch.org/docs/2.11/user_guide/torch_compiler/torch.compiler.html"
        },
        {
          "label": "PyTorch 2.11: torch.compile",
          "url": "https://docs.pytorch.org/docs/2.11/generated/torch.compile.html"
        },
        {
          "label": "GPU MODE lecture 14 (Triton) and lecture 18 (fused kernels)",
          "url": "https://github.com/gpu-mode/lectures"
        }
      ],
      "focus": "<h3>Fewer trips, same arithmetic</h3>\n<p>An elementwise operation is bound by memory bandwidth: it costs the bytes it reads and writes. Five such operations in a row carry the same panel over the bus of the graphics memory again and again. <strong>Fusion</strong> puts them in one kernel, which reads the input once, keeps intermediate values in registers and writes the result once. Horace He's example is <code>x.cos().cos()</code>: fused, it takes about as long as <code>x.cos()</code>.</p>\n<p>This lesson has three parts: predict what fusion is worth, see how a compiler does it, and read the language in which such kernels are written today. The compiler part does not run on our Windows PC. We say so where it matters.</p>\n<h3>Worked example: five operations on a panel</h3>\n<p>Standardise each date of a return panel across stocks and clip at ±3. The panel $x$ has 8,192 dates and 3,000 stocks in float32, 98 MB. One pass over it at 330 GB/s takes 0.30 ms.</p>\n<pre><code class=\"language-python\">m = x.mean(1, keepdim=True)\ns = x.std(1, keepdim=True, correction=0)\nz = ((x - m) / s).clamp(-3, 3)</code></pre>\n<p><em>Predict.</em> The mean and the standard deviation read the panel, one pass each. The subtraction, the division and the clip read and write, two passes each. Together 8 passes, 2.38 ms. A single kernel needs one read and one write: 2 passes, 0.60 ms. The factor should be 4.</p>\n<p>The obstacle is the mean: no element can be finished before its whole row has been seen. Our kernel gives each date to one block of 256 threads. The block loads the row into shared memory and adds up $\\sum x$ and $\\sum x^2$ on the way. It combines the partial sums in a tree, then finishes the row from shared memory. 3,000 floats are 12 KB, so a row fits easily.</p>\n<table><thead><tr><th>Step (RTX 3060, best of 20, four runs)</th><th>Passes</th><th>Predicted</th><th>Measured</th></tr></thead><tbody>\n<tr><td>mean</td><td>1</td><td>0.30 ms</td><td>0.30 to 0.31</td></tr>\n<tr><td>std</td><td>1</td><td>0.30 ms</td><td>0.33 to 0.35</td></tr>\n<tr><td>x − m</td><td>2</td><td>0.60 ms</td><td>0.61 to 0.63</td></tr>\n<tr><td>… / s</td><td>2</td><td>0.60 ms</td><td>0.61 to 0.63</td></tr>\n<tr><td>clamp</td><td>2</td><td>0.60 ms</td><td>0.60 to 0.62</td></tr>\n<tr><td>All five in PyTorch</td><td>8</td><td>2.38 ms</td><td>2.41 to 2.42</td></tr>\n<tr><td>One kernel (CuPy)</td><td>2</td><td>0.60 ms</td><td>0.64</td></tr>\n</tbody></table>\n<p>The gain is a factor of 3.8. The results differ by at most $10^{-6}$. The eager version also needs two extra panels of memory at its peak; the kernel needs none. The same count explains a line in the library: <code>torch.softmax</code> over the rows took 0.70 ms (2 passes, 0.60), and a softmax written from five separate operations 2.41 ms (8 passes, 2.38). It is one fused kernel that somebody has already written for you.</p>\n<p><strong>For small arrays the gain has another cause.</strong> Eight elementwise operations on 4,096 or 65,536 numbers took the same time, 57 to 67 µs in three runs. That is overhead, 7 to 8 µs per launch, and one launch in place of eight would save most of it. At a million numbers they took 228 µs, against 203 from bytes. So fusion repairs two regimes: overhead when arrays are small, bandwidth when they are large. It does nothing for a large matrix product.</p>\n<h3>What limits fusion</h3>\n<ul>\n<li><strong>Shape changes.</strong> A reduction over a row that does not fit on the chip, a sort or a product of large matrices forces results out to graphics memory. Attention escapes by a rearrangement of softmax, the subject of the next lesson.</li>\n<li><strong>Training.</strong> The backward pass wants intermediate values. If a fused forward kernel must write each of them, the passes are back. The way out is to save fewer values and recompute the others in the backward kernel, where the additional arithmetic is nearly free.</li>\n<li><strong>Anything that needs a value in Python.</strong> <code>.item()</code>, <code>print</code> or an <code>if</code> on a tensor ends the piece of program that a compiler can see.</li>\n</ul>\n<h3>What torch.compile does</h3>\n<p><code>model = torch.compile(model)</code> works in three stages, according to the PyTorch documentation. <em>TorchDynamo</em> watches the Python bytecode and records the tensor operations as a graph. Where it meets code that it cannot capture it makes a <strong>graph break</strong>: the graph ends, ordinary Python runs, a new graph begins. It also writes <strong>guards</strong>, conditions such as shapes and types under which the graph is valid; if one fails, it compiles again, by default up to 8 times. <em>AOTAutograd</em> traces the backward pass in advance, so both passes can be optimised. <em>TorchInductor</em> decides what to fuse and writes the kernels, on NVIDIA GPUs in Triton.</p>\n<p>In practice:</p>\n<ul>\n<li>The first call is slow, because it compiles. Time the later ones, and give the cost of the first separately.</li>\n<li>Expect gains where the profile shows overhead or elementwise work. A step dominated by large matrix products has little to gain.</li>\n<li>Changing shapes cause recompilation. A cross-section with a different number of stocks on each date is the typical case. Pad to a fixed size and carry a mask.</li>\n<li><code>mode=\"reduce-overhead\"</code> addresses launches, <code>mode=\"max-autotune\"</code> searches longer for fast kernels.</li>\n</ul>\n<p><em>Not measured by us.</em> On native Windows <code>torch.compile</code> stopped with \"Cannot find a working triton installation\". The usual way round is Linux or WSL2, which our PC does not have. So we quote no speed-up. Measure your own, against the prediction from passes.</p>\n<h3>Reading a Triton kernel</h3>\n<p>Triton is a Python-like language for kernels. The program describes what one <em>block</em> does with whole tiles of data; the compiler divides the work among threads, places data in registers or shared memory, and inserts barriers. Here is the standardisation again. We wrote it in the style of the tutorials and have not run it: for reading only.</p>\n<pre><code class=\"language-python\">@triton.jit\ndef zclip(x_ptr, y_ptr, stride, n, BLOCK: tl.constexpr):   # BLOCK = 4096, the next power of two above 3,000\n    row = tl.program_id(0)                                 # one program per date\n    cols = tl.arange(0, BLOCK)                             # a tile of column numbers\n    inside = cols &lt; n                                      # 3,000 of 4,096 positions are real\n    x = tl.load(x_ptr + row * stride + cols, mask=inside, other=0.0)\n    m = tl.sum(x, axis=0) / n\n    d = tl.where(inside, x - m, 0.0)                       # padding must not enter the variance\n    s = tl.sqrt(tl.sum(d * d, axis=0) / n)\n    z = tl.minimum(tl.maximum(d / s, -3.0), 3.0)\n    tl.store(y_ptr + row * stride + cols, z, mask=inside)\n\nzclip[(T,)](x, y, N, N, BLOCK=4096)                        # the grid: T programs</code></pre>\n<table><thead><tr><th>Triton</th><th>CUDA</th></tr></thead><tbody>\n<tr><td>program, <code>tl.program_id(0)</code></td><td>thread block, <code>blockIdx.x</code></td></tr>\n<tr><td><code>cols = tl.arange(0, BLOCK)</code></td><td>loop over <code>threadIdx.x</code> and strides; no counterpart in the text</td></tr>\n<tr><td><code>mask=inside</code></td><td><code>if (i &lt; n)</code></td></tr>\n<tr><td><code>tl.sum(x, axis=0)</code></td><td>partial sums, tree and barriers</td></tr>\n<tr><td><code>tl.constexpr</code></td><td>a compile-time constant, <code>#define</code></td></tr>\n<tr><td><code>tl.dot(a, b)</code></td><td>matrix product of tiles, on tensor cores where possible</td></tr>\n</tbody></table>\n<p>Thread numbers, <code>__shared__</code> and <code>__syncthreads()</code> are gone. So are the races inside a block. What remains is your job: which tile a program owns, whether it fits on the chip, what the mask excludes, and how many bytes are moved. When you check a generated kernel, ask these four questions. In the kernel above, the usual mistake would be to compute <code>tl.sum(d * d)</code> without the <code>tl.where</code>: each padded zero would add $m^2$.</p>\n<p>Tutorial 2 of Triton fuses a softmax in the same way and counts about the same factor of 4. Its prose still compares with a TorchScript version, although the code shown no longer uses one, and says that the kernel beats <code>torch.softmax</code>; its own table does not show that at every size. Read the numbers, not the sentence.</p>\n<h3>Decision: fuse this step by hand?</h3>\n<p>Fusion saves 1.8 ms per panel. A nightly job that standardises 200 signals saves 0.35 s: leave the five lines as they are. A search over 10,000 settings with ten panels each makes 100,000 calls and saves three minutes per run. That is worth a kernel if the search runs often, and a look at the algorithm first: standardising ten panels once, outside the loop, saves almost everything without a kernel.</p>\n<h3>Leave with</h3>\n<p>Count passes over memory: separate operations pay for every read and write, a fused kernel for the first read and the last write. That number predicts the gain before anyone compiles or writes a kernel.</p>\n<h3>Equity-QR angle</h3>\n<p>Cross-sectional pipelines (demean, scale, clip, neutralise, weight) are chains of elementwise steps and row sums, the ideal case for fusion. A regression on factors in the middle of the chain is a natural border, since every stock of the date must be seen.</p>"
    },
    {
      "id": "gpu-dl-4",
      "title": "FlashAttention",
      "minutes": 90,
      "links": [
        {
          "label": "Dao et al. (2022) — FlashAttention",
          "url": "https://arxiv.org/abs/2205.14135"
        },
        {
          "label": "Milakov & Gimelshein (2018) — Online normalizer calculation for softmax",
          "url": "https://arxiv.org/abs/1805.02867"
        },
        {
          "label": "Rabe & Staats (2021) — Self-attention Does Not Need O(n²) Memory",
          "url": "https://arxiv.org/abs/2112.05682"
        },
        {
          "label": "Triton tutorial 6: Fused Attention",
          "url": "https://triton-lang.org/main/getting-started/tutorials/06-fused-attention.html"
        },
        {
          "label": "PyTorch 2.11: scaled_dot_product_attention",
          "url": "https://docs.pytorch.org/docs/2.11/generated/torch.nn.functional.scaled_dot_product_attention.html"
        },
        {
          "label": "GPU MODE lecture 12: Flash Attention",
          "url": "https://github.com/gpu-mode/lectures"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The correction factor when the maximum rises: is it larger or smaller than 1? One of the papers prints it the wrong way round.</li><li>Three quantities are easily confused: extra memory, traffic and time. Only the first stops being quadratic.</li><li>The same algorithm written with ordinary PyTorch operations is slower than plain attention. Ask where its tiles are stored.</li><li>The backward pass needs one number per query. Find where it enters the formula.</li></ul><h3>Predict before you read</h3><ol><li>Attention over 4,096 tokens with 8 heads. How much memory do the scores and the weights take in FP32?</li><li>The sequence becomes twice as long. By which factor do time and extra memory of FlashAttention grow?</li><li>PyTorch falls back from the fused kernel to the slow one. Do you get an error, a warning or nothing?</li></ol><h3>Leave with</h3><p>Softmax can be computed block by block with the state $(m,l,o)$. So one kernel can do attention tile by tile and never write an $N\\times N$ matrix.</p><h3>Equity-QR angle</h3><p>Attention across 3,000 stocks or across years of bars is now limited by time and by the number of independent observations, not by memory. A run that suddenly needs a gigabyte more has probably fallen back to the slow backend; check the shape of the inputs and the mask.</p>"
    },
    {
      "id": "gpu-dl-5",
      "title": "FlashAttention-2 and -3",
      "minutes": 45,
      "links": [
        {
          "label": "Dao (2023) — FlashAttention-2",
          "url": "https://arxiv.org/abs/2307.08691"
        },
        {
          "label": "Shah et al. (2024) — FlashAttention-3",
          "url": "https://arxiv.org/abs/2407.08608"
        },
        {
          "label": "Zadouri et al. (2026) — FlashAttention-4",
          "url": "https://arxiv.org/abs/2603.05451"
        },
        {
          "label": "GPU MODE lecture 36: CUTLASS and FlashAttention-3",
          "url": "https://github.com/gpu-mode/lectures"
        }
      ],
      "focus": "<h3>What is left once the traffic is gone</h3>\n<p>FlashAttention removed the $N\\times N$ matrices from graphics memory. The second and third versions keep the algorithm and attack the next limits. Read them as an exercise in one habit: after each repair, ask again which resource is short.</p>\n<p>Count the work per entry of the score matrix. The two matrix products need $4d$ FLOP, on the tensor cores. The rest is one exponential plus a few comparisons, subtractions and additions, on the ordinary units. For $d=64$ that is 256 FLOP against perhaps five operations. It sounds negligible. But tensor cores are so much faster that the few are not.</p>\n<h3>Worked example: one exponential against 4d FLOP</h3>\n<p>Per clock and SM, the tensor cores of a card do $R$ FLOP in 16-bit formats, and the unit for special functions computes about 16 exponentials. If both ran one after the other, the exponentials would need the fraction</p>\n$$\\rho=\\frac{1/16}{4d/R}=\\frac R{64\\,d}$$\n<p>of the time of the matrix products.</p>\n<table><thead><tr><th>Card (generation)</th><th>$R$, 16-bit FLOP per clock and SM</th><th>$\\rho$ at $d=64$</th><th>$\\rho$ at $d=128$</th></tr></thead><tbody>\n<tr><td>RTX 3060 (consumer Ampere)</td><td>1,024</td><td>25%</td><td>12.5%</td></tr>\n<tr><td>A100 (Ampere)</td><td>2,048</td><td>50%</td><td>25%</td></tr>\n<tr><td>H100 (Hopper)</td><td>4,096</td><td>100%</td><td>50%</td></tr>\n<tr><td>B200 (Blackwell)</td><td>8,192</td><td>200%</td><td>100%</td></tr>\n</tbody></table>\n<p>The rates $R$ come from NVIDIA's GA102 white paper (512 multiply-adds), from the A100's 312 TFLOP/s, and from the FlashAttention-3 and -4 papers for Hopper and Blackwell. Those papers give 16 exponentials for Hopper and Blackwell; for the two Ampere cards it is our assumption, and on the RTX 3060 we measured 15.1. The FlashAttention-3 paper names the 50% for H100 at $d=128$.</p>\n<p>Every generation doubled the matrix units and left the exponentials alone. That is the whole story of this series of papers: a part that was free becomes the limit because its neighbour improved. FlashAttention-2 makes the same point with ordinary arithmetic. On an A100, 312 TFLOP/s for matrix products stand against 19.5 for everything else, a factor of 16. On the RTX 3060 the ratio is only 4, 1,024 against 256 per clock and SM. Advice tuned to large cards is weaker here.</p>\n<h3>Version 2: three changes</h3>\n<ul>\n<li><strong>Fewer operations outside the matrix products.</strong> The first version kept its partial output normalised, dividing and multiplying at each step. The second keeps the unscaled sum $o$ and divides once, at the end. It also stores one number per query for the backward pass, the log of the sum, in place of two.</li>\n<li><strong>Parallel along the sequence.</strong> The first version gave one thread block to each pair of batch element and head. That fills the card when there are many such pairs; the paper gives about 80 as enough for an A100 with 108 SMs. A long sequence with a small batch leaves most SMs idle. The second version swaps the loops: a block owns a tile of <em>queries</em> and walks over all keys, so a single head already provides $N/b_q$ blocks. The author credits this order to an implementation in Triton. The tiles of the previous lesson are arranged this way.</li>\n<li><strong>Work divided by queries inside a block.</strong> If each warp has some of the queries and all the keys of the tile, the warps need not exchange partial results through shared memory. The first version divided the keys, and had to.</li>\n</ul>\n<p>The paper reports about twice the speed of version 1 and up to 73% of the A100's peak in the forward pass. None of the three changes touches the mathematics.</p>\n<p>One warning for readers of the paper: §3.1.1 and line 10 of Algorithm 1 print the correction of the old sum with an inverse. The factor must be $e^{m_{\\text{old}}-m_{\\text{new}}}\\le1$, as proved in the previous lesson. FlashAttention-3 prints the same inverse in its Algorithm 1.</p>\n<h3>Lab: how expensive are small heads?</h3>\n<p><em>Question.</em> A model has width 512, split into $H$ heads of size $d=512/H$. The FLOP of the matrix products, $4N^2\\cdot512$, do not depend on the split. The number of entries, $HN^2$, does. What does the split cost?</p>\n<p><em>Prediction.</em> We measured 26.6 TFLOP/s for a large FP16 matrix product and $0.81\\cdot10^{12}$ exponentials per second. Per entry that is $0.15\\,d$ ps for the products and 1.2 ps for the exponential. The first line gives 9.6 ps at $d=64$, 19.2 at 128, 2.4 at 16.</p>\n<pre><code class=\"language-python\">import torch, time, torch.nn.functional as F\nfrom torch.nn.attention import sdpa_kernel, SDPBackend as B\nsync = torch.cuda.synchronize; N = 4096\ndef best(f, reps=15):\n    f(); f(); t = 9.\n    for _ in range(reps):\n        sync(); t0 = time.perf_counter(); f(); sync(); t = min(t, time.perf_counter() - t0)\n    return t\nfor name, b in ((\"efficient\", B.EFFICIENT_ATTENTION), (\"cuDNN\", B.CUDNN_ATTENTION)):\n    for H, d in ((32, 16), (16, 32), (8, 64), (4, 128), (2, 256)):\n        if name == \"cuDNN\" and d &gt; 128: continue             # refused this size on our card\n        q, k, v = (torch.randn(1, H, N, d, device=\"cuda\", dtype=torch.float16) for _ in range(3))\n        with torch.no_grad(), sdpa_kernel(b): t = best(lambda: F.scaled_dot_product_attention(q, k, v))\n        print(f\"{name:10s} H={H:2d} d={d:3d}  {t * 1e3:5.2f} ms  {t / (H * N * N) * 1e12:5.1f} ps per entry\")</code></pre>\n<table><thead><tr><th>$H\\times d$</th><th>Products + exponential, ps per entry</th><th>cuDNN, ps</th><th>cuDNN, ms</th><th>Memory-efficient, ps</th><th>ms</th></tr></thead><tbody>\n<tr><td>32 × 16</td><td>3.6</td><td>11.2 to 11.4</td><td>6.02 to 6.11</td><td>10.1 to 10.9</td><td>5.43 to 5.83</td></tr>\n<tr><td>16 × 32</td><td>6.0</td><td>11.6 to 11.7</td><td>3.10 to 3.15</td><td>10.4 to 11.2</td><td>2.79 to 3.00</td></tr>\n<tr><td>8 × 64</td><td>10.9</td><td>11.6 to 11.9</td><td>1.56 to 1.59</td><td>13.1 to 14.1</td><td>1.76 to 1.89</td></tr>\n<tr><td>4 × 128</td><td>20.5</td><td>22.9 to 23.3</td><td>1.54 to 1.57</td><td>35.1 to 37.6</td><td>2.36 to 2.52</td></tr>\n<tr><td>2 × 256</td><td>39.7</td><td>no kernel</td><td></td><td>83.1 to 89.9</td><td>2.79 to 3.02</td></tr>\n</tbody></table>\n<p>FP16, $N=4{,}096$, best of 15, six runs on two occasions. The memory-efficient kernel moved by up to 7% between runs, the cuDNN kernel by 2%.</p>\n<p><em>Reading.</em> From $d=64$ on, the cuDNN kernel follows the simple sum within 6 to 14%, and the split does not matter: 1.6 ms for both. Below that an entry costs about 11 ps whatever $d$ is. That floor is far above the 3.6 ps of our model, so the exponential alone does not explain it. Candidates are the other per-entry work, conversions between formats and traffic between shared memory and registers. We have not separated them. The effect for the user is clear without the cause: <strong>32 heads of 16 took 3.8 to 3.9 times as long as 8 heads of 64, with the same FLOP</strong>. The other kernel is much slower than its matrix products at $d=128$ and 256. We do not know why, either. Its time per entry barely changes from $d=16$ to 32, although the bytes of $K$ and $V$ double, so memory bandwidth is not its limit there.</p>\n<p>A second check concerns the loop order. With a single head and one sequence of 4,096, the two kernels took 0.32 to 0.37 ms, 1.5 to 1.7 times one eighth of the time for 8 heads. A kernel with one block per head would have used 1 of 28 SMs and taken far longer. So both are parallel along the sequence, as in version 2.</p>\n<h3>Version 3, lightly</h3>\n<p>FlashAttention-3 is written for Hopper cards, whose tensor cores and copy engine work asynchronously. It does not run on compute capability 8.6. Three ideas are worth knowing.</p>\n<ul>\n<li><strong>Warps with different jobs.</strong> Some warps only fetch tiles into shared memory, others only multiply. Loading and computing overlap.</li>\n<li><strong>Hide the exponentials.</strong> Two groups of warps take turns: while one computes a softmax, the other keeps the tensor cores busy. When $\\rho\\le1$ the softmax can then disappear behind the products. The paper reports a rise from 570 to between 620 and 640 TFLOP/s from this step.</li>\n<li><strong>FP8.</strong> Eight-bit products double the rate again, with measures to limit the error.</li>\n</ul>\n<p>The reported gain over version 2 is a factor of 1.5 to 2.0 in the forward pass. For $\\rho\\gt1$ no scheduling helps, since the exponential itself is the limit. The fourth version, for Blackwell, therefore moves part of the exponentials, 10 to 25% of each row, to a polynomial on the multiply-add units, and leaves the rest to the hardware exponential.</p>\n<h3>Decision: which heads, which backend?</h3>\n<p>You train a model of width 512 on sequences of 4,096 bars, on one RTX 3060. Take heads of 64 or more: 16 per head would cost 3.7 to 4.5 ms more per layer and pass. Leave the backend to PyTorch, but check that it is a fused one. Do not install a faster FlashAttention for this card: at $d=64$ the library is within a tenth of what its matrix unit and exponentials allow, by our count. If the model learns better with many small heads, that is a reason to pay. The point is to know the price.</p>\n<h3>Leave with</h3>\n<p>Speeding up the main part turns the remainder into the limit. Compute $\\rho=R/(64d)$ for your card and head size before you believe that attention is \"just matrix multiplication\".</p>\n<h3>Equity-QR angle</h3>\n<p>The same count applies to your own kernels: when the matrix product of a risk model moves to the tensor cores, look next at the logarithms, exponentials and divisions around it. A paper's speed-up belongs to the paper's card. Repeat the division with the rates of yours.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Launch queue",
      "formula": "E_n=\\max_{j}\\Big(\\sum_{i\\le j}\\lambda_i+\\sum_{i\\ge j}\\tau_i\\Big)",
      "note": "Launch times λ, kernel times τ, no waits, one kernel at a time."
    },
    {
      "term": "Long loop, per step",
      "formula": "\\max(\\Lambda,T)",
      "note": "Λ = all launches of a step, T = all kernels. With a wait per step: between this and Λ + T."
    },
    {
      "term": "Elements that outlast a launch",
      "formula": "n=\\lambda B/8",
      "note": "Read and write in float32. λ = 30 µs, B = 330 GB/s: 1.24 million."
    },
    {
      "term": "Linear layer, training",
      "formula": "6Bab\\ \\text{FLOP}",
      "note": "Batch B, a inputs, b outputs. 2Bab forward, 4Bab backward (weights and input)."
    },
    {
      "term": "Saved per transformer block",
      "formula": "64d\\ \\text{B (FP32)},\\quad36d\\ \\text{B (autocast)}",
      "note": "Per token, fused attention, feed-forward width 4d. 16 vectors; two stay FP32."
    },
    {
      "term": "Model part with Adam",
      "formula": "16\\ \\text{bytes per weight}",
      "note": "Weight 4, two averages 8, gradient 4, all in FP32."
    },
    {
      "term": "Lost update",
      "formula": "|\\Delta|\\le2^{-(p+1)}|w|\\Rightarrow\\mathrm{fl}(w+\\Delta)=w",
      "note": "p = 24 (FP32), 11 (FP16), 8 (BF16)."
    },
    {
      "term": "FP16 range",
      "formula": "2^{-24},\\ 2^{-14},\\ 65504",
      "note": "Smallest positive, smallest normal, largest."
    },
    {
      "term": "Loss scaling",
      "formula": "\\nabla(S\\mathcal L)=S\\,\\nabla\\mathcal L",
      "note": "Exact for S = 2^s while all numbers stay in the normal range. Unscale before clipping."
    },
    {
      "term": "Checkpointing",
      "formula": "k+n/k\\ \\ge\\ 2\\sqrt n",
      "note": "k segments, n equal layers; one extra forward pass for every k."
    },
    {
      "term": "Time with checkpointing",
      "formula": "\\frac{2f+b}{f+b}",
      "note": "f forward, b backward. 4/3 if b = 2f; measured 1.37 with b = 1.74f."
    },
    {
      "term": "Fusion of m elementwise steps",
      "formula": "8m\\ \\to\\ 8\\ \\text{bytes per element}",
      "note": "Float32, one input, intermediates not needed elsewhere."
    },
    {
      "term": "Online softmax",
      "formula": "m'=\\max(m,\\max_Bs),\\ \\ l'=e^{m-m'}l+\\sum_Be^{s-m'}",
      "note": "Same factor for o. Result o/l; the factor is at most 1."
    },
    {
      "term": "Tiled attention, traffic",
      "formula": "2dN^2/b_q\\ \\text{against}\\ 4N^2",
      "note": "Numbers per head, leading terms. Ratio 2b_q/d."
    },
    {
      "term": "Attention arithmetic",
      "formula": "4N^2dH\\ \\text{FLOP}",
      "note": "Unchanged by FlashAttention: time stays quadratic."
    },
    {
      "term": "Gradient at the scores",
      "formula": "D_{ij}=p_{ij}\\,g_i\\cdot(v_j-o_i)",
      "note": "p is recomputed from q·k and the stored log-sum."
    },
    {
      "term": "Exponentials against products",
      "formula": "\\rho=R/(64d)",
      "note": "R: 16-bit matrix FLOP per clock and SM; 16 exponentials per clock and SM."
    }
  ],
  "flashcards": [
    {
      "q": "Doubling the batch makes a step 8% slower. Which regime, and what helps?",
      "a": "Overhead. More work per launch, fewer launches, no waits. BF16 or a faster card does not help."
    },
    {
      "q": "Why did removing <code>.item()</code> save nothing at batch 1,024 and a seventh of the step at 2,048?",
      "a": "A wait destroys the overlap of CPU and GPU. Far from $\\Lambda=T$ there is little overlap to lose; near it there is most."
    },
    {
      "q": "What does the utilisation in <code>nvidia-smi</code> measure?",
      "a": "The share of time in which at least one kernel was running. It says nothing about how much of the chip was used."
    },
    {
      "q": "How do you tell bandwidth from compute on a busy card?",
      "a": "Per operation: bytes over time against 330 GB/s, FLOP over time against the matrix rate."
    },
    {
      "q": "Name the four items in the memory of a training step.",
      "a": "Weights, optimiser state, gradients, saved activations. The last usually dominates."
    },
    {
      "q": "Why does an addition save no activation, and GELU does?",
      "a": "The gradient of an addition is a copy of the incoming gradient. The derivative of GELU depends on its input."
    },
    {
      "q": "Which failure do FP16 and BF16 share, and which has FP16 alone?",
      "a": "Shared: small updates are rounded away, so weights stay in FP32. FP16 alone: gradients underflow, so the loss is scaled."
    },
    {
      "q": "Why may loss scaling with a power of two be called exact?",
      "a": "In the normal range such a factor changes only exponents, and rounding looks only at the significand. Each step of the backward pass is linear in the gradient."
    },
    {
      "q": "Where does <code>unscale_</code> go, and why?",
      "a": "After <code>backward()</code> and before clipping. Clipping is not linear, so it needs the true size of the gradients."
    },
    {
      "q": "Checkpointing with 8 or 32 segments for 64 layers: which costs more time?",
      "a": "Neither: one extra forward pass in both cases. Memory differs: 16 against 34 activations."
    },
    {
      "q": "Why checkpoint a transformer per block and not every √L blocks?",
      "a": "The boundary holds one vector per token and the block 16. The assumption of equal activations fails."
    },
    {
      "q": "What does fusion repair, and what not?",
      "a": "Overhead (fewer launches) and bandwidth (fewer passes over memory). Not a step dominated by large matrix products."
    },
    {
      "q": "What is a graph break?",
      "a": "A place where TorchDynamo cannot capture the Python code. The graph ends, Python runs, a new graph starts. Nothing is fused across it."
    },
    {
      "q": "Online softmax: the maximum rises from 2 to 5. What happens to the old sums?",
      "a": "They are multiplied by $e^{2-5}=e^{-3}$."
    },
    {
      "q": "Does FlashAttention make attention linear in the length?",
      "a": "Extra memory: yes, or none. Traffic and time remain quadratic."
    },
    {
      "q": "Why is tiled attention from separate PyTorch operations slow?",
      "a": "Thousands of launches, and each tile of scores still goes to graphics memory between two operations."
    },
    {
      "q": "What did FlashAttention-2 change?",
      "a": "Fewer operations outside matrix products, blocks parallel over tiles of queries, and warps that divide the queries. The mathematics is the same."
    }
  ],
  "projects": [
    {
      "id": "gpu-dl-p1",
      "title": "Find the regime of a training loop, and prove it",
      "level": "core",
      "hours": "5–8",
      "goal": "Take a training loop of your own, or the slow loop of the first lesson, and say with evidence which regime each part is in. Then repair it one change at a time, with a prediction written down before each run.",
      "data": "Your own model and panel, or the simulated panel of 2,520 dates × 3,000 stocks with the 60-day network.",
      "steps": [
        "Measure the wall time per step without the profiler, after a warm-up and with a wait at the end. Repeat on two occasions.",
        "Doubling test: batches 256 to 65,536. Plot time per step on logarithmic axes and mark where it starts to grow in proportion.",
        "Profile ten steps. Sum kernels and copies, excluding the spans of record_function. Compute Λ and T.",
        "Predict the time of each batch size from max(Λ, T), with Λ from one batch only.",
        "Rank the ten longest operations on the largest batch. For each give FLOP or bytes, the bound and the share reached.",
        "Choose three repairs. For each write the expected step time first, then measure."
      ],
      "deliverables": [
        "A script that prints the table: batch, wall time, GPU work, launches, prediction.",
        "The ranking of operations with bounds.",
        "One page on the three repairs: expected, measured, why different."
      ],
      "acceptance": [
        "At the largest batch GPU work divided by wall time lies between 0.97 and 1.02. (Ours: 0.99 to 1.00.) If it is above, spans were counted as kernels.",
        "For the batches on both sides of the bend the prediction max(Λ, T) is within 15% of the measured time. (Ours: 1.4 against 1.5 ms at 2,048, and 2.8 against 2.8 ms at 4,096.)",
        "Each elementwise operation on large arrays is within 10% of bytes over the measured memory rate. (Ours: within 7%.)",
        "At least one repair is shown to have no effect, with the reason.",
        "A repeated run is reported; the overhead-bound rows may move by a quarter or more, the GPU-bound ones by no more than 2%."
      ],
      "extensions": [
        "Train eight seeds side by side with torch.func and compare the time per model with eight separate runs.",
        "Record a trace and mark the critical path of the launch-queue theorem in it."
      ]
    },
    {
      "id": "gpu-dl-p2",
      "title": "Will it fit? A memory calculator for a panel transformer",
      "level": "core",
      "hours": "6–10",
      "goal": "Write a function that predicts the memory of a training step from the width, the number of blocks, the number of tokens, the precision and the checkpointing, without running the model. Test it on shapes that you did not use while writing it, and then use it to choose a batch size.",
      "data": "None; random inputs. The model of the lesson, or your own.",
      "steps": [
        "List the saved tensors of each operation. torch.autograd.graph.saved_tensors_hooks shows what is saved, if you are unsure.",
        "Write the counts for FP32 and BF16, each with and without a checkpoint per block. Include the FP32 inputs of layer normalisation and autocast's cached weight copies.",
        "Predict activations and peak for four shapes. Only then run them.",
        "Explain the difference between predicted and measured peak by at least two named items.",
        "Invert the function: largest batch below 8 GB for a cross-section of 3,000 stocks. Test that batch and one 25% larger with torch.cuda.set_per_process_memory_fraction."
      ],
      "deliverables": [
        "The calculator, at most 40 lines.",
        "A table for four shapes and four variants: predicted, measured, ratio."
      ],
      "acceptance": [
        "Activations after the forward pass: within 5% in all 16 cases. (Ours: within 3.1%, for d from 128 to 512, 3 to 8 blocks and 8,192 to 50,000 tokens.)",
        "Peak: the sum of weights, Adam state, gradients, activations and one recomputed block is below the measured peak by at most 20%. (Ours: 4 to 10% without and 7 to 16% with checkpoints.)",
        "The write-up says why the sum is low, and in which phase the peak occurs.",
        "The step with a checkpoint per block takes 15 to 35% longer than without. (Ours: 23 to 27%.)"
      ],
      "extensions": [
        "Add gradient accumulation to the calculator and compare its time with checkpointing at equal memory.",
        "Checkpoint pairs of blocks. Predict first whether that saves memory."
      ]
    },
    {
      "id": "gpu-dl-p3",
      "title": "FlashAttention with its own backward pass",
      "level": "replication",
      "hours": "8–14",
      "goal": "Replicate the central claims of the paper on one consumer card: exactness, linear extra memory in training, quadratic time, and the gain from a causal mask. Write forward and backward pass as a torch.autograd.Function in tiles, and compare with PyTorch's backends.",
      "data": "Random inputs. Optionally the hidden states of a small model you have trained.",
      "paper": {
        "label": "Dao et al. (2022) — FlashAttention",
        "url": "https://arxiv.org/abs/2205.14135"
      },
      "steps": [
        "Forward pass in tiles of queries and keys with the state (m, l, o). Keep Q, K, V, O and the log of the sum.",
        "Backward pass in tiles from the third theorem of the lesson. Recompute P; never store it.",
        "Compare O and the three gradients with autograd on plain attention in FP64.",
        "Measure memory kept after the forward pass and the peak for N = 1,024 to 8,192, and fit the slope on logarithmic axes.",
        "Run the fused backends of PyTorch at the same sizes, plain and causal, forward and backward.",
        "Remove the correction factor and use its inverse. Record how a test on constant scores and one on random scores react."
      ],
      "deliverables": [
        "The function, at most 60 lines, each line annotated with the formula it implements.",
        "Two plots: memory and time against N, own version, math backend and one fused backend.",
        "A table of the paper's claims: confirmed, not confirmed, not testable here."
      ],
      "acceptance": [
        "Output and gradients agree with plain attention in FP64 to a relative difference below 1e-12. (Ours: 1.6e-15 to 1.7e-15 with tiles of 256.)",
        "The memory kept for the backward pass, beyond inputs and output, is 4 bytes per query and head. (Ours: 0.125 MB at N = 4,096 with 8 heads, against 512 MB.)",
        "The peak of a training step grows by less than a factor of 2 per doubling of N, and that of plain attention by 3.9 to 4.1. (Ours: 40 and 72 MB at 4,096 and 8,192, against 2,064 and 8,224 MB.)",
        "A fused backend is 1.6 to 1.9 times faster with a causal mask, forward and backward together. (Ours: 1.7 and 1.8.)",
        "The write-up states that the own version is slower than plain attention at tiles of 256, and why."
      ],
      "extensions": [
        "Add the block-sparse variant: skip tiles by a given pattern. Which patterns make sense for a cross-section grouped by industry?",
        "Replace the maximum rule by the conditional rescaling of FlashAttention-4 and count how often it triggers on real hidden states."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The mechanisms of this module are stable; the limits keep moving. Matrix units double with each generation and exponentials do not, so kernels are redesigned around softmax. At the same time several groups examine what fused kernels do to gradients in 16 bits, a question that was long considered closed. The papers below were opened in December 2026; all but the first are recent preprints whose results we have not reproduced.",
    "threads": [
      {
        "title": "When the exponential is the bottleneck",
        "why": "On Blackwell the matrix units do 8,192 FLOP per clock and SM against 16 exponentials. FlashAttention-4 computes 10 to 25% of the exponentials of each row with a polynomial on the multiply-add units and rescales the online softmax only when the maximum has risen by more than a threshold. It reports up to 1,613 TFLOP/s on a B200 in BF16. A later preprint builds a similar pipeline in Triton's low-level dialect with a fixed shift and reports 7.3% more throughput on average over the paper's own grid.",
        "refs": [
          {
            "label": "Zadouri et al. (2026) — FlashAttention-4",
            "url": "https://arxiv.org/abs/2603.05451"
          },
          {
            "label": "Stashuk, Yu & Shah (2026) — Efficient FlashAttention on Blackwell via Fixed-Shift Softmax and Persistent Scheduling",
            "url": "https://arxiv.org/abs/2610.02229"
          }
        ]
      },
      {
        "title": "Are the gradients of fused attention good enough?",
        "why": "Chen et al. (September 2026) report a run of a 450M-parameter model with FlashAttention-3 in BF16 that was healthy for 25 billion tokens and then saw its gradient norm grow a thousandfold. They trace part of it to a sum that must be zero: the score gradients of a row. Rounding breaks it. Wang et al. (December 2026) find that using the slower math backend in the last three layers beat both pure choices in equal time on one model, and did not on another.",
        "refs": [
          {
            "label": "Chen et al. (2026) — Broken Symmetry in BF16 Attention",
            "url": "https://arxiv.org/abs/2609.34272"
          },
          {
            "label": "Wang et al. (2026) — Slower Where It Counts: Layer-Selective FlashAttention Under a Fixed Time Budget",
            "url": "https://arxiv.org/abs/2612.44163"
          }
        ]
      },
      {
        "title": "Skip the exponentials that do not matter",
        "why": "SFFS (December 2026) sets weights to zero when a score lies far below the running maximum of its row, and evaluates the rest in FP8. The authors report a mean loss of 0.72 percentage points on three benchmarks, in emulation. This gives up exactness, which was the first promise of FlashAttention.",
        "refs": [
          {
            "label": "Dong et al. (2026) — SFFS: Sparse FlashAttention with FP8 Softmax",
            "url": "https://arxiv.org/abs/2612.36450"
          }
        ]
      },
      {
        "title": "The same trick outside attention",
        "why": "In a Gaussian mixture the responsibilities form an N × K matrix, normalised by a softmax over components, used once and discarded. Turbo-GMM (November 2026) computes the EM statistics in one fused sweep without storing it and reports a median factor of 2.15 over an earlier fused version on an A100. Mixtures for regimes and clusters of stocks have this structure.",
        "refs": [
          {
            "label": "Abbas et al. (2026) — Turbo-GMM: FlashAttention-Inspired GPU-Accelerated Gaussian Mixture Model",
            "url": "https://arxiv.org/abs/2611.02449"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which cheap statistic, computed during training, tells in time that 16-bit attention gradients have become unreliable?",
      "Can a compiler find the online form of a normalisation by itself, or will each such kernel be designed by hand?",
      "How should a benchmark of attention kernels be reported so that the result on a small card can be predicted from the result on a large one?"
    ],
    "brainstorm": [
      "List the N × N or N × K arrays in your research code that are written once and read once. Which of them can be folded into a reduction?",
      "Which steps of your pipeline couple all stocks of a date, and therefore cannot be split into smaller batches? What do they cost in memory?",
      "You can train 20 times as many models per night as before. What changes in your rules for selecting one?",
      "Take one model of yours and compute how large its updates are relative to its weights, per layer. Would it survive without a master copy?"
    ]
  }
});
