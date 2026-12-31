LAB.extend("mt-cp", {
  "questions": [
    {
      "id": "mt-cp-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Finer data do not help to see a Sharpe ratio die. Do they help to see a <em>volatility</em> change?</p><ol><li>A year has $n$ independent normal returns. The annual Sharpe ratio falls by $\\Delta$, the volatility stays. Compute the information per year (relative entropy of the new law from the old one).</li><li>Now the mean is negligible and the annual variance changes by the factor $q$. Compute the information per year.</li><li>How does each depend on $n$? Compare $\\Delta=1$ with $q=1.5$ for $n=12$ and $n=252$.</li><li>What stops you from taking $n=100{,}000$ for the variance?</li></ol>",
      "whyItMatters": "It explains with one calculation why risk models can adapt in weeks and alpha models cannot.",
      "hints": [
        "The relative entropy of $N(\\mu_1,s^2)$ from $N(\\mu_0,s^2)$ is $\\frac{(\\mu_1-\\mu_0)^2}{2s^2}$.",
        "For centred normal laws with variance ratio $q$ it is $\\frac12(q-1-\\log q)$ per observation.",
        "Independent observations: multiply by $n$."
      ],
      "keyPoints": [
        "Mean: the shift per observation is $\\Delta/\\sqrt n$ standard deviations, so the information is $n\\cdot\\frac{\\Delta^2}{2n}=\\frac{\\Delta^2}2$ per year. It does not depend on $n$.",
        "Variance: $\\frac n2(q-1-\\log q)$ per year, proportional to $n$.",
        "$\\Delta=1$: $0.5$ per year. $q=1.5$: $\\frac12(0.5-0.405)=0.0473$ per observation, $0.57$ per year for monthly and $11.9$ per year for daily data.",
        "The reason: the sum of the returns over the year is a sufficient statistic for the mean, and it is the same at every frequency. The sum of squares is a different, more precise statistic at every finer grid.",
        "Limits: intraday returns are not independent with one variance. There are daily patterns, bid-ask bounce and volatility clustering. The volatility itself moves, so “change” must mean more than its normal movement."
      ],
      "followUps": [
        "The change is in the correlation of two stocks, from $0.3$ to $0.6$. What is the information per day, and which data frequency would you use?"
      ],
      "source": {
        "label": "Veeravalli & Banerjee, Quickest Change Detection",
        "url": "https://arxiv.org/abs/1210.5552",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-cp-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>From a monitoring report: <em>“We run Bayesian online change detection with a constant hazard of $0.01$ on the daily returns of 60 signals. An alarm is raised when the probability of a change point today, $\\Pr(r_t=0\\mid x_{1:t})$, exceeds 50%. In three years there was no alarm. This confirms that the signals are stable. We also note the well calibrated model: the average probability of a change was exactly 1%, equal to the assumed hazard.”</em></p><p>What can be concluded from the three years? Repair the procedure.</p>",
      "whyItMatters": "The error is common, silent and looks like good news.",
      "hints": [
        "Which observations carry information about a change that happens after $x_t$?",
        "Write $\\Pr(r_t=0\\mid x_{1:t})$ with the recursion and factor out the hazard.",
        "What other summaries of the run-length distribution are there, and how is their false-alarm rate found?"
      ],
      "keyPoints": [
        "Nothing can be concluded. In this form of the recursion the probability equals the hazard for every data set. The alarm could not ring even if all 60 signals had died on the first day.",
        "The “calibration” is the same identity: the average is $0.01$ because every single value is $0.01$.",
        "Repair: use the mass on short runs, or the posterior mean of the current mean. Choose the threshold by simulation or block bootstrap for a stated false-alarm rate, for example one per year in the whole book.",
        "Test the monitor by planting changes of known size in resampled returns, and report the delay. For a Sharpe ratio of 1 it will be years, so three quiet years are weak evidence even for a working monitor.",
        "General rule: an alarm that has never rung must be tested with a planted fault."
      ],
      "followUps": [
        "The team replaces the constant hazard by one that rises with the age of the run. Does the first cell now carry information about the last return? About what exactly?"
      ],
      "source": {
        "label": "Adams & MacKay (2007), Bayesian Online Changepoint Detection",
        "url": "https://arxiv.org/abs/0710.3742",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-cp-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>A rule has $\\mathrm{ARL}_0\\ge20$ years. A colleague concludes: “So the probability of a false alarm in the first year is about 5%.”</p><ol><li>Construct a stopping rule with $\\mathrm{ARL}_0=20$ years that gives a false alarm on the first day with probability $\\frac12$.</li><li>Why can a CUSUM that starts at zero not do anything of the kind? Give an approximate probability of a false alarm in the first five years.</li><li>Does the guarantee for e-detectors, $\\mathrm{ARL}_0\\ge A$, exclude your example?</li></ol>",
      "whyItMatters": "It separates what a mean run length says from what people hear.",
      "hints": [
        "Toss a coin on the first day.",
        "The CUSUM returns to zero often and then forgets everything. Which law has no memory?",
        "The guarantee is a statement about an expectation only."
      ],
      "keyPoints": [
        "With probability $\\frac12$ alarm on day one; otherwise wait about 40 years and alarm. The mean is 20 years.",
        "The cycles of the CUSUM between visits to zero are independent and identically distributed. For large $\\mathrm{ARL}_0$ the number of cycles is geometric, so the time is close to exponential. $1-e^{-5/20}=22\\%$ in five years. The true value is a little smaller, because the statistic must first climb (about 18% in our simulation of the monthly monitor for a Sharpe ratio of 1).",
        "In the first year $1-e^{-1/20}=4.9\\%$ is therefore roughly right for the CUSUM, and too high. The colleague's conclusion is true for this rule and false as a general deduction.",
        "The e-detector guarantee does not exclude the example by itself. But a rule of the form $R_n\\ge A$ with bounded factors $L_n$ cannot alarm on day one if $L_1\\lt A$. For a probability statement one uses an e-process and Ville's inequality instead: $\\Pr(\\text{ever an alarm})\\le\\alpha$, at the price of a delay that grows with the time before the change."
      ],
      "followUps": [
        "You want “at most 10% probability of a false alarm in any window of five years”. Which $\\mathrm{ARL}_0$ do you ask of a CUSUM?"
      ],
      "source": {
        "label": "Shin, Ramdas & Rinaldo, E-detectors, Section 2",
        "url": "https://arxiv.org/abs/2203.03532",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-cp-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Signals often fade instead of dying. Take 240 months of returns with an annual Sharpe ratio $SR$ for 90 months, a linear decline to zero over the next 60 months, and zero for the last 90 months. A sup-F test for <em>one</em> break in the mean is applied, with 15% trimming.</p><ol><li>Where will the estimated break date lie, on average?</li><li>How wide is its distribution for $SR=3$ and for $SR=1$?</li><li>How often does the test reject at $SR=1$?</li><li>What would you write in a report about “the break”?</li></ol><p>Write down numbers before you look at the key points.</p>",
      "whyItMatters": "A sharp date from a break test says nothing about whether the change was sharp.",
      "hints": [
        "Replace the data by their mean function. Which split of a symmetric ramp gives the largest difference in means?",
        "For the width remember the unit $\\sigma^2/d^2$: 12 months for a Sharpe ratio of 1, 1.3 months for 3.",
        "The width of the ramp comes on top."
      ],
      "keyPoints": [
        "The mean function is symmetric about month 120, and the best single split is there: the middle of the fade, where nothing special happened.",
        "Simulation (4,000 paths, seed 6): for $SR=3$ the median is 120 and 90% of the dates lie between 94 and 147, that is across the whole fade. The pure dating error for a sharp break would be about $\\pm10$ months.",
        "For $SR=1$ the median is again 120 and 90% lie between 44 and 192: practically the whole search range.",
        "The test rejects in 40% of the samples at $SR=1$ (asymptotic 5% value 8.8), and always at $SR=3$.",
        "A report should say that the mean of the second part is lower, give the interval, and add that one break is a model. A fade fits as well, and the test does not distinguish them."
      ],
      "followUps": [
        "For how many breaks would the BIC decide in this example? Would you believe that the signal died in steps?"
      ],
      "source": {
        "label": "Hansen (1997), Approximate Asymptotic P Values for Structural-Change Tests",
        "url": "https://users.ssc.wisc.edu/~bhansen/papers/jbes_97.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-cp-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the complete exit policy for one signal with an expected live Sharpe ratio of 1, in a book that accepts one false alarm in 20 years for it. The simple policy is full weight until a CUSUM alarm, then zero. A colleague proposes to halve the weight while the statistic is above half of the threshold.</p><p>Say what you would simulate, which quantities you would put on the page for the decision, and what each policy costs while the signal works and after it has died. Then decide.</p>",
      "whyItMatters": "Real exits are gradual. The false-alarm rate of the parts is not the false-alarm rate of the policy.",
      "hints": [
        "Two states of the world, two costs: lost return while the signal works, exposure to a dead signal afterwards.",
        "How often is a working signal above half the threshold?",
        "The dead signal costs trading fees and risk budget, not a negative return. Put a price on it."
      ],
      "keyPoints": [
        "Quantities: average weight while the signal works, false alarms per year, average exposure (weight times time) after the death.",
        "From a simulation with monthly normal data and $h=2.27$: a working signal spends 13.5% of its time above half the threshold. Halving therefore costs about 7% of its return. After a death the exposure falls from 34 to 27 months of full weight, a fifth less.",
        "The break-even depends on prices. Let $g$ be the net return per month of a working signal and $c$ the monthly cost of holding a dead one. Halving costs $0.07g$ per month of life and saves $7c$ per death. With one death every $M$ months of life it pays if $7c\\gt0.07gM$, that is $c/g\\gt M/100$. For signals that live eight years, $c$ must be about as large as $g$.",
        "So at a Sharpe ratio of 1 the gradual policy is a matter of taste unless dead signals are expensive or die often. It has a second benefit that the model does not contain: the discussion starts before the alarm.",
        "Also needed: the policy under a design mean that is 30% too high, under autocorrelation, and a rule for returning to full weight."
      ],
      "followUps": [
        "Replace the step by a weight that is a smooth function of the statistic. Which function would a Kelly investor with a prior on “dead or alive” choose?"
      ],
      "source": {
        "label": "Own question, on the written rule of the last lesson and the shrinkage of Kelly bets",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "mt-cp-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Six objects of this subject and its neighbours are built from the same likelihood ratios $L_t=f_1(x_t)/f_0(x_t)$: the Neyman-Pearson test, the SPRT, the one-sided e-process, the CUSUM, the Shiryaev-Roberts statistic, and the posterior odds in Bayesian detection. Arrange them in one table. For each say what happens to the unknown change time, when it stops, which error it controls, and what it returns when nothing ever changes.</p>",
      "whyItMatters": "Once the family is seen, a new detector in a paper takes five minutes to place.",
      "hints": [
        "Is the change time known, absent, maximised over, summed over, or given a prior?",
        "Fixed time, two boundaries, or one boundary?",
        "Three kinds of control: probability of error at a fixed time, probability of ever being wrong, mean time to being wrong."
      ],
      "keyPoints": [
        "Neyman-Pearson: change at time 1 or never, fixed $n$, controls the probability of error at $n$.",
        "SPRT: change at time 1 or never, two boundaries, controls both error probabilities at a random time. If nothing changes it stops, and accepts $H_0$ except with the type I error probability.",
        "E-process $\\prod L_t$: one boundary $1/\\alpha$, controls the probability of <em>ever</em> rejecting. If nothing changes it runs forever with probability at least $1-\\alpha$. After a long quiet time it is near zero, so a late change is found late.",
        "CUSUM: maximum over change times. Shiryaev-Roberts: sum over change times. Both have one boundary, control the mean time to a false alarm, and alarm with certainty at some time even if nothing changes.",
        "Posterior odds: sum over change times weighted by the geometric prior and divided by the probability of no change so far. With a hazard tending to zero, divided by the hazard, they become Shiryaev-Roberts. They control the probability of a false alarm on average over the prior.",
        "The price of finding a change at an unknown late time is a certain false alarm at some time."
      ],
      "followUps": [
        "Where does the drawdown fit in, and where a rolling Sharpe ratio?"
      ],
      "source": {
        "label": "Own synthesis; the detectors are compared in Veeravalli & Banerjee, Quickest Change Detection",
        "url": "https://arxiv.org/abs/1210.5552",
        "relation": "original"
      }
    },
    {
      "id": "mt-cp-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>It is the autumn of 2020. The value factor is in a drawdown of more than half. An investment committee asks: did value die, and should the weight be zero?</p><p>Two published answers. Lev and Srivastava argue that the strategy has been generally unprofitable for almost 30 years, apart from a brief revival after the dot-com bust, for two structural reasons: accounting misclassifies firms with intangible capital, and the reshuffling between value and growth has slowed. Arnott, Harvey, Kalesnik and Linnainmaa attribute the loss to a fall of the relative valuation of value, which explains the entire drawdown, and to an outdated definition of book value. They conclude that value is not dead.</p><p>Take a side, then state what the detectors of this module can and cannot contribute.</p>",
      "whyItMatters": "Change detection meets the question it is always asked, and cannot answer it alone.",
      "hints": [
        "What is the information per year about the mean of a factor with a Sharpe ratio of $0.3$?",
        "A fall in relative valuation is a loss that has happened. Does it lower or raise the expected return?",
        "Which statement can be tested with data other than the return of the factor?"
      ],
      "keyPoints": [
        "The statistics: for a Sharpe ratio of $0.3$ the information about its death is $0.045$ per year. The mean delay for one false alarm in 20 years is about 10 years. No return-based test could decide in 2020.",
        "On the public HML series the scaled CUSUM of the lesson gave alarms in February 2009 and August 2019. The alarm says that the mean was below the design value. Both sides agree on that.",
        "The two sides differ in the <em>reason</em>, and the reasons differ in their forecast. A structural change implies a low mean in the future. A revaluation implies that the mean excluding revaluation was intact.",
        "Evidence that separates them lies outside the return: the decomposition into revaluation, migration and profitability; the behaviour of value with capitalised intangibles; other countries and sectors.",
        "The decomposition is an identity, not proof. That valuations return is an assumption. Conversely, “30 years” is a period chosen after seeing the data; the break test of the lesson finds no significant break in the mean.",
        "A defensible decision: weight by the shrunk mean, not zero or full; write down which observation would change it. Disclosed interest matters too: the authors of the second paper state a commercial interest of Research Affiliates."
      ],
      "followUps": [
        "Which statement made in 2020 by either side could be checked now with six more years of data, and with what power?"
      ],
      "source": {
        "label": "Arnott, Harvey, Kalesnik & Linnainmaa (2021), Reports of Value's Death May Be Greatly Exaggerated (abstract)",
        "url": "https://ideas.repec.org/a/taf/ufajxx/v77y2021i1p44-67.html",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Value was broken by structural change; a return of the premium is doubtful",
          "refs": [
            {
              "label": "Lev & Srivastava (2022), Explaining the Recent Failure of Value Investing, Critical Finance Review (abstract)",
              "url": "https://ideas.repec.org/a/now/jnlcfr/104.00000115.html"
            }
          ]
        },
        {
          "position": "Value was revalued, not broken; with a modern definition the premium is intact",
          "refs": [
            {
              "label": "Arnott, Harvey, Kalesnik & Linnainmaa (2021), Reports of Value's Death May Be Greatly Exaggerated, Financial Analysts Journal (abstract)",
              "url": "https://ideas.repec.org/a/taf/ufajxx/v77y2021i1p44-67.html"
            }
          ]
        }
      ]
    },
    {
      "id": "mt-cp-q8",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>A risk manager wants to control the false discovery rate of a book of $K$ monitored signals: the expected share of false alarms among all alarms raised should be below 10% at any time you look. Every monitor has a finite $\\mathrm{ARL}_0$.</p><ol><li>Show that the wish cannot be fulfilled for all possible truths. Which truth breaks it?</li><li>What happens if the share is reported in a year in which half of the signals have really died?</li><li>Propose a quantity that <em>can</em> be controlled and that the manager will understand.</li></ol>",
      "whyItMatters": "The most natural request in multiple testing has no answer in monitoring, for a reason that takes three lines.",
      "hints": [
        "Consider the case that no signal ever changes.",
        "A stopping time with finite mean is finite with probability one.",
        "Rates per unit of time."
      ],
      "keyPoints": [
        "If nothing ever changes and $\\mathbb E_\\infty\\tau\\lt\\infty$, the first alarm comes with probability one. Look at the book at that moment: all alarms so far are false, the share is one. So the worst-case false discovery rate over looking times is one.",
        "It does not help to have few signals or a large $\\mathrm{ARL}_0$; that only delays the moment.",
        "Under a truth with many real changes the share can be small. A number such as “10%” is then a statement about the assumed fraction of deaths, not about the monitor.",
        "Controllable: expected false alarms per year, $\\sum_i1/\\mathrm{ARL}_{0,i}$ in the long run, for every dependence between signals. Or the ratio of an error measure to the monitoring time, as Dandapanthula and Ramdas propose.",
        "The alternative is to give up the finite $\\mathrm{ARL}_0$: with e-processes the probability of ever raising a false alarm can be bounded, and changes after a long quiet period are then found very late."
      ],
      "followUps": [
        "With $K=20$, one false alarm per year and two real deaths per year, all found eventually: what share of the alarms is false in the long run?"
      ],
      "source": {
        "label": "Dandapanthula & Ramdas, Multiple testing in multi-stream sequential change detection",
        "url": "https://arxiv.org/abs/2501.04130",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "mt-cp-x1",
      "title": "Is the hit rate 53% or 50%?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Own problem, on Wald's sequential test",
        "url": "",
        "relation": "original"
      },
      "stem": "<p>A signal makes independent bets of equal size. Under $H_1$ a bet wins with probability $p_1=0.53$, under $H_0$ with $p_0=0.50$. You test sequentially with errors $a=b=0.05$, so $\\log A=-\\log B=\\log19=2.944$. Use $\\log1.06=0.05827$ and $\\log0.94=-0.06188$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Write $\\Lambda_n$ in terms of the number of wins $W_n$. Show that the rule “accept $H_1$” is a straight line in the $(n,W_n)$ plane and give its slope and intercept. How many wins in 1,000 bets are needed?</p>",
          "hints": [
            "A win adds $\\log\\frac{0.53}{0.50}$, a loss adds $\\log\\frac{0.47}{0.50}$."
          ],
          "solution": "<p>$\\Lambda_n=0.05827\\,W_n-0.06188\\,(n-W_n)=0.12014\\,W_n-0.06188\\,n$. $\\Lambda_n\\ge2.944$ means $W_n\\ge24.5+0.5150\\,n$.</p><p>The slope is almost the midpoint of $0.50$ and $0.53$. For $n=1000$: $W\\ge539.5$, so 540 wins, a hit rate of 54.0%. That is more than 53%: after 1,000 bets the test is not yet expected to end.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct $\\Lambda_n$"
            },
            {
              "pts": 1,
              "item": "Slope $0.515$ and intercept $24.5$"
            },
            {
              "pts": 1,
              "item": "540 wins"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "<p>After 300 bets there are 170 wins, a hit rate of 56.7%. What does the test say? How large is the likelihood ratio?</p>",
          "hints": [
            "Insert into part (a)."
          ],
          "solution": "<p>$\\Lambda=0.05827\\times170-0.06188\\times130=9.906-8.044=1.86$. This lies between $-2.94$ and $2.94$: continue. The likelihood ratio is $e^{1.86}=6.4$. The impressive hit rate is only six times as likely under 53% as under 50%, because it is far above both.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\Lambda=1.86$ and “continue”"
            },
            {
              "pts": 1,
              "item": "Likelihood ratio 6.4, with an interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Compute the mean number of bets under $H_1$ by Wald's identity, overshoot neglected, and compare it with a fixed sample with the same errors (normal approximation).</p>",
          "hints": [
            "$\\mathbb E_1N=\\frac{\\mathbb E_1\\Lambda_N}{\\mathbb E_1\\ell}$ and $\\mathbb E_1\\Lambda_N\\approx0.95\\log A+0.05\\log B$.",
            "Fixed: $n=(2\\times1.645)^2\\,\\frac{p(1-p)}{0.03^2}$."
          ],
          "solution": "<p>$\\mathbb E_1\\ell=0.53\\times0.05827-0.47\\times0.06188=0.001801$. $\\mathbb E_1\\Lambda_N\\approx0.90\\times2.944=2.650$. So $\\mathbb E_1N\\approx1{,}471$. A simulation (4,000 paths) gives $1{,}496$ and a type II error of 4.6%; the difference is overshoot.</p><p>Fixed: $10.82\\times0.25/0.0009=3{,}006$ bets. The sequential test needs about half.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mathbb E_1\\ell=0.0018$"
            },
            {
              "pts": 1,
              "item": "About 1,470 bets"
            },
            {
              "pts": 1,
              "item": "About 3,000 for the fixed sample, and the comparison"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>The true hit rate is $0.515$. What does the test do, and how long does it take on average?</p>",
          "hints": [
            "The drift of $\\Lambda$ is practically zero there. Use Wald's second identity, $\\mathbb E\\Lambda_N^2=s^2\\,\\mathbb EN$."
          ],
          "solution": "<p>The drift is $0.515\\times0.05827-0.485\\times0.06188\\approx0$. $\\Lambda$ leaves the interval on either side with probability one half. $s^2=0.515\\times0.05827^2+0.485\\times0.06188^2=0.003606$, so $\\mathbb EN\\approx2.944^2/0.003606=2{,}405$ (simulation: $2{,}435$, accepts $H_1$ in 49%).</p><p>The outcome is a coin toss that takes longer than either clear case. Set $p_0$ to the break-even hit rate and $p_1$ to one that is worth having, so that the middle is a region where the decision matters little.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Zero drift, probability one half"
            },
            {
              "pts": 1,
              "item": "About 2,400 bets"
            },
            {
              "pts": 1,
              "item": "A sensible consequence for the choice of the hypotheses"
            }
          ]
        }
      ],
      "takeaway": "With 250 bets a year, 1,470 bets are six years. A small edge in the hit rate needs breadth, not patience."
    },
    {
      "id": "mt-cp-x2",
      "title": "A CUSUM for the variance",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Own problem, on Page's CUSUM",
        "url": "",
        "relation": "original"
      },
      "stem": "<p>Daily returns, divided by the model volatility, are $N(0,1)$ while the risk model is right. You want to detect that the variance has risen to $q=4$ (the volatility has doubled). $\\log4=1.386$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Show that the CUSUM of log-likelihood ratios is $S_n=\\max\\big(0,S_{n-1}+b(x_n^2-k)\\big)$ and find $b$ and $k$ for general $q$. Evaluate for $q=4$ and $q=2$ and interpret $k$.</p>",
          "hints": [
            "$\\ell=-\\frac12\\log q-\\frac{x^2}{2q}+\\frac{x^2}2$."
          ],
          "solution": "<p>$\\ell=\\frac12\\big(1-\\frac1q\\big)x^2-\\frac12\\log q=b(x^2-k)$ with $b=\\frac12\\big(1-\\frac1q\\big)$ and $k=\\frac{\\log q}{1-1/q}$.</p><p>$q=4$: $b=0.375$, $k=1.85$. $q=2$: $b=0.25$, $k=1.39$. $k$ lies between the old variance 1 and the new one $q$. A day adds evidence when its squared return exceeds $k$, for $q=4$ when $|x|\\gt1.36$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$b$ and $k$ in general"
            },
            {
              "pts": 1,
              "item": "Values for both $q$"
            },
            {
              "pts": 1,
              "item": "$k$ separates the two variances"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>The scaled returns of seven days are $0.5,\\,-1.8,\\,0.3,\\,2.5,\\,-2.2,\\,1.0,\\,3.0$. Run the CUSUM for $q=4$ with $h=4.5$. When is the alarm and which day is the estimated change?</p>",
          "hints": [
            "$\\ell=0.375x^2-0.693$."
          ],
          "solution": "<p>$\\ell=-0.599,\\ 0.522,\\ -0.659,\\ 1.651,\\ 1.122,\\ -0.318,\\ 2.682$.</p><p>$S=0,\\ 0.522,\\ 0,\\ 1.651,\\ 2.772,\\ 2.454,\\ 5.136$. Alarm on day 7. The last zero is on day 3, so the estimated change is on day 4.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The path of $S$"
            },
            {
              "pts": 1,
              "item": "Alarm on day 7, change on day 4"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Compute the information per day for $q=4$ under the new law, and the crude delay $h/I$. A simulation gives a delay of $7.6$ days and $\\mathrm{ARL}_0\\approx1{,}200$ days for $h=4.5$. Compare with $h/I$ and with the bound $e^h$.</p>",
          "hints": [
            "$I=\\frac12(q-1-\\log q)$."
          ],
          "solution": "<p>$I=\\frac12(3-1.386)=0.807$, $h/I=5.6$ days. The simulated delay is longer, since the statistic overshoots $h$ at the alarm: with increments of the size of $2$ or $3$ it ends well above $4.5$, and by Wald's identity the mean time is the mean final value, less what the cuts at zero have added, divided by $I$. $e^{4.5}=90$ days, against 1,200 in truth: the bound is safe and too cautious by a factor of 13.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$I=0.807$ and $5.6$ days"
            },
            {
              "pts": 1,
              "item": "Overshoot as the reason for the longer delay"
            },
            {
              "pts": 1,
              "item": "$e^h=90$ against 1,200"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>The same monitor meets other changes. Simulated delays: 30 days if the true ratio is $2$, 89 days for $1.5$, $3.5$ days for $9$. Explain the order of magnitude for $q=1.5$ with the drift of $S$. When would the monitor never see a change of the variance, except by accident?</p>",
          "hints": [
            "The mean of $b(x^2-k)$ when $\\mathbb Ex^2=v$."
          ],
          "solution": "<p>The drift is $b(v-k)=0.375(v-1.85)$: positive for $v=2$ ($0.057$) and negative for $v=1.5$ ($-0.13$). At $v=1.5$ the statistic drifts back to zero, and an alarm needs a lucky excursion. It is not a detection but a more frequent false alarm (89 days in place of 1,200).</p><p>For every $v\\lt k=1.85$, that is a volatility up to 36% above the model, the monitor is blind in this sense. To see a rise of the volatility by a fifth, tune to $q=1.44$, with $k=1.19$, and accept a longer delay for large changes, or run two monitors.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Drift $b(v-k)$ and its sign"
            },
            {
              "pts": 1,
              "item": "Blind for $v\\lt k$"
            },
            {
              "pts": 1,
              "item": "A repair"
            }
          ]
        }
      ],
      "takeaway": "The allowance decides which changes exist for the monitor. Variance changes are found in days because every day carries information about the variance."
    },
    {
      "id": "mt-cp-x3",
      "title": "How sure is the date?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Own problem, on break dates",
        "url": "",
        "relation": "original"
      },
      "stem": "<p>Part of this problem uses eight annual results of a strategy, in units chosen for easy arithmetic: $2,\\ 1,\\ 3,\\ 2,\\ 0,\\ -1,\\ 1,\\ 0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>For a break in the mean after observation $k$ the sum of squared residuals falls by $\\frac{k(T-k)}T(\\bar y_1-\\bar y_2)^2$. Compute the fall for $k=3,4,5$. Which date is best, and what is the $F$ statistic there with $T-2$ degrees of freedom?</p>",
          "hints": [
            "Total mean is 1, total sum of squares 12."
          ],
          "solution": "<p>$k=3$: means $2$ and $0.4$, fall $\\frac{15}8\\times1.6^2=4.8$. $k=4$: means $2$ and $0$, fall $2\\times4=8$. $k=5$: means $1.6$ and $0$, fall $\\frac{15}8\\times2.56=4.8$. Best is $k=4$. The remaining sum of squares is $12-8=4$ and $F=\\frac{8}{4/6}=12$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The three values"
            },
            {
              "pts": 1,
              "item": "$k=4$ and $F=12$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>The 5% value of $F(1,6)$ is $5.99$, and $12$ has a $p$-value of $1.3\\%$. For the maximum over $k=2,\\dots,6$ with independent normal data a simulation gives a 5% value of $13.1$. What do you conclude, and which of the two values applies if (i) you saw the plot first, (ii) the strategy changed its data vendor after year 4?</p>",
          "hints": [
            "Was the date chosen with the data?"
          ],
          "solution": "<p>The maximum does not reach $13.1$; its $p$-value is $5.9\\%$. Case (i): the date was chosen by the data, the value $13.1$ applies, and the break is not significant at 5%. Case (ii): the date is given from outside, the ordinary value applies, and $p=1.3\\%$. This holds only if the vendor change was the one event you looked at, not the best of ten candidate events.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Not significant against $13.1$"
            },
            {
              "pts": 1,
              "item": "(i) maximum, (ii) ordinary value"
            },
            {
              "pts": 1,
              "item": "The warning about choosing among events"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Now a regression on the market, $y_t=\\alpha+\\beta x_t+\\varepsilon_t$, monthly, residual standard deviation $3\\%$, market standard deviation $4.5\\%$ and mean near zero. Only $\\beta$ changes, by $b$. The unit of the dating error is one over the squared size of the shift in residual standard deviations, averaged over $x$. Find it. Give the 90% interval for $b=0.25$ and $b=0.5$, using $\\pm7.7$ units.</p>",
          "hints": [
            "The shift of the mean of $y_t$ at the break is $b\\,x_t$. Average its square."
          ],
          "solution": "<p>The shift is $bx_t$, its mean square $b^2\\mathbb Ex^2$, so the unit is $\\frac{\\sigma^2}{b^2\\mathbb Ex^2}$ months. $b=0.25$: $\\frac{0.0009}{0.0625\\times0.002025}=7.1$ months, interval $\\pm55$ months. $b=0.5$: $1.8$ months, interval $\\pm14$ months.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The unit with $\\mathbb Ex^2$"
            },
            {
              "pts": 1,
              "item": "$\\pm55$ and $\\pm14$ months"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>Compare with the death of an alpha with an information ratio of 1. Which $b$ is as easy to date? What does daily data change in the two cases, with the same annual volatilities and independent returns?</p>",
          "hints": [
            "The unit for the alpha is 12 months.",
            "With $n$ observations per year both variances are divided by the same number."
          ],
          "solution": "<p>The alpha has the unit 12 months ($d/\\sigma=1/\\sqrt{12}$). $\\frac{\\sigma^2}{b^2\\mathbb Ex^2}=12$ gives $b=\\frac{0.03}{0.045\\sqrt{12}}=0.19$. A change of beta by a fifth is as visible as the loss of a very good alpha.</p><p>Daily data: for the alpha the unit in years stays at one. For the beta the ratio $\\sigma^2/\\mathbb Ex^2$ per observation is unchanged, so the unit stays at 7.1 <em>observations</em> and becomes about 7 days in place of 7 months. (Asynchronous prices reduce the gain.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$b=0.19$"
            },
            {
              "pts": 1,
              "item": "Alpha: no gain from daily data"
            },
            {
              "pts": 1,
              "item": "Beta: gain by the factor 21"
            }
          ]
        }
      ],
      "takeaway": "Covariances live on the clock of observations, means on the clock of years. Date the first, never the second."
    },
    {
      "id": "mt-cp-x4",
      "title": "Three wins, two losses",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Adams & MacKay (2007), Bayesian Online Changepoint Detection",
        "url": "https://arxiv.org/abs/0710.3742",
        "relation": "adapted from"
      },
      "stem": "<p>A signal's daily bets win ($1$) or lose ($0$). Within a regime the win probability is constant with a uniform prior on $[0,1]$. After each day the regime ends with probability $H=\\frac1{10}$ and a new win probability is drawn. You see $1,1,1,0,0$. Use the recursion in which the coin is tossed <em>after</em> the observation.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Show that for a run with $r$ observations and $s$ wins the predictive probability of a win is $\\frac{s+1}{r+2}$. List the predictive probabilities of the fourth observation (a loss) for the run lengths $r_3=0,1,2,3$.</p>",
          "hints": [
            "The posterior density is proportional to $p^s(1-p)^{r-s}$.",
            "$\\int_0^1p^a(1-p)^b\\,dp=\\frac{a!\\,b!}{(a+b+1)!}$."
          ],
          "solution": "<p>$\\Pr(\\text{win})=\\frac{\\int p^{s+1}(1-p)^{r-s}dp}{\\int p^s(1-p)^{r-s}dp}=\\frac{(s+1)!\\,(r+1)!}{(r+2)!\\,s!}=\\frac{s+1}{r+2}$. After $r$ wins in a row a loss has probability $\\frac1{r+2}$: $\\frac12,\\frac13,\\frac14,\\frac15$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The formula by the beta integral"
            },
            {
              "pts": 1,
              "item": "The four values"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>After three wins the run-length probabilities are $\\Pr(r_3=0,1,2,3)=0.100,\\ 0.063,\\ 0.058,\\ 0.780$. Update with the loss on day 4. Give $\\Pr(r_4=\\cdot)$ and the probability that the regime changed between day 3 and day 4.</p>",
          "hints": [
            "Weights before the coin, then normalise, then multiply by $0.9$."
          ],
          "solution": "<p>Weights: $0.100\\times\\frac12=0.0500$, $0.0626\\times\\frac13=0.0209$, $0.0578\\times\\frac14=0.0144$, $0.7797\\times\\frac15=0.1559$. Sum $0.2412$. Normalised: $0.207,\\ 0.087,\\ 0.060,\\ 0.646$.</p><p>The first number is the probability of a change between days 3 and 4: $0.207$, up from $0.1$. After the coin: $\\Pr(r_4=0,\\dots,4)=0.100,\\ 0.187,\\ 0.078,\\ 0.054,\\ 0.582$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Weights and sum"
            },
            {
              "pts": 1,
              "item": "Change probability $0.207$"
            },
            {
              "pts": 1,
              "item": "The new distribution, first cell $0.1$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Forecast day 5: compare the probability of a win under the change-point model with the one of a model without changes. Which run length pulls the forecast most?</p>",
          "hints": [
            "Win probabilities for $r_4=0,\\dots,4$: $\\frac12,\\frac13,\\frac12,\\frac35,\\frac23$."
          ],
          "solution": "<p>$0.1\\times0.5+0.187\\times0.333+0.078\\times0.5+0.054\\times0.6+0.582\\times0.667=0.571$. Without changes: $\\frac{3+1}{4+2}=0.667$. The run length 1 (“everything changed yesterday”) has the forecast $\\frac13$ and accounts for most of the difference: $0.187\\times(0.667-0.333)=0.062$ of $0.095$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.571$"
            },
            {
              "pts": 1,
              "item": "$0.667$ without changes"
            },
            {
              "pts": 1,
              "item": "Role of $r=1$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>After the second loss the probability of a change just before day 4 has risen to $0.290$ and that of a change just before day 5 is $0.117$. A colleague proposes to act when some single run length exceeds 50%. Discuss with these numbers, and propose a better summary.</p>",
          "hints": [
            "Uncertainty about the date splits the mass over neighbouring run lengths."
          ],
          "solution": "<p>The mass for “the regime is young” is spread over neighbouring dates: before the coin $0.290+0.117=0.407$ for a change before day 4 or 5, although no single date has 30%. Requiring 50% for one date confuses “has it changed?” with “when exactly?”. With daily returns the date is uncertain by weeks, and no single run length would ever pass.</p><p>Better: the summed mass $\\Pr(r_t\\le k\\mid x_{1:t})$, or the forecast itself, with a threshold from simulation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sum $0.407$"
            },
            {
              "pts": 1,
              "item": "Difference between whether and when"
            },
            {
              "pts": 1,
              "item": "A better summary with a calibrated threshold"
            }
          ]
        }
      ],
      "takeaway": "The recursion is a page of fractions. Reading it needs the sum over dates, never one cell."
    },
    {
      "id": "mt-cp-x5",
      "title": "Dividing the false-alarm budget",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Own problem, on the formulas in years",
        "url": "",
        "relation": "original"
      },
      "stem": "<p>A book has $K$ signals. Signal $i$ has the annual Sharpe ratio $S_i$ and a CUSUM for its death with mean time $A_i$ to a false alarm (years). The book may produce $B$ false alarms per year. Use $\\mathrm{ARL}_0=\\frac{e^{h}-h-1}{I}$ and delay $=\\frac{h+e^{-h}-1}{I}$ with $I=S^2/2$ per year ($h$ stands for the corrected threshold).</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>30 signals with $S=1$, $B=1$. Find $A$, solve for $h$ by trial, and give the delay. What does the delay become if $B$ is doubled, and if it is halved?</p>",
          "hints": [
            "$e^h-h-1=A/2$."
          ],
          "solution": "<p>$A=30$ years, so $e^h-h-1=15$. $h=2.94$: $18.92-3.94=14.98$. Delay $=2(2.941+0.053-1)=3.99$ years. $B=2$: $A=15$, $h=2.39$, delay $2.96$. $B=\\frac12$: $A=60$, $h=3.54$, delay $5.14$. A factor of two in the budget is worth about one year.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$A=30$ and $h=2.94$"
            },
            {
              "pts": 1,
              "item": "Delay $3.99$ years"
            },
            {
              "pts": 1,
              "item": "$2.96$ and $5.14$ years"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Now the signals differ, and a dead signal costs $c_i$ per year until it is stopped. For large $h$ use the approximation delay $\\approx\\frac{\\log(A_iI_i)-1}{I_i}$. Minimise $\\sum_ic_i\\,\\text{delay}_i$ subject to $\\sum_i\\frac1{A_i}=B$. Show that the optimal false-alarm rates are proportional to $c_i/S_i^2$, and say in words who gets the budget.</p>",
          "hints": [
            "Write $\\rho_i=1/A_i$ and use a multiplier.",
            "The objective is $-\\sum\\frac{c_i}{I_i}\\log\\rho_i$ plus constants."
          ],
          "solution": "<p>With $\\rho_i=1/A_i$: minimise $-\\sum_i\\frac{c_i}{I_i}\\log\\rho_i$ subject to $\\sum\\rho_i=B$. The function is convex, so the stationarity condition $\\frac{c_i}{I_i\\rho_i}=\\eta$ is sufficient. Hence $\\rho_i=B\\,\\frac{c_i/I_i}{\\sum_jc_j/I_j}\\propto\\frac{c_i}{S_i^2}$.</p><p>Signals that are expensive when dead and weak signals get more false alarms. For a weak signal a tight threshold costs many years of delay; for a strong one it costs little.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Objective in $\\log\\rho$"
            },
            {
              "pts": 1,
              "item": "Multiplier condition"
            },
            {
              "pts": 1,
              "item": "Solution and convexity"
            },
            {
              "pts": 1,
              "item": "Interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>20 signals: ten with $S=1.5$ and ten with $S=0.75$, equal costs, $B=1$. Compare the equal split with the rule of part (b). The exact formulas give delays of $2.07$ and $4.58$ years for $A=20$, $2.79$ years for $S=1.5$ with $A=50$, and $3.58$ years for $S=0.75$ with $A=12.5$.</p>",
          "hints": [
            "$1/S^2$ is four times as large for the weak group."
          ],
          "solution": "<p>Rates in the ratio $1:4$ with $10\\rho_1+10\\rho_2=1$: $\\rho_1=0.02$, $\\rho_2=0.08$, that is $A=50$ and $12.5$ years. Sum of delays: equal split $10(2.07+4.58)=66.5$ signal-years, optimal rule $10(2.79+3.58)=63.7$. A gain of 4%. (The exact optimum, $A\\approx36$ and $14$, gives $63.1$.) The split hardly matters.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$A=50$ and $12.5$"
            },
            {
              "pts": 1,
              "item": "$66.5$ against $63.7$"
            },
            {
              "pts": 1,
              "item": "The gain is small"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>The rule gives weak signals more false stops. A false stop costs $m_i$: the return lost until the signal is reinstated, proportional to $S_i$ at equal risk. How do you change the problem, and which way does the solution move?</p>",
          "hints": [
            "Replace the constraint by a constraint on $\\sum m_i\\rho_i$, or add the cost to the objective."
          ],
          "solution": "<p>Use the budget $\\sum_im_i\\rho_i=B'$. The condition becomes $\\rho_i\\propto\\frac{c_i}{I_im_i}\\propto\\frac{c_i}{S_i^3}$ for $m_i\\propto S_i$: even more false alarms for weak signals, as stopping them wrongly is cheap. If $c_i$ is proportional to the capital that the signal uses, large signals get more budget.</p><p>Better still is to write both costs into one objective with the death rate $\\lambda_i$ of the signals, $\\sum_i\\big(\\lambda_ic_i\\,\\text{delay}_i+m_i\\rho_i\\big)$, which gives $\\rho_i=\\frac{\\lambda_ic_i}{I_im_i}$ and determines the budget as well.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "New constraint or objective"
            },
            {
              "pts": 1,
              "item": "$\\rho_i\\propto c_i/(I_im_i)$"
            },
            {
              "pts": 1,
              "item": "Direction and a comment on the budget"
            }
          ]
        }
      ],
      "takeaway": "The delay depends on the logarithm of the budget. Time spent on the exact split is better spent on the in-control means."
    },
    {
      "id": "mt-cp-x6",
      "title": "A detector without a noise model",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Own problem, after Shin, Ramdas & Rinaldo, E-detectors",
        "url": "https://arxiv.org/abs/2203.03532",
        "relation": "adapted from"
      },
      "stem": "<p>Monthly returns of a strategy are known to lie in $[-0.2,0.2]$. The mean while it works is at least $\\mu_0=0.01$ given the past; nothing else is assumed. For the calculations take a monthly standard deviation of $\\sigma=0.0346$ (annual Sharpe ratio 1). Let $L_n=1+\\lambda(\\mu_0-x_n)$ and $R_n=(1+R_{n-1})L_n$, $R_0=0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>For which $\\lambda$ is $R_n$ an e-detector? Name every place where a property of the returns is used.</p>",
          "hints": [
            "Non-negativity for the largest possible $x$; conditional mean at most one."
          ],
          "solution": "<p>$L_n\\ge0$ for all $x\\le0.2$ requires $1+\\lambda(0.01-0.2)\\ge0$, so $0\\le\\lambda\\le5.26$. The upper bound of the returns is used here. $\\mathbb E[L_n\\mid\\mathcal F_{n-1}]=1+\\lambda(\\mu_0-\\mathbb E[x_n\\mid\\mathcal F_{n-1}])\\le1$, because the conditional mean is at least $\\mu_0$ and $\\lambda\\ge0$. The conditional mean is used here. Volatility clustering, fat tails and dependence of higher moments are allowed. $\\lambda$ may even depend on the past, as long as it is fixed before $x_n$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\lambda\\le5.26$"
            },
            {
              "pts": 1,
              "item": "Conditional mean at most one, with $\\lambda\\ge0$"
            },
            {
              "pts": 1,
              "item": "What is not assumed"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Take $\\lambda=5$ and the returns $0.02,\\,-0.03,\\,-0.06,\\,0.01,\\,-0.04$. Compute $R_5$ and the CUSUM of $\\log L_n$. Which start date dominates the sum?</p>",
          "hints": [
            "$L=0.95,\\ 1.20,\\ 1.35,\\ 1.00,\\ 1.25$."
          ],
          "solution": "<p>$R=0.95,\\ 2.34,\\ 4.51,\\ 5.51,\\ 8.14$. CUSUM: $0,\\ 0.182,\\ 0.482,\\ 0.482,\\ 0.706$, and $e^{0.706}=2.03=1.2\\times1.35\\times1\\times1.25$ is the product that starts in month 2. The five products that make up $R_5$ are $1.92,\\ 2.03,\\ 1.69,\\ 1.25,\\ 1.25$ with the sum $8.14$: no date dominates. For small shifts the sum of many nearly equal terms is much larger than the maximum. This is why the threshold $A$ is nearly right for the sum and far too high for the maximum.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$R_5=8.14$ with the path"
            },
            {
              "pts": 1,
              "item": "CUSUM $0.706$"
            },
            {
              "pts": 1,
              "item": "Sum against maximum"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>The strategy dies: mean $0$, same $\\sigma$. Expand $\\mathbb E\\log L$ to second order in $\\lambda$ and find the best $\\lambda$. Compare with the admissible range and give the growth rate at $\\lambda=5$ and $\\lambda=2$.</p>",
          "hints": [
            "$\\log(1+u)\\approx u-\\frac{u^2}2$ with $u=\\lambda(\\mu_0-x)$."
          ],
          "solution": "<p>$\\mathbb E\\log L\\approx\\lambda\\mu_0-\\frac{\\lambda^2}2(\\sigma^2+\\mu_0^2)$, largest at $\\lambda=\\frac{\\mu_0}{\\sigma^2+\\mu_0^2}=\\frac{0.01}{0.001297}=7.7$. This is the Kelly fraction of a bet against the strategy. It is not admissible, because one return of $+20\\%$ would make $L$ negative. At $\\lambda=5$: $0.05-0.0162=0.034$ per month; at $\\lambda=2$: $0.02-0.0026=0.017$. The optimum would give $0.039$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The expansion"
            },
            {
              "pts": 1,
              "item": "$\\lambda=7.7$, not admissible"
            },
            {
              "pts": 1,
              "item": "$0.034$ and $0.017$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>Simulated with threshold $A=240$ and normal returns, clipped to the range: $\\lambda=5$ gives $\\mathrm{ARL}_0=264$ months and a delay of 62 months, $\\lambda=2$ gives 251 and 94, and the average of the two processes 258 and 70. The normal-theory CUSUM with exact threshold needs 40 months. What does the difference of 22 months buy, and when would you pay for it? Would you use the average?</p>",
          "hints": [
            "Which assumptions does the CUSUM threshold need?"
          ],
          "solution": "<p>It buys a false-alarm guarantee under volatility clustering, fat tails and unknown volatility, with no simulation. The 40 months need independent normal data with known volatility and a threshold from a model. A part of the 22 months is the slack of the guarantee and the start at $R=0$, a part the bound on $\\lambda$ from the wide range $[-0.2,0.2]$.</p><p>Pay for it when the in-control history is short or unlike the present (a new market), or when the threshold must be defended in front of others. With 36 years of history a block bootstrap is the better deal, though its threshold is itself uncertain. A median way: scale by trailing volatility and clip, which narrows the range and allows a larger $\\lambda$. The null then concerns the scaled, clipped mean.</p><p>The average of the two processes costs 8 months against the better one, and protects against a wrong guess of the size. Since the e-detector property is preserved, no new threshold is needed.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "What the guarantee covers"
            },
            {
              "pts": 1,
              "item": "When it is worth paying"
            },
            {
              "pts": 1,
              "item": "The average remains an e-detector; its price"
            }
          ]
        }
      ],
      "takeaway": "One inequality replaces the noise model. The price is a longer delay, and it can be computed in advance."
    }
  ]
});
