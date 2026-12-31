LAB.extend("gpu-quant", {
  "questions": [
    {
      "id": "gpu-quant-q1",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>To be safe, a colleague changes every <code>float</code> to <code>double</code> in a GPU pipeline for a return panel of $T=2520$ dates and $N=3000$ stocks. The stages are:</p><ol><li>compute $\\log(1+r)$ for every element;</li><li>subtract the cross-sectional mean of each date;</li><li>compute the $N\\times N$ covariance matrix with one matrix product;</li><li>sum the squares of its entries.</li></ol><p>The card is an RTX 3060. For each stage predict how much longer it takes, and say what limits it before and after. Which stage would you move to the CPU? Which one gains nothing from FP64?</p>",
      "whyItMatters": "“Make everything double” is the usual reaction to a suspicious digit. The cost is very uneven, and one stage dominates.",
      "hints": [
        "Compare FLOP per byte with 0.55 for FP64 and with about 36 to 40 for FP32.",
        "The product needs about $2TN^2$ FLOP.",
        "The lesson measured the logarithm in both formats."
      ],
      "keyPoints": [
        "Logarithm: many operations per element. In FP32 it is limited by memory, in FP64 by arithmetic. For the logarithm the lesson measured 0.82 against 10.9 ms, a factor of 13. For <code>log1p</code> on the same arrays we measured 0.83 against 7.9 ms (one run), a factor of 10.",
        "Demeaning: about one addition per element for the mean and one for the subtraction. The passes move 8 or 16 bytes per element for one FP64 operation, so 0.06 to 0.13 FLOP per byte: memory-bound, a factor of 2.",
        "Covariance: $2\\cdot2520\\cdot3000^2=45$ GFLOP. At least 3.6 ms in FP32 and 0.23 s in FP64, a factor of up to 64. The CPU measured 240 to 390 GFLOP/s, so 0.12 to 0.19 s: move this stage to the CPU, or keep it in FP32.",
        "Sum of squares: with FP64 data, 8 bytes and one multiply-add per element, 0.25 FLOP per byte: memory-bound, a factor of 2. All terms are positive, $\\kappa=1$, so a tree in FP32 is accurate already.",
        "The precision is needed, if anywhere, after the covariance: in an inversion with a large condition number. So the honest question is what happens to the matrix next."
      ],
      "followUps": [
        "The colleague converts only the covariance stage to FP64 but feeds it FP32 returns. What is gained and what is not?",
        "How would you find out from the time alone whether a library routine ran in FP64?"
      ],
      "source": {
        "label": "CUDA Programming Guide §5.1.3, FP32 to FP64 throughput",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-quant-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A vendor's slide says: “We moved our overfitting analysis to the GPU. 1,000 strategies, 2,560 days, all 12,870 splits: 110 s before, 1.5 ms after. <strong>73,000 times faster.</strong>” Assume that both times are honest measurements.</p><ol><li>Split the factor into at least three parts. For each part say whether it needed a GPU.</li><li>Which single experiment would you ask for?</li><li>What can the 1.5 ms leave out? Name costs that the lessons of this module measured.</li><li>Rewrite the slide in two honest sentences.</li></ol>",
      "whyItMatters": "You will read such numbers in papers, vendor talks and reports by assistants. The skill is to ask for the baseline before admiring the ratio.",
      "hints": [
        "What does the first program read from memory, and how often?",
        "What did the lesson measure for the good CPU version?",
        "A process that has just started has no context and no compiled kernel."
      ],
      "keyPoints": [
        "The largest part is the algorithm: block sums in place of 12,870 passes over the panel. In NumPy alone this gave a factor of 400 or more.",
        "The next part is compilation, vector instructions and all cores: a factor of about 50 on the lesson's PC. No GPU either.",
        "What is left for the card is below 2 at 16 blocks, with upload; on a busy PC it was a tie.",
        "The experiment: the same algorithm, compiled and multi-threaded, on the CPU next to it, with the hardware named.",
        "Possibly left out: import (0.3 s), context (0.1 s), compilation (0.1 s), the upload (about 1 ms from an ordinary array), and the time spent on writing and checking the kernel.",
        "Honest version: “A better algorithm and compiled code cut the analysis from two minutes to about 2 ms on the CPU. A GPU is worth having only for many panels or more blocks: at 20 blocks it was 2 to 4 times faster.”"
      ],
      "followUps": [
        "At which number of blocks or panels does the GPU statement become the right headline?",
        "The slide's authors reply that the CPU code is what all their clients use. Is their comparison then fair?"
      ],
      "source": {
        "label": "CuPy — Performance Best Practices, Benchmarking and One-Time Overheads",
        "url": "https://docs.cupy.dev/en/stable/user_guide/performance.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-quant-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>The first lesson suggests a rule of thumb: “an FP32 mean, computed with a tree, is always accurate compared with its standard error.”</p><ol><li>Construct a data set for which it fails by a factor of about 1,000, although the condition number of the sum is $\\kappa=1$.</li><li>Which quantity in the theorem on rounding error and standard error warns you? Which step of your example does that theorem not even cover?</li><li>Now the opposite: describe data with an enormous $\\kappa$ for which the FP32 mean is perfectly good for every purpose.</li><li>State a version of the rule that is true.</li></ol>",
      "whyItMatters": "The condition number is a good warning light for relative errors and a bad one for statistics. The two examples show why both numbers are needed.",
      "hints": [
        "Look at the factor $\\sqrt{1+\\bar r^2/s^2}$.",
        "What does FP32 do with $1$ and $1+2^{-26}$?",
        "What happens to κ if the true mean is almost zero?"
      ],
      "keyPoints": [
        "Example: half of $n=10^6$ values are $1$, half are $1+2^{-26}$. In FP32 the spacing above 1 is $2^{-23}$, so all are stored as 1. The computed mean is 1, the true one $1+2^{-27}$.",
        "The standard deviation is $2^{-27}$, so the standard error is $2^{-27}/1000$: the error is 1,000 standard errors. All values are positive, so $\\kappa=1$, and the relative error is only $7\\cdot10^{-9}$.",
        "The warning is $\\bar r/s=2^{27}$. The error here comes from <em>storing</em> the data; the theorem covers only the summation of numbers that are already in FP32. By the first theorem storage alone may cost a relative $u\\kappa$.",
        "In practice: means of price levels, of index values close to 1, of timestamps. Subtracting a reference value <em>before</em> the conversion to FP32 repairs all of them.",
        "Opposite: returns of a strategy with $\\mu\\approx0$. $\\kappa$ can be $10^6$, the relative error is large, and the rounding error is still a tiny part of a standard error, since $\\gamma_h\\sqrt n$ does not contain $\\mu$.",
        "True version: the FP32 tree mean is accurate relative to its standard error if $(\\gamma_h+u)\\sqrt n\\sqrt{1+\\bar r^2/s^2}\\ll1$."
      ],
      "followUps": [
        "Volumes of a stock vary by 50% around their mean. Is their FP32 mean safe for a billion values?",
        "How does the true rule change for a difference of two means?"
      ],
      "source": {
        "label": "Higham (1993), §2–§3",
        "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-quant-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The simulation in the lesson on backtest statistics gave an average PBO close to one half for pure noise.</p><ol><li>Let the rows of the $T\\times N$ matrix be independent, let the $N$ strategies be independent and identically distributed with a continuous distribution. Prove that the expected PBO is exactly $\\frac12$ for even $N$, and find it for odd $N$. A split is overfit if the rank of the winner is at most $(N+1)/2$.</li><li>Which assumptions did you use? Does the proof survive a common market factor? Does it survive strategies with different volatilities?</li><li>The average over 12,870 splits has a standard deviation of 0.15 for $N=100$, not $0.5/\\sqrt{12{,}870}$. Why does the law of large numbers not help?</li></ol>",
      "whyItMatters": "The proof shows what PBO is calibrated for, and the last part shows why more splits do not give a better estimate.",
      "hints": [
        "Fix one split. What is the relation between the in-sample and the out-of-sample rows?",
        "If a vector is exchangeable and independent of a random index $n^\\star$, what is the distribution of the rank of entry $n^\\star$?",
        "Expectation is linear even for dependent terms."
      ],
      "keyPoints": [
        "For a fixed split the winner $n^\\star$ depends on the IS rows only, and these are independent of the OOS rows.",
        "The $N$ OOS statistics are exchangeable and without ties, so the rank of any fixed entry is uniform on $1,\\dots,N$. Given $n^\\star$, which is independent of them, the same holds for the entry $n^\\star$.",
        "Hence $P(\\text{overfit})=\\lfloor(N+1)/2\\rfloor/N$: exactly $\\frac12$ for even $N$, $\\frac{N+1}{2N}$ for odd $N$. The expected share over all splits is the same, by linearity.",
        "Used: independence of rows across time (at least between blocks), and exchangeability of the strategies. Independence between strategies is not needed: a common factor with equal loadings leaves them exchangeable. Different volatilities do not hurt a Sharpe ratio for normal returns, since it is free of scale, but they do hurt for the mean return.",
        "Splits share blocks. Two splits have on average half of their IS rows in common, and all of them are functions of the same $S$ block sums. Their indicators are strongly dependent, and the variance of the average tends to their average covariance, not to zero."
      ],
      "followUps": [
        "With autocorrelated returns across block borders, in which direction would the expectation move?",
        "Check the odd case with $N=3$ by simulation. What value do you predict?"
      ],
      "source": {
        "label": "Bailey et al., §2.2, Algorithm 2.3",
        "url": "https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-quant-q5",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>You simulate a market of 500 stocks over 2,520 days and compare two execution rules on it. Returns have Student-t shocks, produced by a rejection method that needs a random number of attempts. Orders are filled with some probability. Rule B sends more orders than rule A.</p><ol><li>Design the address of every random number: which words of counter and key mean what?</li><li>Show for your design that the returns are identical in both simulations, and that no two draws share an address.</li><li>What goes wrong with one generator per stock that keeps a state?</li><li>Which tests would you write, and what would you store with the results?</li></ol>",
      "whyItMatters": "The value of common random numbers is lost silently. Nothing crashes when two runs drift apart; the standard error is just larger than it had to be.",
      "hints": [
        "List the kinds of random event first.",
        "The number of attempts of a rejection method can differ. Give the attempt its own field.",
        "Should the fill of an order depend on its sequence number or on what it is?"
      ],
      "keyPoints": [
        "One possible layout for Philox-4×32: word 0 = path, word 1 = day and stock packed (12 + 9 bits, the rest free), word 2 = purpose and attempt, word 3 = order identifier; key = (seed, experiment). Ranges must be checked, since a field that overflows creates duplicates.",
        "Returns use the purpose “return” and never the rule or the order. So their addresses, and by the function property their values, are the same in A and B, whatever else is drawn.",
        "No sharing: the map from (path, day, stock, purpose, attempt, order) to the counter is one to one if every field stays in its range, and different counters give different blocks because the generator is a bijection for a fixed key.",
        "A stateful generator shifts: one extra order or one extra rejection changes all later returns of this stock. The runs are correlated only up to the first difference.",
        "Fills: an order identified by (stock, day, side, slice) can share its draw between A and B where both send it. A running number would not.",
        "Tests: known-answer vectors; equality of the return panels under A and B; the same bits for other block sizes and batches; the variance of the difference against independent seeds. Store: seed, experiment number, the address table, generator name and number of rounds, code version."
      ],
      "followUps": [
        "Is it right to give the same fill draw to an order of rule A and a larger order of rule B?",
        "How would you add a second market regime later without changing old results?"
      ],
      "source": {
        "label": "Original; cf. Buffalo, Pearson & Klein (2026), event-keyed random numbers",
        "url": "https://arxiv.org/abs/2603.11084",
        "relation": "original"
      }
    },
    {
      "id": "gpu-quant-q6",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Should the numerical library of a research team use FP64 by default?</p><ol><li>What are the strongest arguments on each side, for a team whose machines have consumer GPUs and desktop CPUs?</li><li>Which of your own calculations of the last year could have failed in FP32? Name the step.</li><li>Take a position: a default, a rule for exceptions, and a test that catches a wrong choice.</li></ol>",
      "whyItMatters": "NumPy defaults to FP64, the deep learning libraries to FP32. Code that crosses the border inherits one or the other without a decision.",
      "hints": [
        "Think of the cost of an error that nobody notices, and of who notices it.",
        "A default is for the code that nobody thinks about.",
        "The condition number can be computed."
      ],
      "keyPoints": [
        "For FP64: with 53 bits a condition number of a million still leaves about ten digits. People do not check conditioning. On the CPU it costs a factor of about 2, in time and in memory.",
        "For FP32: returns carry three or four significant digits, and the error of a tree sum is far below sampling noise. On consumer GPUs the price of FP64 for arithmetic is up to 64, and at least 2 everywhere.",
        "The step matters, not the program: accumulators, normal equations, prefix sums and dates need care. Storage, transfer and elementwise work do not.",
        "A defensible policy: FP64 by default on the CPU; FP32 for storage and GPU kernels, with better accumulators; solves in FP64 on the CPU; integers and dates never as floats.",
        "A test: run a sample in both formats and compare the difference with the standard error, or with a bound proportional to the sum of absolute values. Report condition numbers next to solved systems."
      ],
      "followUps": [
        "Does a regularised covariance matrix change your position?",
        "A result changes sign between FP32 and FP64. What do you conclude about the result?"
      ],
      "source": {
        "label": "CUDA Programming Guide §5.6",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/mathematical-functions.html",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "FP64 by default. Scientific codes rely on its guarantees, and even where hardware support is weak, effort goes into reproducing its accuracy.",
          "refs": [
            {
              "label": "Schwarz et al. (2025) — Guaranteed DGEMM Accuracy While Using Reduced Precision Tensor Cores",
              "url": "https://arxiv.org/abs/2511.13778"
            },
            {
              "label": "Kawai, Ozaki & Ōno (2026) — GPU Acceleration of OpenMX with GEMMul8",
              "url": "https://arxiv.org/abs/2611.11860"
            }
          ]
        },
        {
          "position": "FP32 by default. The algorithm and the conditioning decide about the error; a good summation method in low precision beats a careless one, and the hardware is built for FP32.",
          "refs": [
            {
              "label": "Higham (1993) — The Accuracy of Floating Point Summation",
              "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf"
            },
            {
              "label": "CUDA Programming Guide §5.1.3 — FP32 to FP64 throughput",
              "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html"
            }
          ]
        }
      ]
    },
    {
      "id": "gpu-quant-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The block-sum method works because a sum over blocks can be put together from parts and because parts can be subtracted. Follow this idea into neighbouring problems.</p><ol><li>Cross-validation in finance removes training rows close to the test set (purging and embargo). A split then no longer consists of whole blocks. Show that a small extension of the block sums still computes every split without reading the data again. How many sums per block do you need?</li><li>The maximum drawdown can be combined from blocks, in order, but not subtracted. What does this mean for in-sample and out-of-sample drawdowns of all splits?</li><li>Which of the two properties do a jackknife, a block bootstrap and an expanding window need?</li></ol>",
      "whyItMatters": "One algebraic question, “can I combine, can I subtract?”, decides the cost of many research calculations before any hardware is chosen.",
      "hints": [
        "Which rows of a block are removed depends only on whether its left and right neighbours are in the test set.",
        "Split a block into a left strip, a middle and a right strip.",
        "For an expanding window think of a running total."
      ],
      "keyPoints": [
        "Let an embargo remove $e$ rows at each border between training and test, with $2e$ at most the block length. For a training block only four cases occur: remove nothing, the left strip, the right strip, both. Store the sums of the left strip, of the right strip and of the whole block: three vectors per block in place of one, and each case is a difference.",
        "The number of rows now varies between splits, so counts must be carried along with the sums, as the theorem on block sums allows.",
        "Drawdown: the summary of a block is (total, highest running sum, lowest running sum, drawdown), and two neighbouring summaries combine associatively. There is no inverse. So the complement cannot be found by subtraction and needs its own combination of $S/2$ summaries. The data are still read only once.",
        "Subset tables still work for the drawdown, if first-half and second-half parts are combined in time order: combining is enough for them.",
        "Jackknife: total minus one block, needs subtraction (or prefix and suffix combinations, which avoid it). Bootstrap of sums: needs only repeated addition; the matrix of counts replaces the matrix of zeros and ones. Expanding window: only combining, a scan. Rolling window by prefix sums: subtraction.",
        "Subtraction has a numerical price: the error is proportional to the sizes of the totals, not to the difference."
      ],
      "followUps": [
        "Does purging make the pairs of complementary splits useless?",
        "For which statistics is a median of blocks a useful replacement for the median of rows?"
      ],
      "source": {
        "label": "Original; builds on Bailey et al., §2.2, and on the scan lesson of this subject",
        "url": "https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf",
        "relation": "original"
      }
    }
  ],
  "projects": [],
  "problems": [
    {
      "id": "gpu-quant-x1",
      "title": "Two nearly identical stocks in FP32",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Higham (1993), conditioning; CPG §5.6.1",
        "url": "https://www.maths.manchester.ac.uk/~higham/narep/narep198.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Two assets have the correlation matrix $C=\\begin{pmatrix}1&\\rho\\\\\\rho&1\\end{pmatrix}$ with $\\rho=1-\\delta$ and small $\\delta\\gt0$. We solve $Cw=b$ for portfolio weights. In the matrix norm $\\|\\cdot\\|$ that belongs to the Euclidean norm, $\\|C\\|$ is the largest eigenvalue, $\\|C^{-1}\\|$ the inverse of the smallest, and $\\kappa(C)=\\|C\\|\\,\\|C^{-1}\\|$. The computation after storage is assumed exact.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Find the eigenvalues and eigenvectors of $C$, and $\\kappa(C)$ for $\\delta=10^{-4}$.",
          "hints": [
            "Try $(1,1)$ and $(1,-1)$."
          ],
          "solution": "<p>$C(1,1)^\\top=(1+\\rho)(1,1)^\\top$ and $C(1,-1)^\\top=(1-\\rho)(1,-1)^\\top$. The eigenvalues are $2-\\delta$ and $\\delta$, so $\\kappa(C)=(2-\\delta)/\\delta=19{,}999$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both eigenpairs"
            },
            {
              "pts": 1,
              "item": "$\\kappa=19{,}999$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The stored matrix is $C+E$. Let $Cw=b$ and $(C+E)\\widehat w=b$. Prove that $\\dfrac{\\|\\widehat w-w\\|}{\\|\\widehat w\\|}\\le\\kappa(C)\\dfrac{\\|E\\|}{\\|C\\|}$.",
          "hints": [
            "Subtract the two equations.",
            "$\\|AB\\|\\le\\|A\\|\\,\\|B\\|$."
          ],
          "solution": "<p>Subtract: $C(\\widehat w-w)=-E\\widehat w$, so $\\widehat w-w=-C^{-1}E\\widehat w$. Take norms: $\\|\\widehat w-w\\|\\le\\|C^{-1}\\|\\,\\|E\\|\\,\\|\\widehat w\\|$. Insert $\\|C^{-1}\\|=\\kappa(C)/\\|C\\|$ and divide by $\\|\\widehat w\\|$, which is not zero for $b\\ne0$. $\\blacksquare$</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Difference equation"
            },
            {
              "pts": 2,
              "item": "Norm estimate and division"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "$\\rho$ is stored in FP32. Bound $\\|E\\|$. Then compute the largest relative change of $w$ for $b=(1,-1)$ and for $b=(1,1)$, again with $\\delta=10^{-4}$, and compare with (b).",
          "hints": [
            "For numbers in $[\\frac12,1)$ the FP32 spacing is $2^{-24}$.",
            "Both right-hand sides are eigenvectors."
          ],
          "solution": "<p>The error of $\\rho$ is at most $2^{-25}=2.98\\cdot10^{-8}$, and $E$ has this number in both off-diagonal places, so $\\|E\\|\\le2^{-25}$.</p><p>For $b=(1,-1)$: $w=b/(1-\\rho)$, and a change of $\\rho$ by $\\eta$ gives a relative change of $w$, measured against $\\widehat w$, of exactly $|\\eta|/\\delta\\le2.98\\cdot10^{-4}$. The bound in (b) is $\\kappa\\|E\\|/\\|C\\|=\\|E\\|/\\delta$, the same number: it is attained. For $b=(1,1)$: $w=b/(1+\\rho)$ and the relative change is $|\\eta|/(2-\\delta)\\le1.5\\cdot10^{-8}$, below the unit roundoff.</p><p>(The actual FP32 number next to 0.9999 is off by $1.66\\cdot10^{-8}$, which changes the first solution by $1.7\\cdot10^{-4}$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\|E\\|\\le2^{-25}$"
            },
            {
              "pts": 2,
              "item": "$3.0\\cdot10^{-4}$ for $(1,-1)$, equal to the bound"
            },
            {
              "pts": 1,
              "item": "$1.5\\cdot10^{-8}$ for $(1,1)$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "The correlation is not known; it is estimated from $T=2520$ days. For normal returns its standard error is about $(1-\\rho^2)/\\sqrt T$. For which $\\delta$ is the FP32 rounding of $\\rho$ as large as this standard error? What does the answer say about FP64 for this portfolio?",
          "hints": [
            "$1-\\rho^2\\approx2\\delta$."
          ],
          "solution": "<p>The standard error is about $2\\delta/\\sqrt T$. Set $2^{-25}=2\\delta/\\sqrt{2520}$: $\\delta=2^{-25}\\cdot50.2/2=7.5\\cdot10^{-7}$. For $\\delta=10^{-4}$ the statistical error of the weight is $2/\\sqrt T=4\\%$ (for every $\\delta$), against 0.03% from rounding. FP64 improves nothing that matters until two assets agree to a correlation of $0.999999$. The remedy for the 4% is a constraint or a shrinkage of the matrix.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Standard error $2\\delta/\\sqrt T$"
            },
            {
              "pts": 1,
              "item": "$\\delta=7.5\\cdot10^{-7}$"
            },
            {
              "pts": 1,
              "item": "Conclusion: sampling error dominates; regularise"
            }
          ]
        }
      ],
      "takeaway": "Rounding errors are magnified by the condition number, and only along the bad eigenvector. The same holds for sampling errors, which usually are much larger."
    },
    {
      "id": "gpu-quant-x2",
      "title": "Count the slow operations",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "CUDA Programming Guide §5.1.3 and §5.6",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html",
        "relation": "motivated by"
      },
      "stem": "<p>Portfolio return: $S=\\sum_{i=1}^nx_iw_i$ with FP32 arrays $x,w$ and $n=2^{26}$. Every thread accumulates its share. The card reads 334 GB/s, does $12.7\\cdot10^{12}$ FP32 operations per second, and starts $90\\cdot10^9$ FP64 operations per second. A conversion from float to double takes one FP64 slot. A fused multiply-add is one slot.</p><pre><code>A:  double s;  s += (double)x[i] * w[i];\nB:  double s;  s += x[i] * w[i];\nC:  float h, l;  p = x[i] * w[i];  add p to (h, l) with 7 float operations</code></pre>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "For version A count the FP64 slots per element. Predict the time and name the limit.",
          "hints": [
            "In C the other factor is converted as well."
          ],
          "solution": "<p>Two conversions and one fused multiply-add: 3 slots. $3\\cdot2^{26}/90\\cdot10^9=2.24$ ms. Memory: $8\\cdot2^{26}/334\\cdot10^9=1.61$ ms. FP64 arithmetic is the limit, 2.24 ms. (Measured: 2.27 to 2.28.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "3 slots, both conversions counted"
            },
            {
              "pts": 1,
              "item": "2.24 ms, limit FP64"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "The same for version B.",
          "hints": [
            "In which format is the product computed?"
          ],
          "solution": "<p>The product is FP32. One conversion and one FP64 addition: 2 slots, 1.49 ms, less than the 1.61 ms of the memory. Memory is the limit. (Measured: 1.61 to 1.62.) Removing a cast saves 30%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "2 slots, 1.49 ms"
            },
            {
              "pts": 1,
              "item": "Memory limit, 1.61 ms"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Bound the error that B makes in addition to A, in terms of $\\sum|x_iw_i|$. Give the bound for the relative error of $S$ if $\\kappa=30$.",
          "hints": [
            "One rounding per product."
          ],
          "solution": "<p>Each FP32 product carries a relative error of at most $u=2^{-24}$ (no underflow). By the triangle inequality the products together contribute at most $u\\sum|x_iw_i|$. Rounding of the FP64 additions is smaller by a factor of order $10^{-4}$ at least, for a chain of a few hundred additions. Relative to $|S|$: $u\\kappa=30\\cdot6\\cdot10^{-8}=1.8\\cdot10^{-6}$. In our run with random weights the error was $5\\cdot10^{-12}$ of $\\sum|x_iw_i|$, since the roundings have both signs and cancel.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$u\\sum|x_iw_i|$ with reason"
            },
            {
              "pts": 1,
              "item": "$1.8\\cdot10^{-6}$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Predict the time of C. Which version would you put into a library for this card, and which for a card with a ratio of 2:1?",
          "hints": [
            "Eight FP32 operations per element."
          ],
          "solution": "<p>Arithmetic: $8\\cdot2^{26}/12.7\\cdot10^{12}=0.04$ ms, so memory decides: 1.61 ms (measured 1.58 to 1.59). C has the same product error as B and the same time. On our card B is the simpler choice and C is needed only if more FP64 work would be added. With 2:1 the FP64 slots are cheap: take A, which is exact in the products.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "1.61 ms, memory"
            },
            {
              "pts": 1,
              "item": "Reasoned choice for both cards"
            }
          ]
        }
      ],
      "takeaway": "Count conversions like operations. One superfluous cast can move a kernel from the memory limit to the FP64 limit."
    },
    {
      "id": "gpu-quant-x3",
      "title": "Where to spend the paths",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Giles, Practical 2: mathematical notes on Monte Carlo estimators",
        "url": "https://people.maths.ox.ac.uk/gilesm/cuda/prac2/MC_notes.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>We estimate $\\Delta=\\mathbb E X-\\mathbb E Y$, where $X$ and $Y$ are the maximum drawdowns of two strategies with standard deviations $\\sigma_X,\\sigma_Y$. A path of either strategy costs the same time $c$ on a given machine. The GPU makes paths 14 times faster than the CPU.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Let $\\sigma_X=\\sigma_Y$. The CPU uses common random numbers with correlation $\\rho$ between $X$ and $Y$, the GPU independent paths, half for each strategy. From which $\\rho$ on is the CPU faster to the same standard error?",
          "hints": [
            "Compare time per pair times variance."
          ],
          "solution": "<p>Variance per pair: $2\\sigma^2(1-\\rho)$ against $2\\sigma^2$. Time per pair: $14\\cdot2c$ against $2c$ (with $c$ for the GPU). The CPU wins if $14(1-\\rho)\\lt1$, that is $\\rho\\gt13/14=0.929$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both variances per pair"
            },
            {
              "pts": 1,
              "item": "Products of time and variance"
            },
            {
              "pts": 1,
              "item": "$\\rho\\gt0.929$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now independent paths, $m$ for $X$ and $k$ for $Y$ with $m+k=M$ fixed. Prove that the variance of the estimate is at least $(\\sigma_X+\\sigma_Y)^2/M$, and find the split that attains it.",
          "hints": [
            "Cauchy-Schwarz for the vectors $(\\sigma_X/\\sqrt m,\\sigma_Y/\\sqrt k)$ and $(\\sqrt m,\\sqrt k)$."
          ],
          "solution": "<p>The variance is $V=\\sigma_X^2/m+\\sigma_Y^2/k$. By Cauchy-Schwarz $(\\sigma_X+\\sigma_Y)^2=\\big(\\tfrac{\\sigma_X}{\\sqrt m}\\sqrt m+\\tfrac{\\sigma_Y}{\\sqrt k}\\sqrt k\\big)^2\\le V\\,(m+k)$. Hence $V\\ge(\\sigma_X+\\sigma_Y)^2/M$. Equality holds exactly when the vectors are proportional: $\\sigma_X/m=\\sigma_Y/k$, so $m:k=\\sigma_X:\\sigma_Y$ (up to rounding to integers). $\\blacksquare$</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Variance formula"
            },
            {
              "pts": 3,
              "item": "Inequality with proof"
            },
            {
              "pts": 1,
              "item": "Optimal split"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "How much variance does the best split save against $m=k$ for $(\\sigma_X,\\sigma_Y)=(8.86,8.19)$, and for $(9,3)$?",
          "hints": [
            "Equal split: $V=2(\\sigma_X^2+\\sigma_Y^2)/M$."
          ],
          "solution": "<p>$(17.05)^2=290.7$ against $2(78.5+67.1)=291.2$: a saving of 0.15%. For $(9,3)$: $144$ against $180$, a saving of 20%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.15%"
            },
            {
              "pts": 1,
              "item": "20%"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Give a pair of strategies for which common random numbers make the estimate of the difference worse, and say what to do instead.",
          "hints": [
            "What sign must the covariance have?"
          ],
          "solution": "<p>The variance is $\\sigma_X^2+\\sigma_Y^2-2\\,\\mathrm{Cov}$, so a negative covariance hurts. Example: a strategy that is long a market and one that is short the same market. A path with a deep drawdown for one is good for the other. Then use the normals $z$ for one and $-z$ for the other (they have the same distribution), or independent paths.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Example with negative covariance"
            },
            {
              "pts": 1,
              "item": "Remedy: opposite sign or independent"
            }
          ]
        }
      ],
      "takeaway": "Common random numbers with high correlation are worth more than a graphics card. Fine-tuning the split between similar variants is worth nothing."
    },
    {
      "id": "gpu-quant-x4",
      "title": "From split to split by exchanging two blocks",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Bailey et al., §2.2 (the splits); Higham (1993), (2.6)",
        "url": "https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>The splits of $S$ blocks can be listed so that each differs from the one before by a single exchange: one block leaves, one enters. (This is a known result on combinations; take it as given.) So a program could keep the in-sample sum $a$ of a strategy and update it. Take $S=20$ and only the $M=\\binom{19}{9}=92{,}378$ splits that contain the first block. All block sums satisfy $|B_s|\\le\\beta$. Arithmetic is FP32, $u=2^{-24}$, $\\gamma_h=hu/(1-hu)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "How many additions per split and strategy does the update need for one sum, and how many the direct way (start from block 1 and add the others)? What do subset tables need?",
          "hints": [
            "Leaving is one subtraction."
          ],
          "solution": "<p>Update: 2. Direct: 10 blocks in sample, 9 additions. Tables: 1.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "2 against 9"
            },
            {
              "pts": 1,
              "item": "Tables: 1"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "The list starts from an exact sum $a_0$ and is never refreshed. Prove a bound for the error of the last sum and evaluate it. Then evaluate it for a program that recomputes $a$ exactly every 64 splits. What do you conclude?",
          "hints": [
            "The final value is a sum computed in order. Which terms, and how many?",
            "$|a_0|\\le10\\beta$."
          ],
          "solution": "<p>After $m$ exchanges the value is the in-order sum of $a_0$ and $2m$ terms $\\pm B_s$. By the error bound for sums, with at most $h=2m$ additions per term, the error is at most $\\gamma_{2m}\\big(|a_0|+2m\\beta\\big)\\le\\gamma_{2m}(10+2m)\\beta$. $\\blacksquare$</p><p>At the end $m=92{,}377$, $2m=184{,}754$, $\\gamma=0.0111$: the bound is $0.0111\\cdot184{,}764\\,\\beta\\approx2{,}060\\,\\beta$, while the sum itself is at most $10\\beta$. The guarantee is worthless (the actual error is typically far smaller, but we cannot prove it). With a refresh every 64 splits there are at most 63 exchanges, $2m=126$, $\\gamma=7.5\\cdot10^{-6}$, and the bound is $7.5\\cdot10^{-6}\\cdot136\\,\\beta=1.0\\cdot10^{-3}\\beta$: about $10^{-4}$ of the largest possible sum. Refresh.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "In-order sum with 2m terms, bound proved"
            },
            {
              "pts": 1,
              "item": "About $2{,}060\\,\\beta$: useless"
            },
            {
              "pts": 1,
              "item": "About $10^{-3}\\beta$ with refresh"
            },
            {
              "pts": 1,
              "item": "Conclusion"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Consider $S=24$ and $N=1{,}000$ with subset tables for sums and sums of squares. How large are the tables? If no table entry were ever found in a cache, how long would the reading take at 334 GB/s?",
          "hints": [
            "Two halves of 12 blocks.",
            "$\\binom{23}{11}=1{,}352{,}078$."
          ],
          "solution": "<p>$2^{12}=4{,}096$ rows per half, two halves, two statistics, 1,000 strategies, 4 bytes: $65.5$ MB. That does not fit into any cache of the card. Each pair of splits reads 2 rows for each of 2 statistics: 16 bytes per strategy, $1{,}352{,}078\\cdot1{,}000\\cdot16=21.6$ GB, 65 ms. (An upper estimate for the traffic: splits with the same first-half row could share it.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "65.5 MB"
            },
            {
              "pts": 1,
              "item": "16 bytes per pair and strategy"
            },
            {
              "pts": 1,
              "item": "About 65 ms"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Why does the update method, as described, not suit a GPU, and how does the refresh of part (b) help?",
          "hints": [
            "Which split can start before the previous one is finished?"
          ],
          "solution": "<p>It is one chain of 92,378 dependent steps: a split cannot start before the one before is done. Only the strategies would be parallel. With a refresh every 64 splits the list falls into $\\lceil92{,}378/64\\rceil=1{,}444$ independent chains, which can run at the same time, one per block. The measure against rounding also creates the parallelism.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Dependent chain"
            },
            {
              "pts": 1,
              "item": "1,444 independent chains"
            }
          ]
        }
      ],
      "takeaway": "An update saves operations and costs independence and accuracy. Restarting it at intervals gives back both."
    },
    {
      "id": "gpu-quant-x5",
      "title": "The uniform number that is exactly one",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "GPU Gems 3, ch. 37 (transforms to normal numbers); CPG §5.6.1",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-37-efficient-random-number-generation-and-application",
        "relation": "motivated by"
      },
      "stem": "<p>A kernel turns a 32-bit random integer $k$ into $U=\\mathrm{fl}\\big(\\mathrm{fl}(k)\\cdot2^{-32}+2^{-33}\\big)$ in FP32 and then computes a normal number. In exact arithmetic $0\\lt U\\lt1$. Rounding is to nearest, ties to even. The study simulates $2^{20}$ paths of 2,520 days.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find all $k$ for which the computed $U$ equals 1, and the probability of this.",
          "hints": [
            "What is the FP32 spacing just below $2^{32}$?",
            "The largest FP32 number below 1 is $1-2^{-24}$."
          ],
          "solution": "<p>Just below $2^{32}$ the spacing is $2^{32-24}=256$. An integer $k\\ge2^{32}-128$ rounds to $2^{32}$ (the tie at $2^{32}-128$ goes to the even neighbour, a power of two). Then $U=\\mathrm{fl}(1+2^{-33})=1$.</p><p>The next smaller FP32 value is $2^{32}-256$, which gives $1-2^{-24}+2^{-33}$. This rounds to $1-2^{-24}\\lt1$. So exactly the 128 integers from $2^{32}-128$ on give $U=1$, with probability $2^{-25}=3.0\\cdot10^{-8}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Spacing 256"
            },
            {
              "pts": 2,
              "item": "Exactly 128 integers, both sides checked"
            },
            {
              "pts": 1,
              "item": "$2^{-25}$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "What do these methods return for $U=1$: (i) $\\sqrt{-2\\ln U}\\cos(\\cdot)$, (ii) the inverse normal distribution function $\\Phi^{-1}(U)$, (iii) $-\\ln(1-U)$ for an exponential waiting time? Can $U=0$ occur?",
          "hints": [
            "$\\ln1=0$."
          ],
          "solution": "<p>(i) $\\ln1=0$, the radius is 0 and the normal number is 0: harmless. (ii) $\\Phi^{-1}(1)=+\\infty$. (iii) $-\\ln0=+\\infty$. $U=0$ cannot occur, since the smallest value is $2^{-33}$, which FP32 represents. So Box-Muller survives by the form of its formula, and the other two do not.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "(i) zero, harmless"
            },
            {
              "pts": 1,
              "item": "(ii) and (iii) infinite"
            },
            {
              "pts": 1,
              "item": "$U\\ge2^{-33}$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Suppose the drawdown kernel of the lesson used $\\Phi^{-1}$. How many infinite returns do you expect in the study? What does the recursion $D\\leftarrow\\max(D-\\mu-z,0)$ do with one, and would you notice?",
          "hints": [
            "$z=+\\infty$ is a gain."
          ],
          "solution": "<p>$2^{20}\\cdot2520\\cdot2^{-25}=78.75$, about 79. A gain of $+\\infty$ gives $\\max(-\\infty,0)=0$: the drawdown restarts from zero, and the path continues with ordinary numbers. The output is finite and looks normal; the maximum drawdown of at most 79 paths among a million is a little too small. Nobody would notice. In a kernel that sums returns the same number would produce an infinite mean at once.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 79"
            },
            {
              "pts": 1,
              "item": "Reset to zero, finite output"
            },
            {
              "pts": 1,
              "item": "Unnoticed, biased downwards"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Show that $U=(j+\\frac12)\\,2^{-23}$ with $j=\\lfloor k/2^9\\rfloor$ is computed exactly in FP32 and stays strictly between 0 and 1. What is the largest $|\\Phi^{-1}(U)|$, given $\\Phi^{-1}(2^{-24})=-5.29$? What is the price?",
          "hints": [
            "$U=(2j+1)/2^{24}$."
          ],
          "solution": "<p>$j$ has 23 bits, so $2j+1\\lt2^{24}$ is an integer that FP32 holds exactly; the same is true for $j+\\frac12=(2j+1)/2$, and the multiplication by a power of two is exact. $1\\le2j+1\\le2^{24}-1$ gives $2^{-24}\\le U\\le1-2^{-24}$. The set is symmetric about $\\frac12$, so $|\\Phi^{-1}(U)|\\le5.29$.</p><p>Price: only $2^{23}$ different values, and no normal number beyond 5.29. A true normal exceeds this in absolute value with probability $1.2\\cdot10^{-7}$, about 315 times in this study. For drawdowns that hardly matters, for extreme-value work it does.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Exactness and range proved"
            },
            {
              "pts": 1,
              "item": "5.29, and the lost tail"
            }
          ]
        }
      ],
      "takeaway": "“Strictly between 0 and 1” is a statement about real numbers. After rounding it must be proved again, and whether a failure is visible depends on what comes next."
    },
    {
      "id": "gpu-quant-x6",
      "title": "What is left of a factor of ten",
      "points": 10,
      "difficulty": 1,
      "source": {
        "label": "CuPy — Performance Best Practices, One-Time Overheads",
        "url": "https://docs.cupy.dev/en/stable/user_guide/performance.html",
        "relation": "motivated by"
      },
      "stem": "<p>A nightly job takes 120 s: 48 s loading and parsing, 54 s rolling regressions in a NumPy loop, 18 s writing a report. A compiled CPU version makes the regressions 20 times faster than now. A GPU kernel makes them 10 times faster than the compiled version, but needs 0.5 s to start and 0.2 s for transfers.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Total time with the compiled CPU version, and the speed-up of the whole job?",
          "hints": [
            "Only one of the three parts changes."
          ],
          "solution": "<p>$54/20=2.7$ s. Total $48+2.7+18=68.7$ s, a speed-up of $1.75$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "68.7 s"
            },
            {
              "pts": 1,
              "item": "1.75"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Total time with the GPU version, and its gain over (a)?",
          "hints": [
            "Add start and transfers."
          ],
          "solution": "<p>$0.27+0.7=0.97$ s. Total $66.97$ s: 1.7 s or 2.5% better than (a).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "66.97 s"
            },
            {
              "pts": 1,
              "item": "1.7 s, 2.5%"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "What is the largest possible speed-up from any work on the regressions?",
          "hints": [
            "Let their time go to zero."
          ],
          "solution": "<p>With zero time for them: $120/66=1.82$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Regressions set to zero, 66 s remain"
            },
            {
              "pts": 1,
              "item": "1.82"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "In research the same data are loaded once, the regressions run for 300 parameter sets, and one report is written. Compare the compiled CPU version with the GPU. The data stay on the card. Which decision do you take for the nightly job and which for the research job?",
          "hints": [
            "Start and upload happen once."
          ],
          "solution": "<p>CPU: $66+300\\cdot2.7=876$ s. GPU: $66+0.7+300\\cdot0.27=147.7$ s, 5.9 times faster. The nightly job: compile it for the CPU, and if it must become faster, look at loading. The research job: a GPU is worth the work, if it is run often enough.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "876 s"
            },
            {
              "pts": 1,
              "item": "147.7 s, factor 5.9"
            },
            {
              "pts": 2,
              "item": "Both decisions with reason"
            }
          ]
        }
      ],
      "takeaway": "The same kernel gains 2.5% in one job and a factor of six in the other. The number of repetitions between loading and writing decides."
    },
    {
      "id": "gpu-quant-x7",
      "title": "A block bootstrap as one matrix product",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Bailey et al., §2.2 (block structure); the product is ours",
        "url": "https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>We want bootstrap distributions of the Sharpe ratios of $N=1{,}000$ strategies on $T=2{,}560$ days. The days are cut into $S=64$ blocks. A bootstrap sample draws 64 blocks independently and with replacement. $R=100{,}000$ samples. $B$ holds the block sums of $r$ and $r^2$ in $2N$ columns. The CPU does 800 GFLOP/s in FP32 matrix products, the GPU at most 12.74 TFLOP/s with 334 GB/s.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Define a matrix $A$ such that $AB$ contains everything needed. What are its shape and entries, and how does one get the Sharpe ratio?",
          "hints": [
            "Blocks may appear more than once."
          ],
          "solution": "<p>$A$ is $R\\times S$, and $A_{js}$ is the number of times that block $s$ appears in sample $j$; its rows add up to 64. $(AB)_j$ holds $a=\\sum r$ and $b=\\sum r^2$ over the sample, which always has $h=T$ rows. Then $\\mathrm{SR}=a/\\sqrt{hb-a^2}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$R\\times S$, counts"
            },
            {
              "pts": 1,
              "item": "Sharpe ratio with $h=T$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compare the floating-point operations of the direct way (4 per number read) with those of the product, and give the time bounds for the product by arithmetic on both machines.",
          "hints": [
            "A product of $R\\times S$ and $S\\times2N$ needs $2\\cdot R\\cdot S\\cdot2N$."
          ],
          "solution": "<p>Direct: $R\\,T\\,N\\cdot4=1.0\\cdot10^{12}$. Product: $2\\cdot10^5\\cdot64\\cdot2{,}000=2.56\\cdot10^{10}$, 40 times less. CPU: 32 ms. GPU: 2.0 ms.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$10^{12}$"
            },
            {
              "pts": 1,
              "item": "$2.56\\cdot10^{10}$"
            },
            {
              "pts": 1,
              "item": "32 and 2.0 ms"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "How large is the result? What follows for the GPU time, and how would you organise the computation so that the memory of the card and the bus are no problem?",
          "hints": [
            "Compare the time for writing with the time for arithmetic."
          ],
          "solution": "<p>$10^5\\times2{,}000$ floats: 800 MB. Writing them takes 2.4 ms, more than the arithmetic bound of 2.0 ms, so memory limits at least as much. Sending them to the host would take 36 ms or more at 22 GB/s and destroy the gain. So: batches of samples, compute the Sharpe ratios on the card, and return only quantiles or counts per strategy.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "800 MB, 2.4 ms"
            },
            {
              "pts": 1,
              "item": "Transfer dominates"
            },
            {
              "pts": 1,
              "item": "Batches; reduce on the card"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "For one column with block sums $B_1,\\dots,B_S$ prove that the bootstrap sum $a^*=\\sum_sA_sB_s$ has mean $\\sum_sB_s$ and variance $\\sum_s(B_s-\\bar B)^2$, given the data. How can this test your program?",
          "hints": [
            "Write the sum as a sum over the draws instead of over the blocks."
          ],
          "solution": "<p>Let $I_1,\\dots,I_S$ be the drawn block numbers, independent and uniform on $\\{1,\\dots,S\\}$. Then $a^*=\\sum_{k=1}^SB_{I_k}$, a sum of $S$ independent, identically distributed terms. Each has mean $\\bar B$ and variance $\\frac1S\\sum_s(B_s-\\bar B)^2$. Multiply both by $S$. $\\blacksquare$</p><p>Test: the average and the variance of a column of $AB$ over $R$ samples must agree with these two numbers within their Monte Carlo error; for the mean this is $\\sqrt{\\mathrm{Var}(a^*)/R}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sum over draws"
            },
            {
              "pts": 2,
              "item": "Mean and variance"
            },
            {
              "pts": 1,
              "item": "Test with its error"
            }
          ]
        }
      ],
      "takeaway": "Counts in place of zeros and ones turn the split matrix of CSCV into a bootstrap. The result, not the arithmetic, becomes the bottleneck."
    }
  ]
});
