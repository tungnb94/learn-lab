LAB.extend("hds-rmt", {
  "questions": [
    {
      "id": "hds-rmt-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>In the lesson the signal $m$ was fixed. Now both inputs are estimated from the same $n$ days: $\\hat\\mu$ is the vector of sample means and $\\hat\\Sigma$ the sample covariance (divisor $n-1$). The largest squared Sharpe ratio in the sample is $\\hat\\theta^2=\\hat\\mu^T\\hat\\Sigma^{-1}\\hat\\mu$.</p><ol><li>Let returns be Gaussian with <em>zero</em> true means. Show that $\\mathbb E\\hat\\theta^2=\\frac{p\\,(n-1)}{n\\,(n-p-2)}$. You may use that $\\hat\\mu$ and $\\hat\\Sigma$ are independent.</li><li>Evaluate for $p=50$, $n=250$ and annualise the Sharpe ratio (252 days).</li><li>Which part of the number comes from the noise in $\\hat\\mu$, and which from $\\hat\\Sigma$? What would remain with the true $\\Sigma$?</li><li>What is the out-of-sample Sharpe ratio of this portfolio? Which kind of cleaning could repair the in-sample number, and which could not?</li></ol>",
      "whyItMatters": "It is the size of the Sharpe ratio that optimisation finds in pure noise. Any backtest that fits means and covariances on one window should be compared with it.",
      "hints": [
        "Condition on $\\hat\\mu$. Then it is a fixed vector $m$, and Theorem 1 of the first lesson applies with $n-1$ in place of $n$.",
        "$1/(m^T\\hat\\Sigma^{-1}m)$ equals $1/(m^T\\Sigma^{-1}m)$ times $\\chi^2_{n-p}/(n-1)$. You need the mean of the reciprocal.",
        "$\\mathbb E\\,\\hat\\mu^T\\Sigma^{-1}\\hat\\mu=p/n$ when the true means are zero."
      ],
      "keyPoints": [
        "$\\hat\\theta^2=(\\hat\\mu^T\\Sigma^{-1}\\hat\\mu)\\cdot\\frac{n-1}{\\chi^2_{n-p}}$ with independent factors. The means are $\\frac pn$ and $\\frac{n-1}{n-p-2}$.",
        "$\\frac{50\\cdot249}{250\\cdot198}=0.2515$ per day in square. The root is $0.50$ per day, about $8.0$ per year. (A simulation with 4000 samples gave $0.251$ and a median annual Sharpe ratio of $7.9$.)",
        "With the true $\\Sigma$: $\\sqrt{0.2\\cdot252}=7.1$. The noise in the means does almost all the damage, and $\\hat\\Sigma$ adds a factor $\\sqrt{1.26}$.",
        "Out of sample the Sharpe ratio is zero for every weight vector, since the true means are zero. Cleaning $\\hat\\Sigma$ can remove only the factor $\\frac{n-1}{n-p-2}$. The rest needs shrinkage of $\\hat\\mu$, or independent data for the signal."
      ],
      "followUps": [
        "Repeat with a true squared Sharpe ratio $\\theta^2\\gt0$. Find an unbiased estimator of $\\theta^2$ from $\\hat\\theta^2$.",
        "The signal is not the sample mean but the best of 20 characteristics. Which $p$ belongs in the formula?"
      ],
      "source": {
        "label": "BBP §7.1.1 (which assumes a signal independent of the sample)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-rmt-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<ol><li>Let $\\Sigma$ be diagonal with 20%, 40% and 40% of the variances equal to $1$, $3$ and $10$, and $\\gamma=\\frac13$. The oracle $\\xi_i=u_i^T\\Sigma u_i$ gives a realised variance of $1.28$ times the optimum for an isotropic signal. Find a very simple estimator that does much better.</li><li>Now rotate the data by a random orthogonal matrix, $x\\mapsto Ox$. What happens to the oracle, and what happens to your estimator? Compute the limit for yours.</li><li>So which statement about the oracle is true, and which popular shorter version is false?</li><li>Formulate the prior knowledge that your estimator uses, and give the corresponding knowledge for stock returns.</li></ol>",
      "whyItMatters": "The words 'optimal nonlinear shrinkage' are often read as 'cannot be improved'. This example shows what the class restriction hides.",
      "hints": [
        "The oracle must work with the sample eigenvectors. You are allowed not to.",
        "The coordinates are independent assets. What would you estimate?",
        "After a random rotation every diagonal entry of the covariance is close to $\\varphi(\\Sigma)$."
      ],
      "keyPoints": [
        "Take $\\operatorname{diag}(\\hat\\Sigma)$. Each variance has relative error of order $n^{-1/2}$, so the realised variance is $1+O(1/n)$ times the optimum (simulation with $p=200$, $n=600$: $1.003$).",
        "The oracle does not change: it is rotation equivariant. The diagonal estimator becomes nearly $5.4\\,I$, and the ratio tends to $\\varphi(\\Sigma)\\varphi(\\Sigma^{-1})=5.4\\cdot0.3733=2.02$. This is worse than the sample covariance with $\\frac1{1-\\gamma}=1.5$.",
        "True: best among estimators that keep the sample eigenvectors, or best in the worst case over rotations in this class. False: best among all estimators for a given covariance matrix.",
        "It uses that the coordinate axes are the eigenvectors. For stocks the analogues are: volatilities belong to single names, betas are near one, residuals are correlated mainly inside industries."
      ],
      "followUps": [
        "Construct a $\\Sigma$ for which working on correlations is worse than working on covariances.",
        "A block-diagonal truth with known blocks: how would you combine the information with nonlinear shrinkage?"
      ],
      "source": {
        "label": "LW20 §2.1 (rotation equivariance) and LW17 §5.2 (preconditioning)",
        "url": "https://doi.org/10.1214/19-AOS1921",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-rmt-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You run a minimum-variance book of 200 stocks and must choose the estimation data: 5 years of daily returns, 5 years of weekly returns, one year of daily returns, or one year of 30-minute returns (13 per day).</p><ol><li>For each choice predict the ratio of realised to predicted volatility for the sample covariance under the ideal assumptions.</li><li>Rank the four choices by what you expect in reality. State for each which assumption fails and in which direction it moves the ratio.</li><li>For which choice will nonlinear shrinkage help most, and for which will it repair least of the <em>actual</em> gap?</li><li>Design the smallest experiment that would prove your ranking wrong.</li></ol>",
      "whyItMatters": "The formula $1/(1-p/n)$ rewards sampling faster. Reality charges for it in other ways, and the best frequency is an empirical compromise.",
      "hints": [
        "Only $n$ changes: 1250, 250, 250 and about 3250.",
        "List: common volatility within the day and across days, asynchronous trading, overnight returns, changing correlations.",
        "Shuffling days separates noise from change, as in the table at the end of the first lesson."
      ],
      "keyPoints": [
        "Ideal ratios: $\\frac1{1-0.16}=1.19$ for five years of days, $\\frac1{1-0.8}=5$ for five years of weeks and for one year of days, $\\frac1{1-0.0615}=1.07$ for 30-minute returns.",
        "Weekly data waste information. Five years of days have little noise, but correlations and volatilities drift, so the actual ratio stays well above 1.19. In the industry example five years gave 1.22 against 1.04.",
        "30-minute returns have a strong common volatility pattern and asynchronous trading, which lowers measured correlations of small stocks. The effective number of observations is far below 3250, and the target differs: the covariance of intraday returns without the overnight move.",
        "Shrinkage helps most where the noise is largest, at p/n = 0.8. It repairs least for five years of days, where the gap is mostly change.",
        "An experiment: realised volatility on common holding periods, all four choices, with and without shuffling, and a block bootstrap for differences."
      ],
      "followUps": [
        "Is there a weighting of days that beats both windows? What is its effective n?",
        "How would you mix intraday variances with daily correlations?"
      ],
      "source": {
        "label": "BBP §7.1.2",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-rmt-q4",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A colleague reports: “On 49 industries with 250 days, nonlinear shrinkage has an out-of-sample volatility of 11.7% against 12.1% for the sample covariance. Its predicted volatility is also higher, so it overfits less. The predicted number is 8.9% and the realised one 11.7%, hence the estimator is still 30% short of the truth, and a better formula could remove that. For our long-only fund we should therefore switch to it.”</p><p>Examine each of the four sentences. What do the results of the lessons support, what is missing, and what is wrong?</p>",
      "whyItMatters": "Each sentence is typical of reports on covariance estimators. Only one of them survives.",
      "hints": [
        "What is the relevant competitor, and what is the standard error of the difference?",
        "Compute what noise alone predicts for p/n = 0.2. How large is the gap of a calibrated estimator?",
        "Look at the long-only column of the last table, and at the shuffled column of the first one."
      ],
      "keyPoints": [
        "The first number is a fair comparison but with a weak rival. Linear shrinkage gave 11.8%, and the difference between the two was 0.09 with a standard error of 0.04, or 0.05 with other rebalancing dates. A difference needs a standard error computed on paired returns.",
        "A higher prediction is not evidence of quality. The ratio of realised to predicted is: 1.43 for the sample and 1.31 for the cleaned matrix.",
        "The oracle is calibrated: under the assumptions its ratio is 1. So the remaining 30% is not a deficiency of the shrinkage formula alone. Shuffling the days lowered the ratio of the sample covariance from 1.43 to 1.31, against a theoretical 1.24. A good part of the gap is change over time and tails, which no function of the sample eigenvalues can remove.",
        "With a no-short constraint the sample covariance and the nonlinear estimator gave 12.98% and 12.96%. The argument does not transfer to the long-only fund.",
        "The numbers belong to diversified industry portfolios with p = 49. For 500 single stocks the first step and the second are both larger (LW17, Table 1)."
      ],
      "followUps": [
        "Which experiment would isolate the share of the 30% due to change?",
        "Does a forecast of volatility that scales the whole matrix alter any of the weights? What does it alter?"
      ],
      "source": {
        "label": "BBP §7.1 and LW17 §5 (interpretation of out-of-sample results)",
        "url": "https://doi.org/10.1093/rfs/hhx052",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-rmt-q5",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Minimum variance is a regression. In the first lesson the weights were $v=\\frac1a(1,-\\hat b)$, where $\\hat b$ regresses one white column on $p-1$ others.</p><ol><li>Replace $\\hat\\Sigma$ by $\\hat\\Sigma+kI$ and let $\\Sigma=I$. Show that $\\hat b$ becomes a ridge estimate, and find the best $k$.</li><li>For a general $\\Sigma$, linear shrinkage has $k=2\\kappa\\gamma$ in the inverse Wishart case. Interpret this as the usual rule for a ridge penalty, noise over signal. What plays the role of the signal?</li><li>Nonlinear shrinkage uses a different penalty $\\xi_i-\\lambda_i$ in each eigendirection. For which directions is it negative? Why does ordinary ridge regression never do that?</li><li>A long-only constraint also acts like shrinkage. Which entries of the covariance matrix does it change, and in what sense is this information about directions?</li></ol>",
      "whyItMatters": "Seeing the portfolio as a regression makes the whole toolbox of regularisation available, and it explains why such different devices give similar portfolios.",
      "hints": [
        "$v^T(\\hat\\Sigma+kI)v=\\frac1n\\|Yv\\|^2+k\\|v\\|^2$, and $v_1$ is fixed.",
        "With $\\Sigma=I$ the true coefficients are zero. In general, unequal true variances are what makes hedging useful.",
        "For the constraint write the Lagrange conditions: $\\hat\\Sigma w=\\nu m+\\eta$ with $\\eta\\ge0$, $\\eta_iw_i=0$. Move $\\eta$ into the matrix."
      ],
      "keyPoints": [
        "$\\frac1n\\|y-Cb\\|^2+k\\|b\\|^2$: ridge with penalty $k$. For $\\Sigma=I$ the best $k$ is infinite, which gives $w\\propto m$.",
        "$2\\kappa\\gamma=\\gamma/(1/2\\kappa)$: noise level $\\gamma$ over the variance $\\frac1{2\\kappa}$ of the true eigenvalues. The signal is the inequality of risks between directions. If all risks are equal there is nothing to optimise.",
        "$\\xi_i\\lt\\lambda_i$ for large $\\lambda_i$. Ridge adds the same constant to all. In regression a common scale is absorbed by the fit, and for the portfolio the scale is free as well, so linear shrinkage with fixed trace and $\\hat\\Sigma+kI$ give the same weights. Nonlinear shrinkage differs only through the <em>shape</em>.",
        "The constrained solution is the unconstrained one for $\\hat\\Sigma-(\\eta\\mathbf 1^T+\\mathbf 1\\eta^T)$ up to scale when $m=\\mathbf 1$: covariances of the stocks that would be shorted are lowered. These are usually stocks with large estimated covariances, thus often overestimated ones. It uses the coordinate axes, so it is not rotation equivariant."
      ],
      "followUps": [
        "Is there a portfolio analogue of the lasso? What does a limit on gross exposure do?",
        "Early stopping of a gradient method for minimum variance: which $\\delta_i$ does it produce?"
      ],
      "source": {
        "label": "Own synthesis of the three lessons with ridge regression",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "hds-rmt-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the covariance step of a risk model for 1500 US stocks, refitted weekly, used by an optimiser with sector and beta constraints. Histories have different lengths, volatilities cluster, and 30 style and industry factors with known exposures are available. Specify:</p><ol><li>the order of operations: volatility adjustment, factors, cleaning, transforming back;</li><li>the half-life or window for volatilities, for factor covariances and for residual correlations, with the resulting p/n of each block;</li><li>which block needs nonlinear shrinkage, which needs none, and why;</li><li>the acceptance tests before production, including at least one that can fail even if the realised volatility improves.</li></ol><p>Say what you would do about stocks with 40 days of history.</p>",
      "whyItMatters": "In production the question is not which estimator is best on Gaussian data but where in the chain cleaning belongs.",
      "hints": [
        "The factor block has p = 30 and the residual block p = 1500. Their p/n are completely different.",
        "The assumptions of the theory hold best for returns divided by volatility after removal of strong factors.",
        "Tests: ratio of realised to predicted volatility for eigenportfolios, for random portfolios, and for the optimised book. The three can disagree."
      ],
      "keyPoints": [
        "Order: divide each day by a market-wide volatility and each stock by its own, regress on known exposures, clean residual correlations, transform back with current volatilities. It is the scheme 'precondition, clean, restore' of the last lesson.",
        "Volatilities with short memory, correlations with long memory. For the factor block with n = 500, p/n = 0.06 and the predicted correction is about 6%. For residuals with n = 750, p/n = 2, so the sample matrix is singular and shrinkage is necessary, not optional.",
        "Residual correlations are close to a flat spectrum with a few weak spikes, so clipping, linear and nonlinear shrinkage will be close to each other there. The gain must be checked and not assumed.",
        "Tests on eigenportfolios find misordered small eigenvalues. Tests on the actual book find errors aligned with the alpha. A test that can fail: the ratio by decile of predicted risk is flat, or the ratio for the optimised book equals that of random books.",
        "Short histories: do not fill gaps with zeros, which lowers correlations and volatilities. Use factor exposures plus a cross-sectional estimate of residual variance."
      ],
      "followUps": [
        "With exponential weights, which formula replaces the one of this module?",
        "How would you detect that the optimiser exploits the difference between your model and the truth?"
      ],
      "source": {
        "label": "Own design question, following LW17 §5.2 and BBP §8",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "hds-rmt-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>“Nonlinear shrinkage is the right covariance estimator for minimum-variance portfolios: it attains the optimal limit, and it won on forty years of US stocks.” Against this: “It is far from optimal for real portfolios, because its target is the wrong one when correlations change.”</p><p>Reconstruct both positions precisely. Which object is optimal for which loss under which assumptions? Then say which evidence would decide the matter for a book that is rebalanced monthly, and what you would use meanwhile.</p>",
      "whyItMatters": "Both papers prove or show what they claim. The disagreement is about what 'optimal' refers to, and this has consequences for how one validates a risk model.",
      "hints": [
        "LW17 minimise the limit of the loss for a fixed covariance and a signal with random direction. The critics use the vector of ones and the realised covariance of the next period.",
        "With the future covariance matrix in hand, the best eigenvalues for the vector of ones solve a quadratic program. Is that a benchmark somebody could reach?",
        "Compare the results on data whose days have been shuffled."
      ],
      "keyPoints": [
        "For: under identically distributed days and an isotropic signal, the limiting loss is minimised by ξ, and estimators attain it. In LW17's study the nonlinear estimator had a lower standard deviation than linear shrinkage for all five portfolio sizes.",
        "Against: Bongiorno and Challet compute the eigenvalues that are best for the realised covariance and the vector of ones. These beat the Frobenius oracle built from the same future covariance. The two agree better when days are shuffled and both windows are long. So the discrepancy has two sources: one fixed $m$ in place of a random one, and change over time.",
        "The benchmark uses future information about one particular vector. A large gap to it proves room for improvement in principle, not that an estimator based on the past can use it. The authors say themselves that no such estimator was available for their target.",
        "Deciding evidence: an estimator that uses only past data, compared on paired returns with standard errors, on a universe and period not used to design it. The averages of oracle eigenvalues over long histories are such a candidate.",
        "A reasonable position meanwhile: nonlinear shrinkage after volatility adjustment and preconditioning, monitored by the ratio of realised to predicted risk."
      ],
      "followUps": [
        "For which signals m is the isotropic assumption harmless? Try m equal to the top eigenvector, and m orthogonal to it.",
        "If the correlation matrix follows a slow random walk, what is the best window, and does ξ still have a closed form?"
      ],
      "source": {
        "label": "LW17, Theorem 4.1 and Table 1, against Bongiorno & Challet (2021)",
        "url": "https://arxiv.org/abs/2112.07521",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Nonlinear shrinkage is optimal in the relevant limit, and it does better out of sample on US stocks.",
          "refs": [
            {
              "label": "Ledoit & Wolf (2017) — Markowitz meets Goldilocks",
              "url": "https://doi.org/10.1093/rfs/hhx052"
            },
            {
              "label": "Ledoit & Wolf (2020) — Analytical nonlinear shrinkage",
              "url": "https://doi.org/10.1214/19-AOS1921"
            }
          ]
        },
        {
          "position": "The Frobenius oracle is the wrong target for minimum variance when dependence changes over time, and the gap is large on real data.",
          "refs": [
            {
              "label": "Bongiorno & Challet (2021) — Non-linear shrinkage … is far from optimal for portfolio optimisation",
              "url": "https://arxiv.org/abs/2112.07521"
            },
            {
              "label": "Bongiorno, Challet & Loeper (2021) — time-independent eigenvalues",
              "url": "https://arxiv.org/abs/2111.13109"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "hds-rmt-x1",
      "title": "What constraints do to the optimism",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "BBP §7.1.1 (one constraint)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      },
      "stem": "<p>The rows of $X$ are independent $N(0,I_p)$ and $\\hat\\Sigma=\\frac1nX^TX$. Let $B$ be a fixed $p\\times k$ matrix of rank $k\\lt p\\lt n$ and $c\\in\\mathbf R^k$, $c\\ne0$. A portfolio must satisfy $k$ linear constraints $B^Tw=c$ (budget, beta, sectors). $\\hat w$ minimises $w^T\\hat\\Sigma w$ and $w_*$ minimises $w^Tw$ under these constraints. (General $\\Sigma$ reduces to this case, as in the lesson.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 6,
          "prompt": "Find the laws, relative to $\\|w_*\\|^2$, of the predicted variance $\\hat w^T\\hat\\Sigma\\hat w$ and the mean of the realised variance $\\|\\hat w\\|^2$.",
          "hints": [
            "Write $w=w_*+Nu$, where the columns of $N$ are an orthonormal basis of the null space of $B^T$. Is $w_*$ orthogonal to $N$?",
            "$Xw_*$ and $XN$ are independent. This is a regression with $p-k$ regressors."
          ],
          "solution": "<p>$w_*=B(B^TB)^{-1}c$ lies in the range of $B$, which is orthogonal to the null space of $B^T$. All admissible portfolios are $w=w_*+Nu$ with $u\\in\\mathbf R^{p-k}$. Then $Xw=y+Cu$ with $y=Xw_*\\sim N(0,\\|w_*\\|^2I_n)$ and $C=XN$, a matrix of independent standard normals. $y$ and $C$ are independent because $w_*\\perp N$.</p><p>So $\\hat u=-(C^TC)^{-1}C^Ty$. The predicted variance is $\\frac1n$ times the residual sum of squares of $y$ on $p-k$ regressors:</p>$$\\frac{\\hat w^T\\hat\\Sigma\\hat w}{\\|w_*\\|^2}\\sim\\frac{\\chi^2_{n-p+k}}n.$$<p>The realised variance is $\\|w_*\\|^2+\\|\\hat u\\|^2$. Given $C$, $\\mathbb E\\|\\hat u\\|^2=\\|w_*\\|^2\\operatorname{tr}(C^TC)^{-1}$. For a white $n\\times d$ matrix $C$, each diagonal entry of $(C^TC)^{-1}$ is $1/\\chi^2_{n-d+1}$, with mean $\\frac1{n-d-1}$. With $d=p-k$:</p>$$\\frac{\\mathbb E\\|\\hat w\\|^2}{\\|w_*\\|^2}=1+\\frac{p-k}{n-p+k-1}=\\frac{n-1}{n-p+k-1}.$$<p>For $k=1$ these are the formulas of the lesson.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Decomposition $w=w_*+Nu$ with orthogonality and independence of $y$ and $C$"
            },
            {
              "pts": 2,
              "item": "$\\chi^2_{n-p+k}/n$"
            },
            {
              "pts": 2,
              "item": "Mean realised ratio $\\frac{n-1}{n-p+k-1}$ with the inverse-Wishart mean"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "$p=500$, $n=750$. Compare $k=1$ with $k=15$: mean predicted and mean realised variance, relative to the respective optimum.",
          "hints": [
            "Insert the numbers."
          ],
          "solution": "<p>$k=1$: predicted $\\frac{251}{750}=0.335$, realised $\\frac{749}{250}=3.00$. $k=15$: predicted $\\frac{265}{750}=0.353$, realised $\\frac{749}{264}=2.84$. Fourteen additional constraints hardly change anything.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both pairs for k = 1"
            },
            {
              "pts": 1,
              "item": "Both pairs for k = 15"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A risk manager argues: “Constraints protect against estimation error.” When is this true? Name one kind of constraint that is not covered by the formula and has a much stronger effect.",
          "hints": [
            "What counts is $p-k$, the number of free directions.",
            "Think of inequalities."
          ],
          "solution": "<p>Each equality constraint removes one spurious regressor, so the effective dimension is $p-k$ (more precisely $p-k+1$ in place of $p$). It matters only if $k$ is comparable to $p$. For example, neutrality to a few hundred clusters, or trading 20 factor portfolios and not 500 stocks. And the reference $\\|w_*\\|^2$ rises with every constraint that is not satisfied by the unconstrained optimum anyway. So the realised variance itself can go up even when the ratio falls.</p><p>Inequalities such as $w\\ge0$ or a limit on gross exposure are not covered. In a long-only minimum-variance portfolio most weights are zero, so the number of free directions is roughly the number of names held, which is far smaller than $p$. That is why the industry results of the module hardly depended on the estimator under that constraint.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Effective dimension $p-k$; needs $k$ comparable to $p$"
            },
            {
              "pts": 1,
              "item": "The true optimum gets worse at the same time"
            },
            {
              "pts": 1,
              "item": "No-short or gross-exposure constraints with the reason"
            }
          ]
        }
      ],
      "takeaway": "Optimism counts free directions. Equality constraints remove them one by one, inequalities remove them in bulk."
    },
    {
      "id": "hds-rmt-x2",
      "title": "How many stocks should enter the optimiser?",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "BBP (7.18), with an assumed dependence of the optimum on the number of assets",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      },
      "stem": "<p>You have $n$ days of history and may choose the number $p\\lt n$ of stocks in a minimum-variance portfolio that uses the sample covariance matrix. Returns are Gaussian. The expected realised variance is $V(p)=R_{\\rm true}^2(p)\\,\\frac{n-1}{n-p}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "All stocks are independent with variance $\\sigma^2$. Find the best $p$ and the resulting $V$. Compare with $p=50$ and $p=200$ for $n=250$.",
          "hints": [
            "$R_{\\rm true}^2(p)=\\sigma^2/p$."
          ],
          "solution": "<p>$V(p)=\\sigma^2\\frac{n-1}{p(n-p)}$. The denominator is largest at $p=\\frac n2$, where $V=\\frac{4(n-1)}{n^2}\\sigma^2$. For $n=250$: $p=125$ gives $0.0159\\sigma^2$. $p=50$ and $p=200$ both give $\\frac{249}{50\\cdot200}\\sigma^2=0.0249\\sigma^2$. Going from 125 to 200 stocks <em>raises</em> the risk as much as going down to 50.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V(p)$"
            },
            {
              "pts": 1,
              "item": "$p=n/2$"
            },
            {
              "pts": 1,
              "item": "The three values and the symmetry"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "More realistically $R_{\\rm true}^2(p)=a+\\frac bp$, where $a$ is risk that cannot be diversified. For large $n$ let $x=p/n$ and $r=an/b$. Show that the best $x$ solves $r\\,x^2+2x-1=0$. Evaluate for $r=8$, and give the behaviour for $r\\to0$ and $r\\to\\infty$.",
          "hints": [
            "Minimise $\\log(a+\\frac b{nx})-\\log(1-x)$."
          ],
          "solution": "<p>With $\\frac{n-1}{n-p}\\approx\\frac1{1-x}$ minimise $\\log\\big(a+\\frac b{nx}\\big)-\\log(1-x)$. The derivative vanishes when</p>$$\\frac{b/(nx^2)}{a+b/(nx)}=\\frac1{1-x}\\iff b(1-x)=anx^2+bx\\iff rx^2+2x-1=0.$$<p>The positive root is $x=\\frac{-1+\\sqrt{1+r}}r$. The left side of the second equation decreases and the right side increases in $x$, so it is the minimum. For $r=8$, $x=\\frac{-1+3}8=\\frac14$. For $r\\to0$, $x\\to\\frac12$, as in (a). For $r\\to\\infty$, $x\\approx r^{-1/2}$, so $p\\approx\\sqrt{nb/a}$: with much common risk the best universe grows only like $\\sqrt n$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "First-order condition and quadratic"
            },
            {
              "pts": 1,
              "item": "$x=\\frac14$ for $r=8$"
            },
            {
              "pts": 1,
              "item": "Both limits"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "In (a) the equal-weighted portfolio of $p$ stocks has variance $\\sigma^2/p$ and beats everything. Does this show that more stocks are harmful? What does the calculation really say?",
          "hints": [
            "Which estimator is assumed?"
          ],
          "solution": "<p>No. More assets never raise the true optimum, and an investor who ignores the new ones is no worse off. The result concerns one procedure: inverting the sample covariance of all $p$ stocks. Its estimation error grows like $\\frac1{1-p/n}$ and at some point exceeds the gain from diversification. In (a) the correct prior knowledge is that all stocks are alike. Shrinkage finds this: for $\\Sigma=I\\sigma^2$ the oracle eigenvalues are all equal, the portfolio is the equal-weighted one, and the interior optimum in $p$ disappears. Reducing the universe is a crude form of regularisation. It throws away assets when it should throw away noise.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The true optimum never gets worse with more assets"
            },
            {
              "pts": 1,
              "item": "The statement is about the sample covariance matrix"
            },
            {
              "pts": 1,
              "item": "With shrinkage the interior optimum disappears in case (a)"
            }
          ]
        }
      ],
      "takeaway": "With an uncleaned covariance matrix there is an optimal universe size. Cleaning, not exclusion, is the right answer."
    },
    {
      "id": "hds-rmt-x3",
      "title": "The other oracle",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "LW17 §4.1, eq. (4.6), Remark 4.1; Ledoit & Wolf (2012)",
        "url": "https://arxiv.org/abs/1207.5322",
        "relation": "motivated by"
      },
      "stem": "<p>Suppose you want the best estimate of $\\Sigma^{-1}$ of the form $\\sum_i\\delta_i^{-1}u_iu_i^T$ in Frobenius norm. As $\\sum_i(\\delta_i^{-1}-u_i^T\\Sigma^{-1}u_i)^2$ must be minimal, the solution is $\\zeta_i=1/(u_i^T\\Sigma^{-1}u_i)$. Use the notation of the lessons: $G(z)=(z-\\hat\\Sigma)^{-1}$, $w=1-\\gamma+\\gamma zg$, $G_{jj}\\approx\\frac1{z-\\tau_jw}$ in the eigenbasis of $\\Sigma$, $\\gamma\\lt1$, spectrum of $\\Sigma$ bounded away from $0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $\\frac1p\\operatorname{tr}\\Sigma^{-1}G(z)\\to\\frac1z\\big(\\varphi(\\Sigma^{-1})+w\\,g\\big)$.",
          "hints": [
            "Partial fractions: $\\frac1{\\tau(z-\\tau w)}=\\frac1z\\big(\\frac1\\tau+\\frac w{z-\\tau w}\\big)$."
          ],
          "solution": "<p>$\\frac1p\\operatorname{tr}\\Sigma^{-1}G=\\frac1p\\sum_j\\frac{G_{jj}}{\\tau_j}\\approx\\frac1p\\sum_j\\frac1{\\tau_j(z-\\tau_jw)}$. The identity $\\frac1z\\Big(\\frac1\\tau+\\frac w{z-\\tau w}\\Big)=\\frac1z\\cdot\\frac{z-\\tau w+\\tau w}{\\tau(z-\\tau w)}=\\frac1{\\tau(z-\\tau w)}$ splits the sum. The first part gives $\\varphi(\\Sigma^{-1})/z$. In the second, $\\frac1p\\sum_j\\frac1{z-\\tau_jw}\\approx\\frac1p\\sum_jG_{jj}=g$. Bounded $1/\\tau_j$ keeps the errors small.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Trace as a weighted sum of the diagonal"
            },
            {
              "pts": 2,
              "item": "Partial fractions and identification of g"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Deduce $\\zeta(\\lambda)=\\dfrac\\lambda{1-\\gamma+2\\gamma\\lambda\\operatorname{Re}g(\\lambda-i0)}$ in the bulk.",
          "hints": [
            "The left side of (a) is the transform of the measure with mass $\\frac1{p\\,\\zeta_i}$ at $\\lambda_i$.",
            "$\\operatorname{Im}(g^2)=2\\operatorname{Re}g\\operatorname{Im}g$."
          ],
          "solution": "<p>$\\frac1p\\operatorname{tr}\\Sigma^{-1}G=\\frac1p\\sum_i\\frac{1/\\zeta_i}{z-\\lambda_i}$. By the inversion formula the limiting measure has density $\\frac{\\rho(\\lambda)}{\\zeta(\\lambda)}=\\frac1\\pi\\operatorname{Im}\\big[\\frac1z(\\varphi(\\Sigma^{-1})+wg)\\big]$ at $z=\\lambda-i0$, $\\lambda\\gt0$. There $1/z$ and $\\varphi(\\Sigma^{-1})$ are real. And $wg=(1-\\gamma)g+\\gamma\\lambda g^2$ has the imaginary part $\\operatorname{Im}g\\,(1-\\gamma+2\\gamma\\lambda\\operatorname{Re}g)$. As $\\operatorname{Im}g=\\pi\\rho$,</p>$$\\frac1\\zeta=\\frac{1-\\gamma+2\\gamma\\lambda\\operatorname{Re}g}\\lambda.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Interpretation as a transform with weights"
            },
            {
              "pts": 2,
              "item": "Imaginary part and result"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Check two cases. (i) $\\Sigma=I$. (ii) A single spike with $\\ell=1$, $\\gamma=\\frac14$, where $\\lambda=2.5$: compute $\\zeta$ directly from the overlap $0.6$ and from the formula of (b), and compare with $\\xi=1.6$.",
          "hints": [
            "(i) On the band $2\\operatorname{Re}g=\\frac{\\lambda+\\gamma-1}{\\gamma\\lambda}$.",
            "(ii) For an outlier $w=\\lambda/\\mu$, and $zg=(w-1+\\gamma)/\\gamma$. Outside the bulk $g$ is real."
          ],
          "solution": "<p>(i) $1-\\gamma+(\\lambda+\\gamma-1)=\\lambda$, so $\\zeta=1$. Correct, since $\\Sigma^{-1}=I$.</p><p>(ii) Directly: $\\Sigma^{-1}=I-\\frac\\ell{1+\\ell}vv^T$, so $\\hat v^T\\Sigma^{-1}\\hat v=1-\\frac12\\cdot0.6=0.7$ and $\\zeta=1.429$. By the formula: $\\mu=2$, $w=\\frac{2.5}2=1.25$, $\\lambda g=\\frac{1.25-0.75}{0.25}=2$, denominator $0.75+2\\cdot\\frac14\\cdot2=1.75$, $\\zeta=\\frac{2.5}{1.75}=1.429$. The formula of (b) was derived for the bulk, and here it gives the right value for an outlier as well. Compared with $\\xi=1.6$ it is smaller.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Null case"
            },
            {
              "pts": 1,
              "item": "Direct value 1.429"
            },
            {
              "pts": 1,
              "item": "Same value from the formula"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "Show that $\\zeta_i\\le\\xi_i$ always. For which directions is there equality? Why is $\\xi$ and not $\\zeta$ the right choice for a minimum-variance portfolio, although the portfolio uses the inverse?",
          "hints": [
            "Cauchy-Schwarz, or Jensen for $1/x$.",
            "Write the realised variance as a function of $\\delta$. Which quadratic form of $u_i$ appears?"
          ],
          "solution": "<p>With $P_{ij}=(u_i^Tv_j)^2$, $\\xi_i=\\sum_jP_{ij}\\tau_j$ and $\\frac1{\\zeta_i}=\\sum_jP_{ij}\\frac1{\\tau_j}$. So $\\zeta_i$ is the weighted harmonic mean and $\\xi_i$ the weighted arithmetic mean of the $\\tau_j$, with the same weights. Hence $\\zeta_i\\le\\xi_i$, with equality iff $u_i$ is an eigenvector of $\\Sigma$ (all $\\tau_j$ with positive weight are equal).</p><p>The realised variance is $\\hat w^T\\Sigma\\hat w$ with $\\hat w=\\sum_i\\frac{c_i}{\\delta_i}u_i$. After averaging over the signal it contains $u_i^T\\Sigma u_i=\\xi_i$, never $u_i^T\\Sigma^{-1}u_i$. The inverse in the weights is applied to the estimator. The truth enters linearly, as the risk of the position that was actually taken.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Arithmetic against harmonic mean, equality case"
            },
            {
              "pts": 2,
              "item": "The truth enters the realised variance linearly, through $u_i^T\\Sigma u_i$"
            }
          ]
        }
      ],
      "takeaway": "Two losses, two oracles: arithmetic and harmonic mean of the true variances over the same overlaps. The portfolio needs the arithmetic one."
    },
    {
      "id": "hds-rmt-x4",
      "title": "The price of wrong eigenvalues, by hand",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "BBP §7.1.3, eq. (7.25)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      },
      "stem": "<p>In a large universe half of the sample eigenvectors have sample variance $\\lambda=0.2$ and true variance $\\xi=0.5$. The other half have $\\lambda=1.8$ and $\\xi=1.5$. The signal has norm $1$ and a random direction, independent of the data. A portfolio is built with eigenvalues $\\delta$ in place of $\\lambda$. Then $R_{\\rm out}^2=\\overline{\\xi/\\delta^2}\\big/\\big(\\overline{1/\\delta}\\big)^2$, and the optimiser reports $1/\\,\\overline{1/\\delta}$, where the bar is the average over directions.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute reported and realised variance for (i) $\\delta=\\lambda$, (ii) $\\delta=1$ for all, (iii) $\\delta=\\xi$. Rank them.",
          "hints": [
            "Two terms in each average."
          ],
          "solution": "<p>(i) $\\overline{1/\\lambda}=\\frac{5+0.5556}2=2.778$, reported $0.36$. $\\overline{\\xi/\\lambda^2}=\\frac12\\big(\\frac{0.5}{0.04}+\\frac{1.5}{3.24}\\big)=6.481$. Realised $\\frac{6.481}{7.716}=0.84$.</p><p>(ii) Reported $1$, realised $\\overline\\xi=1$.</p><p>(iii) $\\overline{1/\\xi}=\\frac{2+0.6667}2=1.333$. Reported and realised $0.75$.</p><p>Best is (iii), then (i), then (ii). The raw matrix gives a bad forecast, but its portfolio beats the one that ignores all differences.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Case (i): 0.36 and 0.84"
            },
            {
              "pts": 1,
              "item": "Case (ii)"
            },
            {
              "pts": 1,
              "item": "Case (iii): 0.75"
            },
            {
              "pts": 1,
              "item": "Ranking with comment"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Linear shrinkage uses $\\delta=1+s(\\lambda-1)$. Which $s$ gives the optimal portfolio? What does the optimiser report for it?",
          "hints": [
            "Only the ratio of the two $\\delta$'s matters."
          ],
          "solution": "<p>$\\delta=1\\mp0.8s$. We need the ratio $\\frac{1.5}{0.5}=3$: $1+0.8s=3(1-0.8s)$, so $s=\\frac{2}{3.2}=0.625$. Then $\\delta=(0.5,1.5)=\\xi$ exactly, and the reported variance is $0.75$, the realised one. With two groups a line always suffices. The trace condition fixes the scale here at once, since $\\overline\\lambda=\\overline\\xi=1$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$s=0.625$"
            },
            {
              "pts": 1,
              "item": "Report equals realised value"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Someone proposes to choose $s$ such that the reported variance is as small as possible. What does he get? And if he picks $s$ to minimise the difference between reported and realised variance on later data?",
          "hints": [
            "Is the reported variance monotone in s?"
          ],
          "solution": "<p>Reported: $1/\\overline{1/\\delta}=1-0.64s^2$ (with $\\delta=1\\pm0.8s$, $\\overline{1/\\delta}=\\frac1{1-0.64s^2}$). It decreases in $s$, so he gets $s=1$, no shrinkage: the most optimistic matrix. The difference vanishes at $s=0.625$, but also at $s=0$, where reported and realised are both $1$. Calibration alone does not identify a good estimator. One needs the realised variance itself, and calibration as a check.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Monotone in $s$, gives $s=1$"
            },
            {
              "pts": 1,
              "item": "Two calibrated values, 0 and 0.625"
            },
            {
              "pts": 1,
              "item": "Conclusion: judge by realised variance"
            }
          ]
        }
      ],
      "takeaway": "Small forecasts prove nothing, and good calibration does not suffice. Realised variance ranks estimators."
    },
    {
      "id": "hds-rmt-x5",
      "title": "Keep or clip?",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "BBP §7.2.2 (clipping) and (6.12)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      },
      "stem": "<p>$\\Sigma=I+\\ell vv^T$ and $\\ell\\gt\\sqrt\\gamma$. The top sample eigenvalue converges to $\\lambda=(1+\\ell)(1+\\frac\\gamma\\ell)$ and the true variance along its eigenvector to $\\xi=\\frac{1+\\ell}{1+\\gamma/\\ell}$. Clipping either <em>keeps</em> $\\lambda$ or <em>replaces</em> it by the bulk level $1$. The other eigenvalues are set to $1$ in both cases.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "In terms of $\\lambda$ and $\\xi$, when does keeping have the smaller Frobenius error? Evaluate for $\\gamma=\\frac14$ and $\\ell=1$, $\\ell=2$.",
          "hints": [
            "The error in this direction is $(\\delta-\\xi)^2$, and the rest is common to both."
          ],
          "solution": "<p>Keep iff $(\\lambda-\\xi)^2\\lt(\\xi-1)^2$. Since $\\lambda\\gt\\xi\\gt1$ this means $\\lambda-\\xi\\lt\\xi-1$, that is $2\\xi\\gt1+\\lambda$.</p><p>$\\ell=1$: $\\lambda=2.5$, $\\xi=1.6$. Errors $0.81$ (keep) and $0.36$ (replace). Replace. $\\ell=2$: $\\lambda=3\\cdot1.125=3.375$, $\\xi=\\frac3{1.125}=2.667$. Errors $0.50$ and $2.78$. Keep.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Condition $2\\xi\\gt1+\\lambda$"
            },
            {
              "pts": 2,
              "item": "Both cases with the errors"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The usual rule keeps every eigenvalue above $(1+\\sqrt\\gamma)^2$. For $\\gamma=\\frac14$ the two options in (a) are equally good at $\\ell=1.21$. What does this say about the usual rule, for $\\ell$ between $0.5$ and $1.21$?",
          "hints": [
            "Visible and useful are different properties."
          ],
          "solution": "<p>A factor with $\\frac12\\lt\\ell\\lt1.21$ produces an eigenvalue above the edge, so the usual rule keeps it. But the eigenvector is so inaccurate that the true variance along it is closer to $1$ than to $\\lambda$. In this range the correct detection of a real factor makes the estimate <em>worse</em> than ignoring it, by Frobenius error. The edge answers the question “is there a factor?”. The question “which number belongs into the matrix?” has another answer. The edge corresponds to $\\lambda=2.25$, while $\\ell=1.21$ corresponds to $\\lambda=2.67$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The rule keeps harmful eigenvalues in this range"
            },
            {
              "pts": 1,
              "item": "Reason: inaccurate eigenvector"
            },
            {
              "pts": 1,
              "item": "Distinguishes detection from estimation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Show that $\\lambda-\\xi\\to2\\gamma$ for $\\ell\\to\\infty$. A market factor has $\\ell=60$ and $\\gamma=\\frac12$. By how much, in relative terms, does clipping overstate the variance of the first eigenportfolio? Should one care?",
          "hints": [
            "Put $\\epsilon=\\gamma/\\ell$ and expand $(1+\\epsilon)-\\frac1{1+\\epsilon}$."
          ],
          "solution": "<p>$\\lambda-\\xi=(1+\\ell)\\Big[(1+\\epsilon)-\\frac1{1+\\epsilon}\\Big]=(1+\\ell)\\frac{2\\epsilon+\\epsilon^2}{1+\\epsilon}$ with $\\epsilon=\\frac\\gamma\\ell$. As $\\ell\\to\\infty$, $(1+\\ell)\\epsilon\\to\\gamma$, so the difference tends to $2\\gamma$.</p><p>For $\\ell=60$, $\\gamma=\\frac12$: $\\lambda/\\xi=(1+\\epsilon)^2=(1+\\frac1{120})^2=1.017$. The variance is overstated by 1.7% and the volatility by 0.8%. For the market direction cleaning hardly matters, and changes of market volatility over time are much larger. The correction matters for weak factors and for the small eigenvalues.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Limit $2\\gamma$"
            },
            {
              "pts": 1,
              "item": "1.7% in variance and the judgement"
            }
          ]
        }
      ],
      "takeaway": "An eigenvalue can be statistically significant and still be better replaced by the noise level. Detection thresholds are not estimation thresholds."
    },
    {
      "id": "hds-rmt-x6",
      "title": "Portfolios without risk",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "LW17, Theorem 4.1, case c above 1; LW20, App. C",
        "url": "https://doi.org/10.1093/rfs/hhx052",
        "relation": "motivated by"
      },
      "stem": "<p>There are twice as many stocks as days, $\\gamma=2$. Half of the eigenvalues of $\\Sigma$ equal $a$ and half equal $b$, $0\\lt a\\lt b$. Half of the sample eigenvalues are zero. From the lesson, $\\xi(0)=\\frac1{(\\gamma-1)|u|}$, where $u\\lt0$ solves $\\frac1u+\\gamma\\int\\frac{\\tau H(d\\tau)}{1-\\tau u}=0$. The signal $m$ has norm $1$ and a random direction.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\xi(0)=\\sqrt{ab}$.",
          "hints": [
            "Put $u=-s$ and clear denominators."
          ],
          "solution": "<p>With $u=-s$ the equation is $\\frac1s=\\frac a{1+as}+\\frac b{1+bs}$, because $\\gamma\\cdot\\frac12=1$. Multiply by $s(1+as)(1+bs)$:</p>$$1+(a+b)s+abs^2=as(1+bs)+bs(1+as)=(a+b)s+2abs^2.$$<p>So $abs^2=1$, $s=\\frac1{\\sqrt{ab}}$, and $\\xi(0)=\\frac1s=\\sqrt{ab}$, the geometric mean.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Equation in $s$"
            },
            {
              "pts": 2,
              "item": "Solution $\\sqrt{ab}$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "What is the average of $\\xi_i$ over the directions with positive sample eigenvalue? Which of the two groups is riskier? Evaluate for $a=1$, $b=4$.",
          "hints": [
            "$\\sum_i\\xi_i=\\operatorname{tr}\\Sigma$."
          ],
          "solution": "<p>The overall average is $\\frac{a+b}2$. So $\\frac12\\sqrt{ab}+\\frac12\\bar\\xi_+=\\frac{a+b}2$ and $\\bar\\xi_+=a+b-\\sqrt{ab}$. The difference is $\\bar\\xi_+-\\xi(0)=a+b-2\\sqrt{ab}=(\\sqrt b-\\sqrt a)^2\\gt0$: directions with zero sample variance are safer on average, but far from free of risk. For $a=1$, $b=4$: $2$ and $3$. (Simulated with $p=1000$, 20 samples: $2.00$ and $3.00$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Trace argument"
            },
            {
              "pts": 2,
              "item": "$a+b-\\sqrt{ab}$, comparison, numbers"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "An optimiser finds the portfolio $w=\\frac{P_0m}{m^TP_0m}$, where $P_0$ projects on the null space of $\\hat\\Sigma$. It satisfies $w^Tm=1$. What variance is reported? What is the realised variance for $a=1$, $b=4$? Compare with $w=m$, and with the best possible value for sample eigenvectors, $1/\\varphi(\\hat\\Sigma_\\xi^{-1})$, which lies between two numbers you can bound by hand.",
          "hints": [
            "For a random direction, $m^TMm\\approx\\varphi(M)$.",
            "For the bounds: a harmonic mean is at most the arithmetic mean, and no portfolio beats the true optimum."
          ],
          "solution": "<p>Reported: $w^T\\hat\\Sigma w=0$. Realised:</p>$$\\frac{m^TP_0\\Sigma P_0m}{(m^TP_0m)^2}\\approx\\frac{\\varphi(P_0\\Sigma P_0)}{\\varphi(P_0)^2}=\\frac{\\frac12\\xi(0)}{\\frac14}=2\\sqrt{ab}=4.$$<p>The portfolio $w=m$, which uses no data at all, has $\\varphi(\\Sigma)=2.5$. So the portfolio without apparent risk is <em>60% riskier</em> in variance than doing nothing clever. The reason: it uses only half of the directions, so it needs twice the size.</p><p>Oracle: $1/\\varphi(\\hat\\Sigma_\\xi^{-1})$ is a harmonic mean of the $\\xi_i$. It is at most the arithmetic mean $2.5$, and at least the true optimum $1/\\varphi(\\Sigma^{-1})=\\frac1{(1+0.25)/2}=1.6$. Grouping sharpens the upper bound: replacing the $\\xi_i$ of the positive group by their average can only raise the harmonic mean, so it is at most $\\frac2{1/2+1/3}=2.4$. (Simulation: $2.36$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Reported variance zero"
            },
            {
              "pts": 2,
              "item": "Realised variance 4"
            },
            {
              "pts": 1,
              "item": "Comparison with 2.5 and the reason"
            },
            {
              "pts": 1,
              "item": "Bounds for the oracle"
            }
          ]
        }
      ],
      "takeaway": "Zero sample risk with $p\\gt n$ is a property of the sample. The true variance is the geometric mean of the risks in this example, and leverage makes it worse."
    }
  ],
  "projects": [
    {
      "id": "hds-rmt-r1",
      "title": "Replicate Ledoit & Wolf (2020), Table 2",
      "level": "replication",
      "hours": "4–6",
      "paper": {
        "label": "Ledoit & Wolf (2020) — Analytical nonlinear shrinkage of large-dimensional covariance matrices (Annals of Statistics 48)",
        "url": "https://doi.org/10.1214/19-AOS1921"
      },
      "goal": "Reproduce the baseline simulation of the paper for four of its estimators: sample, linear shrinkage, analytical nonlinear shrinkage and the finite-sample oracle. Check the limits by theory. Then vary the bandwidth and the design to see how robust the result is. Table numbers refer to the working-paper version.",
      "data": "None (simulation). p = 200, n = 600, Gaussian. True eigenvalues 1, 3 and 10 with weights 20%, 40% and 40%. The paper reports PRIALs based on the loss (2.1): the average of ξᵢ/δᵢ² divided by the squared average of 1/δᵢ, minus the true optimum.",
      "steps": [
        "Implement the analytical estimator from formulas (4.3) and (4.7) to (4.9). Test the Hilbert transform of the Epanechnikov kernel against numerical integration with a principal value at one point inside and one outside the support.",
        "Implement linear shrinkage with the estimated intensity, and the oracle uᵢᵀΣuᵢ.",
        "Run at least 300 samples. Report average loss and PRIAL for each estimator.",
        "Compute the limits of the loss for the sample covariance and the oracle: the first from 1/(1−γ), the second by integrating ρ/ξ, with the companion transform from the Marchenko-Pastur equation (a polynomial of degree four in this design).",
        "Compare your average losses with the printed ones. If they differ by a common factor, check it against the theoretical limits before you look for an error in your code.",
        "Bandwidth: replace the exponent 1/3 by 0.2, 0.4, 0.5, 0.7 and 1.",
        "Add the discrete formula with η = p^(−1/2) and explain its position by looking at the ten smallest eigenvalues."
      ],
      "deliverables": [
        "Code with the kernel test.",
        "Table: published PRIALs, your PRIALs, your losses, theoretical limits.",
        "Plot: oracle, analytical and linear eigenvalues against the sample eigenvalues for one sample.",
        "Half a page on the bandwidth and on the discrete formula."
      ],
      "acceptance": [
        "Hilbert transform of the kernel: −0.12923 at 0.7 and −0.12207 at 3, equal to the numerical integral to 1e-8.",
        "PRIAL within 1.5 points of the paper: linear 50%, analytical 97%. Check runs with 300 samples each: 50.1% and 49.9%, 97.2% twice.",
        "Average losses with definition (2.1): 1.35, 1.05, 0.76, 0.74 for sample, linear, analytical, oracle (tolerance 0.02). The paper prints 2.71, 2.10, 1.52, 1.48, which is twice as much. The PRIAL is not affected.",
        "Theoretical limits: 1.339 for the sample covariance and 0.743 for the oracle.",
        "Bandwidth: the PRIAL stays above 95% for exponents 1/3, 0.4 and 0.5, and is about 92% and 71% for 0.2 and 0.7. For exponent 1 it is below 15% (check run with 400 samples).",
        "The discrete formula reaches about 78% when the spectrum is first scaled to mean 1, and about 92% without the scaling."
      ],
      "extensions": [
        "Vary p/n from 0.1 to 0.9 with p·n = 120000 and compare with the paper's Figure 6.",
        "More variables than observations: implement Appendix C and compare in Frobenius loss, since the portfolio loss of the sample covariance is not defined there."
      ]
    }
  ]
});
