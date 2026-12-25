LAB.extend("hds-ridge", {
  "questions": [
    {
      "id": "hds-ridge-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Min-norm regression behaves like a ridge regression with a penalty that nobody chose. Derive this directly, without the fixed-point equation.</p><ol><li>Split the features into a leading block $x_1$ ($d$ fixed, large variances) and a tail block $x_2$ with independent Gaussian entries of variances $s_i$. Show that $\\frac1nX_2X_2^T\\approx\\tau I$ with $\\tau=\\frac1n\\sum_{\\text{tail}}s_i$, and say how large $\\sum s_i$ must be compared with $n\\max s_i$ and $\\sqrt{n\\sum s_i^2}$.</li><li>Deduce that the coefficients of min-norm regression on the leading block are approximately those of ridge on $x_1$ alone, with penalty $\\tau$.</li><li>What does the tail add to the forecast error? When is it small?</li><li>Compare $\\tau$ with $1/v$ for the latent factor model with $d/n=0.05$ and $\\gamma=20$.</li></ol>",
      "whyItMatters": "It turns the abstract statement that overparameterisation regularises into a number that can be computed for a given signal matrix.",
      "hints": [
        "The rows of $X_2$ are vectors of length $p-d$. What are their squared lengths and inner products, on average?",
        "$\\hat\\beta_1=X_1^T(X_1X_1^T+X_2X_2^T)^{-1}y$.",
        "The tail part of the forecast is $x_2^T\\hat\\beta_2$ with $\\hat\\beta_2=X_2^T(\\cdot)^{-1}y$. Compute its variance given the training data."
      ],
      "keyPoints": [
        "Diagonal entries of $\\frac1nX_2X_2^T$ have mean $\\tau$ and off-diagonal entries mean $0$. The operator norm of the deviation is of order $\\frac1n\\big(\\sqrt{n\\sum s_i^2}+n\\max s_i\\big)$. It is small relative to $\\tau$ if $\\sum s_i\\gg n\\max s_i$: the tail must contain many more than $n$ comparable directions.",
        "Then $\\hat\\beta_1\\approx X_1^T(X_1X_1^T+n\\tau I)^{-1}y$, which is ridge in its dual form with $\\lambda=\\tau$.",
        "The tail adds the variance $\\hat\\beta_2^T\\operatorname{diag}(s_i)\\hat\\beta_2=\\alpha^TX_2\\operatorname{diag}(s_i)X_2^T\\alpha\\approx\\sum s_i^2\\|\\alpha\\|^2$ with $\\alpha=(XX^T)^{-1}y$. Since $\\|\\alpha\\|\\lesssim\\|y\\|/(n\\tau)$, this is at most about $\\frac{\\sum s_i^2\\cdot n}{(\\sum s_i)^2}$ times the variance of $y$: small if the tail has effective dimension well above $n$.",
        "The tail has $p-d$ eigenvalues equal to $1$, so $\\tau\\approx\\gamma=20$. Solving $1=\\gamma\\int\\frac{vs}{1+vs}dH$ gives $1/v=19.95$. The two agree because the spike is strong and the tail flat."
      ],
      "followUps": [
        "A library has 200 signals with a slowly decaying spectrum and $n=600$. Does the argument apply?",
        "What does the argument say about adding random noise features on purpose?"
      ],
      "source": {
        "label": "HMRT §5.4, 6.2; Tsigler & Bartlett (2020)",
        "url": "https://arxiv.org/abs/2009.14286",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-ridge-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A colleague fits a monthly return forecast on 120 characteristics by ridge. “We have 240 months times 1000 stocks, so $n=240\\,000$ and $p/n=0.0005$. Double descent and shrinkage are irrelevant. Cross-validation over randomly chosen observations also selects a penalty close to zero.”</p><ol><li>Which assumption of the risk formula fails?</li><li>Estimate how wrong the count is. Idiosyncratic volatility is 10% a month. The payoff to one unit of exposure to a characteristic varies by 1% a month around its mean. Compare the noise in a monthly cross-sectional estimate of one coefficient with the value that independence would give.</li><li>Why does the cross-validation agree with the wrong conclusion?</li><li>Propose a correct procedure for the penalty.</li></ol>",
      "whyItMatters": "This is the most common way to under-regularise a cross-sectional model. The fix costs nothing.",
      "hints": [
        "Look at the variance of the noise in the eigenbasis when errors of the same month are correlated.",
        "With orthogonal, standardised characteristics the monthly estimate has variance $\\sigma_f^2+\\sigma^2/N$.",
        "Two stocks of the same month share the month's shock. One is in the training set, the other in the test set."
      ],
      "keyPoints": [
        "The variance term uses $\\operatorname{Cov}(\\varepsilon\\mid X)=\\sigma^2I$. Within a month, residuals share the surprise in factor payoffs, and these are aligned with the characteristics.",
        "Under independence the variance per month is $0.1^2/1000=10^{-5}$. The payoff variation adds $10^{-4}$. So the noise is $11$ times larger, and the ideal penalty is $11$ times larger as well. The effective number of observations is close to the 240 months.",
        "Random folds leak. The model learns the realised payoff of the month from training stocks and is rewarded for it on test stocks of the same month. It therefore prefers a small penalty.",
        "Cross-validate by blocks of months, with a gap if labels overlap. Or set the penalty from the prior variance of the coefficients divided by the variance of monthly payoff estimates. Report the result per direction, since the leading components have more payoff variation."
      ],
      "followUps": [
        "Would subtracting the cross-sectional mean each month repair the problem?",
        "How would you choose between one penalty and one penalty per theme with 240 effective observations?"
      ],
      "source": {
        "label": "HMRT §7 (assumptions of the cross-validation theorem)",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-ridge-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“More penalty is safer. If in doubt, choose $\\lambda\\gt0$.” In the isotropic model the best penalty is always positive.</p><ol><li>Find a population in which every positive penalty is worse than $\\lambda=0$, although there is noise. Describe the spectrum and the position of the signal.</li><li>Explain it with the effective penalty $1/v$.</li><li>Could a negative $\\lambda$ be better still? What does it do, and what is the danger?</li><li>Does the argument apply to stock returns?</li></ol>",
      "whyItMatters": "The sign of the best penalty tells you whether the features or the noise dominate. A default setting of a library decides this silently.",
      "hints": [
        "Put the signal on a few large eigenvalues and add many small ones.",
        "Component $s$ is shrunk by $\\frac{vs}{1+vs}$ with $\\frac1v=\\lambda+\\gamma\\int\\frac{sH(ds)}{1+vs}$.",
        "The smallest eigenvalue of $\\frac1nXX^T$ limits how far below zero one can go."
      ],
      "keyPoints": [
        "Latent factor model with $d/n=0.05$, unit signal, noise $\\sigma_\\xi=0.1$ and $\\gamma=20$: $R=0.0037$ at $\\lambda=0$, $0.0039$ at $\\lambda=1$, $0.0046$ at $\\lambda=4$.",
        "The many small directions already give $1/v\\approx20$. The leading eigenvalues are about $400$, so they are shrunk by 5 per cent, more than the noise in them deserves.",
        "A negative penalty cancels part of the implicit one: $R=0.0033$ at $\\lambda=-4$ (simulation with $n=400$, $p=8000$: $0.0033$ against $0.0037$ at zero). The matrix $\\frac1nXX^T+\\lambda I$ must stay positive definite with a margin. Otherwise the variance explodes as at $\\gamma=1$.",
        "For returns the signal is far weaker, so the optimum moves back to a positive penalty. With $\\sigma_\\xi=0.5$ in the same model it is about $13$ at $\\gamma=25$. The case is realistic for problems with strong signal, such as risk or volume forecasts on many proxies."
      ],
      "followUps": [
        "Is there a counterexample with $p\\lt n$? (Look at the bias and the variance at small $\\lambda$.)",
        "Does leave-one-out cross-validation detect a negative optimum? The shortcut formula still makes sense."
      ],
      "source": {
        "label": "Kobak, Lomond & Sanchez (2018); HMRT §6.2",
        "url": "https://arxiv.org/abs/1805.10939",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-ridge-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You regress on $p=60$ signals with the min-norm rule and let the window $n$ grow from 20 to 240. Signal variance is $0.5$, noise variance $1$, errors are independent.</p><ol><li>Sketch the risk against $n$ for independent signals. Where is it worst?</li><li>Now each signal follows an AR(1) process with coefficient $0.95$ (stationary variance $1$). Does the peak move, since the effective sample is smaller? Does the level change? Decide before computing.</li><li>Do both again for ridge with $\\lambda=\\frac pn\\cdot\\frac1{0.5}$.</li><li>Which of the two effects would you see in a backtest over window lengths, and how would you tell it from a change of regime?</li></ol>",
      "whyItMatters": "Window length is among the most tuned parameters of a strategy. Part of its effect is mechanical.",
      "hints": [
        "The formula for the conditional risk holds for every design, also for one with dependent rows.",
        "What is the rank of $X$ when the rows are autocorrelated?",
        "Persistent signals explore few directions in a short window. Which eigenvalues does that affect?"
      ],
      "keyPoints": [
        "The peak stays at $n=p$: the rank of $X$ is $\\min(n,p)$ with probability one, dependent or not. The smallest positive eigenvalue is near zero exactly there.",
        "The level changes a lot. Mean risk for independent signals (exact Gaussian means): $0.85$, $2.3$, $15$, $3.2$, $1.0$, $0.34$ at $n=20$, $40$, $65$, $80$, $120$, $240$. For persistent signals (1000 simulated samples): about $10$, $40$, $280$, $52$, $13$, $2.6$. The null risk is $0.5$.",
        "Slow signals leave many sample eigenvalues tiny, and $1/s_j$ is large. The effective sample determines the level, the rank determines the location.",
        "With ridge the peak disappears in both cases ($0.45$ falling to $0.19$, and $0.48$ falling to $0.32$). Test: repeat the backtest with simulated returns and the real signals. A hump that survives is mechanical."
      ],
      "followUps": [
        "Where is the peak if you add an intercept, or if five signals are linear combinations of the others?",
        "What happens when the errors are 12-month overlapping returns?"
      ],
      "source": {
        "label": "HMRT §2.3 (risk conditional on X)",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-ridge-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>In your stock panel the out-of-sample information coefficient of a tuned ridge rises steadily when you go from 20 to 2000 features built from the same 60 raw characteristics. Three explanations are possible: (A) the new features carry new, nonlinear information; (B) they are proxies that average out noise in the old ones; (C) they change the effective penalty, and the old fit was badly tuned.</p><p>Design a set of experiments that separates the three. For each experiment state what A, B and C predict, how you account for the dependence of stocks within a month, and what result would leave you undecided.</p>",
      "whyItMatters": "The three explanations have different consequences: buy more data, simplify the model, or fix the tuning.",
      "hints": [
        "Which experiment changes the spectrum of the features but not their information?",
        "Under B a regression on a few principal components should do as well. Under C there is a penalty for the small model that closes the gap.",
        "Work with the monthly series of differences in information coefficient between two models."
      ],
      "keyPoints": [
        "Re-tune the small model on the same grid extended in both directions, with separate penalties per theme. If the gap closes, C.",
        "Regress on the leading principal components of the 2000 features, number chosen in the training period. If the performance is kept, B, or A with a low-dimensional nonlinear part. Look at what the components load on.",
        "Replace each new feature by a noisy copy: a random linear combination of the 60 raw variables plus noise, matched in spectrum. B and C predict the same gain, A predicts none.",
        "Regress residuals of the small model on the new features orthogonalised to the old ones. Only A predicts a positive out-of-sample coefficient.",
        "Inference on monthly differences with a block bootstrap: a few hundred observations. State in advance the smallest difference that matters, and what is reported if the interval contains both zero and that value.",
        "Adding features also means trials. The design must fix the feature generator, not only the number."
      ],
      "followUps": [
        "How do trading costs change the ranking of the three explanations?",
        "Which experiment remains possible with only 60 months?"
      ],
      "source": {
        "label": "HMRT §5; KMZ §III",
        "url": "https://doi.org/10.1111/jofi.13298",
        "relation": "original"
      }
    },
    {
      "id": "hds-ridge-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Mean-variance portfolios are regressions, so they should show double descent.</p><ol><li>Let the returns of $p$ assets be independent $N(0,I)$ over $n$ days, and take the minimum-variance weights $\\hat w\\propto\\hat\\Sigma^+\\mathbf 1$ scaled to sum to one ($\\hat\\Sigma$ without demeaning). With $\\hat w^T\\hat w$ as out-of-sample variance, show that $p\\,\\hat w^T\\hat w\\to\\frac1{1-\\gamma}$ for $\\gamma\\lt1$ and find the limit for $\\gamma\\gt1$. The equal-weighted portfolio has the value $1$.</li><li>Which $\\gamma\\gt1$ is best? Compare with ridgeless regression.</li><li>What plays the role of the ridge penalty in portfolio construction? Give at least two answers.</li><li>Where does the analogy break: which part of regression risk has no counterpart in the minimum-variance problem?</li></ol>",
      "whyItMatters": "A risk model with fewer days than stocks is standard. The formula shows that a pseudoinverse is a poor but not absurd choice, and that the worst case is a window as long as the universe.",
      "hints": [
        "For a fixed vector $\\mathbf 1$ and isotropic data, $\\frac1p\\mathbf 1^T\\hat\\Sigma^{+k}\\mathbf 1\\approx\\frac1p\\sum_{s_j\\gt0}s_j^{-k}$.",
        "For $\\gamma\\lt1$, $\\int\\rho/x=\\frac1{1-\\gamma}$ and $\\int\\rho/x^2=\\frac1{(1-\\gamma)^3}$. For $\\gamma\\gt1$ use $\\frac1pXX^T$.",
        "Think of position limits, shrinkage of the covariance, factor models, and gross exposure."
      ],
      "keyPoints": [
        "$p\\,\\hat w^T\\hat w\\approx M_2/M_1^2$ with $M_k=\\frac1p\\sum_{s_j\\gt0}s_j^{-k}$. For $\\gamma\\lt1$ this is $\\frac{(1-\\gamma)^{-3}}{(1-\\gamma)^{-2}}$.",
        "For $\\gamma\\gt1$ the positive eigenvalues are $\\gamma t$ with $t$ from the MP law of ratio $1/\\gamma$. So $M_1=\\frac1{\\gamma(\\gamma-1)}$, $M_2=\\frac1{(\\gamma-1)^3}$, and the limit is $\\frac{\\gamma^2}{\\gamma-1}$. Simulation with $n=100$, 400 samples: $4.02$ at $\\gamma=2$ and $5.38$ at $\\gamma=4$, against $4$ and $5.33$.",
        "The minimum is at $\\gamma=2$ with value $4$: far worse than equal weights. As $\\gamma\\to\\infty$ it grows, because the pseudoinverse uses only $n$ directions, a vanishing part of the available diversification.",
        "Penalty: adding a multiple of the identity to the covariance, a limit on the sum of squared weights, shrinkage to a target, or a factor model with a floor on idiosyncratic variance.",
        "In the minimum-variance problem the objective needs no expected returns. All loss comes from the covariance, whereas regression adds noise in $X^Ty$. With expected returns included, that noise returns and dominates."
      ],
      "followUps": [
        "Repeat with one strong market factor. Which part of the result survives?",
        "For the maximum Sharpe ratio portfolio with noisy signals, which penalty follows from a prior on expected returns?"
      ],
      "source": {
        "label": "Lu, Yang & Zhang (2024) — Double Descent in Portfolio Optimization (abstract)",
        "url": "https://arxiv.org/abs/2411.18830",
        "relation": "original"
      }
    },
    {
      "id": "hds-ridge-q7",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Is explicit regularisation still needed when a model has far more parameters than observations?</p><p>One view: with a well-chosen penalty the risk is monotone, so double descent is only the trace of a mistake, and one should always tune the penalty. The other view: with many small directions the implicit penalty is enough or even too strong, and the search for $\\lambda$ is wasted effort. Take a position for (a) monthly market timing, (b) monthly cross-sectional stock selection with 300 signals, (c) a forecast of next-day volume with 2000 features. Say which quantity you would compute from the features, before looking at the target, to decide.</p>",
      "whyItMatters": "Modern software makes it easy to fit enormous models without a penalty. Whether that is reasonable depends on two numbers that can be estimated.",
      "hints": [
        "Compare the effective penalty of the features with the ideal one for the assumed signal strength.",
        "What is needed for the implicit penalty: $\\sum_{\\text{tail}}s_i$ large compared with $n\\max_{\\text{tail}}s_i$.",
        "Isotropic results and latent factor results point in opposite directions. Which one describes your features?"
      ],
      "keyPoints": [
        "The two views assume different things about $H$ and the position of the signal. Isotropic features with even signal: $\\lambda^\\ast=\\gamma/\\mathrm{SNR}\\gt0$ always. Signal on leading components: zero or negative can be optimal.",
        "Compute $1/v$ at $\\lambda=0$ from the eigenvalues and compare it with the ideal penalty from a prior guess of the signal strength. If it is smaller, an explicit penalty is needed.",
        "(a) Signal is so weak that the penalty must be large. No implicit penalty of realistic size suffices in mean squared error, though for the Sharpe ratio only the direction matters. (b) 300 signals and a few hundred effective months are near the peak: a penalty is essential. (c) Strong signal, many proxies: the choice matters little, and zero may be fine.",
        "An explicit penalty rarely costs much, while its absence can be ruinous near $p=n$. This asymmetry speaks for including zero in the grid, not for skipping the grid. The exception is a CV curve that is pure noise."
      ],
      "followUps": [
        "How does early stopping fit into the picture?",
        "Would your answer change if the model is refitted every month and trading costs depend on the stability of coefficients?"
      ],
      "source": {
        "label": "Nakkiran et al. (2020) against Kobak et al. (2018)",
        "url": "https://arxiv.org/abs/2003.01897",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Tune the penalty. Optimally regularised ridge has monotone risk in sample size and model size for isotropic features, so the peak is an artefact of missing regularisation.",
          "refs": [
            {
              "label": "Nakkiran, Venkat, Kakade & Ma (2020)",
              "url": "https://arxiv.org/abs/2003.01897"
            },
            {
              "label": "Dobriban & Wager (2015)",
              "url": "https://arxiv.org/abs/1507.03003"
            }
          ]
        },
        {
          "position": "The implicit penalty can be enough. For features with a few strong and many weak directions, interpolation is close to optimal, and the best explicit penalty can be zero or negative.",
          "refs": [
            {
              "label": "Kobak, Lomond & Sanchez (2018)",
              "url": "https://arxiv.org/abs/1805.10939"
            },
            {
              "label": "Bartlett, Long, Lugosi & Tsigler (2019)",
              "url": "https://arxiv.org/abs/1906.11300"
            },
            {
              "label": "Tsigler & Bartlett (2020)",
              "url": "https://arxiv.org/abs/2009.14286"
            }
          ]
        }
      ]
    },
    {
      "id": "hds-ridge-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>Nagel replaces market returns by a series with short-term <em>reversal</em> and finds that the random-feature forecast still puts positive weights on recent returns and loses money. He concludes that with $T=12$ the method imposes a pattern and does not learn one.</p><ol><li>Is the test fair? Which methods with 12 observations would pass it? Consider ordinary regression of returns on their own last value.</li><li>State what the test shows and what it does not show about the claim that performance rises with $P$.</li><li>Predict the outcome for $T=120$. Then compare with the numbers below.</li><li>Design a version of the test in which failure would count against overparameterised models in general and not only against one kernel.</li></ol>",
      "whyItMatters": "Tests with a reversed truth are cheap and persuasive. You should know exactly which hypothesis they reject.",
      "hints": [
        "Separate the class of methods from the kernel. What is the largest eigenvector of the kernel for persistent predictors?",
        "A method with a strong prior should lose when the prior is wrong. That is the price of its gain when the prior is right.",
        "For a general test, the feature set must be able to express the true relation strongly."
      ],
      "keyPoints": [
        "The kernel says that months close in time have similar expected returns. Reversal contradicts this. A method with this prior loses, whatever its number of parameters. So the test identifies the prior. It does not reject the theorem on tuned ridge.",
        "A simple regression on the lagged return is allowed to have a negative coefficient. In 12 simulated reversal samples with $T=12$ it had an information ratio of about $0.00$ without intercept and $-0.14$ with one (the intercept is a 12-month mean, that is, momentum). The random features had $-0.20$ and the volatility-timed momentum rule $-0.45$. So twelve months are too few for any of these methods to learn the reversal, and the fair comparison is how much each loses.",
        "For $T=120$ the random features with 3000 components had $-0.16$ on average over 8 of these samples: a longer window did not repair it. The lagged return is one of 15 inputs and hardly affects the similarity between months.",
        "A fair general test: inputs that contain the reversal variable with a suitable weight, several bandwidths, a penalty tuned in the training window, and truths drawn from the prior of the model as well as against it. Failure in the first case would count against the approach.",
        "The claim that performance rises with $P$ is a statement on convergence to the kernel method. It can hold for a method that is good or bad."
      ],
      "followUps": [
        "Which bandwidth would let the kernel see the reversal? What happens to the variance?",
        "How would you run the test in a cross-section of stocks, where short-term reversal is real?"
      ],
      "source": {
        "label": "Nagel (2025), section on simulated returns with reversals",
        "url": "https://www.nber.org/papers/w34104",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "hds-ridge-x1",
      "title": "Equally strong signals, no penalty",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "HMRT §5.2 (Theorem 4), equal-strength case",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      },
      "stem": "<p>There are $cn$ independent signals, $c\\gt1$, all of the same strength, with total signal $r^2$ and noise $\\sigma^2$. Min-norm least squares uses $\\gamma n$ of them, $\\gamma\\le c$, so the observed share is $\\kappa=\\gamma/c$. Write $\\mathrm{SNR}=r^2/\\sigma^2$ and use the limits of Theorem 4.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Show that $R=\\dfrac{(1-\\kappa)r^2+\\sigma^2}{1-\\gamma}-\\sigma^2$ for $\\gamma\\lt1$, and $R=r^2-\\dfrac{r^2}c+\\dfrac{(1-\\kappa)r^2+\\sigma^2}{\\gamma-1}$ for $\\gamma\\gt1$. Deduce that $R$ decreases on $(1,c]$.</p>",
          "hints": [
            "Let $A=(1-\\kappa)r^2+\\sigma^2$. In the first branch the missing signal is $A-\\sigma^2$."
          ],
          "solution": "<p>Let $A=(1-\\kappa)r^2+\\sigma^2$. For $\\gamma\\lt1$, $R=(A-\\sigma^2)+A\\frac\\gamma{1-\\gamma}=\\frac A{1-\\gamma}-\\sigma^2$.</p><p>For $\\gamma\\gt1$, $R=(1-\\kappa)r^2+\\kappa r^2-\\frac{\\kappa r^2}\\gamma+\\frac A{\\gamma-1}$, and $\\frac\\kappa\\gamma=\\frac1c$. On $(1,c]$, $A$ is positive and decreasing in $\\gamma$, and so is $\\frac1{\\gamma-1}$. The product of two positive decreasing functions decreases.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "First branch"
            },
            {
              "pts": 2,
              "item": "Second branch with $\\kappa/\\gamma=1/c$"
            },
            {
              "pts": 1,
              "item": "Monotonicity with reason"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Show that for $\\gamma\\lt1$ the risk is never below the null risk $r^2$, and that for $\\gamma\\gt1$ it is below $r^2$ exactly when $\\gamma\\gt\\frac12\\big(c+1+\\frac c{\\mathrm{SNR}}\\big)$. For which $\\mathrm{SNR}$ does such a $\\gamma\\le c$ exist?</p>",
          "hints": [
            "Divide by $r^2$ and use $\\kappa=\\gamma/c$.",
            "Insert $\\gamma=c$ for the last question."
          ],
          "solution": "<p>$\\gamma\\lt1$: $R\\lt r^2$ means $(1-\\frac\\gamma c)r^2+\\sigma^2\\lt(r^2+\\sigma^2)(1-\\gamma)$, that is $\\frac{r^2}c\\gt r^2+\\sigma^2$. This is false for $c\\ge1$.</p><p>$\\gamma\\gt1$: $R\\lt r^2$ means $\\frac A{\\gamma-1}\\lt\\frac{r^2}c$. Multiply by $\\frac{c(\\gamma-1)}{r^2}$: $c-\\gamma+\\frac c{\\mathrm{SNR}}\\lt\\gamma-1$, which is the claim. At $\\gamma=c$ the condition is $c\\gt\\frac12(c+1+\\frac c{\\mathrm{SNR}})$, that is $\\mathrm{SNR}\\gt\\frac c{c-1}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Case $\\gamma\\lt1$"
            },
            {
              "pts": 2,
              "item": "Threshold for the second case"
            },
            {
              "pts": 1,
              "item": "Condition $\\mathrm{SNR}\\gt\\frac c{c-1}$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>For $c=5$, $r^2=2$, $\\sigma^2=1$ compute the threshold and $R$ at $\\gamma=0.5$, $2$, $5$. How many signals should be used?</p>",
          "hints": [
            "Null risk is 2."
          ],
          "solution": "<p>Threshold: $\\frac12(5+1+2.5)=4.25$. $R(0.5)=\\frac{1.8+1}{0.5}-1=4.6$. $R(2)=2-0.4+\\frac{1.2+1}1=3.8$. $R(5)=1.6+\\frac14=1.85$. Use all signals or none: every choice below $\\gamma=4.25$ is worse than the forecast zero. (The exact Gaussian means for $n=100$ are $4.66$, $3.82$, $1.85$; a simulation with 1000 samples agreed to $0.002$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Threshold and the three values"
            },
            {
              "pts": 1,
              "item": "All or nothing"
            }
          ]
        }
      ],
      "takeaway": "Without a penalty and with equal strengths, a partial set of signals is the worst choice. The gain appears only when nearly everything relevant is included, and only for strong total signal."
    },
    {
      "id": "hds-ridge-x2",
      "title": "One penalty, many penalties, or dropping components",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "HMRT §2 (risk conditional on X)",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      },
      "stem": "<p>A design has $n=100$ and three sample eigenvalues $s=(4,\\,1,\\,0.25)$. The noise variance is $1$ and the true coefficients in the eigenbasis satisfy $b^2=(0.04,\\,0,\\,0.01)$. Let $t=\\sigma^2/n=0.01$. Features have population covariance $I$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Allow a separate penalty $\\lambda_j$ for each direction. Show that the best is $\\lambda_j=t/b_j^2$, and that the minimal contribution of direction $j$ is $\\dfrac{b_j^2\\,t}{s_jb_j^2+t}$.</p>",
          "hints": [
            "Minimise $\\frac{\\lambda^2b^2+ts}{(s+\\lambda)^2}$ in $\\lambda$."
          ],
          "solution": "<p>The derivative of $\\frac{\\lambda^2b^2+ts}{(s+\\lambda)^2}$ is $\\frac{2s(\\lambda b^2-t)}{(s+\\lambda)^3}$. It changes sign from minus to plus at $\\lambda=t/b^2$ (for $b=0$ take $\\lambda=\\infty$). There the numerator is $\\frac{t^2}{b^2}+ts=\\frac t{b^2}(t+sb^2)$ and the denominator $\\frac{(sb^2+t)^2}{b^4}$. The quotient is $\\frac{tb^2}{sb^2+t}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Derivative and minimiser"
            },
            {
              "pts": 1,
              "item": "Minimal value"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "<p>Compute the risk of (i) least squares, (ii) ridge with the common penalty $\\frac{\\sigma^2p}{n\\|b\\|^2}$, (iii) the ideal separate penalties, (iv) regression on the first component only. The best common penalty gives $0.0137$ (at $\\lambda=1.08$). Comment on the order.</p>",
          "hints": [
            "The common penalty is $0.6$.",
            "In (iv) the loss is $\\frac t{s_1}+b_2^2+b_3^2$."
          ],
          "solution": "<p>(i) $0.01(0.25+1+4)=0.0525$. (ii) $\\lambda=\\frac{0.03}{0.05}=0.6$: $\\frac{0.36\\cdot0.04+0.04}{4.6^2}+\\frac{0.01}{1.6^2}+\\frac{0.36\\cdot0.01+0.0025}{0.85^2}=0.0026+0.0039+0.0084=0.0149$. (iii) $\\frac{0.0004}{0.17}+0+\\frac{0.0001}{0.0125}=0.0024+0.0080=0.0104$. (iv) $0.0025+0+0.01=0.0125$.</p><p>Here dropping components beats every common ridge penalty, because the signal sits on the direction with the largest eigenvalue. Null risk is $0.05$, so least squares is worse than doing nothing.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "(i)"
            },
            {
              "pts": 2,
              "item": "(ii)"
            },
            {
              "pts": 1,
              "item": "(iii) and (iv)"
            },
            {
              "pts": 1,
              "item": "Reason for the order"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Show that among rules which either keep ($\\lambda_j=0$) or drop ($\\lambda_j=\\infty$) a direction, the ideal one keeps $j$ when its true $t$-ratio $\\theta_j=b_j\\sqrt{ns_j}/\\sigma$ exceeds $1$ in absolute value. In practice only $\\hat\\theta_j$ is known. Which threshold for $\\hat\\theta_j^2$ follows if $\\theta_j^2$ is replaced by an unbiased estimate? How does this compare with keeping only components with $|\\hat\\theta_j|\\gt2$?</p>",
          "hints": [
            "Compare $t/s_j$ with $b_j^2$.",
            "$\\hat\\theta_j$ has mean $\\theta_j$ and variance $1$."
          ],
          "solution": "<p>Keeping costs $t/s_j$, dropping costs $b_j^2$. Keep if $b_j^2\\gt\\frac{\\sigma^2}{ns_j}$, that is $\\theta_j^2\\gt1$. Since $\\mathbb E\\hat\\theta_j^2=\\theta_j^2+1$, the unbiased estimate is $\\hat\\theta_j^2-1$, and the rule becomes $\\hat\\theta_j^2\\gt2$, or $|\\hat\\theta_j|\\gt1.41$. This is the threshold of Mallows' $C_p$ and of AIC. The threshold $2$ controls false discoveries, not forecast error. It drops components that help on average. Neither rule accounts for the selection among many components, for which shrinkage is safer.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Condition $\\theta_j^2\\gt1$"
            },
            {
              "pts": 1,
              "item": "Threshold $2$ for $\\hat\\theta_j^2$"
            },
            {
              "pts": 1,
              "item": "Comparison with the significance threshold"
            }
          ]
        }
      ],
      "takeaway": "A common penalty is right when the coefficients have no relation to the eigenvalues. If the signal follows the leading components, dropping or separate penalties are better. The conditional risk formula decides each case by hand."
    },
    {
      "id": "hds-ridge-x3",
      "title": "When more history hurts",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "HMRT §2–3 (Gaussian finite-sample version)",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      },
      "stem": "<p>You use $p=60$ signals, isotropic Gaussian, with $\\sigma^2=1$ and $r^2=\\|\\beta\\|^2=0.05$ (population $R^2$ of $4.8\\%$). The estimator is min-norm least squares on the last $n$ months.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Use the exact Gaussian means to write the expected risk for $n\\lt p-1$ and $n\\gt p+1$. Evaluate at $n=12$, $48$, $120$, $240$ and compare with the null risk.</p>",
          "hints": [
            "Bias $r^2(1-\\frac np)$, variance $\\frac n{p-n-1}$ or $\\frac p{n-p-1}$."
          ],
          "solution": "<p>$n\\lt59$: $\\mathbb E R=0.05(1-\\frac n{60})+\\frac n{59-n}$. $n\\gt61$: $\\mathbb E R=\\frac{60}{n-61}$. Values: $0.040+0.255=0.295$; $0.010+4.364=4.374$; $1.017$; $0.335$. All are far above $0.05$. (Simulation with 3000 samples at $n=48$ and $120$: $4.36\\pm0.01$ and $1.017\\pm0.001$.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Two formulas"
            },
            {
              "pts": 1,
              "item": "Values and comparison"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Show that for $\\mathrm{SNR}\\le1$ the expected risk increases with $n$ on the whole range $0\\le n\\lt p-1$. Interpret.</p>",
          "hints": [
            "Differentiate, treating $n$ as continuous. $\\frac d{dn}\\frac n{p-1-n}=\\frac{p-1}{(p-1-n)^2}$."
          ],
          "solution": "<p>$\\frac{d}{dn}\\mathbb E R=-\\frac{r^2}p+\\sigma^2\\frac{p-1}{(p-1-n)^2}\\ge-\\frac{r^2}p+\\frac{\\sigma^2}{p-1}\\gt0$ if $r^2\\le\\sigma^2$. Every additional month reveals a share $\\frac1p$ of the signal and lets the exact fit carry more noise. With weak signal the second effect wins from the first month on. The rule wastes information: the data are more informative, but min-norm regression must fit them exactly.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Derivative and bound"
            },
            {
              "pts": 1,
              "item": "Interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>How long must the window be to beat the forecast zero?</p>",
          "hints": [
            "Only the branch $n\\gt p+1$ can do it, by (b)."
          ],
          "solution": "<p>$\\frac{\\sigma^2p}{n-p-1}\\lt r^2$ means $n\\gt p+1+\\frac p{\\mathrm{SNR}}=61+1200=1261$ months, over a century.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Condition on n"
            },
            {
              "pts": 1,
              "item": "$1261$ months"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "<p>A trader uses only the direction of $\\hat\\beta$ and scales it by the ideal constant $a$ that minimises the mean squared error (averages over the design, $n\\lt p-1$). Show that the explained variance is $r^2\\,\\frac np\\cdot\\frac{\\mathrm{SNR}}{\\mathrm{SNR}+\\frac p{p-n-1}}$. For very small SNR, which $n$ maximises it? What does this say about min-norm regression as a trading rule?</p>",
          "hints": [
            "$\\mathbb E\\,\\beta^T\\hat\\beta=r^2\\frac np$ and $\\mathbb E\\|\\hat\\beta\\|^2=r^2\\frac np+\\sigma^2\\frac n{p-n-1}$.",
            "Maximise $n(p-1-n)$."
          ],
          "solution": "<p>The risk of $a\\hat\\beta$ is $r^2-2aC+a^2M$ with $C=r^2\\frac np$ and $M=r^2\\frac np+\\sigma^2\\frac n{p-n-1}$. The best $a=C/M$ explains $C^2/M=C\\cdot\\frac CM$ and $\\frac CM=\\frac{r^2/p}{r^2/p+\\sigma^2/(p-n-1)}$. This is the claim.</p><p>For small SNR the expression is about $r^2\\,\\mathrm{SNR}\\,\\frac{n(p-n-1)}{p^2}$, largest at $n=\\frac{p-1}2$, here about 30 months. So the exact fit makes best use of a window half as long as the number of signals. Beyond that, more data make even the direction worse. A tuned ridge has no such limit. If a window of half the number of signals looks optimal in a backtest, suspect the estimator, not the market.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Optimal scale and explained variance"
            },
            {
              "pts": 1,
              "item": "$n=\\frac{p-1}2$"
            },
            {
              "pts": 1,
              "item": "Interpretation"
            }
          ]
        }
      ],
      "takeaway": "For an unpenalised rule the best window follows from p, not from the market. Weak signals make every month beyond p/2 harmful until n passes p by far."
    },
    {
      "id": "hds-ridge-x4",
      "title": "Training error times test error",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "HMRT §6.1, 7.1",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      },
      "stem": "<p>Isotropic model, $\\beta$ random with covariance $\\frac{r^2}pI$ and independent of everything else, ridge with the ideal penalty $\\lambda=\\lambda^\\ast=\\frac{\\sigma^2p}{nr^2}$. Let $Q=(\\frac1nXX^T+\\lambda I)^{-1}$, of size $n\\times n$, and $v_n=\\frac1n\\operatorname{tr}Q$. The training error is $\\mathrm{err}=\\frac1n\\|y-X\\hat\\beta_\\lambda\\|^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "<p>Show that $\\operatorname{Cov}(y\\mid X)=\\frac{r^2n}pQ^{-1}$ at $\\lambda=\\lambda^\\ast$, and deduce the exact formula $\\mathbb E[\\mathrm{err}\\mid X]=\\lambda^\\ast\\sigma^2v_n$.</p>",
          "hints": [
            "$y-X\\hat\\beta_\\lambda=\\lambda Qy$.",
            "$XX^T=n(Q^{-1}-\\lambda I)$."
          ],
          "solution": "<p>$\\operatorname{Cov}(y\\mid X)=\\frac{r^2}pXX^T+\\sigma^2I=\\frac{r^2n}p(Q^{-1}-\\lambda I)+\\sigma^2I$. At $\\lambda^\\ast$, $\\frac{r^2n}p\\lambda^\\ast=\\sigma^2$, and the last two terms cancel.</p><p>The residual is $(I-S_\\lambda)y=\\lambda Qy$. So $\\mathbb E[\\mathrm{err}\\mid X]=\\frac{\\lambda^2}n\\operatorname{tr}\\big[Q\\operatorname{Cov}(y\\mid X)Q\\big]=\\frac{\\lambda^2}n\\cdot\\frac{r^2n}p\\operatorname{tr}Q=\\lambda^\\ast\\sigma^2v_n$, using $\\frac{\\lambda^\\ast r^2n}p=\\sigma^2$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Covariance of y"
            },
            {
              "pts": 1,
              "item": "Residual $\\lambda Qy$"
            },
            {
              "pts": 2,
              "item": "Trace"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Let $T=\\sigma^2+\\mathcal R(\\lambda^\\ast)$ be the limiting test error. Use $\\mathcal R(\\lambda^\\ast)=\\sigma^2\\gamma h$ and the quadratic equation $\\gamma\\lambda h^2+(1-\\gamma+\\lambda)h=1$ to show that in the limit</p>$$\\mathrm{err}\\cdot T=\\sigma^4.$$",
          "hints": [
            "The nonzero eigenvalues of $\\hat\\Sigma$ and $\\frac1nXX^T$ agree, so $\\lambda v=1-\\gamma+\\gamma\\lambda h$."
          ],
          "solution": "<p>Counting zero eigenvalues, $\\lambda v_n=1-\\frac pn+\\frac pn\\cdot\\frac\\lambda p\\operatorname{tr}(\\hat\\Sigma+\\lambda)^{-1}\\to1-\\gamma+\\gamma\\lambda h$. Then $\\frac{\\mathrm{err}\\cdot T}{\\sigma^4}=(1-\\gamma+\\gamma\\lambda h)(1+\\gamma h)=1-\\gamma+\\gamma\\big[\\lambda h+(1-\\gamma)h+\\gamma\\lambda h^2\\big]=1-\\gamma+\\gamma=1$ by the quadratic equation.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$\\lambda v=1-\\gamma+\\gamma\\lambda h$"
            },
            {
              "pts": 2,
              "item": "Expansion and use of the equation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>For $\\gamma=1$, $r^2=5$, $\\sigma^2=1$ compute both errors. How can one estimate $\\sigma^2$ from a ridge regression tuned by cross-validation? Name one condition under which the estimate fails.</p>",
          "hints": [
            "$h=1.791$ at $\\lambda^\\ast=0.2$."
          ],
          "solution": "<p>$T=1+1.791=2.791$ and $\\mathrm{err}=\\frac1{2.791}=0.358$. (Simulation with $n=200$, 400 samples: $2.81$ and $0.359$, product $1.007$.) The identity is not in HMRT; it is this problem's own. So $\\hat\\sigma^2=\\sqrt{\\mathrm{err}\\cdot\\mathrm{CV}}$ at the chosen penalty: the noise level is the geometric mean of training and test error. It fails if the penalty is far from optimal, if the signal is not spread evenly, or if errors are dependent, so that CV underestimates the test error.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Two values"
            },
            {
              "pts": 1,
              "item": "Geometric mean estimate"
            },
            {
              "pts": 1,
              "item": "A valid failure condition"
            }
          ]
        }
      ],
      "takeaway": "At the ideal penalty the training error is as much too small as the test error is too large. The true noise level is their geometric mean."
    },
    {
      "id": "hds-ridge-x5",
      "title": "Leaving out observations of an interpolator",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "HMRT §7.1–7.2",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      },
      "stem": "<p>Three observations have the kernel matrix (for example $K=XX^T$ with $p\\gt3$) and responses</p>$$K=\\begin{pmatrix}2&1&0\\\\1&2&1\\\\0&1&2\\end{pmatrix},\\qquad y=\\begin{pmatrix}1\\\\2\\\\0\\end{pmatrix},\\qquad K^{-1}=\\frac14\\begin{pmatrix}3&-2&1\\\\-2&4&-2\\\\1&-2&3\\end{pmatrix}.$$<p>The min-norm (ridgeless kernel) forecast at a point with similarities $k$ to the training points is $k^TK^{-1}y$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Compute the three leave-one-out errors with the shortcut. Confirm the first by a direct calculation without observation 1.</p>",
          "hints": [
            "$e_i=[K^{-1}y]_i/[K^{-1}]_{ii}$."
          ],
          "solution": "<p>$K^{-1}y=\\frac14(-1,\\,6,\\,-3)$. So $e=(-\\frac13,\\,\\frac32,\\,-1)$. Directly: without observation 1 the matrix is $\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$ with inverse $\\frac13\\begin{pmatrix}2&-1\\\\-1&2\\end{pmatrix}$, the responses $(2,0)$, and $K^{-1}y=(\\frac43,-\\frac23)$. The similarities of point 1 are $(1,0)$, so the forecast is $\\frac43$ and the error $1-\\frac43=-\\frac13$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three errors"
            },
            {
              "pts": 1,
              "item": "Direct check"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "<p>Let $B$ be a block of indices. Prove that the errors on $B$, when the whole block is left out, are $e_B=\\big([K^{-1}]_{BB}\\big)^{-1}[K^{-1}y]_B$. Apply it to $B=\\{1,2\\}$ and check directly.</p>",
          "hints": [
            "Write $K$ and $\\alpha=K^{-1}y$ in blocks $B$ and $C$ (the rest).",
            "The Schur complement: $[K^{-1}]_{BB}^{-1}=K_{BB}-K_{BC}K_{CC}^{-1}K_{CB}$."
          ],
          "solution": "<p>Let $\\alpha=K^{-1}y$. The rows $C$ of $K\\alpha=y$ give $K_{CB}\\alpha_B+K_{CC}\\alpha_C=y_C$, so $\\alpha_C=K_{CC}^{-1}(y_C-K_{CB}\\alpha_B)$. Insert it in the rows $B$: $y_B=K_{BB}\\alpha_B+K_{BC}K_{CC}^{-1}y_C-K_{BC}K_{CC}^{-1}K_{CB}\\alpha_B$. The forecast of $B$ from $C$ is $K_{BC}K_{CC}^{-1}y_C$. Hence $e_B=(K_{BB}-K_{BC}K_{CC}^{-1}K_{CB})\\alpha_B$, and the matrix is the inverse of $[K^{-1}]_{BB}$.</p><p>For $B=\\{1,2\\}$: $[K^{-1}]_{BB}=\\frac14\\begin{pmatrix}3&-2\\\\-2&4\\end{pmatrix}$, with inverse $\\begin{pmatrix}2&1\\\\1&\\frac32\\end{pmatrix}$. Multiply by $\\frac14(-1,6)$: $e_B=(1,2)$. Directly: only observation 3 remains, with $y_3=0$, so both forecasts are $0$ and the errors are $1$ and $2$.</p>",
          "rubric": [
            {
              "pts": 3,
              "item": "Proof"
            },
            {
              "pts": 2,
              "item": "Application and check"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Labels are 3-month returns observed monthly. Which blocks would you leave out, and which observations must be removed in addition? Explain why ordinary leave-one-out favours too small a penalty here, and why the block formula makes the correct version cheap.</p>",
          "hints": [
            "Labels of neighbouring months share two of three months."
          ],
          "solution": "<p>The labels of months $i$ and $i+1$ share two monthly returns, those of $i$ and $i+2$ share one. To judge observation $i$, leave out $i-2,\\dots,i+2$ and look at the error of $i$ alone. In ordinary leave-one-out the neighbours contain part of the noise of $i$. A flexible fit that follows its neighbours is rewarded for reproducing this noise, so small penalties look good. With the formula, for each $i$ one solves a $5\\times5$ system built from $(K+n\\lambda I)^{-1}$, which has been computed once. (The formula holds for $K+n\\lambda I$ in place of $K$ by the same proof.) If features are persistent as well, a longer gap may be needed.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Block with two neighbours on each side, error of the centre only"
            },
            {
              "pts": 1,
              "item": "Direction of the bias with reason"
            },
            {
              "pts": 1,
              "item": "Cost argument"
            }
          ]
        }
      ],
      "takeaway": "The leave-one-out shortcut is a statement about blocks of an inverse matrix. In block form it gives purged cross-validation at almost no cost."
    },
    {
      "id": "hds-ridge-x6",
      "title": "A weak signal family",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "HMRT §5–6 and the marginal feature rule of the lesson",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "motivated by"
      },
      "stem": "<p>Your library has $300$ independent signals of equal strength, with total signal variance $0.3$, and $n=300$ observations. A vendor offers $150$ further independent signals, each with $30\\%$ of the strength of yours. The remaining noise variance is $1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>With one common, tuned penalty the explained variance $U$ solves $U^2-(s+e)U+eK=0$ (smaller root), where $s$ is the total variance of $y$, $K$ the observed signal and $e=K/\\gamma$. Compute $U$ before and after the purchase. Does the family help?</p>",
          "hints": [
            "The vendor's total signal is $150\\cdot0.3\\cdot0.001=0.045$. So $s=1.345$ in both cases.",
            "After: $K=0.345$, $\\gamma=1.5$."
          ],
          "solution": "<p>Before: $e=0.3$, $U=\\frac12\\big(1.645-\\sqrt{1.645^2-0.36}\\big)=0.0567$. After: $e=0.23$, $U=\\frac12\\big(1.575-\\sqrt{1.575^2-0.3174}\\big)=0.0521$. The explained variance falls by $0.0046$, although true information was added. (A simulation with 300 samples gave $0.0042$ with standard error $0.0003$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$s$, $K$, $e$ in both cases"
            },
            {
              "pts": 2,
              "item": "Two values"
            },
            {
              "pts": 1,
              "item": "Conclusion"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Which strength ratio would the family need? Compute the threshold $\\frac\\varrho{1+\\varrho}$ from the state before the purchase. Why does the exact calculation in (a) not contradict the word “marginal”?</p>",
          "hints": [
            "$\\varrho=1-U/K$."
          ],
          "solution": "<p>$\\varrho=1-\\frac{0.0567}{0.3}=0.811$ and the threshold is $\\frac{0.811}{1.811}=0.448$. The offered ratio $0.3$ is below. The rule is about a small addition. For a large one the average strength falls along the way, so a family just below the threshold can become useful once much of it is included. At a ratio of $0.3$ the exact calculation still shows a loss.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$\\varrho$ and threshold"
            },
            {
              "pts": 2,
              "item": "Local versus finite addition"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Prove that with two penalties, ideal for the two families, the expected test error (averaged over Gaussian priors of the coefficients) cannot increase by adding the family. State which knowledge this requires.</p>",
          "hints": [
            "What is the ridge estimator with the ideal penalties, from a Bayesian point of view?",
            "A conditional mean minimises the squared error among all functions of the data."
          ],
          "solution": "<p>Let the coefficients of family $g$ be independent $N(0,\\tau_g^2)$ and the noise $N(0,\\sigma^2)$. Ridge with penalties $\\sigma^2/(n\\tau_g^2)$ is the posterior mean, so its forecast is $\\mathbb E[y_0\\mid\\text{data},x_0]$ with data including both families. A conditional mean minimises the mean squared error over all functions of the conditioning variables. The forecast that uses only the first family is such a function. Hence its error is at least as large.</p><p>Required: the variances $\\tau_g^2$, or at least their ratio, and the noise variance. If the ratio is misjudged badly, the guarantee is lost. In a simulation with ideal penalties this family gained $0.003$, where the common penalty lost $0.004$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Posterior mean"
            },
            {
              "pts": 1,
              "item": "Optimality argument"
            },
            {
              "pts": 1,
              "item": "Knowledge needed"
            }
          ]
        }
      ],
      "takeaway": "Information cannot hurt an estimator that knows how strong it is. It hurts one that treats weak and strong signals alike."
    },
    {
      "id": "hds-ridge-x7",
      "title": "Sharpe ratio, correlation and scale",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "KMZ §II (moments of the timing strategy)",
        "url": "https://doi.org/10.1111/jofi.13298",
        "relation": "motivated by"
      },
      "stem": "<p>Given the training data, the forecast $\\hat\\pi$ and the return $R$ are jointly Gaussian with mean zero and correlation $\\rho$ (a simplification that ignores the market premium). The strategy earns $\\hat\\pi R$ per month.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Show that $\\mathbb E[\\hat\\pi R]/\\sqrt{\\mathbb E[(\\hat\\pi R)^2]}=\\frac\\rho{\\sqrt{1+2\\rho^2}}$ and that the usual Sharpe ratio (standard deviation in the denominator) is $\\frac\\rho{\\sqrt{1+\\rho^2}}$. What is the largest possible value of each?</p>",
          "hints": [
            "$\\mathbb E[A^2B^2]=\\mathbb E A^2\\,\\mathbb E B^2+2(\\mathbb E AB)^2$ for jointly Gaussian variables with mean zero."
          ],
          "solution": "<p>Let the standard deviations be $a$ and $b$. The mean is $\\rho ab$ and the second moment $a^2b^2(1+2\\rho^2)$. The first ratio follows, and $a,b$ cancel. The variance is $a^2b^2(1+2\\rho^2-\\rho^2)$, which gives the second. For $\\rho=1$ they are $\\frac1{\\sqrt3}=0.577$ and $\\frac1{\\sqrt2}=0.707$ per month: even a perfect forecast has a finite Sharpe ratio, since the size of the return varies.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "First ratio"
            },
            {
              "pts": 1,
              "item": "Second ratio"
            },
            {
              "pts": 1,
              "item": "Bounds"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Isotropic, correctly specified, ridgeless, $c=P/T\\gt1$, noise variance $1$, signal variance $b$. The limits are $\\mathbb E[\\hat\\pi R]=\\frac bc$ and $\\mathbb E[\\hat\\pi^2]=\\frac bc+\\frac1{c-1}$. When is the out-of-sample $R^2$ positive? Compute $R^2$ and the monthly and annualised ratio of (a) for $b=0.2$, $c=10$.</p>",
          "hints": [
            "$R^2=\\frac{2\\mathbb E[\\hat\\pi R]-\\mathbb E[\\hat\\pi^2]}{\\mathbb E R^2}$ with $\\mathbb E R^2=1+b$."
          ],
          "solution": "<p>$R^2\\gt0$ iff $\\frac bc\\gt\\frac1{c-1}$, that is $b\\gt\\frac c{c-1}$: only for a signal stronger than the noise. For $b=0.2$, $c=10$: $R^2=\\frac{0.04-0.1311}{1.2}=-0.076$. $\\rho^2=\\frac{0.02^2}{0.1311\\cdot1.2}=0.00254$, the ratio is $0.0503$ a month and $0.174$ a year. Negative $R^2$, positive Sharpe ratio.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Condition"
            },
            {
              "pts": 2,
              "item": "Three values"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>The ideal ridge gives $0.181$ a year in the same setting. Explain why the penalty hardly matters for the Sharpe ratio when $c$ is large, although it changes $R^2$ from $-0.076$ to $+0.003$.</p>",
          "hints": [
            "What happens to $\\frac1PXX^T$ as $P/T\\to\\infty$ for isotropic features?"
          ],
          "solution": "<p>In dual form the forecast is $\\frac1Tx^TX^T(\\frac1TXX^T+zI)^{-1}y$. For isotropic features $\\frac1TXX^T=c\\cdot\\frac1PXX^T\\approx cI$ when $c$ is large. So the forecast is about $\\frac1{c+z}\\cdot\\frac1Tx^TX^Ty$ for every $z$: the penalty changes only the scale. The Sharpe ratio ignores scale, $R^2$ does not. The statement fails when the features are strongly correlated, since then $XX^T$ is not close to a multiple of the identity.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Dual form and near identity"
            },
            {
              "pts": 1,
              "item": "Scale and the exception"
            }
          ]
        }
      ],
      "takeaway": "The Sharpe ratio measures the direction of the coefficient vector, R² measures direction and scale. Far beyond c = 1 the penalty is mostly a matter of scale."
    }
  ],
  "projects": [
    {
      "id": "hds-ridge-r1",
      "title": "Replicate the complexity curve of Kelly, Malamud & Zhou (2024) and Nagel's diagnosis",
      "level": "replication",
      "hours": "10–14",
      "paper": {
        "label": "Kelly, Malamud & Zhou (2024) — The Virtue of Complexity in Return Prediction, Journal of Finance 79(1)",
        "url": "https://doi.org/10.1111/jofi.13298"
      },
      "goal": "Rebuild the main experiment of the paper for T = 12 with public data: random Fourier features of 15 predictors, ridge with several penalties, performance against the number of features. Then apply Nagel's tests: weights on past returns, comparison with volatility-timed momentum, placebo predictors, simulated reversals. The aim is a judgement of your own on what the curve shows. An AI assistant can write the code. You explain each step and each deviation from the published numbers.",
      "data": "Monthly predictor file on Amit Goyal's web page (updated Welch-Goyal data) and the market excess return from Kenneth French's data library. Both are free. The paper uses the CRSP value-weighted index, so levels differ.",
      "steps": [
        "Build the 15 predictors (14 of Welch and Goyal plus the lagged market return). Scale predictors by their expanding standard deviation (at least 36 months) and returns by trailing 12-month volatility. Check that no scaling uses future data.",
        "Generate features sin and cos of 2ω'G with ω standard normal, P from 2 to 12 000. In each 12-month window standardise by the window's standard deviation and solve ridge in its dual form. No intercept.",
        "For z = 0.001, 1, 1000 record Sharpe ratio, information ratio against the market with its t-value, and out-of-sample R², averaged over at least 8 draws of ω, and at least 50 draws for P up to 120, where single draws are noisy. Use forecasts from late 1930 to December 2020.",
        "Average the forecasts over draws first and compute the same statistics. Compare the two curves.",
        "Write the forecast as weights on the 12 training returns. Plot the average weights by lag. Relate the sum of weights to the recent volatility of the predictors.",
        "Repeat with raw returns as target. Build momentum with weights 12, 11, …, 1 divided by the average variance of the predictors in the window, and regress the random-feature strategy on the market and this rule.",
        "Placebos, at least 6 runs each: predictors simulated as autoregressions with the original innovations times random signs, autoregressions with constant-variance noise, and returns to which MA(2) reversals are added.",
        "Split the sample in halves. Write one page: which claims of the paper and of the critics do your numbers support, and what would change your mind?"
      ],
      "deliverables": [
        "Code with a test that no input uses future data.",
        "Table and figure: performance against P for three penalties, statistics averaged and forecasts averaged.",
        "Figure: average weights by lag. Table: random features against the simple rule.",
        "Placebo table.",
        "The one-page judgement."
      ],
      "acceptance": [
        "The curve has the published shape: near zero at small P, R² below −10 at P = 12 with z = 0.001, highest at P = 12 000. In a check run (200 draws for P up to 120, 8 above) the Sharpe ratio rose from 0.01 to 0.37 at z = 0.001 and from 0.03 to 0.38 at z = 1000 (paper: 0.47 at the largest P). Tolerance 0.05 around the check run.",
        "Information ratio at P = 12 000 between 0.17 and 0.28, t-value about 2 (check run 0.22 to 0.23 and 2.0 to 2.1; paper 0.31 and 2.9). The report lists the differences in data that may explain the gap.",
        "With forecasts averaged first over at least 50 draws, the Sharpe ratio at z = 1000 stays between 0.27 and 0.42 for all P (check run 0.31 to 0.38; with only 8 draws it fell to 0.2 at small P).",
        "Average weights fall with the lag: about 0.07 at one month and below 0.01 at twelve.",
        "Raw returns: information ratio 0.23 to 0.27 for random features (z = 0.001 and 1000) and 0.38 for the simple rule. Given the market and the rule, the t-value of the random features is below 2 (check run 0.6).",
        "Placebos: sign-flipped predictors keep a clearly positive information ratio (check run 0.16 over 12 runs), constant-variance noise gives none (−0.02 with standard deviation 0.08 between runs), reversals a negative one (−0.20).",
        "The judgement separates the theorem from the experiment and reports the two halves of the sample (0.40 and 0.04 in the check run on raw returns)."
      ],
      "extensions": [
        "Bandwidths 0.5 and 1: does the kernel begin to use the content of the predictors? What happens to the variance?",
        "Add an intercept, as Kilic does for exchange rates.",
        "Apply the four tests of the lesson to a cross-sectional model of your own."
      ]
    }
  ]
});
