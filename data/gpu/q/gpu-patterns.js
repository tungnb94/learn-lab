LAB.extend("gpu-patterns", {
  "questions": [
    {
      "id": "gpu-patterns-q1",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>An assistant computes the raw moments of $2^{26}$ float32 returns in CuPy with</p><pre><code class=\"language-python\">m1, m2, m3 = r.sum(), (r*r).sum(), (r*r*r).sum()</code></pre><p>One pass over the data takes 0.80 ms on the card of this module.</p><ol><li>Count the passes and predict the time.</li><li>Predict the time of one kernel that computes all three sums, and say what it needs beyond <code>tile_sum</code>.</li><li>From these three sums one gets variance and skewness. When is that accurate in float32, and what would you change for prices?</li></ol>",
      "whyItMatters": "Five innocent library calls can hide a factor of ten, and the reason is countable before any profile.",
      "hints": [
        "CuPy evaluates one operation at a time and writes every intermediate array.",
        "r*r reads the same array twice. Does that cost two reads?",
        "The final formula subtracts numbers of similar size if the mean is large."
      ],
      "keyPoints": [
        "Sums: 1 read each, 3 passes. $r\\cdot r$: one read (the same data twice) and one write, 2 passes, done once for $m_2$ and once more for $m_3$. The second product reads two arrays and writes one, 3 passes. Together $3+2+2+3=10$ passes, 8.0 ms. We measured 8.05.",
        "One kernel reads once: 0.80 ms. We measured 0.82. Three accumulators per thread, three shuffles per round, three outputs per block. The arithmetic stays hidden behind the memory.",
        "The state is $(\\sum x,\\sum x^2,\\sum x^3,n)$, combined by addition. The tree keeps the sums accurate.",
        "The central moments follow by subtraction, with an amplification of about $1+\\mu^2/\\sigma^2$ for the variance. Harmless for daily returns, ruinous for prices. Subtract a constant near the mean first, in the same pass."
      ],
      "followUps": [
        "Which further statistics could the same pass deliver for free?",
        "How would you make the library version cheaper without writing a kernel?"
      ],
      "source": {
        "label": "Higham (1993), §2–§3",
        "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-patterns-q2",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A colleague found that a float32 <code>cumsum</code> on the GPU changes from run to run. His fix: “We scan in float64 and round the result to float32. The noise is now nine digits below the last one we keep, so the output is reproducible.” Twenty test runs agree in every bit.</p><ol><li>Is the argument right? Estimate the chance that one output changes, and then the chance for 16.8 million outputs.</li><li>Why did the test not settle the matter?</li><li>What would you accept as a fix, and what does each option cost?</li></ol>",
      "whyItMatters": "Rounding away noise is a common repair for non-determinism. It makes failures rare, and rare failures are the hardest to find.",
      "hints": [
        "When does a tiny change before rounding alter the rounded value?",
        "The chance per element is roughly the size of the noise divided by the spacing of the float32 numbers.",
        "How many outputs does one run have?"
      ],
      "keyPoints": [
        "The rounding boundary is the point. If the float64 value lies within the noise of the midpoint between two float32 numbers, the two runs round to different neighbours.",
        "Noise of relative size $10^{-15}$ against a float32 spacing of about $10^{-7}$ gives a chance of the order $10^{-8}$ per output. Times $1.7\\cdot10^7$ outputs: of the order 0.1 per run. Rare, not impossible. And this is too kind. The noise is absolute, set by partial sums of the order $10^3$ (median difference between two runs $5\\cdot10^{-13}$), while the float32 spacing shrinks with the output. Where the cumulative sum passes near zero the spacing falls below the noise. Adding $|\\text{difference}|/\\text{spacing}$ over all outputs of two runs gave between 0.01 and 1.7 expected changes, most of it from outputs below 1 in size.",
        "We ran it: $2^{24}$ normal numbers, 60 repetitions against the first result. In three sessions 18, all 60 and 15 of them differed, each time in one or two of the 16.8 million float32 outputs. The last session recorded every value and explains the spread. Four positions were unstable, each between two neighbouring float32 numbers, with 58:3, 60:1, 49:12 and 58:3 runs on the two sides; three of the four lay where the sum was between $10^{-5}$ and $10^{-4}$ in size. If the first run holds the rare value of one position, every later run differs from it. Count against the most frequent value, not against the first run.",
        "Twenty equal runs are weak evidence for an event of probability 0.1 or below, and none for other data or another load on the card.",
        "Real fixes: a scan with a fixed pattern (reduce-then-scan, 3 passes in place of 2; identical bits in our lab); a library option that promises it; integers, for example prices in ticks, whose sums are exact; or a test with a tolerance in place of equality, if nobody needs the bits."
      ],
      "followUps": [
        "Would sorting out the outputs near a midpoint help?",
        "Which of your own checks compare hashes of float arrays?"
      ],
      "source": {
        "label": "CUB documentation, Determinism (defaults per algorithm)",
        "url": "https://nvidia.github.io/cccl/unstable/cub/determinism.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-patterns-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“A maximum does not round, so its parallel reduction gives the same answer for every order and every bracket.” The kernel uses</p><pre><code>float m(float a, float b) { return a &gt; b ? a : b; }</code></pre><ol><li>Find three float inputs for which two ways of bracketing give different results.</li><li>Which law fails? Does commutativity fail as well?</li><li>Give two repairs with different meanings and say which one you want for a panel with missing prices.</li></ol>",
      "whyItMatters": "Real panels contain NaN. This kernel passes every test on clean data and then returns a maximum that depends on the block size.",
      "hints": [
        "Every comparison with NaN is false.",
        "What does m(1, NaN) return, and m(NaN, 1)?",
        "Put the NaN in the middle."
      ],
      "keyPoints": [
        "Take $1,\\text{NaN},0$. Left first: $m(1,\\text{NaN})=\\text{NaN}$, because $1\\gt\\text{NaN}$ is false; then $m(\\text{NaN},0)=0$. Right first: $m(\\text{NaN},0)=0$, then $m(1,0)=1$. Results 0 and 1.",
        "Associativity fails, so the operation is not a legal reduction. Commutativity fails too: $m(1,\\text{NaN})=\\text{NaN}$ and $m(\\text{NaN},1)=1$.",
        "Repair 1: ignore NaN, as <code>fmaxf</code> does; NaN acts as the identity. Associative and commutative. Repair 2: propagate NaN, if either is NaN return NaN. Also associative and commutative.",
        "Repair 1 answers “the highest known price”. It should come with a count of valid values. Repair 2 answers “was everything known?”. Mixing the two in one pipeline is the usual bug.",
        "A test for legality: random triples from a set with NaN, both infinities and both zeros, checked for both brackets."
      ],
      "followUps": [
        "Is the smallest index at which the maximum is attained a legal reduction? What must the tie rule be?",
        "What does your library's max do with NaN?"
      ],
      "source": {
        "label": "Blelloch (1990), §1.1: scan and reduce need an associative operator",
        "url": "https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-patterns-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>A rolling sum with window $w$ over $T$ dates and $N$ series is cut into segments of $L$ dates, one thread per series and segment. A step of a thread takes $\\ell=0.35$ µs as long as the card is not full. One pass over the panel takes $M$; for $T=2520$, $N=3000$ it is 0.0905 ms. The card holds $P=43{,}008$ threads.</p><ol><li>Write the time as the larger of a latency term and a traffic term.</li><li>For $w=250$ find the largest $L$ at which traffic still decides, and the smallest at which all threads fit.</li><li>We measured 0.51, 0.39, 0.29 and 0.35 ms for $L=63,126,252,504$. What does the model get right, and where does it fail?</li></ol>",
      "whyItMatters": "The segment length is a free parameter of every kernel with a halo. A two-line model finds its range and saves a grid search.",
      "hints": [
        "A thread makes w + L steps. The traffic is three passes plus the halo.",
        "Setting the two terms equal gives a quadratic equation in L.",
        "If more threads are launched than fit, they run in several rounds."
      ],
      "keyPoints": [
        "Latency: $(L+w)\\,\\ell$ while $N\\lceil T/L\\rceil\\le P$. Traffic: $(3+w/L)\\,M$. Time $\\approx$ the larger one.",
        "Equality: $(L+250)\\cdot0.35=(3+250/L)\\cdot90.5$ in µs, so $L^2-525.7L-64{,}643=0$ and $L\\approx629$. Below that, traffic decides.",
        "All threads fit if $\\lceil2520/L\\rceil\\le14$, that is $L\\ge180$. So the model recommends the range 180 to 629, and within it the longest, because the halo $w/L$ falls.",
        "Predicted by traffic alone: 0.63, 0.45, 0.36, 0.32 ms. The order of size is right and short segments are correctly rejected.",
        "It fails at the optimum: 252 beats 504 although it reads more. The likely reason is that neighbouring segments read the same rows at the same time and share them in the L2 cache, so the halo is cheaper than counted, while at 504 the latency term, 0.26 ms, is close to the traffic and the two do not overlap perfectly. Both reasons would need a test."
      ],
      "followUps": [
        "Repeat the model for minute bars, T = 50,400 and N = 500. Which term changes most?",
        "How does the choice change if accuracy counts as well as time?"
      ],
      "source": {
        "label": "GPU Gems 3, §39.3.2 (windows from sums)",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-patterns-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Every evening a job computes for 1,500 stocks and one year of minute bars ($T=60{,}000$, float32: price, volume): 20 rolling windows of mean and volatility of returns, a rolling high of the price, an EWMA of volume, and the cross-sectional rank of each at every minute. A parameter search repeats it 200 times with other windows. The results feed a signal that is compared between two dates by hash.</p><p>Design the computation: the layout, the kernels, what is computed once, the precision, the segment length, and what the hash comparison requires. Predict the time of one repetition.</p>",
      "whyItMatters": "This is a normal research job. Its speed is decided by the number of passes and by one sort, not by clever kernels.",
      "hints": [
        "One field is 60,000 × 1,500 × 4 bytes. How long is a pass?",
        "Which windows can share one pass?",
        "Scale the rank time of the lesson by the number of elements, per ranked field."
      ],
      "keyPoints": [
        "Size: $9\\cdot10^7$ values, 0.36 GB per field, one pass 1.08 ms. Several fields fit on the card at once; all outputs of 20 windows (40 fields, 14 GB) do not fit on 12 GB. Ranking and reducing must follow each window directly.",
        "Layout by date, so that warps run along stocks for the windows and rows are contiguous for the ranks.",
        "Returns once. Rolling mean and volatility in one kernel, restarted running sums, one thread per stock and segment: with 1,500 stocks and $L\\approx2000$ there are 45,000 threads, about as many as the card holds. Several windows in one launch share the read of the newest value.",
        "Rolling high by two scans; it does not depend on the window. EWMA by a loop over time per stock and segment with a halo of 8.3 spans.",
        "Ranks dominate: about 12 times the elements of the lesson's panel at half the row length, some 25–35 ms per ranked field and window by scaling 2.5 ms. (Run afterwards at the real size, 60,000 × 1,500: 27 ms for <code>torch.argsort</code> and the scatter, with 1.8 GB in use at the peak. The other times of this answer are scaled, not run.) With 40 rolling fields that is over a second per repetition, against some 0.1 s for the 20 windows at 4 to 5 passes each. Rank only what the signal uses.",
        "Hash: fixed-pattern sums only (no float atomics, no single-pass float scans), a stable sort or average ranks for ties, the same GPU model and library versions, and defined values for NaN. Otherwise compare with a tolerance."
      ],
      "followUps": [
        "Which part would you compute only once for all 200 repetitions?",
        "What changes if volume must be accurate to the share?"
      ],
      "source": {
        "label": "Original",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "gpu-patterns-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The EWMA is $y_t=\\lambda y_{t-1}+(1-\\lambda)x_t$. State space layers such as S5 (Smith, Warrington and Linderman, 2022) use a vector recurrence $h_t=\\Lambda h_{t-1}+Bx_t$ with a diagonal matrix $\\Lambda$ and, according to the abstract, train with parallel scans.</p><ol><li>Write the recurrence as a scan. What does one element carry, and what does one join cost for a state of size $H$, diagonal and full?</li><li>Compare depth and work with those of a plain RNN over $T$ steps, and with a GRU. Why can the GRU not be treated in the same way?</li><li>In what sense is a bank of EWMAs with different spans such a layer without training?</li></ol>",
      "whyItMatters": "The same associativity that speeds up an EWMA decides which sequence models can be trained in parallel along time.",
      "hints": [
        "Compose two maps h ↦ Ah + b.",
        "What is the composition of two maps that contain a tanh or a gate depending on h? Does it have a description of fixed size?",
        "For a bank, Λ holds the decay rates."
      ],
      "keyPoints": [
        "Elements are pairs $(A,b)$ with $(A_1,b_1)\\circ(A_2,b_2)=(A_2A_1,\\,A_2b_1+b_2)$. Diagonal: about $3H$ operations per join. Full: a matrix product, of the order $H^3$.",
        "Sequential: depth $T$, work of the order $T\\cdot H$ (diagonal). Scan: depth of the order $\\log T$, work within a constant factor. A full matrix raises the work by a factor of the order $H$ over the loop's $TH^2$, which is why the diagonal form matters.",
        "For a GRU the step is a nonlinear function of $h$. Composition is still associative, but the composed function has no description of fixed size, so nothing cheap can be stored in the tree. Associativity alone is not enough; the state must stay small.",
        "A bank of EWMAs is $\\Lambda=\\mathrm{diag}(\\lambda_1,\\dots,\\lambda_H)$, $B_i=1-\\lambda_i$, with fixed real entries. S5 learns the entries and adds nonlinear layers between such recurrences.",
        "At inference, one step at a time, the loop is best. The scan pays in training, where the whole sequence is known."
      ],
      "followUps": [
        "Where does a Kalman filter stand: linear in the state, but with a gain that changes? See the refs in the frontier section.",
        "How would missing observations enter the pair (A, b)?"
      ],
      "source": {
        "label": "Smith, Warrington & Linderman (2022) — Simplified State Space Layers for Sequence Modeling",
        "url": "https://arxiv.org/abs/2208.04933",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-patterns-q7",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Should a research platform demand bit-identical results from its GPU code? NVIDIA offers the option: for sums of floats the strictest level costs 20–30% more time at large sizes on an H200, by its own measurement. For scans the default is no guarantee at all.</p><ol><li>What do you gain from identical bits that a tolerance does not give?</li><li>What do identical bits <em>not</em> tell you?</li><li>Take a position for three places: unit tests, a parameter search, a report to an investor.</li></ol>",
      "whyItMatters": "The choice has to be made once per platform. Made too late, it means searching for a bug that is only rounding, or missing a bug that was taken for rounding.",
      "hints": [
        "Think of the time needed to find out why two runs differ.",
        "A wrong algorithm can be perfectly reproducible.",
        "What does an argmax do with near ties?"
      ],
      "keyPoints": [
        "For: a difference is then always a change of code, data or environment. Debugging becomes a comparison, caches can be keyed by hash, and a search that breaks near ties by argmax returns the same winner.",
        "Against: identical bits say nothing about accuracy. A loop that stops at $2^{24}$ is reproducible. A reproducible number with an error of $10^{-3}$ is worse than a varying one with $10^{-7}$.",
        "The variation carries information: if two valid orders of summation differ in a digit you report, that digit was never known.",
        "The price is not only 20–30%: it excludes fast single-pass scans, float atomics and possibly a change of GPU model or library version.",
        "A defensible policy: fixed-pattern reductions everywhere, because they cost nothing here; scans with a guarantee only where the output is stored; tolerances from an error bound in tests; and near ties in a search reported as ties."
      ],
      "followUps": [
        "At which level would you need the same bits on two different GPU models?",
        "How would you derive the tolerance for one of your own tests from the error bound?"
      ],
      "source": {
        "label": "Al Awar & Singanaboina (2026), Controlling Floating-Point Determinism in NVIDIA CCCL",
        "url": "https://developer.nvidia.com/blog/controlling-floating-point-determinism-in-nvidia-cccl",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Demand it. Variation from run to run hides errors, compounds in iterative computations and makes tests useless; deterministic versions exist.",
          "refs": [
            {
              "label": "Shanmugavelu et al. (2024) — Impacts of floating-point non-associativity on reproducibility for HPC and deep learning applications",
              "url": "https://arxiv.org/abs/2408.05148"
            },
            {
              "label": "CUB documentation — Determinism",
              "url": "https://nvidia.github.io/cccl/unstable/cub/determinism.html"
            }
          ]
        },
        {
          "position": "Demand accuracy instead. The error of a sum is governed by the length of the path, not by its repeatability, and the fastest scan reaches the speed of a copy only by letting the order float.",
          "refs": [
            {
              "label": "Higham (1993) — The Accuracy of Floating Point Summation",
              "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf"
            },
            {
              "label": "Merrill & Garland (2016) — Single-pass Parallel Prefix Scan with Decoupled Look-back",
              "url": "https://research.nvidia.com/publication/2016-03_single-pass-parallel-prefix-scan-decoupled-look-back"
            }
          ]
        }
      ]
    }
  ],
  "projects": [],
  "problems": [
    {
      "id": "gpu-patterns-x1",
      "title": "A loop first, then a tree",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Brent (1974), Lemma 2",
        "url": "https://maths-people.anu.edu.au/~brent/pd/rpb022.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$n$ numbers are added by $p\\ge2$ processors, $n\\ge p$. First every processor adds up its own share of at most $m=\\lceil n/p\\rceil$ numbers. Then the $p$ partial sums are combined by a balanced tree. One addition takes one unit of time; moving data is free.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find the time $T$ and the longest path $h$ of an addend. Compare $T$ with Brent's bound $W/p+D$ for the pure tree when $n=mp$ and $p$ is a power of two.",
          "hints": [
            "Adding $m$ numbers takes $m-1$ units."
          ],
          "solution": "<p>The shares take $m-1$ units, the tree $\\lceil\\log_2p\\rceil$. So $T=m-1+\\lceil\\log_2p\\rceil$. An addend passes through at most $m-1$ additions in its share and $\\lceil\\log_2p\\rceil$ in the tree, so $h=T$.</p><p>For the pure tree with $n=mp$: $W/p+D=(mp-1)/p+\\lceil\\log_2(mp)\\rceil=m-\\frac1p+\\lceil\\log_2m\\rceil+\\log_2p$. This exceeds $T$ by $1-\\frac1p+\\lceil\\log_2m\\rceil\\gt0$. Loop first is at least as good, and it needs communication in only $\\log_2p$ rounds.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$T=m-1+\\lceil\\log_2p\\rceil$"
            },
            {
              "pts": 1,
              "item": "$h$ is the same number"
            },
            {
              "pts": 2,
              "item": "Comparison with the bound, difference stated"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $n=mp$ and $p=2^k$. The efficiency is $E=\\frac{n-1}{pT}$, the share of the time in which processors work. Prove that $E\\ge\\frac12$ if and only if $m\\ge k-1+\\frac2p$.",
          "hints": [
            "Write $2(mp-1)\\ge p(m-1+k)$."
          ],
          "solution": "<p>$E\\ge\\frac12$ means $2(mp-1)\\ge p(m-1+k)$. Divide by $p$: $2m-\\frac2p\\ge m-1+k$, that is $m\\ge k-1+\\frac2p$. All steps are equivalences. $\\blacksquare$</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Inequality set up from the definition"
            },
            {
              "pts": 2,
              "item": "Equivalent form, both directions clear"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The card of this module holds $p=43{,}008$ threads. Take $k=16$ (the tree over 43,008 values has 16 rounds) and find the smallest $m$ and $n=mp$ with $E\\ge\\frac12$. The lesson measured that a sum needs about $10^6$ floats before the data take as long as the launch. Which of the two limits binds, and why is the first one too optimistic for a GPU?",
          "hints": [
            "$m$ is an integer."
          ],
          "solution": "<p>$m\\ge15+2/43{,}008$, so $m=16$ and $n=688{,}128$. The launch limit, one million, is a little higher and binds. The two are close by accident: the first counts additions, the second microseconds of overhead. The count of additions is too optimistic because an addition is not the slow part. Data arrive at a fixed rate per second, whatever the number of threads, and the rounds of the tree include barriers and a second launch, each much longer than an addition.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$m=16$, $n=688{,}128$"
            },
            {
              "pts": 1,
              "item": "The launch limit binds"
            },
            {
              "pts": 1,
              "item": "Memory rate or synchronisation is not in the model"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Give the bound $\\gamma_h$ for the float32 sum in (c) with $m=16$, and the bound for adding the same numbers in order. By what factor do they differ?",
          "hints": [
            "$u=2^{-24}$."
          ],
          "solution": "<p>$h=15+16=31$: $\\gamma_{31}\\approx31\\cdot2^{-24}=1.85\\cdot10^{-6}$. In order: $h=688{,}127$, $hu=0.0410$, $\\gamma=0.0410/(1-0.0410)=0.0428$. Factor about $23{,}000$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$1.85\\cdot10^{-6}$"
            },
            {
              "pts": 2,
              "item": "$0.043$ and the factor"
            }
          ]
        }
      ],
      "takeaway": "A long loop per thread and a short tree lose little time and little accuracy. The unit of cost on a GPU is not the addition, though."
    },
    {
      "id": "gpu-patterns-x2",
      "title": "Combining variances",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Blelloch (1990), §1.2 (reduce with an associative operator)",
        "url": "https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A piece of data reports $(n,\\mu,M)$: count, mean and $M=\\sum(x_i-\\mu)^2$. Two pieces $A,B$ are to be combined. Let $\\delta=\\mu_B-\\mu_A$ and $n=n_A+n_B$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove $\\mu=\\mu_A+\\delta\\,\\frac{n_B}n$ and $M=M_A+M_B+\\delta^2\\,\\frac{n_An_B}n$.",
          "hints": [
            "For any $c$: $\\sum_A(x_i-c)^2=M_A+n_A(\\mu_A-c)^2$."
          ],
          "solution": "<p>$\\mu=(n_A\\mu_A+n_B\\mu_B)/n=\\mu_A+n_B(\\mu_B-\\mu_A)/n$. For any $c$ the cross term vanishes: $\\sum_A(x_i-c)^2=\\sum_A(x_i-\\mu_A)^2+2(\\mu_A-c)\\sum_A(x_i-\\mu_A)+n_A(\\mu_A-c)^2=M_A+n_A(\\mu_A-c)^2$. Take $c=\\mu$. Then $\\mu_A-\\mu=-\\delta n_B/n$ and $\\mu_B-\\mu=\\delta n_A/n$, so the extra terms are $\\delta^2\\,\\frac{n_An_B^2+n_Bn_A^2}{n^2}=\\delta^2\\frac{n_An_B}n$. $\\blacksquare$</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mean"
            },
            {
              "pts": 1,
              "item": "Shift identity with vanishing cross term"
            },
            {
              "pts": 2,
              "item": "Extra terms added up correctly"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show without expanding formulas that this operation is associative and commutative in exact arithmetic. What is the identity, and what must a kernel do about it?",
          "hints": [
            "What do both brackets compute?"
          ],
          "solution": "<p>By (a) the result is the triple $(n,\\mu,M)$ of the united data. Triples of three data sets, combined in any order, all equal the triple of the union. Every triple with $n\\ge1$, $M\\ge0$ that is consistent with data arises in this way, and only such triples occur in a reduction. The identity is the empty piece $n=0$, with $\\mu=M=0$. Combining two empty pieces would divide by $n=0$, so the kernel must return the empty piece in that case. Threads without data make this case real.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both brackets give the triple of the union"
            },
            {
              "pts": 1,
              "item": "Empty piece and the division by zero"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Combine $A=\\{1,2,3\\}$ and $B=\\{10,12\\}$ by the formula and check the variance (divisor $n-1$) directly.",
          "hints": [
            "$\\delta=\\mu_B-\\mu_A=9$."
          ],
          "solution": "<p>$A$: $(3,2,2)$. $B$: $(2,11,2)$. $\\delta=9$. $\\mu=2+9\\cdot\\frac25=5.6$. $M=2+2+81\\cdot\\frac65=101.2$. Variance $101.2/4=25.3$. Directly: $1+4+9+100+144=258$, minus $5\\cdot5.6^2=156.8$ gives $101.2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Two states and merged mean"
            },
            {
              "pts": 1,
              "item": "$M=101.2$, variance $25.3$, direct check"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A window of prices has mean 100 and standard deviation 0.15. The state $(\\sum x,\\sum x^2,n)$ is simpler to combine. Suppose each stored mean $\\overline{x}$ and $\\overline{x^2}$ is only rounded once to float32, relative error at most $u=6\\cdot10^{-8}$. How large can the relative error of the variance be? What is the corresponding danger in $M$?",
          "hints": [
            "$\\overline{x^2}\\approx10^4$, the variance is $0.0225$."
          ],
          "solution": "<p>The variance is $\\overline{x^2}-\\overline x^2$. The first term is off by up to $6\\cdot10^{-8}\\cdot10^4=6\\cdot10^{-4}$, the second by twice that, because the square doubles the relative error of $\\overline x$: $1.2\\cdot10^{-3}$. Together $1.8\\cdot10^{-3}$ against $0.0225$: up to 8%.</p><p>$M$ is a sum of non-negative terms, and nothing large is subtracted. The error of a stored mean, $6\\cdot10^{-6}$, enters through $\\delta$. It is tiny compared with 0.15, so $M$ stays accurate to a relative error of the order of $10^{-4}$ or better, unless $\\delta$ itself is small, and then the term with $\\delta^2$ does not matter.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "About 5 to 8% with the two terms explained"
            },
            {
              "pts": 1,
              "item": "M adds non-negative terms, the error enters only through the difference of means"
            }
          ]
        }
      ],
      "takeaway": "Look for the state that combines without cancellation. It costs a few more operations per join and saves you from float64."
    },
    {
      "id": "gpu-patterns-x3",
      "title": "Compaction in fewer passes",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "GPU Gems 3, §39.3.1 Stream Compaction",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda",
        "relation": "motivated by"
      },
      "stem": "<p>$n$ floats, a share $p$ satisfies a condition $C$. The lesson built the list of indices from a flag array, a scan and a scatter. Now use tiles of $m$ consecutive elements. Launch 1: every block counts the elements of its tile that satisfy $C$. Launch 2: exclusive scan of the counts, $z_g$. Launch 3: every block evaluates $C$ again, computes within its tile the number $r_i$ of satisfying elements before $i$, and writes $i$ to <code>out[z[g] + r[i]]</code>. Indices are 4-byte integers.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Prove that the output is the same as that of the lesson's method, order included.",
          "hints": [
            "Express the global number of flagged elements before $i$."
          ],
          "solution": "<p>Let $i$ lie in tile $g$ and satisfy $C$. The flagged elements before $i$ are those in the tiles $0,\\dots,g-1$, whose number is $z_g$, and those in tile $g$ before $i$, whose number is $r_i$. So $z_g+r_i$ is the number of flagged elements before $i$, which is the value of the global exclusive scan at $i$. Both methods write $i$ to the same place. $\\blacksquare$</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$z_g+r_i$ equals the global exclusive scan"
            },
            {
              "pts": 1,
              "item": "Conclusion for place and order"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Count the traffic in units of $4n$ bytes for launches 1 and 3, neglecting launch 2, and predict the time for $n=2^{24}$ at 334 GB/s for $p=5\\%$ and $50\\%$. Compare with the lesson's version in CuPy, which moves $8+p$ units: 2 for the flags, 4 for the scan, $2+p$ for the scatter.",
          "hints": [
            "One unit is 67 MB."
          ],
          "solution": "<p>Launch 1 reads $1$ unit. Launch 3 reads $1$ and writes $p$. Total $2+p$. One unit takes $4\\cdot2^{24}/334\\cdot10^9=0.201$ ms. So $0.41$ ms for $p=5\\%$ and $0.50$ ms for $50\\%$. The lesson's version: $8.05$ and $8.5$ units, $1.62$ and $1.71$ ms, three to four times as much.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$2+p$ units"
            },
            {
              "pts": 1,
              "item": "0.41 and 0.50 ms"
            },
            {
              "pts": 1,
              "item": "1.6 and 1.7 ms for comparison"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "We built it with $m=16{,}384$ and measured 0.58–0.60 and 0.63 ms, results correct. Give two causes for the gap that the count leaves out, and one experiment that would separate them.",
          "hints": [
            "How many launches are there? What does the block do for each row of 256?"
          ],
          "solution": "<p>(1) Fixed costs: three or more launches and a library scan of 1,024 counts, each some microseconds up to a few tens of microseconds. (2) Arithmetic and barriers in launch 3: for each row of 256 elements five shuffles and four barriers, while a block reads only 1 KB. Then the time is no longer set by the memory. Experiment: repeat with $n=2^{26}$. Fixed costs stay the same and lose weight; a cost per element grows with $n$. If the ratio of measured to predicted time stays near 1.4, cause 2 dominates. (Timing the launches separately is just as good.) The small difference between the two values of $p$ suggests that writing is not the limit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Fixed costs"
            },
            {
              "pts": 1,
              "item": "In-block work and barriers per row"
            },
            {
              "pts": 1,
              "item": "An experiment that separates them"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The library's <code>flatnonzero</code> took 1.0–1.1 ms, tickets 0.33–0.44. When would you use each of the three?",
          "hints": [
            "Does the order matter, and is $C$ cheap to evaluate twice?"
          ],
          "solution": "<p>Library by default: correct, ordered, no code to maintain; half a millisecond is worth saving only in an inner loop. The tiled kernel if the condition is expensive to store or several outputs are collected in the same pass, and order matters. Its price is that $C$ is evaluated twice, which is bad if $C$ itself is expensive. Tickets if the list only feeds a second kernel whose results return to their own places.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Library as default with a reason"
            },
            {
              "pts": 1,
              "item": "Condition for the other two, including the double evaluation of C"
            }
          ]
        }
      ],
      "takeaway": "Do not store what you can recompute cheaply. Evaluating a condition twice costs one read; storing flags and positions costs six passes."
    },
    {
      "id": "gpu-patterns-x4",
      "title": "Last known price",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Blelloch (1990), §1.5 (segmented scans)",
        "url": "https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A series of prices has gaps. Forward fill replaces each gap by the last known price. Describe element $t$ by a pair $(v,a)$: a known price $x$ is $(x,0)$, a gap is $(\\varnothing,1)$, where $\\varnothing$ means “no price yet” and $a$ counts the gaps since the last known price. Define</p>$$(v_1,a_1)\\circ(v_2,a_2)=\\begin{cases}(v_2,a_2)&v_2\\ne\\varnothing\\\\(v_1,\\,a_1+a_2)&v_2=\\varnothing.\\end{cases}$$",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove that $\\circ$ is associative and find the identity. Is it commutative?",
          "hints": [
            "Distinguish by the last of the three elements with a known price."
          ],
          "solution": "<p>Consider $e_1,e_2,e_3$. If $v_3\\ne\\varnothing$, both brackets give $e_3$. If $v_3=\\varnothing$, $v_2\\ne\\varnothing$: $(e_1\\circ e_2)\\circ e_3=e_2\\circ e_3=(v_2,a_2+a_3)$, and $e_2\\circ e_3=(v_2,a_2+a_3)$ has a price, so $e_1\\circ(e_2\\circ e_3)$ is the same. If both are $\\varnothing$: left $(v_1,a_1+a_2)\\circ e_3=(v_1,a_1+a_2+a_3)$; right $e_1\\circ(\\varnothing,a_2+a_3)$, the same. Identity: $(\\varnothing,0)$. From the left: $(\\varnothing,0)\\circ(v,a)=(v,a)$ in both cases; from the right by the second line. Not commutative: $(5,0)\\circ(7,0)=(7,0)$, the other way $(5,0)$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three cases"
            },
            {
              "pts": 1,
              "item": "Identity checked"
            },
            {
              "pts": 1,
              "item": "Counterexample to commutativity"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Apply the inclusive scan by Hillis–Steele to $[5,\\varnothing,\\varnothing,7,\\varnothing,\\varnothing,\\varnothing,\\varnothing]$. Write the array after each of the three rounds.",
          "hints": [
            "Round $d$: $y_k\\leftarrow y_{k-d}\\circ y_k$, all reads before any write."
          ],
          "solution": "<p>Write $v{:}a$, and $-$ for $\\varnothing$. Start: $5{:}0,\\,-{:}1,\\,-{:}1,\\,7{:}0,\\,-{:}1,\\,-{:}1,\\,-{:}1,\\,-{:}1$.</p><p>$d=1$: $5{:}0,\\,5{:}1,\\,-{:}2,\\,7{:}0,\\,7{:}1,\\,-{:}2,\\,-{:}2,\\,-{:}2$.</p><p>$d=2$: $5{:}0,\\,5{:}1,\\,5{:}2,\\,7{:}0,\\,7{:}1,\\,7{:}2,\\,7{:}3,\\,-{:}4$.</p><p>$d=4$: $5{:}0,\\,5{:}1,\\,5{:}2,\\,7{:}0,\\,7{:}1,\\,7{:}2,\\,7{:}3,\\,7{:}4$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "First round"
            },
            {
              "pts": 1,
              "item": "Second round"
            },
            {
              "pts": 1,
              "item": "Third round"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A rule says: do not use a price older than 2 bars. How does the scan result give this? An assistant proposes instead to reduce with <code>tile_sum</code>'s pattern, thread $t$ taking elements $t,t+256,\\dots$ and shuffles $d=16,8,4,2,1$, to get the last price of each tile. Give an example with two lanes and four elements where this fails.",
          "hints": [
            "Which permission does the interleaved pattern use?"
          ],
          "solution": "<p>Keep $v$ if $a\\le2$, else write a gap; the count is part of the state and costs no extra pass. The proposal needs commutativity. Two lanes, elements $x_0,x_1,x_2,x_3$ all known: lane 0 holds $x_0\\circ x_2=x_2$, lane 1 holds $x_1\\circ x_3=x_3$, together $x_3$: right by luck. With $x_3$ missing: lane 0 gives $x_2$, lane 1 gives $x_1\\circ\\varnothing=x_1$ with $a=1$, together lane 0 $\\circ$ lane 1 $=x_1$. The right answer is $x_2$. Cure: consecutive elements per thread and shuffles with $d=1,2,4,\\dots$</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Filter on $a$"
            },
            {
              "pts": 2,
              "item": "A failing example, such as a gap at the last place"
            },
            {
              "pts": 1,
              "item": "Consecutive elements, ascending distances"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "For a panel of 2520 × 3000 with one thread per stock, is a scan needed? What would you do, and when would the scan be right?",
          "hints": [
            "Which direction of a panel offers independent work?"
          ],
          "solution": "<p>No. A loop over time per stock carries $(v,a)$ in two registers, one pass read and one written. With segments, a thread cannot know how far back the last price lies, so a fixed halo may be too short; the age rule solves this, since a halo of 2 bars is then enough. The scan is right for a long single series, or for a long table with many series of unequal length, together with segment flags.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Loop per stock"
            },
            {
              "pts": 1,
              "item": "Halo issue or the case for the scan"
            }
          ]
        }
      ],
      "takeaway": "“Take the last” is an ordered reduction. Any kernel that treats it as if it were a sum works on clean data and fails at the gaps."
    },
    {
      "id": "gpu-patterns-x5",
      "title": "An EWMA with gaps",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Blelloch (1990), §1.4.1 (first-order recurrences)",
        "url": "https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Use the maps $(a,b)$: $y\\mapsto ay+b$ with $(a_1,b_1)\\circ(a_2,b_2)=(a_1a_2,\\,a_2b_1+b_2)$. An observation $x_t$ is $(\\lambda,(1-\\lambda)x_t)$, a missing one $(1,0)$. The scan gives $(A_t,B_t)$ with $y_t=A_ty_{-1}+B_t$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $\\lambda=\\frac12$ and $x=[4,\\text{missing},8,2]$. Compute the scan and $y_0,\\dots,y_3$ for $y_{-1}=4$. Combine elements 0,1 and elements 2,3 first and check the last value.",
          "hints": [
            "$y_{-1}$ enters only at the end, through $A_ty_{-1}+B_t$."
          ],
          "solution": "<p>Maps: $(\\frac12,2),(1,0),(\\frac12,4),(\\frac12,1)$. Scan: $(\\frac12,2),(\\frac12,2),(\\frac14,1+4)=(\\frac14,5),(\\frac18,2.5+1)=(\\frac18,3.5)$. With $y_{-1}=4$: $4,4,6,4$. In pairs: $(\\frac12,2)$ and $(\\frac12,4)\\circ(\\frac12,1)=(\\frac14,3)$; joined $(\\frac18,\\frac14\\cdot2+3)=(\\frac18,3.5)$, as before.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Four pairs of the scan"
            },
            {
              "pts": 1,
              "item": "4, 4, 6, 4"
            },
            {
              "pts": 1,
              "item": "Second bracket agrees"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Usually there is no $y_{-1}$. Start with $y_{-1}=0$ and report $\\tilde y_t=B_t/(1-A_t)$. Prove that $\\tilde y_t$ is a weighted mean of the available observations up to $t$ with positive weights that sum to 1, if there is at least one.",
          "hints": [
            "What does the recurrence give if every available observation equals 1?"
          ],
          "solution": "<p>By unrolling, $B_t=\\sum_{j}(1-\\lambda)\\lambda^{k_j}x_j$ over the available $j\\le t$, where $k_j$ is the number of available observations after $j$ up to $t$. The weights are positive. For their sum, put all available $x_j=1$ and $y_{-1}=1$: every map $(\\lambda,1-\\lambda)$ and $(1,0)$ leaves $1$ fixed, so $1=A_t\\cdot1+B_t$, that is $B_t=1-A_t$ for these data. So the weights sum to $1-A_t$, and division makes the sum 1. With at least one observation $A_t\\le\\lambda\\lt1$. $\\blacksquare$</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Weights identified, positive"
            },
            {
              "pts": 2,
              "item": "Sum $=1-A_t$ by the fixed point or by a geometric sum"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "In a tiled kernel for a span of 60 ($\\lambda=0.9672$) each tile starts $K=512$ steps early. A halt of trading leaves 400 consecutive missing values just before one tile. Bound the start-up error relative to $\\max|y|$ at the tile's first element. How would you choose the halo instead, and when is the scan the better way?",
          "hints": [
            "Missing values do not fade the past."
          ],
          "solution": "<p>Only $512-400=112$ observed steps lie in the halo. The error factor is $\\lambda^{112}=e^{-0.0333\\cdot112}\\approx0.024$: 2.4% in place of $\\lambda^{512}\\approx4\\cdot10^{-8}$. The halo must contain $K$ <em>observations</em>, 500 of them for $2^{-24}$. Go back until that number is reached, which needs a count, or bound the longest gap. If gaps are unbounded, or $\\lambda$ is so close to 1 that $K$ approaches the tile length, use the scan of pairs; it needs no assumption about decay.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "112 effective steps"
            },
            {
              "pts": 1,
              "item": "About 2.4%"
            },
            {
              "pts": 2,
              "item": "Halo in observations; scan if gaps are unbounded or decay is slow"
            }
          ]
        }
      ],
      "takeaway": "The scan of maps is exact for any pattern of gaps. The halo is an approximation, and its length counts observations, not positions."
    },
    {
      "id": "gpu-patterns-x6",
      "title": "Ranks from a shorter key",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Adinets & Merrill (2022), Onesweep",
        "url": "https://arxiv.org/abs/2206.01784",
        "relation": "motivated by"
      },
      "stem": "<p>Ranks per date for $T=2520$ dates and $N=3000$ stocks by one flat radix sort. A pass handles 8 bits, moves every key with its payload once (read and write), and all histograms together need one extra read of the keys. Bandwidth: 334 GB/s.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Key A: 64 bits, date in the upper 32, the float in the lower 32, 8-byte payload. Key B: 32 bits, the date in the upper bits, the value quantised to 16 bits below, 8-byte payload. How many passes does each need if all bits of the key are sorted? Predict both times for the sort.",
          "hints": [
            "Bytes per key: $k+2p(k+v)$."
          ],
          "solution": "<p>A: $p=8$, $8+16\\cdot16=264$ bytes. B: $p=4$, $4+8\\cdot12=100$ bytes. With $7.56\\cdot10^6$ keys: $1.996$ GB and $0.756$ GB, so $5.98$ and $2.26$ ms.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "8 and 4 passes"
            },
            {
              "pts": 2,
              "item": "264 and 100 bytes per key"
            },
            {
              "pts": 1,
              "item": "6.0 and 2.3 ms"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "How many bits do dates and value need in key B? If the library is told to sort only the used bits, how many passes remain? How many value bits could you use without a further pass?",
          "hints": [
            "$2^{11}\\lt2520\\le2^{12}$."
          ],
          "solution": "<p>Dates: 12 bits, together 28. Four passes of 8 bits cover up to 32 bits, so it stays at $\\lceil28/8\\rceil=4$ and nothing is saved. The value may have $32-12=20$ bits for the same price. To save a pass, the key must fit in 24 bits: 12 for the value.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "12 + 16 = 28 bits"
            },
            {
              "pts": 1,
              "item": "Still 4 passes"
            },
            {
              "pts": 1,
              "item": "20 bits are free, 12 would save a pass"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Quantising creates ties. Suppose the values of a date are independent and uniform over $2^b$ cells. Find the expected number of tied pairs per date and evaluate it for $b=16$ and $b=20$.",
          "hints": [
            "There are $\\binom N2$ pairs."
          ],
          "solution": "<p>A pair falls into the same cell with probability $2^{-b}$. By linearity the expectation is $\\binom{3000}22^{-b}=4{,}498{,}500\\cdot2^{-b}$: $68.6$ for $b=16$ and $4.3$ for $b=20$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula with linearity of expectation"
            },
            {
              "pts": 1,
              "item": "68.6 and 4.3"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "We measured 9.6 ms for A and 3.4 ms for B (with $b=16$), each including the construction of the key; the tied pairs came to 68.7 per date. Does B change a decile portfolio? What could go wrong with a quantisation over the range from minimum to maximum?",
          "hints": [
            "How large is a rank error caused by a tie?"
          ],
          "solution": "<p>Hardly. Two tied stocks are exchanged with their neighbour in rank, an error of one place in 3,000. Only a tie that sits exactly on a decile border can move a stock, and then the two values were equal to within $2^{-16}$ of the range. The danger lies in the assumption of uniform cells. With returns, one outlier of 50% stretches the range, and thousands of ordinary returns fall into a few hundred cells. Remedy: use the ordered bits of the float itself, which adapt to the scale, or quantise after a transformation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Error of one place, borders only"
            },
            {
              "pts": 1,
              "item": "Outliers concentrate the values in few cells, with a remedy"
            }
          ]
        }
      ],
      "takeaway": "Radix sort charges per byte and per pass. Before tuning the sort, shorten the key, and then check what the lost bits did."
    }
  ]
});
