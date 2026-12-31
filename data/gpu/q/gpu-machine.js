LAB.extend("gpu-machine", {
  "questions": [
    {
      "id": "gpu-machine-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Two numbers, $F$ and $B$, and one line on a plot. Is the roofline still a useful model of a GPU in 2026, or a misleading one?</p><ol><li>State what the theorem claims and what it does not claim. Is an error of 95% on a set of kernels evidence against it?</li><li>Use the rolling mean with window 60 as evidence for each side.</li><li>What would you accept as a fair test between the simple and the detailed model, if the purpose is to choose what to optimise next? And if the purpose is to predict a run time?</li></ol>",
      "whyItMatters": "You will use such a model to accept or reject code you did not write. You need to know what a miss means.",
      "hints": [
        "Separate a bound from a prediction.",
        "A detailed model needs parameters. Who measures them, and what happens on the next chip?",
        "Consider the decision the model supports: a wrong diagnosis is costly, an imprecise time is often harmless."
      ],
      "keyPoints": [
        "As a lower bound on time the roofline cannot be wrong if $F$, $B$, $W$ and $Q$ are right. A large error means that the bound is not tight, which is information about an uncounted resource.",
        "For it: it showed at once that the long rolling means were limited by something else. Against it: read naively, it points to memory bandwidth ($I=7.4$ is left of the ridge), and saving bytes would have changed nothing.",
        "Adding one ceiling, the rate of loads from L1, brought the error from 69% down to about 4%. The dispute is partly about how many ceilings one still calls a roofline.",
        "For choosing the next step, compare how often each model names the right limiting resource. For run times, compare errors on kernels that were not used to fit parameters, and on a second chip.",
        "The steps in throughput between neighbouring sizes are invisible to any smooth bound. If you may choose the size (padding, batch length), this matters; if the size is given, less so."
      ],
      "followUps": [
        "Design a set of ten kernels on which the plain roofline would name the wrong resource at least half of the time.",
        "Would you let an automatic check reject an agent's timing because it lies below the roofline bound? Above ten times the bound?"
      ],
      "source": {
        "label": "Williams et al. (2008), §3–4 and the section on fallacies; Jarmusch & Chandrasekaran (2026); Chatterjee (2026)",
        "url": "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.pdf",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "A bound with two numbers is enough to find the limiting resource, and its simplicity is the point. Refine it with ceilings when needed.",
          "refs": [
            {
              "label": "Williams, Waterman & Patterson (2008) — Roofline",
              "url": "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.pdf"
            },
            {
              "label": "Yang et al. (2020) — Hierarchical Roofline Performance Analysis for Deep Learning Applications",
              "url": "https://arxiv.org/abs/2009.05257"
            }
          ]
        },
        {
          "position": "On current GPUs the naive roofline misses by more than 95%, and real performance is rugged. Use models built from microbenchmarks, or study the whole surface.",
          "refs": [
            {
              "label": "Jarmusch & Chandrasekaran (2026) — Microbenchmark-Driven Analytical Performance Modeling",
              "url": "https://arxiv.org/abs/2605.04178"
            },
            {
              "label": "Chatterjee (2026) — From Roofline to Ruggedness",
              "url": "https://arxiv.org/abs/2605.29752"
            }
          ]
        }
      ]
    },
    {
      "id": "gpu-machine-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A post claims: “We ported our backtester to the GPU: <strong>200× faster</strong>.” The details: the old version is a pandas script on one core; the new one is a set of hand-written kernels on a data-centre card; the time is measured from the first launch to the last launch; data loading (4 s before, 4 s now) is mentioned in a footnote; the old run took 400 s.</p><ol><li>List the separate comparisons that are mixed into the number 200.</li><li>Take the claim at its word, 2 s for the new kernels. What is the speed-up of the whole run, and its limit?</li><li>Which three measurements would you ask for? State for each what result would make you withdraw your criticism.</li></ol>",
      "whyItMatters": "Almost every reported speed-up is a ratio of two programs, two machines and two amounts of care.",
      "hints": [
        "Write the ratio as a product: language, threads, vectorisation, algorithm, hardware.",
        "Is loading inside or outside the 400 s? Do both cases.",
        "The clock stops at the last launch."
      ],
      "keyPoints": [
        "Mixed: interpreter against compiled code, one core against a whole chip, possibly a new algorithm, hardware of different price and power, and precision (float64 in pandas; what in the kernels?).",
        "With loading outside: $404/6=67$ for the whole run, with a limit of $404/4=101$. With loading inside the 400 s, the computing part fell from 396 to 2 s and the run from 400 to 6 s: again 67, with a limit of 100.",
        "The time ends at a launch, so it may exclude the last kernels and the copy of the results. It must end after a wait or a copy to the host.",
        "Requests: the time with a proper wait; a compiled version on all cores with the same algorithm and precision; agreement of the results. If the compiled CPU version still takes, say, 50 times longer, the hardware claim stands.",
        "The criticism does not show that the port was useless. If the old script was the only alternative in practice, 67 times faster is what the user gets."
      ],
      "followUps": [
        "In our lab the factor fell from 25 to 1.7 when the CPU code was compiled and used all cores. For which kinds of kernel would you expect it to stay large?",
        "How should cost enter: per hour of rental, per watt, per week of your time?"
      ],
      "source": {
        "label": "Horace He (2022), on overhead and asynchronous execution; CPG §2.5",
        "url": "https://horace.io/brrr_intro.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-machine-q3",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>In the bandwidth lab, $N$ warps each keep exactly one load of $b=128$ bytes in flight. Call the mean latency $W(N)$ and the achieved bandwidth $X(N)$.</p><ol><li>From Little's law and the two limits $X\\le B$ and $W\\ge W_0$, derive a lower bound for $W(N)$. Sketch it.</li><li>With $W_0=274$ ns and the true peak at the clock under load, $B=350$ GB/s, compare with the measured 300, 333, 400 and 515 ns at $N=336$, 672, 1,008 and 1,344. Where is the bound worst?</li><li>Explain why the excess is largest near the knee. Which feature of the arrivals would have to change to make the bound sharp?</li><li>A colleague fits $W(N)=W_0+cN$ and extrapolates to 5,376 loads. Compare with the measurement of 2.0 µs.</li></ol>",
      "whyItMatters": "This is the shape of every system with a queue, from memory controllers to order gateways: latency flat, then a knee, then linear.",
      "hints": [
        "$X=Nb/W$ in all cases.",
        "$W\\ge Nb/B$ is Little's law read backwards.",
        "Near the knee the memory is busy most of the time but not always; random arrivals then sometimes wait and sometimes leave it idle."
      ],
      "keyPoints": [
        "$W(N)\\ge\\max(W_0,\\,Nb/B)$: flat until $N^\\star=BW_0/b\\approx750$, then a line through the origin with slope $b/B=0.366$ ns per warp.",
        "The bound gives 274, 274, 369 and 492 ns. The measured values exceed it by 9%, 22%, 9% and 5%. The worst place is just below the knee.",
        "Little's law is exact at every point; the excess comes from variability. A plausible picture, which we did not test: loads collide at single memory channels and banks while others are idle. With perfectly regular, evenly spread arrivals the bound would be reached.",
        "The bound at 5,376 loads is $5{,}376\\cdot128/350=1{,}966$ ns, close to the measured 2,025. The straight-line fit through $W_0$ and 515 ns has $c=0.179$ and gives 1,240 ns, a bandwidth of 555 GB/s, which is impossible.",
        "A fit without the capacity limit fails exactly where it is used to extrapolate."
      ],
      "followUps": [
        "Replace the fixed number of customers by random arrivals at rate $\\lambda$. How does the latency behave as $\\lambda b\\to B$, and why can it not diverge in the lab?",
        "Where does an exchange gateway sit on this curve at the open? What plays the role of $N$?"
      ],
      "source": {
        "label": "Little (2011), theorems LL.1 and LL.2",
        "url": "https://people.cs.umass.edu/~emery/classes/cmpsci691st/readings/OS/Littles-Law-50-Years-Later.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-machine-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>A study compares two data-centre GPUs. Card H has 13.4 times the memory bandwidth of card G and 2.5 times its instruction throughput. The workload is a set of data-frame queries in memory: filters, joins, group-bys, sorts.</p><ol><li>Before opening the paper: give a range for the speed-up of H over G, using only the roofline, and say what each end of the range means.</li><li>The measured speed-up of the whole benchmark is 5.2. Assume every kernel is purely bandwidth-bound or purely compute-bound on both cards. What share of G's time was bandwidth-bound?</li><li>Why is this assumption too simple, and in which direction does it err?</li><li>What would you predict for your panel code, which is mostly elementwise steps, rolling statistics and cross-sectional ranks?</li></ol>",
      "whyItMatters": "Choosing hardware is a forecast about your own mix of kernels. The headline number of a new card says little about it.",
      "hints": [
        "The two pure cases give the ends of the range.",
        "Times add: use the general form of Amdahl's law with two speed-ups.",
        "A kernel can be bandwidth-bound on the old card and compute-bound on the new one."
      ],
      "keyPoints": [
        "Range 2.5 (all compute-bound) to 13.4 (all bandwidth-bound).",
        "With share $u$ bandwidth-bound: $u/13.4+(1-u)/2.5=1/5.2$. So $0.4-0.3254u=0.1923$ and $u\\approx0.64$.",
        "A kernel that sits left of the ridge on G can lie right of it on H, because H's ridge is lower by a factor of $13.4/2.5=5.4$. Such a kernel gains something between 2.5 and 13.4. So the share limited by bandwidth on G was larger than 0.64. The authors report exactly this: with more bandwidth, kernels become compute-bound.",
        "Elementwise steps gain most. Rolling statistics with a straight sum are limited by the rate of loads from L1 and gain with the number and clock of the SMs. Ranks need sorting, with many instructions per byte."
      ],
      "followUps": [
        "Which measurement on card G alone would let you predict the speed-up on H?",
        "The usual slogan is that arithmetic grows faster than memory. How can both this study and the slogan be right?"
      ],
      "source": {
        "label": "Hepkema et al. (2026) — Over the Memory Wall, Into the Instruction Wall",
        "url": "https://arxiv.org/abs/2608.13696",
        "relation": "motivated by"
      }
    },
    {
      "id": "gpu-machine-q5",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>You receive a kernel as a black box: you may call it with arrays you choose and time it honestly, but you have no profiler and no source. Design at most five experiments that tell whether it is limited by (a) launches and other fixed costs, (b) memory bandwidth, (c) arithmetic, (d) too few threads or dependent loads. For every experiment, say what each hypothesis predicts. State which cases your design cannot separate.</p>",
      "whyItMatters": "Agents hand you kernels, and profilers are not always available. Timing under controlled changes is always available.",
      "hints": [
        "Change one thing: the size of the data, the data type, the clock of memory or core, the memory order.",
        "Fixed costs: does the time grow with the size?",
        "Bytes over time gives a number that can be compared with the roof."
      ],
      "keyPoints": [
        "Size sweep: time constant for small sizes and then proportional separates fixed costs from the rest.",
        "Bytes that must move, divided by the time: near 90% of the measured bandwidth means bandwidth-bound; far below excludes it, unless the kernel moves more bytes than necessary.",
        "Data type: from float32 to float64 a bandwidth-bound kernel takes 2 times longer, an arithmetic-bound one on this card up to 64 times. A latency-bound one hardly changes.",
        "Lowering the core clock (if allowed) slows arithmetic and caches, not graphics memory; the memory clock does the opposite.",
        "Not separable without more information: a kernel limited by loads from L1 from one limited by arithmetic, since both follow the core clock; a kernel with needless traffic from a needful one."
      ],
      "followUps": [
        "Which experiment would you automate as a gate for generated kernels?",
        "Horace He suggests enlarging the data to detect overhead. When does this test mislead?"
      ],
      "source": {
        "label": "Original, using Horace He (2022) on telling the regimes apart",
        "url": "https://horace.io/brrr_intro.html",
        "relation": "original"
      }
    },
    {
      "id": "gpu-machine-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Porting makes 1,000 variants of a strategy as cheap as 40 were. Connect three things you know: Amdahl's law, Gustafson's remark that problems grow with the machine, and the expected maximum of many Sharpe ratios under the null.</p><ol><li>For a sweep with $M$ variants, which parts of the run time grow with $M$ and which do not? What happens to the serial share?</li><li>The best of $M$ independent null strategies has an expected Sharpe estimate of roughly $\\sqrt{2\\ln M}$ standard errors. What does going from 40 to 1,000 cost in evidence?</li><li>What would you record in the sweep, now that computing is cheap, so that the extra variants become information rather than noise?</li></ol>",
      "whyItMatters": "The first effect of a faster backtester is more selection bias. It is better to plan for it before the port.",
      "hints": [
        "Loading and the upload are done once.",
        "Compute $\\sqrt{2\\ln40}$ and $\\sqrt{2\\ln1000}$. The formula is only the leading term.",
        "Variants are correlated, so the effective number of trials is smaller."
      ],
      "keyPoints": [
        "Loading, upload and shared preprocessing are fixed; signals, stops and statistics grow with $M$. The serial share falls only if the per-variant work is parallel. A stop rule in a Python loop grows with $M$ and keeps its share.",
        "$\\sqrt{2\\ln40}=2.72$ and $\\sqrt{2\\ln1000}=3.72$ standard errors: the hurdle rises by about one standard error. (Simulated expected maxima are lower, about 2.2 and 3.2, with the same difference.)",
        "Keep the daily profits of all variants (1,000 × 2,520 float32 values are only 10 MB). They allow the effective number of trials, a deflated Sharpe ratio and the probability of backtest overfitting to be computed.",
        "Cheap computing is better spent on the null: resampled or simulated panels through the same pipeline."
      ],
      "followUps": [
        "How would you use the GPU to estimate the null distribution of the best Sharpe ratio for your correlated grid?",
        "When is a larger grid harmless, or even helpful?"
      ],
      "source": {
        "label": "Original; background in the lesson on the False Strategy Theorem and the Deflated Sharpe Ratio",
        "url": "#/m/fml-backtest-overfitting/learn/1",
        "relation": "original"
      }
    },
    {
      "id": "gpu-machine-q7",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>The roofline sees a kernel only through $W$ and $Q$. Construct three pairs of kernels to show what it misses. In each pair both kernels have the same $W$ and the same $Q$ (arrays much larger than L2), but on the RTX 3060 their times differ by at least a factor of 3, for a different reason in each pair:</p><ol><li>dependent against independent memory accesses;</li><li>the number of threads;</li><li>a cache level that the count ignores.</li></ol><p>Estimate each factor from the numbers of this module. Then add the smallest extra count that would let the model see the difference.</p>",
      "whyItMatters": "A model is understood when you can build the case that breaks it.",
      "hints": [
        "Little's law is about loads in flight. Nothing in $Q$ says how many there are.",
        "For the second pair the kernels may be identical.",
        "For the third, compare few operations per L1 load with many."
      ],
      "keyPoints": [
        "Dependent: a pointer chase with one warp per SM reads its lines at 12.5 GB/s; a plain read of the same bytes at about 330. Factor 26. The missing count is the largest number of loads in flight.",
        "Threads: the same reading kernel run by 94 warps with one load each reaches at most $94\\cdot128/274=44$ GB/s against about 330. Factor 7.5.",
        "L1: per element, 60 additions of 60 loaded values (a straight rolling mean) against 60 additions in registers on one loaded value. Both read 4 and write 4 bytes of memory traffic. The first takes about 4.8 ms for $2^{26}$ elements, the second about 1.6. Factor 3. The missing count is the number of loads served by L1 (the ceiling is half a warp load per clock and SM, whatever the width of the values).",
        "The extended bound is $t\\ge\\max_jU_j/R_j$ over FLOP, memory bytes and L1 loads, together with bandwidth $\\le N_{\\max}b/W_0$."
      ],
      "followUps": [
        "Is there a pair with equal FLOP, memory bytes, L1 bytes and loads in flight, and still a factor of 3? Think of what 32 threads do together.",
        "Which of the three pairs would an ordinary CPU also show?"
      ],
      "source": {
        "label": "Williams et al. (2008), section on fallacies (latency and Little's law)",
        "url": "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.pdf",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "gpu-machine-x1",
      "title": "A nightly job with four parts",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Hill & Marty (2008), sidebar on Amdahl's Law, extended to several parts",
        "url": "https://research.cs.wisc.edu/multifacet/papers/ieeecomputer08_amdahl_multicore.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A nightly research job takes one unit of time: loading and parsing 8%, features 60%, regressions 25%, report 7%. A port makes the features 20 times and the regressions 8 times faster. It adds transfers of 3% of the old run time.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Parts $i=1,\\dots,m$ take shares $s_i$ of the old time ($\\sum s_i=1$). Part $i$ becomes $S_i\\ge1$ times faster, and new work of $c\\ge0$ (in units of the old time) is added. Nothing overlaps. Derive the speed-up. Show that it is at most $\\max_iS_i$, and at most $1/(c+s_j)$ if part $j$ is not accelerated.</p>",
          "hints": [
            "Add the new times.",
            "Replace every $S_i$ by the largest."
          ],
          "solution": "<p>The new time is $T'=c+\\sum_is_i/S_i$, so the speed-up is $1/T'$. With $S=\\max_iS_i$: $T'\\ge\\sum_is_i/S=1/S$, hence $1/T'\\le S$. If $S_j=1$, then $T'\\ge c+s_j$ because all other terms are non-negative, hence $1/T'\\le1/(c+s_j)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "new time as a sum, including the added work"
            },
            {
              "pts": 1,
              "item": "bound by the largest factor"
            },
            {
              "pts": 1,
              "item": "bound by the unaccelerated part and the added work"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Compute the speed-up of the port. What is its limit if features and regressions took no time at all?</p>",
          "hints": [
            "Loading, report and transfers stay."
          ],
          "solution": "<p>$T'=0.08+0.60/20+0.25/8+0.07+0.03=0.08+0.03+0.03125+0.07+0.03=0.24125$, a speed-up of $4.15$. With features and regressions at zero: $1/(0.08+0.07+0.03)=1/0.18=5.6$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.24125 and 4.15"
            },
            {
              "pts": 1,
              "item": "limit 5.6"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Two proposals cost a week each: (i) make the features 60 instead of 20 times faster; (ii) make loading 4 times faster with a binary file format. Which one do you choose, and what would the speed-up be?</p>",
          "hints": [
            "Compute the time saved in units of the old run."
          ],
          "solution": "<p>(i) saves $0.03-0.01=0.02$: $T'=0.22125$, speed-up $4.52$. (ii) saves $0.08-0.02=0.06$: $T'=0.18125$, speed-up $5.52$. Choose (ii). Tripling the speed of the fastest part gains a third of what the unglamorous part gives.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "4.52 for the features"
            },
            {
              "pts": 1,
              "item": "5.52 for loading"
            },
            {
              "pts": 1,
              "item": "choice with the comparison of saved time"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>A colleague profiles the new version and reports: “Three quarters of the program are not accelerated, so Amdahl limits us to $1/0.75=1.3$ times.” Where does the 75% come from, and what is wrong with the conclusion? What does the 1.3 really tell us?</p>",
          "hints": [
            "On which machine was the share measured?"
          ],
          "solution": "<p>The parts that were not accelerated take $0.08+0.07+0.03=0.18$ of the new time $0.24125$, which is $74.6\\%$. This is a share of the <em>new</em> time, Gustafson's $s'$. Amdahl's formula relative to the old program needs the share of the old time. The number $1/0.746=1.34$ is correct for another question: the most that <em>further</em> work on features and regressions can still bring, starting from today's version ($5.56/4.15=1.34$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "74.6% identified as a share of the new time"
            },
            {
              "pts": 1,
              "item": "error: mixing the two clocks"
            },
            {
              "pts": 1,
              "item": "right reading: remaining gain from the accelerated parts"
            }
          ]
        }
      ],
      "takeaway": "Times add; speed-ups do not. Always ask on which machine a share was measured."
    },
    {
      "id": "gpu-machine-x2",
      "title": "Binary search on 43,008 threads",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "CPG §5.1.3 (limits) and §2.3.4.1 (32-byte transactions); Little (2011)",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/",
        "relation": "motivated by"
      },
      "stem": "<p>Every trade must be matched to the last quote before it: a binary search in a sorted table of $2^{24}$ four-byte time stamps (64 MB). Each thread does one search after another. A search has 24 dependent probes. Use this model of the RTX 3060: the first 16 probes hit L2 at 112 ns each; the next 6 each fetch a 32-byte sector from graphics memory at 274 ns; the last 2 find their data in the sector just fetched, at 20 ns. Bandwidth is 360 GB/s, and 43,008 threads are resident. Queries are random.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Justify the split 16 / 6 / 2. L2 has 2.25 MB.</p>",
          "hints": [
            "How many different keys can the first $j$ probes touch?",
            "Eight keys share a sector."
          ],
          "solution": "<p>Probe $j$ halves an interval, so it looks at one of $2^{j-1}$ possible keys. The first 16 probes together touch at most $2^{16}-1=65{,}535$ different keys. They are far apart, so each lies in its own 32-byte sector: $65{,}535\\times32$ B $=2.1$ MB, which just fits into 2.25 MB. A 17th level would double this. At the other end, a sector holds 8 keys. Once the remaining interval has 8 keys, which is so before the last 3 probes, these probes stay in one aligned sector: the first of them fetches it, the last 2 hit. That leaves probes 17 to 22, six fetches. (It is an upper count: probe 21 has touched the same sector already in about half of the cases.) All this describes one search on an idle card; part (d) tests it on a full one.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "number of distinct keys in the first 16 levels"
            },
            {
              "pts": 1,
              "item": "2.1 MB against 2.25 MB"
            },
            {
              "pts": 1,
              "item": "last probes share a sector"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Compute the time of one search on an idle card. How many searches per second does one thread do? How many would the whole chip do if latency were the only limit?</p>",
          "hints": [
            "Dependent probes add up."
          ],
          "solution": "<p>$16\\cdot112+6\\cdot274+2\\cdot20=1{,}792+1{,}644+40=3{,}476$ ns. One thread: $1/3.476\\text{ }\\mu\\text{s}\\approx288{,}000$ per second. All: $43{,}008/3.476\\cdot10^{-6}=1.24\\cdot10^{10}$ per second.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "3,476 ns"
            },
            {
              "pts": 1,
              "item": "288,000 per second"
            },
            {
              "pts": 1,
              "item": "1.24·10^10 per second"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Add the memory bandwidth. Which limit is active, and how many warps would be enough to reach it?</p>",
          "hints": [
            "Bytes per search from graphics memory.",
            "Little's law with searches as items."
          ],
          "solution": "<p>A search moves $6\\cdot32=192$ bytes, so memory allows at most $360\\cdot10^9/192=1.88\\cdot10^9$ searches per second. This is 6.6 times less than the latency limit, so bandwidth is active. By Little's law the searches in flight must be at least $1.88\\cdot10^9\\times3.476\\cdot10^{-6}=6{,}518$, one per thread: 204 warps, 15% of the 1,344 places.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "192 bytes and 1.88·10^9 per second"
            },
            {
              "pts": 1,
              "item": "bandwidth is the active limit"
            },
            {
              "pts": 1,
              "item": "6,518 threads, 204 warps"
            }
          ]
        },
        {
          "label": "d",
          "points": 5,
          "prompt": "<p>We ran it with $2^{25}$ random queries and all places filled: $3.1\\cdot10^8$ searches per second (best of 10, three runs), one sixth of the bound in (c). With the same queries sorted first: $1.0$ to $1.1\\cdot10^{10}$ per second. Three more measurements on the same card:</p><ul><li>(i) scattered 4-byte loads from a 64 MB array, each in a sector of its own, arrive at $3.6\\cdot10^9$ per second, whether a thread has one or eight of them in flight;</li><li>(ii) if the results of the first 12 probes are given to every search, the rate is $3.15\\cdot10^8$ per second, as before;</li><li>(iii) if the first 21 are given and only the last 3 probes remain, it is $1.28\\cdot10^9$ per second.</li></ul><p>Compute the mean time a search spent on the chip in the random case. Which two assumptions of the model do the measurements refute, and what factor does each cost? Explain the effect of sorting. Is that comparison fair?</p>",
          "hints": [
            "Little's law again, now for $W$.",
            "Turn every rate into microseconds per place: 43,008 divided by the rate.",
            "What do 32 neighbouring threads fetch when the queries are sorted?"
          ],
          "solution": "<p>$W=L/\\lambda=43{,}008/3.13\\cdot10^8=137$ µs, 40 times the idle time: the requests queue somewhere.</p><p><em>The rate of scattered fetches.</em> The bound in (c) lets graphics memory deliver $360\\cdot10^9/32=1.13\\cdot10^{10}$ sectors per second. By (i) it delivers $3.6\\cdot10^9$ when every sector lies somewhere else: a factor of 3.1. The 330 GB/s were measured with whole 128-byte lines, also at random places; a single 32-byte piece costs the memory far more than a quarter of a line. We measured the rate and not the reason.</p><p><em>The number of fetches.</em> One fetch at the rate of (i) keeps a place for $43{,}008/3.6\\cdot10^9=12$ µs. By (iii) the last 3 probes take $43{,}008/1.28\\cdot10^9=34$ µs, three times as long, so all three are fetches: the last two do not find the sector of the one before. By (ii) the first 12 probes cost nothing that can be measured. The whole search takes $137/12\\approx11.5$ fetch times. So about 11 to 12 of the 24 probes go to graphics memory, and not 6: a factor of 1.9. A plausible reason, which we did not test further, is turnover. Between two probes of one search, each of the other 43,007 searches brings a sector of its own into the caches. L1 has 128 KB for the 1,536 threads of an SM, L2 has 2.25 MB for all of them, and a sector that is used once per round is gone before its search returns. Only the first 12 or 13 levels, a few thousand keys that every round touches several times, stay cached. The split 16 / 6 / 2 holds for one search on an idle card and fails on a full one.</p><p>Together $3.1\\times1.9=5.9$, and $1.88\\cdot10^9/5.9=3.2\\cdot10^8$: the sixth is accounted for. From the other side, $3.13\\cdot10^8\\times11.5=3.6\\cdot10^9$ fetches per second, the rate of (i). The bandwidth of L2, another candidate, is not the limit, by (ii).</p><p>With sorted queries, neighbouring threads follow the same path. The 32 threads of a warp need a few sectors instead of 32 for each probe, and neighbouring warps find them in the caches. The traffic per search falls far below 192 bytes, so the bound in (c) no longer applies. The comparison leaves out the time for sorting $2^{25}$ queries. It is fair only if the queries arrive sorted, as the trades of a day do, or if the sort is added.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "137 µs, about 40 times the idle time"
            },
            {
              "pts": 1,
              "item": "scattered sectors arrive at 3.6·10^9 per second, 3.1 times below the nominal count"
            },
            {
              "pts": 1,
              "item": "11 to 12 fetches per search, not 6, from (ii) and (iii)"
            },
            {
              "pts": 1,
              "item": "product of the two factors is about 6, or the cross-check with (i)"
            },
            {
              "pts": 1,
              "item": "sorting: shared sectors within and between warps, and the cost of the sort"
            }
          ]
        }
      ],
      "takeaway": "A bound names the best case of the resource you counted. The factor of six came from two wrong counts: scattered sectors arrive three times more slowly than whole lines, and a full chip keeps fewer levels of the tree in its caches than a single search does. Sorting the work changes the count itself."
    },
    {
      "id": "gpu-machine-x3",
      "title": "Timing many short kernels",
      "points": 9,
      "difficulty": 2,
      "source": {
        "label": "CPG §2.5 (Asynchronous Execution); CuPy, Performance Best Practices",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/asynchronous-execution.html",
        "relation": "motivated by"
      },
      "stem": "<p>Launching a kernel costs the CPU $\\lambda$; the kernel runs for $\\tau$ on the GPU. Kernels run one after another, in order. Kernel $j$ cannot start before its launch is complete. Waiting for the device costs $w$ after the last kernel has ended.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>The clock starts, $m$ kernels are launched without waiting, then one wait follows. Show that the measured time is $\\lambda+m\\tau+w$ if $\\lambda\\le\\tau$, and $m\\lambda+\\tau+w$ if $\\lambda\\ge\\tau$.</p>",
          "hints": [
            "Let $E_j$ be the end of kernel $j$: $E_j=\\max(j\\lambda,E_{j-1})+\\tau$.",
            "Guess the closed form and use induction."
          ],
          "solution": "<p>Launch $j$ is complete at $j\\lambda$, so $E_1=\\lambda+\\tau$ and $E_j=\\max(j\\lambda,E_{j-1})+\\tau$.</p><p><em>Case $\\lambda\\le\\tau$.</em> Claim $E_j=\\lambda+j\\tau$. True for $j=1$. If true for $j-1$, then $E_{j-1}=\\lambda+(j-1)\\tau\\ge\\lambda+(j-1)\\lambda=j\\lambda$, so $E_j=E_{j-1}+\\tau=\\lambda+j\\tau$.</p><p><em>Case $\\lambda\\ge\\tau$.</em> Claim $E_j=j\\lambda+\\tau$. True for $j=1$. If true for $j-1$, then $E_{j-1}=(j-1)\\lambda+\\tau\\le j\\lambda$, so $E_j=j\\lambda+\\tau$.</p><p>In both cases add $w$. (The CPU has finished launching at $m\\lambda\\le E_m$, so it does wait.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "recursion for the end times"
            },
            {
              "pts": 2,
              "item": "both cases by induction"
            },
            {
              "pts": 1,
              "item": "wait added, with the check that the CPU is done first"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "<p>Let $\\lambda+w=9$ µs and $\\tau=20$ µs, with $\\lambda\\lt\\tau$. How wrong is a measurement with $m=1$? Which $m$ gives an error below 1%?</p>",
          "hints": [
            "Divide the total by $m$."
          ],
          "solution": "<p>The time per kernel is $\\tau+(\\lambda+w)/m$. For $m=1$ it is 29 µs, 45% too high. An error below 1% needs $9/m\\lt0.2$, so $m\\gt45$: at least 46 launches per clock reading.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "29 µs, 45%"
            },
            {
              "pts": 1,
              "item": "m of at least 46"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>A loop over 2,520 dates launches one kernel per date with $\\tau=2$ µs and $\\lambda=5$ µs. What time does the loop need? What does the measurement per kernel converge to? A faster GPU halves $\\tau$: what is gained? What should be changed?</p>",
          "hints": [
            "Which case of (a) is it?"
          ],
          "solution": "<p>Here $\\lambda\\gt\\tau$: the total is $2{,}520\\cdot5+2+w\\approx12.6$ ms plus the wait, and the time per kernel converges to $\\lambda=5$ µs. The measurement describes the CPU. A GPU twice as fast saves 1 µs of 12.6 ms. The GPU is idle 60% of the time. Put all dates into one launch: the work of $2{,}520\\cdot2=5$ ms at most, and much less if a kernel for one date filled only a small part of the chip.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "12.6 ms, and convergence to the launch cost"
            },
            {
              "pts": 1,
              "item": "nothing gained by a faster GPU, with the reason"
            },
            {
              "pts": 1,
              "item": "one launch for all dates"
            }
          ]
        }
      ],
      "takeaway": "When launches are slower than kernels you are timing the CPU. Batching over dates is the cure, a faster card is not."
    },
    {
      "id": "gpu-machine-x4",
      "title": "A factor covariance in four resources",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Williams et al. (2008), §3, applied to a covariance matrix",
        "url": "https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>For returns $X$ with $T=2{,}520$ dates (rows) and $N=3{,}000$ stocks compute $C=X^\\top X$ in float32 on the RTX 3060. Use $F=12.74$ TFLOP/s, $B=360$ GB/s, FP64 at $1/64$ of $F$, and $22.3$ GB/s over the bus. Compute all of $C$, without using symmetry.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Compute $W$, the smallest possible $Q$, the intensity and the roofline bound on the time.</p>",
          "hints": [
            "Every entry of $X$ is read and every entry of $C$ written at least once."
          ],
          "solution": "<p>$W=2TN^2=2\\cdot2{,}520\\cdot9\\cdot10^6=4.54\\cdot10^{10}$ FLOP. $Q\\ge4(TN+N^2)=4(7.56+9.00)\\cdot10^6=66.2$ MB. $I\\le685$ FLOP per byte, far right of the ridge at 35.4. $W/F=3.56$ ms, $Q/B=0.18$ ms, so $t\\ge3.56$ ms.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "W"
            },
            {
              "pts": 1,
              "item": "Q with the reason"
            },
            {
              "pts": 1,
              "item": "bound 3.56 ms, compute-bound"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>For $T=2{,}520$, from which $N$ on is the problem compute-bound, if $Q$ has its smallest value? Interpret the case of 10 factors.</p>",
          "hints": [
            "$I=\\dfrac{TN}{2(T+N)}$."
          ],
          "solution": "<p>$I=\\dfrac{2TN^2}{4(TN+N^2)}=\\dfrac{TN}{2(T+N)}\\ge35.4$ means $TN\\ge70.8(T+N)$, so $N\\ge\\dfrac{70.8\\,T}{T-70.8}=\\dfrac{70.8\\cdot2{,}520}{2{,}449.2}=72.8$: from 73 columns on. With 10 factors $I=\\dfrac{25{,}200}{5{,}060}=4.98$: bandwidth-bound, like any panel operation. A regression on few factors is not “a matrix product” in the sense that matters here.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "formula for the intensity"
            },
            {
              "pts": 1,
              "item": "N = 73"
            },
            {
              "pts": 1,
              "item": "10 factors: 5 FLOP per byte, bandwidth-bound"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>Repeat the bound for float64. The bytes double. By what factor does the time grow, and why not by 2?</p>",
          "hints": [
            "Which roof is active, before and after?"
          ],
          "solution": "<p>$F_{64}=12.74/64=0.199$ TFLOP/s, so $W/F_{64}=228$ ms, while $Q/B=0.37$ ms. The time grows by 64. The factor 2 would apply only to a bandwidth-bound kernel. This one is limited by arithmetic, and this consumer card has few FP64 units.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "228 ms"
            },
            {
              "pts": 1,
              "item": "factor 64 because compute-bound"
            }
          ]
        },
        {
          "label": "d",
          "points": 5,
          "prompt": "<p>We measured 4.8 ms in float32 and 251 ms in float64 (cuBLAS through CuPy, best of 10). Which one is closer to its bound? The CPU of the same PC reaches 850 GFLOP/s in float32 matrix products; assume half of this in float64. $X$ starts in pinned host memory and $C$ must return there. Decide for each precision where to compute.</p>",
          "hints": [
            "Add the transfers of $X$ and $C$.",
            "How many FP64 operations per second did the card reach?"
          ],
          "solution": "<p>Float32: $3.56/4.8=74\\%$ of the bound. Float64: $228/251=91\\%$; slow arithmetic is easy to keep busy.</p><p><em>Float32.</em> Transfers: $30.2$ MB in and $36$ MB out at $22.3$ GB/s take $1.36+1.61=2.97$ ms. GPU total $7.8$ ms. CPU: $4.54\\cdot10^{10}/850\\cdot10^9=53$ ms. The GPU wins by about 7.</p><p><em>Float64.</em> GPU: $251+5.9=257$ ms. CPU: $4.54\\cdot10^{10}/425\\cdot10^9=107$ ms. The CPU wins by 2.4. So the same product belongs on different processors, depending on the precision. If float32 is accurate enough (for a covariance of demeaned returns it often is, and this can be tested once against float64), use the GPU.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "74% and 91%"
            },
            {
              "pts": 2,
              "item": "float32: transfers and 7.8 against 53 ms"
            },
            {
              "pts": 2,
              "item": "float64: 257 against 107 ms, CPU"
            }
          ]
        }
      ],
      "takeaway": "Dense matrix products are the one common task right of the ridge. There precision costs a factor of 64 on a consumer card, which can hand the job back to the CPU."
    },
    {
      "id": "gpu-machine-x5",
      "title": "Streaming data that do not fit",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "CPG §2.5.2 (CUDA Streams) and §2.6.3 (Page-Locked Host Memory)",
        "url": "https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/asynchronous-execution.html",
        "relation": "motivated by"
      },
      "stem": "<p>Tick data of 120 GB are read from disk into pinned host buffers faster than the bus can take them; a card has 12 GB. The job is cut into $n$ equal batches. Each passes through three stages: upload $a$, compute $b$, download $c$. Every stage handles one batch at a time, in order; different stages may work at the same time on different batches.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Let $C(i,s)$ be the time at which batch $i$ leaves stage $s$, with stage times $p_1,p_2,p_3$. Prove that $C(i,s)=P_s+(i-1)M_s$ with $P_s=\\sum_{r\\le s}p_r$ and $M_s=\\max_{r\\le s}p_r$, if everything starts as early as possible.</p>",
          "hints": [
            "$C(i,s)=\\max\\big(C(i-1,s),C(i,s-1)\\big)+p_s$.",
            "Induct on $i+s$ and treat $p_s\\ge M_{s-1}$ and $p_s\\lt M_{s-1}$ separately."
          ],
          "solution": "<p>For $i=1$ a batch meets no queue: $C(1,s)=P_s$. For $s=1$: $C(i,1)=ip_1=P_1+(i-1)M_1$. For $i,s\\ge2$ assume the claim for $(i-1,s)$ and $(i,s-1)$. Then</p>$$C(i,s)=p_s+\\max\\big(P_s+(i-2)M_s,\\;P_{s-1}+(i-1)M_{s-1}\\big)=P_s+\\max\\big(p_s+(i-2)M_s,\\;(i-1)M_{s-1}\\big).$$<p>If $p_s\\ge M_{s-1}$, then $M_s=p_s$. The first entry is $(i-1)M_s$ and is at least the second. If $p_s\\lt M_{s-1}$, then $M_s=M_{s-1}$. The second entry is $(i-1)M_s$ and is at least the first. In both cases $C(i,s)=P_s+(i-1)M_s$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "recursion and boundary cases"
            },
            {
              "pts": 2,
              "item": "both cases of the maximum"
            },
            {
              "pts": 1,
              "item": "conclusion"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "<p>Batches of 2 GB, upload at 22 GB/s, 60 ms of computing, a result so small that $c=2$ ms. Compute the total time without and with overlap. (Without overlap, each batch finishes before the next one starts.)</p>",
          "hints": [
            "$n=60$ and $a=2/22$ s."
          ],
          "solution": "<p>$a=90.9$ ms, $n=60$. Without overlap: $60\\cdot(90.9+60+2)=60\\cdot152.9$ ms $=9.17$ s. With overlap: $152.9+59\\cdot90.9$ ms $=5.52$ s. The gain is $1.66$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "9.17 s"
            },
            {
              "pts": 1,
              "item": "5.52 s"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>What is the largest gain that overlap can bring for many batches, in general and here? What would a GPU that computes twice as fast change in each scheme?</p>",
          "hints": [
            "Compare $P_3$ and $M_3$."
          ],
          "solution": "<p>For $n\\to\\infty$ the ratio tends to $(a+b+c)/\\max(a,b,c)$, which is at most 3, the number of stages, and here $152.9/90.9=1.68$. With $b=30$ ms the first scheme falls to $60\\cdot122.9=7.37$ s. The second becomes $122.9+59\\cdot90.9$ ms $=5.49$ s, almost unchanged, since the bus sets the pace: $120/22=5.45$ s is a lower bound for any scheme that sends everything.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "ratio (a+b+c)/max and its bound 3"
            },
            {
              "pts": 1,
              "item": "faster GPU: large effect without overlap, none with it"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>Name what the overlapping version needs in memory and in software, and one change that helps more than overlap in this example.</p>",
          "hints": [
            "How many batches are on the card at the same time?",
            "What could be sent instead of raw ticks?"
          ],
          "solution": "<p>Up to three batches are on the card at once, one per stage: about 6 GB here, so batches cannot be larger than a third of the free memory. The copies must be asynchronous, which requires pinned host memory, and go into separate streams, with events or waits that keep a batch's stages in order. What helps more is to send less, because the bus is the limit: prices as 32-bit or 16-bit offsets from a reference in place of float64, only the columns that are used, or a compressed form that the GPU unpacks. With half the bytes and unchanged computing the upload takes 45.5 ms and the computing sets the pace: $107.5+59\\cdot60$ ms $=3.65$ s.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "several batches resident"
            },
            {
              "pts": 1,
              "item": "pinned memory, streams and ordering"
            },
            {
              "pts": 1,
              "item": "fewer bytes over the bus"
            }
          ]
        }
      ],
      "takeaway": "With overlap the slowest stage sets the pace. If it is the bus, the only remaining lever is to send fewer bytes."
    },
    {
      "id": "gpu-machine-x6",
      "title": "Twelve signals, one kernel, and a better idea",
      "points": 9,
      "difficulty": 2,
      "source": {
        "label": "Horace He (2022) on fusion; Williams et al. (2008), §3",
        "url": "https://horace.io/brrr_intro.html",
        "relation": "motivated by"
      },
      "stem": "<p>Twelve signal panels $S_1,\\dots,S_{12}$ and a return panel $R$, each 2,520 × 3,000 float32 values, are on the GPU. The combined position is $P=\\sum_jw_jS_j$. Use 330 GB/s, 12.74 TFLOP/s, and arrays much larger than the caches.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Version 1 starts with $P=0$ and runs $P\\leftarrow P+w_jS_j$ twelve times. Version 2 computes the sum in one kernel. Count the bytes per element and predict both times. Give the ratio for $m$ signals and its limit.</p>",
          "hints": [
            "An update reads two values and writes one."
          ],
          "solution": "<p>Version 1: 12 bytes per update, 144 per element. With $7.56\\cdot10^6$ elements that is $1.09$ GB, $3.30$ ms (setting $P$ to zero not counted). Version 2: 12 reads and one write, 52 bytes, $1.19$ ms. For $m$ signals $\\dfrac{12m}{4(m+1)}=\\dfrac{3m}{m+1}\\to3$. (Measured on the RTX 3060: 3.28 and 1.20 ms, best of 10, two runs.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "144 bytes, 3.30 ms"
            },
            {
              "pts": 1,
              "item": "52 bytes, 1.19 ms"
            },
            {
              "pts": 1,
              "item": "3m/(m+1) with limit 3"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>You want 500 weight vectors. Compare 500 runs of version 2 with one matrix product that computes all 500 position panels. Give bytes, intensity and time bound for the product. (Assume that the signals are read once.) Where does it sit relative to the ridge, and what is wrong with the plan?</p>",
          "hints": [
            "The outputs dominate the bytes.",
            "How large are 500 panels?"
          ],
          "solution": "<p>500 runs: $500\\cdot52=26{,}000$ bytes per element, $0.60$ s. One product: 48 bytes read and $500\\cdot4=2{,}000$ written, $2{,}048$ in all: $46.9$ ms, 12.7 times less. $W=2\\cdot12\\cdot500=12{,}000$ FLOP per element, so $I=5.9$, still left of the ridge at 35.4 (the arithmetic alone needs 7.1 ms). The problem is the output: 500 panels of 30 MB are 15 GB and do not fit into 12 GB.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.60 s against 46.9 ms"
            },
            {
              "pts": 1,
              "item": "intensity 5.9, bandwidth-bound"
            },
            {
              "pts": 1,
              "item": "15 GB do not fit"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Only the daily profits $g_{t}=\\sum_iP_{t,i}R_{t+1,i}$ of the 500 combinations are needed. Find an algorithm that reads the panels once, and give its time. For which common changes of the position rule does it fail?</p>",
          "hints": [
            "The profit is linear in the weights."
          ],
          "solution": "<p>By linearity $g_t(w)=\\sum_jw_j\\,h_{t,j}$ with $h_{t,j}=\\sum_iS_{j,t,i}R_{t+1,i}$. One pass over 13 panels computes the $2{,}519\\times12$ matrix $H$: 52 bytes per element, 1.19 ms. Then $HW$ for 500 weight vectors costs $2\\cdot12\\cdot500\\cdot2{,}519\\approx3\\cdot10^7$ FLOP, a few microseconds of work on the GPU, dominated by the launch. From 0.6 s to little more than a millisecond, and nearly all of it by algebra.</p><p>It fails when positions are not linear in $w$: caps, ranks or $\\tanh$ of the combined signal, transaction costs on $|\\Delta P|$, or a normalisation of $P$ by a non-linear quantity such as gross exposure. (A normalisation by one number per date can be repaired if this number can be computed from small matrices, as a variance can.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "linearity and the matrix H"
            },
            {
              "pts": 1,
              "item": "one pass, about 1.2 ms, second step negligible"
            },
            {
              "pts": 1,
              "item": "non-linear rules break it"
            }
          ]
        }
      ],
      "takeaway": "Fusion gives a factor of up to 3, a matrix product a factor of 10, and linearity a factor of 500. Look for the algebra before the kernel."
    }
  ]
});
