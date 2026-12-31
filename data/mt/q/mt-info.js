LAB.extend("mt-info", {
  "questions": [
    {
      "id": "mt-info-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>You have a trustworthy estimate of $I(X;Y)$ between a feature set $X$ and the next return $Y$. What does it imply for the best attainable out-of-sample $R^2$?</p><ol><li>Show that for every forecast $\\hat Y(X)$, $\\ \\mathbb E(Y-\\hat Y)^2\\ge\\frac1{2\\pi e}e^{2h(Y\\mid X)}$.</li><li>Deduce $R^2\\le1-N\\,e^{-2I(X;Y)}$ with $N=\\frac{e^{2h(Y)}}{2\\pi e\\operatorname{Var}Y}\\le1$. What is $N$ for normal $Y$?</li><li>For a Student law with $5$ degrees of freedom $N=0.911$. What does the bound say at $I=0.00045$, and at $I=0$? Is something wrong?</li></ol>",
      "whyItMatters": "It is the bridge from an information estimate to a forecast metric, and it shows how a correct bound can be useless for fat-tailed returns.",
      "hints": [
        "Work for one value $x$ first: which law has the largest entropy for a given variance?",
        "Average over $x$ with Jensen's inequality for the exponential function.",
        "For part 3, ask when all inequalities are equalities."
      ],
      "keyPoints": [
        "For fixed $x$: $\\mathbb E[(Y-\\hat Y)^2\\mid x]\\ge\\operatorname{Var}(Y\\mid x)\\ge e^{2h(Y\\mid X=x)}/(2\\pi e)$ by the maximum-entropy property. Averaging, $\\mathbb E\\,e^{2h(Y\\mid X=x)}\\ge e^{2h(Y\\mid X)}$ by Jensen.",
        "$h(Y\\mid X)=h(Y)-I$, so the error is at least $N\\operatorname{Var}(Y)e^{-2I}$. For normal $Y$, $N=1$ and $R^2\\le1-e^{-2I}\\approx2I$, attained by a jointly normal pair.",
        "For $t_5$ the bound is $R^2\\le0.090$ at $I=0.00045$ and still $0.089$ at $I=0$, where the true value is $0$. The bound is correct and not sharp: it allows $Y$ to become normal given $X$, which would remove all excess kurtosis.",
        "Repair: transform $Y$ to normal scores, which leaves $I$ unchanged. The bound then limits the $R^2$ of the transformed return, close to $2I$."
      ],
      "followUps": [
        "Suppose returns are normal given a volatility that $X$ reveals. How much information does $X$ then have, and what is the $R^2$ of the return and of its square?"
      ],
      "source": {
        "label": "Cover & Thomas, Elements of Information Theory, 2nd ed., Theorem 8.6.6 and its corollary (extended)",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "mt-info-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A research note ranks $40$ features by mutual information with next-month returns. Method: each variable cut into $10$ equal bins, plug-in estimate, $n=3{,}000$ stock-months. The top feature scores $0.018$ nats, the median feature $0.0135$. The note concludes that all $40$ features are informative, that the best one corresponds to an IC of $0.19$, and that it should be bought first.</p><p>Take the note apart. Which numbers can you check without the data? What would you ask the authors to run, and what would you expect to see?</p>",
      "whyItMatters": "The note contains only positive numbers, and a reader who does not know the null mean cannot tell that they are what noise produces.",
      "hints": [
        "What is the mean of the estimate under independence for a 10 by 10 table?",
        "What is the expected maximum of 40 such numbers?",
        "Are 3,000 stock-months 3,000 independent pairs?"
      ],
      "keyPoints": [
        "Noise mean $81/6000=0.0135$, exactly the median score. Standard deviation $\\sqrt{162}/6000=0.0021$.",
        "The expected maximum of $40$ independent null scores is about $0.0185$ (simulation of $\\chi^2_{81}/6000$; the $95\\%$ point is $0.0208$). The top feature is not even above it.",
        "The conversion to an IC of $0.19$ uses $\\sqrt{2I}$ on an uncorrected estimate. After subtracting the null mean nothing is left.",
        "With 30 points per cell on average the chi-square approximation is usable, but stock-months of one date share shocks, so the true null is wider. Permute within dates, and show the null band.",
        "Ranking one by one ignores redundancy. If the features go into a model, ask for the information given the others, or for the out-of-sample log-loss gain."
      ],
      "followUps": [
        "Design the smallest change to the method that could detect a monotone IC of $0.05$ in these data, and compute its power."
      ],
      "source": {
        "label": "Paninski (2003), Estimation of Entropy and Mutual Information, §4 (bias of the plug-in estimate)",
        "url": "https://sites.stat.columbia.edu/liam/research/pubs/info_est-nc.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-info-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Two stocks have gross returns $X_1,X_2\\gt0$ with $\\mathbb EX_1\\gt\\mathbb EX_2$, both means finite. You hold a long-only mix with the largest expected log wealth.</p><ol><li>Prove that if $X_1$ and $X_2$ are independent, the stock with the higher mean is always held.</li><li>Find a dependent pair for which the optimal portfolio contains <em>none</em> of the stock with the higher mean.</li><li>What does your example look like in the language of beta?</li></ol>",
      "whyItMatters": "“Higher expected return, so at least a little of it” is a common argument in portfolio meetings. It is right for diversifying assets only.",
      "hints": [
        "Suppose everything is in $X_2$ and test the condition $\\mathbb E[X_1/X_2]\\le1$.",
        "For independent variables $\\mathbb E[X_1/X_2]=\\mathbb EX_1\\,\\mathbb E[1/X_2]$, and $1/x$ is convex.",
        "Try $X_1=X_2Z$ with $Z$ large when $X_2$ is large."
      ],
      "keyPoints": [
        "All in $X_2$ is optimal only if $\\mathbb E[X_1/X_2]\\le1$. Independence and Jensen give $\\mathbb E[X_1/X_2]=\\mathbb EX_1\\,\\mathbb E[1/X_2]\\ge\\mathbb EX_1/\\mathbb EX_2\\gt1$. So $X_1$ is held.",
        "Example: $X_2=2$ or $\\frac12$ with probability $\\frac12$; $X_1=X_2Z$ with $Z=1.2$ or $0.7$ (equally likely) independent of $X_2$. Then $\\mathbb EX_1=1.1875\\lt1.25$: independent $Z$ does not work, since $\\mathbb EZ\\le1$ forces $\\mathbb EX_1\\le\\mathbb EX_2$. Let $Z=1.2$ when $X_2=2$ and $0.7$ when $X_2=\\frac12$.",
        "Now $\\mathbb EX_1=\\frac12(2.4+0.35)=1.375\\gt1.25$, but $\\mathbb E[X_1/X_2]=\\mathbb EZ=0.95\\lt1$. All wealth stays in $X_2$.",
        "$X_1$ is a levered version of $X_2$ with a handicap. Its extra mean is pay for more of the risk already held, less than fair pay."
      ],
      "followUps": [
        "Does the statement in part 1 survive if short positions are allowed, or if there are three independent stocks?"
      ],
      "source": {
        "label": "Cover & Thomas, Elements of Information Theory, 2nd ed., Problem 16.10 (extended)",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "mt-info-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>A signal with one-day IC $\\rho=0.03$ decays: the expected standardised return $k$ days ahead is $\\rho\\,\\phi^ks$ with $\\phi=0.9$, $k=0,\\dots,20$. Daily returns are otherwise independent and normal. You may observe either the $21$ daily returns or only their sum.</p><p>Before computing: is the information that $s$ has about the $21$-day return larger or smaller than that about the daily path? Guess the ratio. Then derive both to first order in $\\rho^2$. For which $\\phi$ is nothing lost?</p>",
      "whyItMatters": "Evaluating a decaying signal on the holding-period return throws away evidence. The data-processing inequality says so before any computation.",
      "hints": [
        "The sum is a function of the path.",
        "For a Gaussian linear model the information about $s$ is half the log of one plus the signal-to-noise ratio of the best linear statistic.",
        "Path: signal-to-noise $\\rho^2\\sum_k\\phi^{2k}$. Sum: $\\rho^2(\\sum_k\\phi^k)^2/21$."
      ],
      "keyPoints": [
        "By data processing the sum cannot have more. Path: $\\frac{\\rho^2}2\\sum_k\\phi^{2k}=0.00045\\cdot5.20=0.00234$ nats.",
        "Sum: $\\frac{\\rho^2}2\\cdot\\frac{(\\sum_k\\phi^k)^2}{21}=0.00045\\cdot3.78=0.00170$ nats, that is $73\\%$ of the path.",
        "By Cauchy-Schwarz equality holds only for $\\phi=1$: equal weights are sufficient only if the effect is the same every day.",
        "The efficient statistic weights day $k$ by $\\phi^k$. In a test, use decay-weighted returns; in trading, let the position decay with the signal.",
        "The statement counts evidence, not profit after costs."
      ],
      "followUps": [
        "How does the answer change if the loss from trading daily is included? Which horizon maximises growth after a proportional cost?"
      ],
      "source": {
        "label": "Cover & Thomas, Elements of Information Theory, 2nd ed., §2.8–2.9 (data processing, sufficient statistics)",
        "url": "",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-info-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You inherit a library of $300$ features for monthly stock selection, and one model in production that uses $12$ of them. Design a procedure that finds features with information about returns <em>beyond</em> the model.</p><p>Specify: the quantity you estimate, the estimator, the null distribution, the treatment of dependence across stocks and over time, the correction for $300$ trials, and the decision rule. Say which shapes of dependence your procedure cannot see.</p>",
      "whyItMatters": "The conditional question is the one that matters for a mature book, and it is the one that naive scores do not answer.",
      "hints": [
        "Which term of the chain rule is relevant, and what plays the role of the conditioning variable?",
        "A model residual can replace explicit conditioning. What assumption does that make?",
        "What is the independent unit: a stock-month, a month?"
      ],
      "keyPoints": [
        "Target: $I(X_j;Y\\mid\\text{model})$, approximated by dependence between $X_j$ and the model's residual, both neutralised. This is weaker than conditional independence and the write-up must say so.",
        "Statistic per date (rank correlation of feature and residual, plus one or two named shapes such as the square), then a time series of about one number per month.",
        "Null: permute the residuals within dates, or use the time-series standard error. Slow features need block methods in time.",
        "Multiplicity: false discovery rate over features and shapes, or an estimate of the expected maximum with the correlation of the tests.",
        "A reserve sample or a later period for the final list, and the gain in out-of-sample log-loss or IC of the extended model as the last word.",
        "Cannot see: interactions between new features, effects present only in rare regimes, shapes outside the list."
      ],
      "followUps": [
        "How would you spend a fixed budget of independent months between screening and confirmation?"
      ],
      "source": {
        "label": "Original",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "mt-info-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Three statements: (i) the best portfolio $S^*$ satisfies $\\mathbb E[S/S^*]\\le1$ for all $S$; (ii) the likelihood ratio $E^*=f_1/f_0$ is the e-variable with the largest $\\mathbb E_1\\log E$; (iii) the best forecast minimises expected log-loss.</p><p>Write all three as the same theorem about a convex set of non-negative random variables. What is the set in each case, under which law is the expectation taken, and what is the “price system”? Then say what changes if the null hypothesis in (ii) contains many laws.</p>",
      "whyItMatters": "Papers on testing by betting, on forecasting and on portfolio theory use different words for one object. Seeing it once saves reading it three times.",
      "hints": [
        "For (ii) the set is $\\{E\\ge0:\\mathbb E_0E\\le1\\}$: payoffs that cost at most one unit at prices given by $f_0$.",
        "For (iii) consider $q(y\\mid x)/q_0(y)$ for all conditional laws $q$.",
        "Check $\\mathbb E_1[E/E^*]\\le1$ directly for (ii)."
      ],
      "keyPoints": [
        "General statement: for a convex set $\\mathcal S$ of non-negative variables, $S^*$ maximises $\\mathbb E\\log S$ iff $\\mathbb E[S/S^*]\\le1$ for all $S\\in\\mathcal S$. The proof of the lesson uses nothing else.",
        "(ii): expectation under $f_1$; $\\mathbb E_1[E\\,f_0/f_1]\\le\\mathbb E_0E\\le1$. The null is the price system, and the optimal growth is $\\mathrm{KL}(f_1\\|f_0)$.",
        "(iii): $S=q(Y\\mid X)/q_0(Y)$ is the wealth of a bettor against odds $1/q_0$; the maximiser is $q=p$ and the growth is $I(X;Y)+\\mathrm{KL}(p_Y\\|q_0)$.",
        "Many null laws: the set is an intersection of half-spaces, still convex. $1/S^*$ defines a (sub-)probability that plays the role of the closest null. Larsson, Ramdas and Ruf prove existence without conditions.",
        "Incomplete markets are the portfolio version of a composite null: many price systems are consistent with the tradable assets."
      ],
      "followUps": [
        "Which of the three problems still has a solution if the set is not convex, for instance with fixed lot sizes?"
      ],
      "source": {
        "label": "Larsson, Ramdas & Ruf (2024), The numeraire e-variable and reverse information projection",
        "url": "https://arxiv.org/abs/2402.18810",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-info-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Should a long-horizon investor maximise the expected logarithm of wealth? One side points to theorems: the log-optimal strategy ends ahead of any essentially different one with probability tending to one. The other side replies that probability of being ahead is not utility, and that no horizon turns another investor into a log investor.</p><p>State precisely what the theorems of this module prove and what they do not. Then take a position for a fund that is evaluated every year, can be closed after a drawdown, and does not know its own edge.</p>",
      "whyItMatters": "The sizing rule of a fund depends on the answer, and both sides are right about their mathematics.",
      "hints": [
        "The theorem $\\Pr(S_n\\ge tS_n^*)\\le1/t$ holds for every investor. What does an investor with utility $-1/W$ care about?",
        "Compare the distribution of wealth under full and half log-optimal size at a fixed horizon.",
        "What does an unknown edge do to the optimal fraction?"
      ],
      "keyPoints": [
        "Proved: growth rate dominance almost surely, and a bound on the probability that a competitor is far ahead at any time. Not proved: a higher expected utility for any utility other than the logarithm.",
        "Samuelson's point: an investor with constant relative risk aversion other than one prefers a different constant fraction at every horizon, however long. Dominance in probability ignores the size of the losses in the remaining cases.",
        "Growth supporters reply with properties that do not refer to utility: the time to reach a goal, the absence of ruin, and the poor long-run results of betting more than the log-optimal amount.",
        "For the fund: closure after a drawdown and yearly evaluation make the utility steeper on the loss side; estimation error lowers the optimal fraction. Both argue for a fraction well below one. The log-optimal size is then an upper limit, not a target.",
        "A good answer separates three things: preferences, constraints and estimation error."
      ],
      "followUps": [
        "Formulate a sizing rule that maximises growth subject to a bound on the probability of a 30% drawdown. Which theorem gives the fraction?"
      ],
      "source": {
        "label": "Samuelson (1979), Why we should not make mean log of wealth big though years to act are long",
        "url": "https://doi.org/10.1016/0378-4266(79)90023-2",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Expected log has no special claim: dominance in probability is not a reason for an investor with another utility.",
          "refs": [
            {
              "label": "Samuelson (1979) — Why we should not make mean log of wealth big though years to act are long",
              "url": "https://doi.org/10.1016/0378-4266(79)90023-2"
            }
          ]
        },
        {
          "position": "The growth-optimal strategy and its fractional versions have strong long-run properties that hold without reference to a utility function, together with known drawbacks in the short run.",
          "refs": [
            {
              "label": "MacLean, Thorp & Ziemba (2010) — Long-term capital growth: the good and bad properties of the Kelly and fractional Kelly capital growth criteria",
              "url": "https://doi.org/10.1080/14697688.2010.506108"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "mt-info-x1",
      "title": "Trading only the tails: what the middle was worth",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Cover & Thomas, Elements of Information Theory, 2nd ed., §8.5 (information of quantised variables)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>A signal $X\\sim N(0,1)$ has correlation $\\rho$ (small) with a normal return $Y$. It is recoded as $s=-1$ in the lowest fraction $q$ of the names, $+1$ in the highest fraction $q$ and $0$ in between. $z$ is the upper $q$-quantile, $\\bar\\Phi(z)=q$. Recall that binning $X$ with bin probabilities $p_i$ and bin means $m_i$ keeps the share $\\kappa=\\sum_ip_im_i^2$ of the information, to first order, when $Y$ is not binned.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\kappa=\\dfrac{2\\varphi(z)^2}q$, and that the correlation of $s$ and $Y$ is exactly $\\rho\\sqrt\\kappa$.",
          "hints": [
            "$\\int_z^\\infty x\\varphi(x)\\,dx=\\varphi(z)$."
          ],
          "solution": "<p>The mean of $X$ in the top group is $\\varphi(z)/q$, in the bottom group $-\\varphi(z)/q$, and $0$ in the middle by symmetry. So $\\kappa=2q\\cdot\\frac{\\varphi(z)^2}{q^2}=\\frac{2\\varphi(z)^2}q$.</p><p>As $\\mathbb E[Y\\mid X]=\\rho X$, $\\mathbb E[sY]=\\rho\\,\\mathbb E[sX]=2\\rho\\varphi(z)$. The variance of $s$ is $2q$ and that of $Y$ is $1$. The correlation is $\\frac{2\\rho\\varphi(z)}{\\sqrt{2q}}=\\rho\\sqrt{\\frac{2\\varphi(z)^2}q}=\\rho\\sqrt\\kappa$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Group means ±φ(z)/q and 0"
            },
            {
              "pts": 1,
              "item": "κ formula"
            },
            {
              "pts": 1,
              "item": "E[sY] = 2ρφ(z)"
            },
            {
              "pts": 1,
              "item": "Variance 2q and the result"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Evaluate $\\kappa$ for $q=0.1,0.2,\\frac13$ with $\\varphi(z)=0.1755,0.2800,0.3636$. Then find the condition for the best $q$ and check that $q=0.27$, $z=0.613$, $\\varphi(z)=0.3306$ satisfies it.",
          "hints": [
            "$\\frac{d\\varphi(z)}{dq}=z$, because $\\frac{dz}{dq}=-\\frac1{\\varphi(z)}$ and $\\varphi'(z)=-z\\varphi(z)$."
          ],
          "solution": "<p>$q=0.1$: $2\\cdot0.0308/0.1=0.616$. $q=0.2$: $2\\cdot0.0784/0.2=0.784$. $q=\\frac13$: $2\\cdot0.1322\\cdot3=0.793$.</p><p>$\\log\\kappa=\\log2+2\\log\\varphi(z)-\\log q$. The derivative in $q$ is $\\frac{2z}{\\varphi(z)}-\\frac1q$. It vanishes when $\\varphi(z)=2qz$. For $q=0.27$: $2\\cdot0.27\\cdot0.613=0.331$, equal to $\\varphi(z)$. There $\\kappa=2\\cdot0.1093/0.27=0.810$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three values 0.616, 0.784, 0.793"
            },
            {
              "pts": 1,
              "item": "Condition φ(z) = 2qz"
            },
            {
              "pts": 1,
              "item": "Check and κ = 0.81"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A colleague says: “The middle $60\\%$ of the names carry no information, so I lose nothing by trading only the top and bottom quintile.” By how much does the IR fall for the same number of independent dates and no costs, compared with weights proportional to $X$? In what sense is he partly right?",
          "hints": [
            "The IR is proportional to the correlation between weights and returns."
          ],
          "solution": "<p>Weights proportional to $X$ have correlation $\\rho$ with returns, weights $s$ have $\\rho\\sqrt{0.784}=0.885\\,\\rho$. The IR falls by $11.5\\%$ and the information by $21.6\\%$. (Specific risks are taken as equal and independent.)</p><p>He is partly right because the middle names carry little: they are $60\\%$ of the names and hold $12.9\\%$ of the variance of the signal ($\\int_{-z}^zx^2\\varphi=0.6-2z\\varphi(z)=0.129$ with $z=0.842$). The other $0.216-0.129=0.087$ of the loss comes from treating all names within a tail alike. With costs per name traded, or with a signal that works only in the tails, dropping the middle may be right. That is an argument about costs and shape, not about information being zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Factor 0.885 for the IR"
            },
            {
              "pts": 1,
              "item": "Information share 0.784"
            },
            {
              "pts": 1,
              "item": "Loss comes from the middle and from flattening the tails"
            },
            {
              "pts": 1,
              "item": "Costs or nonlinearity as the valid reason"
            }
          ]
        }
      ],
      "takeaway": "Coding a signal keeps the share of its variance that lies between the groups. Tails-only trading costs about a ninth of the IR before costs."
    },
    {
      "id": "mt-info-x2",
      "title": "The second signal: redundancy and synergy in numbers",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Cover & Thomas, Elements of Information Theory, 2nd ed., §2.5 (chain rule for information) and 8.4 (Gaussian entropy)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>$X_1,X_2,Y$ are jointly normal with mean $0$ and variance $1$. Each signal has correlation $\\rho$ with $Y$, and the two signals have correlation $c$ with each other, $-1\\lt c\\lt1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that $I(X_1,X_2;Y)=-\\frac12\\log(1-R^2)$ with $R^2=\\dfrac{2\\rho^2}{1+c}$. Which values of $c$ are possible for given $\\rho$?",
          "hints": [
            "$h(Y\\mid X_1,X_2)$ is the entropy of a normal law with the residual variance.",
            "By symmetry the best forecast is $\\beta(X_1+X_2)$."
          ],
          "solution": "<p>Given the signals, $Y$ is normal with a variance $1-R^2$ that does not depend on their values. So $I=h(Y)-h(Y\\mid X_1,X_2)=-\\frac12\\log(1-R^2)$, with $R^2$ the share of variance explained by the best linear forecast.</p><p>By symmetry it is $\\beta(X_1+X_2)$. The correlation of $Y$ with $X_1+X_2$ is $\\frac{2\\rho}{\\sqrt{2+2c}}$, so $R^2=\\frac{4\\rho^2}{2(1+c)}=\\frac{2\\rho^2}{1+c}$. (Directly: $(\\rho,\\rho)\\,C^{-1}(\\rho,\\rho)^T$ gives the same.) A positive definite correlation matrix needs $R^2\\lt1$, that is $c\\gt2\\rho^2-1$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Information as −½ log(1−R²) with the constant conditional variance named"
            },
            {
              "pts": 2,
              "item": "R² derived"
            },
            {
              "pts": 1,
              "item": "Admissible range of c"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Let $\\rho=0.05$. Compute $I(X_1;Y)$, $I(X_1,X_2;Y)$ and $I(X_2;Y\\mid X_1)$ for $c=0.8$ and for $c=-0.5$. Interpret the second case.",
          "hints": [
            "Use the chain rule for the last quantity."
          ],
          "solution": "<p>$I(X_1;Y)=-\\frac12\\log(1-0.0025)=0.001252$.</p><p>$c=0.8$: $R^2=0.005/1.8=0.002778$, $I=0.001391$. The second signal adds $0.001391-0.001252=0.000139$, about $11\\%$ of what it has alone.</p><p>$c=-0.5$: $R^2=0.005/0.5=0.01$, $I=0.005025$. The second signal adds $0.003774$, three times its own information. The noise parts of the two signals cancel in the sum: $X_1+X_2$ has variance $1$ and correlation $0.1$ with $Y$. A signal with a modest IC and negative correlation to the book is worth more than its IC says.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Single information"
            },
            {
              "pts": 1,
              "item": "c = 0.8: 0.00139 and 0.00014"
            },
            {
              "pts": 1,
              "item": "c = −0.5: 0.00503 and 0.00377"
            },
            {
              "pts": 1,
              "item": "Noise cancels, more than additive"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "With $N$ such signals, all pairwise correlations equal to $c\\gt0$, $R^2=\\dfrac{N\\rho^2}{1+(N-1)c}$. What is the limit for $N\\to\\infty$, and what combined IC does an endless library of signals with $\\rho=0.05$, $c=0.8$ give?",
          "hints": [
            "Divide numerator and denominator by $N$."
          ],
          "solution": "<p>The limit is $\\rho^2/c=0.0025/0.8=0.003125$, a combined IC of $\\sqrt{0.003125}=0.056$ against $0.05$ for one signal. Two signals already give $\\sqrt{0.002778}=0.053$. The signals share a common component, and averaging removes only the individual noise. More information needs signals with other sources, not more versions.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Limit ρ²/c"
            },
            {
              "pts": 1,
              "item": "0.056"
            },
            {
              "pts": 1,
              "item": "Interpretation"
            }
          ]
        }
      ],
      "takeaway": "The value of a signal is its information given the signals you already have. Correlation with the book can cut it by nine tenths or multiply it."
    },
    {
      "id": "mt-info-x3",
      "title": "What does a volatility view cost?",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Meucci (2010), Fully Flexible Views (minimum relative entropy); Cover & Thomas, Elements of Information Theory, 2nd ed., §12.1",
        "url": "https://arxiv.org/abs/1012.2848",
        "relation": "motivated by"
      },
      "stem": "<p>The prior for a monthly return is $N(0,\\sigma^2)$. A view fixes the mean at $m$ and the variance at $k\\sigma^2$, $k\\gt0$. The posterior is the law with the smallest relative entropy to the prior.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that the posterior is $N(m,k\\sigma^2)$ and that its cost is $\\frac12\\Big(\\frac{m^2}{\\sigma^2}+k-1-\\log k\\Big)$.",
          "hints": [
            "Tilt with $r(x)=(x,x^2)$.",
            "$\\mathrm{KL}=\\mathbb E_q\\log\\frac{q}{p}$ with both densities normal."
          ],
          "solution": "<p>The view fixes $\\mathbb EX=m$ and $\\mathbb EX^2=m^2+k\\sigma^2$. The tilted density is proportional to $\\exp(-\\frac{x^2}{2\\sigma^2}+\\lambda_1x+\\lambda_2x^2)$, a normal density if $\\lambda_2\\lt\\frac1{2\\sigma^2}$. The normal law with the required moments is of this form ($\\lambda_2=\\frac1{2\\sigma^2}-\\frac1{2k\\sigma^2}$, $\\lambda_1=\\frac m{k\\sigma^2}$), so by the theorem it is the unique minimiser.</p><p>$\\log\\frac qp=-\\frac12\\log k-\\frac{(x-m)^2}{2k\\sigma^2}+\\frac{x^2}{2\\sigma^2}$. Under $q$ the last two terms have means $-\\frac12$ and $\\frac{m^2+k\\sigma^2}{2\\sigma^2}$. The sum is the stated formula.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Exponential tilt is normal with the right moments"
            },
            {
              "pts": 1,
              "item": "Uniqueness by the minimum-KL theorem"
            },
            {
              "pts": 2,
              "item": "KL computed"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compare two views: a mean of $m=0.1\\sigma$ per month at unchanged volatility, and a volatility $50\\%$ higher at mean zero. How many independent months from the posterior would give an expected log-likelihood ratio of $\\log20=3.0$ against the prior?",
          "hints": [
            "The expected log-likelihood ratio of $n$ observations is $n$ times the KL."
          ],
          "solution": "<p>Mean view: $\\frac12\\cdot0.01=0.005$ nats a month, so $600$ months, or $50$ years. (An annual Sharpe ratio of $0.35$.)</p><p>Volatility view: $k=2.25$, $\\frac12(1.25-0.8109)=0.2195$, so $3.0/0.2195=13.7$, about $14$ months.</p><p>The second is $44$ times as expensive as the first. A wrong volatility view is contradicted by data within about a year; a wrong mean view of this size practically never is. This is why views on means feel harmless.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.005 nats and 600 months"
            },
            {
              "pts": 1,
              "item": "0.2195 nats"
            },
            {
              "pts": 1,
              "item": "About 14 months"
            },
            {
              "pts": 1,
              "item": "Interpretation: cheap views are unfalsifiable views"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now let the prior be a scaled Student law with $\\nu\\gt2$ degrees of freedom, and let the view <em>raise</em> the variance by $\\Delta\\gt0$ at an unchanged mean. Show that the infimum of the relative entropy is $0$ and is not attained. What went wrong with the exponential tilt, and what follows for practice?",
          "hints": [
            "Mix the prior with a small amount of the prior conditioned on $M\\le|x|\\le2M$.",
            "KL is convex: $\\mathrm{KL}((1-\\varepsilon)p+\\varepsilon p_M\\,\\|\\,p)\\le\\varepsilon\\,\\mathrm{KL}(p_M\\,\\|\\,p)$."
          ],
          "solution": "<p>Let $A=\\{M\\le|x|\\le2M\\}$ and $p_M=p(\\cdot\\mid A)$. Take $q=(1-\\varepsilon)p+\\varepsilon p_M$. The mean is unchanged by symmetry. The variance increases by $\\varepsilon(v_M-\\sigma^2)$ with $v_M\\ge M^2$, so $\\varepsilon=\\frac\\Delta{v_M-\\sigma^2}\\le\\frac\\Delta{M^2-\\sigma^2}$ satisfies the view.</p><p>$\\mathrm{KL}(p_M\\,\\|\\,p)=\\log\\frac1{p(A)}$, and for Student tails $p(A)\\ge aM^{-\\nu}$ with a constant $a\\gt0$. By convexity $\\mathrm{KL}(q\\,\\|\\,p)\\le\\frac{\\Delta(\\nu\\log M-\\log a)}{M^2-\\sigma^2}\\to0$ as $M\\to\\infty$. The value $0$ would need $q=p$, which violates the view. So there is no minimiser.</p><p>The tilt needs $\\mathbb E_pe^{\\lambda x^2}\\lt\\infty$ for some $\\lambda\\gt0$, which is false for power tails. For a normal prior $\\log\\frac1{p(A)}$ grows like $M^2/2\\sigma^2$, and the trick fails.</p><p>Practice: on a finite set of scenarios a minimiser exists, but it puts the extra variance on the few most extreme scenarios. Look at the weights, and express volatility views through a bounded function, for example the probability of a loss beyond a level.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mixture with far tail mass satisfies the view"
            },
            {
              "pts": 2,
              "item": "KL bound tending to zero"
            },
            {
              "pts": 1,
              "item": "Failure of the exponential moment, and consequence for scenario weights"
            }
          ]
        }
      ],
      "takeaway": "The cost of a view is the rate at which data could refute it. With fat-tailed priors a variance view can be met by almost nothing far out."
    },
    {
      "id": "mt-info-x4",
      "title": "Growth from two assets that do not grow",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Cover & Thomas, Elements of Information Theory, 2nd ed., Problem 16.5 (exchangeable assets), with a numerical market of our own",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>Two stocks have independent gross returns, each equal to $2$ or $\\frac12$ with probability $\\frac12$ in every period. Portfolios are long-only and rebalanced every period.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $X=(X_1,\\dots,X_m)$ be exchangeable: its law does not change when the assets are permuted. Prove that equal weights are log-optimal in the simplex (assume finite growth rates).",
          "hints": [
            "Use concavity of $W$ and average over all permutations, or verify $\\mathbb E[X_i/S^*]\\le1$."
          ],
          "solution": "<p>With equal weights $S^*=\\frac1m\\sum_jX_j$, which is symmetric in the assets. By exchangeability $\\mathbb E[X_i/S^*]$ has the same value $a$ for all $i$. Averaging, $a=\\mathbb E\\big[\\frac1m\\sum_iX_i/S^*\\big]=1$. So $\\mathbb E[X_i/S^*]=1$ for all $i$, and the optimality condition holds.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Same value for all i by exchangeability"
            },
            {
              "pts": 1,
              "item": "Average equals 1"
            },
            {
              "pts": 1,
              "item": "Appeal to the sufficient condition"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the growth rate of one stock held alone and of the equal-weighted portfolio.",
          "hints": [
            "List the four joint outcomes."
          ],
          "solution": "<p>One stock: $\\frac12\\log2+\\frac12\\log\\frac12=0$.</p><p>Equal weights: the payoff is $2$, $\\frac12$ and twice $\\frac12(2+\\frac12)=1.25$, each with probability $\\frac14$. $W=\\frac14\\log2-\\frac14\\log2+\\frac12\\log1.25=0.1116$ nats per period.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Single stock 0"
            },
            {
              "pts": 2,
              "item": "Portfolio 0.1116"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Verify $\\mathbb E[S/S^*]=1$ for the investor who holds only stock 1. With what probability is he ahead after one period, and how large is his possible lead?",
          "hints": [
            "The ratio is 1 when both stocks move together."
          ],
          "solution": "<p>Ratios: both up $1$, both down $1$, stock 1 up and 2 down $\\frac2{1.25}=1.6$, the reverse $\\frac{0.5}{1.25}=0.4$. The mean is $\\frac14(1+1+1.6+0.4)=1$, as it must be for an asset that is held.</p><p>He is strictly ahead with probability $\\frac14$, by at most a factor $1.6$, behind with probability $\\frac14$ and level with probability $\\frac12$. A mean of one is compatible with a log mean of $\\frac14\\log(1.6\\cdot0.4)=-0.1116$ per period: this is the growth gap.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Four ratios"
            },
            {
              "pts": 1,
              "item": "Mean 1"
            },
            {
              "pts": 1,
              "item": "Probability ¼ and factor 1.6"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Name two features of real stocks that shrink this gain, and say how each enters the calculation.",
          "hints": [
            "What happens to the mixed outcomes?"
          ],
          "solution": "<p>Correlation: the gain comes only from the outcomes in which the stocks move apart. With correlation $1$ they never do and the gain is $0$. Realistic volatility: for small returns the gain is about half the average variance minus half the portfolio variance, so with $2\\%$ daily volatility and no correlation it is $\\frac12(0.0004-0.0002)=0.0001$ a day. Costs of rebalancing are paid each period and can exceed that. (Two of these suffice.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "First feature with its effect"
            },
            {
              "pts": 1,
              "item": "Second feature with its effect"
            }
          ]
        }
      ],
      "takeaway": "Rebalancing turns differences in outcomes into growth. The gain is half the variance that diversification removes, and it is small for real volatilities."
    },
    {
      "id": "mt-info-x5",
      "title": "An honest small edge: when does estimating pay?",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Stochastic notes, optimal shrinkage of the Kelly fraction; Cover & Thomas, Elements of Information Theory, 2nd ed., §16.4",
        "url": "stochastic-notes/ch06.html#sec-mart-kelly-shrink",
        "relation": "motivated by"
      },
      "stem": "<p>An even-money bet on “up” or “down” is offered in every period. A signal calls the direction and is right with probability $p=\\frac{1+\\rho}2$, with $\\rho$ small. You estimate $\\hat p$ as the share of hits in $n$ earlier independent calls and then divide all your wealth: a share $\\hat p$ on the called side, $1-\\hat p$ on the other. (Betting both sides with $\\hat p$ and $1-\\hat p$ is the same as a net stake of $2\\hat p-1$.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that expected growth per bet, given $\\hat p\\in(0,1)$, is $I-\\mathrm{KL}(p\\,\\|\\,\\hat p)$ with $I=\\log2+p\\log p+(1-p)\\log(1-p)$, where $\\mathrm{KL}$ is between the two Bernoulli laws.",
          "hints": [
            "Wealth is multiplied by $2\\hat p$ or $2(1-\\hat p)$."
          ],
          "solution": "<p>$g(\\hat p)=p\\log(2\\hat p)+(1-p)\\log(2(1-\\hat p))$. Add and subtract $p\\log p+(1-p)\\log(1-p)$: $g=\\big[\\log2+p\\log p+(1-p)\\log(1-p)\\big]-\\big[p\\log\\frac p{\\hat p}+(1-p)\\log\\frac{1-p}{1-\\hat p}\\big]=I-\\mathrm{KL}(p\\,\\|\\,\\hat p)$. As up and down are equally likely, $I$ is the mutual information of call and outcome.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Growth function"
            },
            {
              "pts": 2,
              "item": "Decomposition"
            },
            {
              "pts": 1,
              "item": "I identified as the information of the call"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that $\\mathbb E\\,\\mathrm{KL}(p\\,\\|\\,\\hat p)\\approx\\frac1{2n}$ for large $n$ (to second order in $\\hat p-p$; ignore the events $\\hat p=0$ and $\\hat p=1$). For which $n$ is the expected net growth positive? Evaluate for $\\rho=0.03$ and express the condition as a $t$-statistic.",
          "hints": [
            "Expand KL to second order in $\\hat p-p$.",
            "$\\operatorname{Var}\\hat p=p(1-p)/n$."
          ],
          "solution": "<p>$\\mathrm{KL}(p\\,\\|\\,\\hat p)\\approx\\frac{(\\hat p-p)^2}{2p(1-p)}$, with mean $\\frac{p(1-p)/n}{2p(1-p)}=\\frac1{2n}$. With $I\\approx\\frac{\\rho^2}2$, net growth is about $\\frac12\\big(\\rho^2-\\frac1n\\big)$, positive for $n\\gt1/\\rho^2$. For $\\rho=0.03$: $n\\gt1{,}111$ bets.</p><p>The hit rate has the $t$-statistic $\\frac{p-1/2}{\\sqrt{1/(4n)}}=\\rho\\sqrt n$. The condition is an expected $t$-statistic above $1$. Significance at $5\\%$ is more than is needed, and a $t$-statistic below one means that full-size betting loses.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Expansion and 1/(2n)"
            },
            {
              "pts": 1,
              "item": "n > 1/ρ² = 1,111"
            },
            {
              "pts": 1,
              "item": "t-statistic above 1"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now stake only the fraction $\\kappa$ of the estimated net stake. Show that expected growth is about $\\frac12\\big[\\rho^2(2\\kappa-\\kappa^2)-\\frac{\\kappa^2}n\\big]$, find the best $\\kappa$, and evaluate growth at $n=500$ for $\\kappa=1$, $\\frac12$ and the optimum.",
          "hints": [
            "For a small net stake $f$, growth is about $f\\rho-\\frac12f^2$.",
            "$\\hat f=\\hat\\rho$ has mean $\\rho$ and variance about $1/n$."
          ],
          "solution": "<p>With $f=\\kappa\\hat\\rho$: $\\mathbb E[f\\rho-\\frac12f^2]=\\kappa\\rho^2-\\frac{\\kappa^2}2\\big(\\rho^2+\\frac1n\\big)$, which is the claim. The maximum is at $\\kappa^*=\\frac{\\rho^2n}{1+\\rho^2n}$, with value $\\frac12\\rho^2\\kappa^*$.</p><p>$\\rho^2=0.0009$, $n=500$: $\\kappa=1$ gives $\\frac12(0.0009-0.002)=-0.00055$; $\\kappa=\\frac12$ gives $\\frac12(0.000675-0.0005)=0.000088$; $\\kappa^*=\\frac{0.45}{1.45}=0.31$ gives $0.00045\\cdot0.31=0.00014$. (Exact summation over the binomial law gives $-0.00055$ and $0.000088$ for the first two, leaving out $\\hat p=0$ and $1$. Their probability is below $10^{-140}$, but at $\\kappa=1$ they stake everything, so the expected logarithm is formally $-\\infty$: one more reason for $\\kappa\\lt1$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Quadratic approximation"
            },
            {
              "pts": 1,
              "item": "κ* derived"
            },
            {
              "pts": 1,
              "item": "Three values"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Which assumption of the calculation is most dangerous for a signal chosen as the best of many, and in which direction does it err?",
          "hints": [
            "Is the estimate unbiased then?"
          ],
          "solution": "<p>The estimate is assumed to be unbiased, $\\mathbb E\\hat p=p$. For a signal selected because $\\hat p$ was large, $\\hat p$ is biased upward, and the true $\\rho$ is smaller than the estimate suggests, often zero. The formula then overstates both the growth and the best fraction. A second problem is decay: the past $n$ bets have a different $p$ from the next one.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Selection bias in p̂"
            },
            {
              "pts": 1,
              "item": "Direction: too large a stake"
            }
          ]
        }
      ],
      "takeaway": "The estimate costs half a nat divided by the number of past bets. A small edge pays at full size only if its expected t-statistic exceeds one, and some shrinkage of the stake always helps."
    },
    {
      "id": "mt-info-x6",
      "title": "How many bins? Power, shapes and degrees of freedom",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Paninski (2003), §4 and the G-test for independence",
        "url": "https://sites.stat.columbia.edu/liam/research/pubs/info_est-nc.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$n=5{,}000$ independent pairs, $\\rho=0.03$. Both variables are cut into $b$ equally likely bins and dependence is tested with $2n\\hat I$ against $\\chi^2_{(b-1)^2}$ at the $5\\%$ level. Under the alternative $2n\\hat I$ is approximately non-central $\\chi^2$ with non-centrality $\\delta=2nI_{\\text{bin}}$. The shares $\\kappa_b$ for a normal variable are $0.637,0.793,0.897,0.959$ for $b=2,3,5,10$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Give $\\delta$ in terms of $n,\\rho,\\kappa_b$ for a linear dependence. The mean of the statistic rises by $\\delta$, and its null standard deviation is $\\sqrt{2(b-1)^2}$. Define $D_b=\\delta/\\sqrt{2(b-1)^2}$ and tabulate $\\delta$ and $D_b$.",
          "hints": [
            "$I_{\\text{bin}}\\approx\\frac{\\rho^2}2\\kappa_b^2$."
          ],
          "solution": "<p>$\\delta=n\\rho^2\\kappa_b^2=4.5\\,\\kappa_b^2$ and $D_b=\\frac{4.5\\,\\kappa_b^2}{\\sqrt2\\,(b-1)}$.</p><table><thead><tr><th>$b$</th><th>2</th><th>3</th><th>5</th><th>10</th></tr></thead><tbody><tr><td>$\\delta$</td><td>1.82</td><td>2.83</td><td>3.62</td><td>4.14</td></tr><tr><td>$D_b$</td><td>1.29</td><td>1.00</td><td>0.64</td><td>0.33</td></tr></tbody></table>",
          "rubric": [
            {
              "pts": 1,
              "item": "δ = nρ²κ²"
            },
            {
              "pts": 1,
              "item": "D formula"
            },
            {
              "pts": 2,
              "item": "Table"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Exact non-central chi-square powers are $0.27,0.23,0.16,0.10$. More bins keep more information. Why does the power fall? Compare with a test of the correlation itself.",
          "hints": [
            "Look at how δ and the degrees of freedom grow with b."
          ],
          "solution": "<p>$\\delta$ can grow at most to $4.5$, a factor of $2.5$ from two bins to infinitely many. The noise grows like $b-1$ without limit. The additional cells mostly test shapes that are not present.</p><p>The correlation test has one degree of freedom and the full $\\delta=4.5$, an expected $t$-statistic of $\\sqrt{4.5}=2.12$, with power $0.56$. It is the only one of these tests that has both all the information and no waste, because it knows the shape.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "δ bounded, noise grows with b"
            },
            {
              "pts": 1,
              "item": "Extra cells test absent shapes"
            },
            {
              "pts": 1,
              "item": "Correlation: δ = 4.5 with one degree of freedom, power about 0.56"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now $Y=\\rho\\,g(X)+\\sqrt{1-\\rho^2}\\,\\varepsilon$ with $g(x)=\\frac{x^2-1}{\\sqrt2}$ and independent normal $\\varepsilon$. The share of $X$ becomes $\\kappa^g_b=\\sum_ip_i\\,\\mathbb E[g(X)\\mid\\text{bin }i]^2$. Compute it for $b=2$ and $b=3$ (use $z=0.4307$, $\\varphi(z)=0.3636$), and $D_b$ for both. With $\\kappa_5^g=0.468$, which of $b=2,3,5$ is best?",
          "hints": [
            "$\\int_z^\\infty x^2\\varphi(x)\\,dx=z\\varphi(z)+\\bar\\Phi(z)$."
          ],
          "solution": "<p>$b=2$: by symmetry $g$ has the same mean, $0$, in both halves. $\\kappa^g_2=0$ and the test has power $5\\%$ whatever $n$.</p><p>$b=3$: in the upper third $\\mathbb E[X^2]=1+3z\\varphi(z)=1.4698$, so $\\mathbb Eg=0.4698/\\sqrt2=0.3322$, the same in the lower third, and $-0.6644$ in the middle because the total is $0$. $\\kappa^g_3=\\frac13(2\\cdot0.1104+0.4414)=0.2207$.</p><p>$\\delta=4.5\\,\\kappa^g_b\\,\\kappa_b$. $b=3$: $4.5\\cdot0.2207\\cdot0.793=0.788$, $D_3=0.28$. $b=5$: $4.5\\cdot0.468\\cdot0.897=1.89$, $D_5=0.33$. Five bins are best of the three, and all are poor (power about $0.09$ and $0.10$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "κ = 0 for two bins"
            },
            {
              "pts": 2,
              "item": "κ = 0.221 for three bins"
            },
            {
              "pts": 1,
              "item": "D values and b = 5"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "State a testing plan for a feature that may be monotone or symmetric, and its price.",
          "hints": [
            "How many degrees of freedom do you really need?"
          ],
          "solution": "<p>Test two named shapes: the rank correlation of $X$ with $Y$ and that of $|X|$ or $X^2$ with $Y$, each at $2.5\\%$. This is a test with two degrees of freedom that keeps nearly all the information for either shape. The price is a slightly higher threshold for each. It is blind to other shapes, so keep the table as a diagnostic plot and not as the test.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Two one-degree tests with a multiplicity correction"
            },
            {
              "pts": 1,
              "item": "Names what it cannot see"
            }
          ]
        }
      ],
      "takeaway": "Bins buy generality with degrees of freedom. For weak effects, two well-chosen shapes beat a table."
    }
  ],
  "projects": [
    {
      "id": "mt-info-p3",
      "title": "Is the nearest-neighbour estimator exact under independence?",
      "level": "replication",
      "hours": "5–8",
      "paper": {
        "label": "Kraskov, Stögbauer & Grassberger (2004) — Estimating Mutual Information",
        "url": "https://doi.org/10.1103/PhysRevE.69.066138"
      },
      "goal": "Re-create the central numerical claims of the paper on a small scale: no systematic error for independent variables, errors for correlated normals that depend mainly on k/N, and statistical errors that fall as k grows. Then ask what the estimator can do for a signal with an IC of 0.03, a case that the paper does not treat.",
      "data": "None. Simulated normal pairs. The paper uses 10⁵ to 10⁷ realisations per point; a few thousand are enough for the statements below.",
      "steps": [
        "Implement the first estimator of the paper (equation 8) with a k-d tree in the maximum norm and sorted arrays for the marginal counts. Count strictly smaller distances and protect the comparison against rounding.",
        "Compare with a brute-force version on 200 points.",
        "Independent normals: N = 200 and 1,000, several k. Test whether the mean differs from zero.",
        "Introduce the rounding error on purpose (count with x ± ε as computed) and measure the bias it creates.",
        "Correlation 0.9, exact value 0.830366: mean error for k = 1 and for k/N = 0.04 with N = 125, 250, 500, 1,000. Compare with Figure 4 of the paper.",
        "Standard deviation as a function of k at N = 5,000 under independence.",
        "Power against an IC of 0.03 at N = 5,000 for k = 3, 50, 200, with the null simulated. Compare with the rank correlation."
      ],
      "deliverables": [
        "Tested estimator.",
        "Table of mean errors with standard errors next to the claims of the paper.",
        "Plot of the null standard deviation against k with the signal 0.00045 as a line.",
        "Half a page: when would you use this estimator on returns?"
      ],
      "acceptance": [
        "Independent normals, N = 200, k = 40, 6,000 samples: mean within three standard errors (about 0.0001 each) of zero.",
        "The version with the rounding error is biased downward at the same setting by about 0.003.",
        "Correlation 0.9: at k/N = 0.04 the mean error is negative and between −0.02 and −0.005 for N from 125 to 1,000; at k = 1, N = 125 it is about +0.008 (± 0.004).",
        "Null standard deviation at N = 5,000: about 0.011, 0.0022 and 0.0013 for k = 3, 50 and 200.",
        "Power at N = 5,000 for IC 0.03: below 0.25 for all three k, against 0.5 to 0.6 for the rank correlation.",
        "The write-up states that exactness under independence is a conjecture supported by simulation, not a theorem."
      ],
      "extensions": [
        "Implement the second estimator (equation 9) and compare the errors.",
        "Try variables with ties (returns rounded to 0.01) with and without a small random perturbation."
      ]
    }
  ]
});
