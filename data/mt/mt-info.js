LAB.module("mt", {
  "id": "mt-info",
  "order": 2,
  "title": "Information",
  "summary": "Entropy, relative entropy and mutual information with short proofs, how to measure dependence with them and what the measurement costs in data, and what a unit of information is worth as growth of wealth. The thread: one inequality (KL ≥ 0) and one factorisation (the chain rule) prove almost everything.",
  "sources": [
    {
      "label": "Cover & Thomas (2006) — Elements of Information Theory, 2nd ed. (CT), chapters on entropy, the AEP, gambling, differential entropy, maximum entropy, portfolio theory",
      "url": ""
    },
    {
      "label": "Paninski (2003) — Estimation of Entropy and Mutual Information",
      "url": "https://sites.stat.columbia.edu/liam/research/pubs/info_est-nc.pdf"
    },
    {
      "label": "Kraskov, Stögbauer & Grassberger (2004) — Estimating Mutual Information",
      "url": "https://arxiv.org/abs/cond-mat/0305641"
    },
    {
      "label": "Meucci (2010) — Fully Flexible Views: Theory and Practice",
      "url": "https://arxiv.org/abs/1012.2848"
    },
    {
      "label": "López de Prado (2020) — Machine Learning for Asset Managers, chapter “Distance Metrics”",
      "url": ""
    }
  ],
  "lessons": [
    {
      "id": "mt-info-1",
      "title": "Entropy, relative entropy, mutual information",
      "minutes": 80,
      "links": [
        {
          "label": "CT §2.1–2.9, 3.1, 8.4–8.6, 12.1",
          "url": ""
        },
        {
          "label": "Meucci (2010), entropy pooling",
          "url": "https://arxiv.org/abs/1012.2848"
        },
        {
          "label": "On this site: KL ≥ 0, KL of Gaussians, Pinsker",
          "url": "#/m/hds-sparse/learn/4"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The whole lesson runs on two facts: $\\mathrm{KL}\\ge0$ and $\\log(ab)=\\log a+\\log b$. Mark which one each proof uses.</li><li>In the data-processing proof the Markov property enters at exactly one term.</li><li>The step in the maximum-entropy proof where $\\int g\\log f^*=\\int f^*\\log f^*$. It explains why the answer is an exponential family.</li><li>Which quantities survive a change of units and which do not.</li></ul><h3>Predict before you read</h3><ol><li>A classifier for the sign of the next return is right $51.5\\%$ of the time. By how many percent can it reduce the log-loss of a coin toss?</li><li>Two features each have zero mutual information with the label. Can the pair determine the label?</li><li>You replace returns in percent by returns in decimals. What happens to entropy, and what to mutual information?</li></ol><h3>Leave with</h3><p>Information is the expected log-likelihood ratio against independence. Processing cannot create it, and the best possible gain in log-loss equals it.</p><h3>Equity-QR angle</h3><p>A derived feature with more measured information about the label than its raw inputs is noise or leakage. Check that before you celebrate.</p>"
    },
    {
      "id": "mt-info-2",
      "title": "Measuring dependence with information",
      "minutes": 80,
      "links": [
        {
          "label": "CT §8.5",
          "url": ""
        },
        {
          "label": "Paninski (2003), §3–4",
          "url": "https://sites.stat.columbia.edu/liam/research/pubs/info_est-nc.pdf"
        },
        {
          "label": "Kraskov, Stögbauer & Grassberger, §I–III",
          "url": "https://arxiv.org/abs/cond-mat/0305641"
        },
        {
          "label": "López de Prado, ML for Asset Managers, “Distance Metrics” (paid, optional)",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The two directions of the Gaussian formula: when it is a lower bound on information and when an upper bound.</li><li>Bias and spread are different problems. A permutation null solves the first, nothing solves the second except data or assumptions.</li><li>Degrees of freedom: the evidence is the same, the noise it has to beat is not.</li><li>The market example: a large, highly significant information that says nothing about direction.</li></ul><h3>Predict before you read</h3><ol><li>How many independent pairs until the information in a $5\\times5$ quintile table for an IC of $0.03$ is as large as the bias?</li><li>Is the plug-in estimate of mutual information always too high?</li><li>How much of the information does a hit rate keep, compared with the full Gaussian pair: $90\\%$, $64\\%$ or $40\\%$?</li></ol><h3>Leave with</h3><p>For weak signals $I\\approx\\rho^2/2$, and a table with 16 degrees of freedom needs $2.8$ times the data of a rank correlation to find it.</p><h3>Equity-QR angle</h3><p>Use the rank IC when the shape is monotone. Use information to screen a few variables for unknown shapes, with its null mean and spread next to it, and split it into direction and size.</p>"
    },
    {
      "id": "mt-info-3",
      "title": "Information and growth",
      "minutes": 85,
      "links": [
        {
          "label": "CT §6.1–6.2, 16.1–16.4, 16.6–16.7",
          "url": ""
        },
        {
          "label": "Stochastic notes: Kelly and the horse race",
          "url": "stochastic-notes/ch06.html#sec-mart-kelly"
        },
        {
          "label": "On this site: e-values and Ville's inequality",
          "url": "#/m/hds-mult/learn/3"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The optimality condition $\\mathbb E[S/S^*]\\le1$. Everything after it is one line of Jensen or Markov.</li><li>Where convexity of the set of portfolios is used, and which real constraints break it.</li><li>The wrong-belief theorem is applied once for each value of the signal. That is the whole proof of $\\Delta W\\le I$.</li><li>The three reasons why a signal earns less than its information.</li></ul><h3>Predict before you read</h3><ol><li>An asset with zero expected return: can a log-optimal investor want it?</li><li>Can someone be ahead of the log-optimal portfolio with probability $98\\%$ after a day? What about being ten times richer, ever?</li><li>You estimate $49$ drifts from ten years of data and bet them at full size. How large must the true maximal Sharpe ratio be for this to beat cash?</li></ol><h3>Leave with</h3><p>A signal is worth at most $I(X;Y)$ nats of growth per bet. For $N$ independent Gaussian bets that is $\\mathrm{IR}^2/2$, and an error in beliefs costs its KL.</p><h3>Equity-QR angle</h3><p>Report signal improvements in nats per year. Then subtract costs, model error of about $N/(2T)$, and the part of the information that no position can express.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Entropy",
      "formula": "H(X)=-\\sum_xp(x)\\log p(x)\\le\\log K,\\qquad H(Y\\mid X)=-\\mathbb E\\log p(Y\\mid X)",
      "note": "Nats with the natural logarithm; divide by 0.693 for bits."
    },
    {
      "term": "Mutual information",
      "formula": "I(X;Y)=\\mathrm{KL}\\big(p(x,y)\\,\\|\\,p(x)p(y)\\big)=H(Y)-H(Y\\mid X)\\ge0",
      "note": "Zero only under independence. Invariant under one-to-one maps of X and of Y."
    },
    {
      "term": "Chain rules",
      "formula": "I(X_1,X_2;Y)=I(X_1;Y)+I(X_2;Y\\mid X_1),\\quad\\mathrm{KL}(p_{xy}\\|q_{xy})=\\mathrm{KL}(p_x\\|q_x)+\\mathbb E_{p}\\,\\mathrm{KL}(p_{y\\mid x}\\|q_{y\\mid x})",
      "note": "Copies add nothing; two useless features may be useful together."
    },
    {
      "term": "Data processing",
      "formula": "X\\to Y\\to Z\\ \\Rightarrow\\ I(X;Z)\\le I(X;Y)",
      "note": "Equality iff I(X;Y|Z) = 0. Bins, ranks and networks cannot add information."
    },
    {
      "term": "Log-loss",
      "formula": "\\mathbb E[-\\log q(Y\\mid X)]=H(Y\\mid X)+\\mathbb E_X\\mathrm{KL}\\big(p(\\cdot\\mid X)\\,\\|\\,q(\\cdot\\mid X)\\big)",
      "note": "Largest possible gain over the base rate: I(X;Y)."
    },
    {
      "term": "Change of units",
      "formula": "h(aX+b)=h(X)+\\log|a|,\\qquad h\\big(N(\\mu,\\sigma^2)\\big)=\\tfrac12\\log(2\\pi e\\sigma^2)",
      "note": "Differential entropy may be negative. Only differences mean something."
    },
    {
      "term": "Maximum entropy",
      "formula": "f^*(x)=\\exp\\big(\\lambda_0+\\textstyle\\sum_i\\lambda_ir_i(x)\\big)",
      "note": "Unique maximiser given E r_i = α_i, if a law of this form exists. Given the variance: normal."
    },
    {
      "term": "Tilting to a view",
      "formula": "q^*(x)=\\frac{p(x)e^{\\lambda^Tr(x)}}{Z(\\lambda)},\\qquad\\mathrm{KL}(q^*\\|p)=\\lambda^T\\alpha-\\log Z(\\lambda)\\approx\\frac{m^2}{2\\sigma^2}",
      "note": "Closest law with E r = α. The approximation is for a small shift m of the mean."
    },
    {
      "term": "Effective number",
      "formula": "e^{H(w)}\\ge\\frac1{\\sum_iw_i^2}",
      "note": "Equality iff the non-zero weights are equal. For specific risk use the right side."
    },
    {
      "term": "Gaussian pair",
      "formula": "I=-\\tfrac12\\log(1-\\rho^2)\\approx\\tfrac12\\rho^2",
      "note": "IC 0.03: 0.00045 nats. A lower bound if only X is normal."
    },
    {
      "term": "Binning",
      "formula": "I_{\\text{bin}}\\approx\\tfrac12\\rho^2\\kappa_X\\kappa_Y,\\qquad\\kappa=\\sum_ip_im_i^2",
      "note": "m_i = bin means of a standard normal. κ = 0.637, 0.793, 0.897, 0.959 for 2, 3, 5, 10 equal bins."
    },
    {
      "term": "Plug-in bias and null law",
      "formula": "\\mathbb E\\hat I-I\\approx\\frac{(r-1)(c-1)}{2n},\\qquad2n\\hat I\\approx\\chi^2_{(r-1)(c-1)}\\ \\text{under independence}",
      "note": "Needs many points in every cell and all cells possible."
    },
    {
      "term": "KSG estimator",
      "formula": "\\hat I=\\psi(k)+\\psi(n)-\\frac1n\\sum_i\\big[\\psi(n_x(i)+1)+\\psi(n_y(i)+1)\\big]",
      "note": "Counts of points strictly closer than the k-th neighbour (max norm). Large k for testing independence."
    },
    {
      "term": "Variation of information",
      "formula": "\\mathrm{VI}(X,Y)=H(X\\mid Y)+H(Y\\mid X)",
      "note": "A metric on partitions. For continuous data it depends on the number of bins."
    },
    {
      "term": "Log-optimal portfolio",
      "formula": "\\mathbb E\\Big[\\frac{X_i}{S^*}\\Big]\\le1,\\ \\text{equality if }b_i^*\\gt0;\\qquad\\Pr\\Big(\\sup_n\\frac{S_n}{S_n^*}\\ge t\\Big)\\le\\frac1t",
      "note": "For any convex set: E[S/S*] ≤ 1 for all portfolios. The second needs i.i.d. periods."
    },
    {
      "term": "Wrong belief, side information",
      "formula": "W_f(b_f)-W_f(b_g)\\le\\mathrm{KL}(f\\,\\|\\,g),\\qquad\\Delta W\\le I(X;Y)",
      "note": "Equality in a horse race with all wealth bet."
    },
    {
      "term": "Fundamental law in nats",
      "formula": "\\sum_iI(r_i;s_i)\\approx\\frac{N\\rho^2}2=\\frac{\\mathrm{IR}^2}2",
      "note": "Independent pairs. Estimating N drifts from T years costs N/(2T) nats a year."
    }
  ],
  "flashcards": [
    {
      "q": "Prove $I(X;Y)\\ge0$ and state when it is zero.",
      "a": "$I$ is the KL between the joint law and the product of the margins. $\\mathrm{KL}\\ge0$ by Jensen, and it is $0$ only if the two laws agree, which is independence."
    },
    {
      "q": "Prove the data-processing inequality in two lines.",
      "a": "Expand $I(X;Y,Z)$ in both orders: $I(X;Y)+I(X;Z\\mid Y)=I(X;Z)+I(X;Y\\mid Z)$. By the Markov property $I(X;Z\\mid Y)=0$, and $I(X;Y\\mid Z)\\ge0$."
    },
    {
      "q": "Why can feature engineering help although processing cannot add information?",
      "a": "The theorem is about an observer with the true law and unlimited computation. A transformation can make the information usable by a restricted model and a short sample."
    },
    {
      "q": "What is the largest possible improvement of expected log-loss over the base rate?",
      "a": "$I(X;Y)$, because the best loss is $H(Y\\mid X)$ and the base-rate loss is $H(Y)$. For a hit rate of $51.5\\%$ it is $0.00045$ nats."
    },
    {
      "q": "Two features have zero mutual information with $Y$ each. Example where together they determine $Y$?",
      "a": "Independent fair signs $X_1,X_2$ and $Y=X_1X_2$: $I(X_1,X_2;Y)=\\log2$."
    },
    {
      "q": "Why does the entropy of returns say little by itself?",
      "a": "$h(aX)=h(X)+\\log|a|$: it changes with the units and for returns of similar shape it ranks volatility. Mutual information does not change."
    },
    {
      "q": "Key step in the proof that the exponential family maximises entropy?",
      "a": "$\\log f^*$ is linear in the constrained functions, so its mean is the same under $g$ and $f^*$. Then $0\\le\\mathrm{KL}(g\\,\\|\\,f^*)=h(f^*)-h(g)$."
    },
    {
      "q": "What does a small view on the mean cost in relative entropy?",
      "a": "About $m^2/(2\\sigma^2)$: half the squared Sharpe ratio of the view."
    },
    {
      "q": "$e^{H(w)}$ or $1/\\sum w_i^2$ for one stock at 50% and 100 at 0.5%?",
      "a": "$20$ against $3.96$. The variance of uncorrelated equal-volatility specific returns is $s^2\\sum w_i^2$, so for risk the answer is about $4$."
    },
    {
      "q": "Information of a Gaussian pair, and its value for IC $0.03$?",
      "a": "$-\\frac12\\log(1-\\rho^2)\\approx\\rho^2/2=0.00045$ nats."
    },
    {
      "q": "Which normality is needed for the Gaussian formula to be a lower bound on $I$?",
      "a": "That of one variable, for example the signal in normal scores. Two binary signs with correlation $0.1$ violate the bound."
    },
    {
      "q": "Noise mean and standard deviation of a $5\\times5$ plug-in estimate?",
      "a": "$\\frac{16}{2n}=\\frac8n$ and $\\frac{\\sqrt{32}}{2n}$. At $n=5000$: $0.0016$ and $0.00057$."
    },
    {
      "q": "Why does subtracting the bias not restore power?",
      "a": "Power depends on signal against spread. The subtraction shifts the null and the alternative alike and leaves the spread of 16 squared normals."
    },
    {
      "q": "Give a case in which the plug-in estimate of $I$ is too low on average.",
      "a": "$X=Y$ on $r$ values: only $r$ cells are possible and the bias is $-\\frac{r-1}{2n}$."
    },
    {
      "q": "Prove that variation of information satisfies the triangle inequality.",
      "a": "$H(X\\mid Z)\\le H(X,Y\\mid Z)=H(Y\\mid Z)+H(X\\mid Y,Z)\\le H(Y\\mid Z)+H(X\\mid Y)$; exchange $X$ and $Z$ and add."
    },
    {
      "q": "State the optimality condition of the log-optimal portfolio and what it means for a new asset.",
      "a": "$\\mathbb E[X_i/S^*]\\le1$, with equality if held. A new asset is wanted iff $\\mathbb E[X/S^*]\\gt1$; an asset with zero mean gain can qualify if it pays when the book is down."
    },
    {
      "q": "Why is $\\Delta W\\le I(X;Y)$?",
      "a": "Without the signal you act on the belief $p(x)$ while the truth is $p(x\\mid y)$. The loss is at most $\\mathrm{KL}(p(\\cdot\\mid y)\\,\\|\\,p)$; its average over $y$ is $I(X;Y)$."
    },
    {
      "q": "Growth lost by plugging in $N$ estimated drifts from $T$ years?",
      "a": "$\\frac N{2T}$ nats a year at full log-optimal size with known covariance. It pays only if the squared maximal Sharpe ratio exceeds $N/T$."
    }
  ],
  "projects": [
    {
      "id": "mt-info-p1",
      "title": "Direction or size? An information budget for public factor returns",
      "level": "core",
      "hours": "6–9",
      "goal": "Find out what the past of a return series says about its next value, and split the answer into direction and size with the chain rule. You should finish with a habit: no mutual information is reported without its null mean, its null spread and a statement of what it is about. An assistant can write the code; you predict the split for each series and explain each result.",
      "data": "Kenneth French Data Library: Fama/French 3 Factors [Daily] and Momentum Factor [Daily] (free). January 1990 to December 2025. Returns are rounded to 0.01%, so ties occur: use a stable sort. Returns are measured at closing prices and before costs.",
      "steps": [
        "Write the plug-in estimator and a permutation test. Check them on independent data: mean and spread against (r−1)(c−1)/(2n) and the chi-square law.",
        "For the market, SMB, HML and momentum let X be the quintile of today's return, S the sign of tomorrow's and A the tercile of its absolute size within the sign. Estimate I(X;(S,A)), I(X;S) and the difference.",
        "Write down your guess of the direction share before looking at each series.",
        "Repeat after dividing returns by a volatility known the day before. Say which part of the information this removes and why not all of it.",
        "Compare the information on direction with half the squared rank correlation.",
        "Replace the i.i.d. permutation by a circular shift of X by at least 250 days. Which null hypothesis does each one test?",
        "Split the sample into four periods. Which of your statements hold in all four?"
      ],
      "deliverables": [
        "Tested estimator with permutation null.",
        "Table: total, direction, size, null mean, null 95% point, p-value for four series, raw and volatility-scaled.",
        "One page: which of the numbers could matter to a portfolio, and what stands between them and a trade (delay, stale prices, costs)."
      ],
      "acceptance": [
        "Independent 5×5 tables at n = 1,000: mean of the estimate 0.0081 ± 0.0002, against 0.008 by the formula.",
        "Full sample, raw returns (October 2026 data file): totals within 0.0003 of 0.0132 (market), 0.0055 (SMB), 0.0302 (HML), 0.0416 (momentum).",
        "Direction parts within 0.0003 of 0.0001, 0.0002, 0.0021 and 0.0079. The first two are not significant at 5% under permutation, the last two are.",
        "The chain rule holds to rounding error for the plug-in estimates.",
        "The write-up names the null hypothesis that each permutation scheme tests."
      ],
      "extensions": [
        "Use KSG with k = 200 instead of bins and compare the ranking of the four series.",
        "Fit a logistic model for the sign on past data and compare its out-of-sample log-loss gain with the binned information on direction."
      ]
    },
    {
      "id": "mt-info-p2",
      "title": "Beliefs, constraints and the price of estimation",
      "level": "core",
      "hours": "7–10",
      "goal": "Turn the theorems on growth into numbers: check the optimality condition on data, measure the cost of a wrong belief, and find out how constraints and shrinkage change it. The result should be a rule for yourself on when an estimated portfolio is better than equal weights.",
      "data": "Kenneth French Data Library, 49 Industry Portfolios [Daily], value-weighted (free), January 1990 to December 2025. Missing values are −99.99 or −999. The simulation part needs no data.",
      "steps": [
        "Write a solver for the long-only log-optimal portfolio (convex problem) and verify E[X_i/S*] for all assets.",
        "Fit on the first half of the sample and evaluate on the second, against equal weights and against the hindsight optimum. Label every full-sample fit as retrospective.",
        "Repeat with rolling ten-year fits. Record growth lost against hindsight.",
        "Simulate N assets with known covariance and drift estimated from T years. Measure the mean growth lost at full log-optimal size and compare with N/(2T).",
        "Shrink the estimated drifts by a factor c. Derive the best c for the simulation and check it.",
        "Add the long-only constraint to the simulation. Does the loss rise or fall, and why does the theorem allow both?",
        "Simulate a competitor who holds one stock against the log-optimal mix of cash and that stock. Estimate the probability that he is ever t times as rich, for t = 2, 5, 10."
      ],
      "deliverables": [
        "Solver with the optimality check as a unit test.",
        "Table of realised growth: fitted, equal weights, hindsight.",
        "Plot: growth lost against N/T, with and without shrinkage and long-only.",
        "Half a page: your rule."
      ],
      "acceptance": [
        "Full sample: exactly four industries with positive weight, Chips 0.53, Guns 0.27, Smoke 0.10, Softw 0.10 (each ± 0.01), and the largest E[X_i/S*] − 1 below 1e-6 (October 2026 data file).",
        "Fit on days before 24 December 2007, evaluated after: growth 0.026 a year against 0.099 for equal weights (± 0.002).",
        "Simulation with N = 10, T = 20, maximal Sharpe ratio 1: mean loss 0.250 ± 0.002, equal to N/(2T).",
        "Best shrinkage c = SR²T/(SR²T + N) = 0.667 gives growth 0.333 ± 0.003 instead of 0.250.",
        "Stock with +50% or −40% against its log-optimal mix with cash, 2,000 periods: Pr(ever ≥ t times as rich) about 0.43, 0.18 and 0.09 for t = 2, 5, 10, each below 1/t."
      ],
      "extensions": [
        "Replace the estimated drifts by a James-Stein type estimate and compare with the best c.",
        "Add costs of 5 basis points per unit of turnover and find the rebalancing interval with the highest growth."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The theory of this module is classical. Current work has three directions. The optimality condition of the log-optimal portfolio has become a foundation of testing with e-values. Estimation of mutual information is studied for high-dimensional data, with neural estimators and with better benchmarks and consistency checks. In finance the growth bound is being extended to dependent signals. Weak dependence in small samples, the case of a return signal, gets little attention in the estimation literature.",
    "threads": [
      {
        "title": "The log-optimal portfolio as an optimal test",
        "why": "Larsson, Ramdas and Ruf show that for any null hypothesis and any point alternative there is one e-variable X* with E[X/X*] ≤ 1 for every other, without regularity conditions. This is the optimality condition of the third lesson. Ramdas (September 2026) transfers the random initial stake of Bell and Cover to tests: the competitive advantage is equivalent to that inequality, and it is paid for in expected log wealth and power.",
        "refs": [
          {
            "label": "Larsson, Ramdas & Ruf (2024) — The numeraire e-variable and reverse information projection",
            "url": "https://arxiv.org/abs/2402.18810"
          },
          {
            "label": "Ramdas (2026) — Competitive optimality in testing by betting via Bell-Cover randomization",
            "url": "https://arxiv.org/abs/2609.35714"
          }
        ]
      },
      {
        "title": "Estimators that know when they fail",
        "why": "Czyż and co-authors build families of laws with known information and show how estimators behave with long tails, sparse interactions and high dimension. Abdelaleem, Martini and Nemenman argue that neural estimators work when the dependence has a low-dimensional latent form and propose a protocol with consistency checks and confidence intervals. Li gives finite-sample guarantees for estimators based on transport maps and studies how to split the sample between training and evaluation.",
        "refs": [
          {
            "label": "Czyż et al. (2023) — Beyond Normal: On the Evaluation of Mutual Information Estimators",
            "url": "https://arxiv.org/abs/2306.11078"
          },
          {
            "label": "Abdelaleem, Martini & Nemenman (2025) — Accurate Estimation of Mutual Information in High Dimensional Data",
            "url": "https://arxiv.org/abs/2506.00330"
          },
          {
            "label": "Li (2026) — Mutual Information Estimation via Triangular Transport Maps",
            "url": "https://arxiv.org/abs/2611.00471"
          }
        ]
      },
      {
        "title": "Contrastive losses are not information",
        "why": "InfoNCE is often read as an estimate of mutual information. Ryu and co-authors explain why it should not be, add an anchor class that makes the density ratio identifiable, and report that better information estimates did not improve the learned representation. McAllester and Stratos give the general limit: a distribution-free, high-confidence lower bound cannot exceed order log N.",
        "refs": [
          {
            "label": "Ryu, Yeddanapudi, Xu & Wornell (2025) — Contrastive Predictive Coding Done Right for Mutual Information Estimation",
            "url": "https://arxiv.org/abs/2510.25983"
          },
          {
            "label": "McAllester & Stratos (2018) — Formal Limitations on the Measurement of Mutual Information",
            "url": "https://arxiv.org/abs/1811.04251"
          }
        ]
      },
      {
        "title": "What is a signal worth when data are dependent?",
        "why": "Permuter, Kim and Weissman replace mutual information by directed information, which counts only what is known before the trade. Lam studies stationary markets with partly unobserved side information and compares strategies that use it with constant ones; the abstract claims that the advantage in growth can vanish in the long run. It is worth finding out which assumption drives this. Sharma writes the shortfall of a portfolio against the Kelly portfolio as a relative entropy, which turns the bound for a wrong belief into an identity with a different second law.",
        "refs": [
          {
            "label": "Permuter, Kim & Weissman (2009) — Interpretations of Directed Information in Portfolio Theory, Data Compression, and Hypothesis Testing",
            "url": "https://arxiv.org/abs/0912.4872"
          },
          {
            "label": "Lam (2025) — Sequential Portfolio Selection under Latent Side Information-Dependence Structure",
            "url": "https://arxiv.org/abs/2501.06701"
          },
          {
            "label": "Sharma (2026) — Objective and subjective entropy measures of portfolio suboptimality",
            "url": "https://arxiv.org/abs/2607.09505"
          }
        ]
      }
    ],
    "openQuestions": [
      "Is there a test for dependence of unknown shape that loses little power against a monotone alternative at the sample sizes and effect sizes of return prediction?",
      "How should one estimate the information of a signal about returns in a panel with a few hundred names, common shocks and slowly changing signals?",
      "Which part of the information of a signal can be turned into growth with the instruments, limits and costs of a given fund? Is there a bound that includes turnover?",
      "Log-loss gains of $10^{-4}$ matter economically. Which training and model-selection procedures can resolve them?"
    ],
    "brainstorm": [
      "Take your best live signal. Convert its IC into nats per bet and per year. How many independent bets do you honestly have, and what share of the bound does the realised IR reach?",
      "List the transformations between raw data and your final feature. At which step is most information lost, and at which step could information leak in?",
      "For one model, compare the out-of-sample log-loss gain over the base rate with its Sharpe ratio. Do they tell the same story? If not, which part of the information is not tradable?",
      "Which view do you hold that costs the most relative entropy against history? Would you still hold it at that price?"
    ]
  }
});
