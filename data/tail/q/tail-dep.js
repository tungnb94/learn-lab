LAB.extend("tail-dep", {
  "questions": [
    {
      "id": "tail-dep-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The Gaussian copula has $\\lambda=0$, but how fast does $\\lambda(p)$ go to zero? The rate decides what you see at $1\\%$ and $0.1\\%$.</p><ol><li>For a standard normal pair with $0\\lt\\rho\\lt1$ find the point of the set $\\{x_1\\ge x,\\,x_2\\ge x\\}$ where the joint density is largest, and the exponent of the density there.</li><li>Conclude that $\\log\\Pr(X_1\\gt x,X_2\\gt x)\\sim-\\frac{x^2}{1+\\rho}$ and hence $\\frac{\\log\\lambda(p)}{\\log p}\\to\\frac{1-\\rho}{1+\\rho}$.</li><li>Compare the limit with values at $p=1\\%$ and $0.01\\%$ (compute them). Which way is the error?</li><li>Propose a measure of joint tails for pairs with $\\lambda=0$, and say how you would estimate it.</li></ol>",
      "whyItMatters": "Two pairs can both have zero tail dependence and very different joint risk at every level that matters. A classification into zero and positive throws this away.",
      "hints": [
        "Minimise $x_1^2-2\\rho x_1x_2+x_2^2$ over the quadrant. By symmetry look at the corner first, then check the gradient there.",
        "$\\log p\\sim-x^2/2$ for $p=\\bar\\Phi(x)$.",
        "For part 4 look at the smaller of the two losses after both have been put on a common scale, for example $-1/\\log(\\text{rank}/(n+1))$. Its tail index carries the rate."
      ],
      "keyPoints": [
        "The quadratic form is smallest at the corner $(x,x)$: it equals $2x^2(1-\\rho)$, and dividing by $2(1-\\rho^2)$ gives the exponent $x^2/(1+\\rho)$. For $\\rho\\gt0$ both partial derivatives are positive at the corner, so moving into the quadrant lowers the density.",
        "The integral over the quadrant has the same exponential order, with polynomial factors. So $\\log\\Pr(\\text{both})\\sim-x^2/(1+\\rho)\\sim\\frac{2}{1+\\rho}\\log p$ and $\\log\\lambda(p)/\\log p\\to\\frac2{1+\\rho}-1=\\frac{1-\\rho}{1+\\rho}$.",
        "For $\\rho=0.5$ the limit is $1/3$. Computed ratios: $0.444$ at $1\\%$, $0.422$ at $0.1\\%$, $0.408$ at $0.01\\%$. The polynomial factors make $\\lambda(p)$ smaller than $p^{1/3}$, and the ratio converges very slowly.",
        "The exponent $\\eta=(1+\\rho)/2$ in $\\Pr(\\text{both})\\approx p^{1/\\eta}$ is a usable measure: $\\eta=\\frac12$ for independent losses, $\\eta=1$ when $\\lambda\\gt0$. Transform both losses to a unit Pareto or Fréchet scale; the minimum has tail index $1/\\eta$, which a Hill estimator can estimate, with all the usual reservations about threshold and clustering."
      ],
      "followUps": [
        "What is $\\eta$ for a t copula, and why does it not distinguish between different values of $\\lambda$?",
        "Compute the ratio $\\log\\hat\\lambda(p)/\\log p$ for standardised gains and losses of industries and compare it with the Gaussian path."
      ],
      "source": {
        "label": "Motivated by Embrechts, Lindskog & McNeil, Example 3.4",
        "url": "https://people.math.ethz.ch/~embrecht/ftp/copchapter.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-dep-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Correlation and tail dependence measure different things. Show how different.</p><ol><li>Construct a pair of losses with standard normal margins, $\\lambda=1$ and correlation below $0.1$. Compute the correlation.</li><li>Give a pair with correlation above $0.99$ and $\\lambda=0$.</li><li>Someone objects that your first pair is artificial. Describe two equity positions that behave like it, and say what the pairwise correlation in a risk model would do with them.</li><li>Can a pair with $\\lambda=1$ have a correlation of exactly $-0.5$ with normal margins? Give the idea, not every detail.</li></ol>",
      "whyItMatters": "If you can build the extremes you will not infer one number from the other.",
      "hints": [
        "Work with uniforms. Make them equal on the set where they exceed $1-p$, and independent below it.",
        "With $q=\\Phi^{-1}(1-p)$ you need $\\mathbb E[Z^2;Z\\gt q]=p+q\\varphi_N(q)$ and $\\mathbb E[Z;Z\\le q]=-\\varphi_N(q)$.",
        "For part 4 replace the independent lower part by something with negative dependence. What is the most negative correlation it can contribute?"
      ],
      "keyPoints": [
        "Let $U$ be uniform. If $U\\gt0.99$ set $V=U$, otherwise draw $V$ uniformly from $(0,0.99)$ independently. $V$ is uniform. For $p\\le1\\%$ the exceedances coincide, so $\\lambda=1$. With normal margins the covariance is $\\mathbb E[Z^2;Z\\gt q]+\\frac{(\\mathbb E[Z;Z\\le q])^2}{0.99}$ with $q=2.326$, that is $0.0720+0.0007=0.073$.",
        "The Gaussian copula with any $\\rho$ between $0.99$ and $1$ has $\\lambda=0$.",
        "Two strategies with unrelated daily noise and one shared exit: crowded shorts in different sectors held by the same type of investor, or two merger positions that both break when financing stops. A covariance model sees a correlation near $0.07$ and calls them diversifying.",
        "Yes. Make the lower part countermonotone: with an upper set of $1\\%$ the correlation is then $-0.85$ (numerical integration). By mixing the countermonotone and the independent lower part one reaches every value between, including $-0.5$, and $\\lambda$ stays $1$ because the upper set is untouched."
      ],
      "followUps": [
        "How large must a sample be before the first pair is told apart from an independent one with high probability?",
        "Repeat part 1 with $t_4$ margins scaled to variance one. Is the correlation larger or smaller?"
      ],
      "source": {
        "label": "Motivated by Embrechts, McNeil & Straumann, §5",
        "url": "https://people.math.ethz.ch/~embrecht/ftp/pitfalls.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-dep-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A pitch for a new hedge fund allocation contains this slide: “On all days our long-short book has correlation $0.10$ with the market. On the $5\\%$ of days with the largest absolute market moves it is $0.35$, and on days with high volatility $0.30$. <strong>Conclusion:</strong> the book's market exposure rises in crises, so we add a dynamic hedge that doubles the short futures position when volatility is high.”</p><ol><li>Which part of the evidence is expected with a constant exposure? Give numbers, using a variance ratio of $10$ for the largest $5\\%$ of moves.</li><li>Which calculation on the same data would support or refute the conclusion?</li><li>Suppose exposure is in fact constant. What does the dynamic hedge do to the book?</li><li>Name one finding that would justify a higher hedge in volatile periods.</li></ol>",
      "whyItMatters": "The variance effect is easy to state and is still missed whenever a correlation is conditioned on a turbulent sample.",
      "hints": [
        "Use the odds form: $\\rho_A^2/(1-\\rho_A^2)$ is the full-sample odds times the variance ratio.",
        "What stays constant under selection on the market return?",
        "For part 3 write the hedged return with a position $-h$ that is wrong by $\\Delta$."
      ],
      "keyPoints": [
        "Odds at $\\rho=0.10$: $0.0101$. Times $10$: $0.101$, so $\\rho_A=\\sqrt{0.101/1.101}=0.30$. A constant exposure explains almost all of the $0.35$.",
        "The right comparison is the slope of the book's return on the market on the selected days against other days, with a block-bootstrap interval, together with the residual variance. With $5\\%$ of the days the interval will be wide.",
        "The hedge adds a short market position of size $\\Delta$ exactly when market variance is highest. The added variance is $\\Delta^2\\operatorname{Var}(m\\mid A)$ if the old hedge was right, so the book takes more risk in crises, plus trading costs.",
        "A slope that rises on high-volatility days by more than its error, or for a known reason: short options in the book, longs with rising leverage, or a book whose short side is covered in stress. A rise in residual correlation with another factor would call for a hedge of that factor."
      ],
      "followUps": [
        "How would the answer change if the slide used the worst $5\\%$ of days in place of the largest absolute moves?",
        "How many years of data are needed to detect a slope change from $0.05$ to $0.10$ on $5\\%$ of the days, if residual volatility is one half of market volatility?"
      ],
      "source": {
        "label": "Boyer, Gibson & Loretan, §3–4",
        "url": "https://www.federalreserve.gov/Pubs/IFDP/1997/597/ifdp597.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-dep-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The lab found that a median pair of US industries has $33\\%$ of its worst-1% days in common, against $16\\%$ under a Gaussian copula. Now hedge: replace each industry's loss by its residual from a full-sample regression on the market, and repeat the count.</p><p>Before you compute, write down:</p><ol><li>the median correlation of the residuals and the Gaussian prediction for the share at $1\\%$;</li><li>the median observed share: near $0.01$, near $0.06$, or near $0.2$?</li><li>which kinds of pairs stay above $0.25$;</li><li>what dividing the residuals by their own volatility forecast will do to the answer to 2.</li></ol><p>Then compute and explain every miss. What does the result say about the joint tail risk of a futures-hedged book?</p>",
      "whyItMatters": "A hedged book lives on residuals. Their correlation is close to zero, and it is tempting to stop there.",
      "hints": [
        "The factor theorem says that removing the only common factor leaves $\\lambda=0$, if the residuals are independent. Which assumption is doubtful?",
        "A common residual volatility makes joint extremes without correlation, as in the t copula with $\\rho=0$.",
        "Which industry pairs share customers, commodities or regulation?"
      ],
      "keyPoints": [
        "Our run (same data and code as in the lesson): median residual correlation $0.05$, Gaussian share $0.014$, observed median share $0.063$, with $5\\%$ and $95\\%$ quantiles over the pairs of $0.014$ and $0.161$. $97\\%$ of the pairs lie above their Gaussian value.",
        "The largest shares are pairs with an obvious second factor: Steel–Mines $0.34$, Food–Beer $0.32$, Hardware–Chips $0.32$, Banks–Finance $0.30$.",
        "With volatility-standardised residuals the median falls to $0.028$ against $0.013$. So more than half of the excess was residual volatility that rises for all industries at the same time.",
        "For a hedged book: the joint tail is far smaller than for the raw book, but several times what a zero-correlation model gives. Position limits by theme and a common volatility scaling address the two causes separately."
      ],
      "followUps": [
        "Use a rolling beta in place of the full-sample beta. Does the median share fall further?",
        "Count days on which at least five residuals are in their worst $1\\%$ and compare with the binomial number under independence."
      ],
      "source": {
        "label": "Motivated by the factor theorem of Malevergne & Sornette, §2; the computation is ours",
        "url": "https://arxiv.org/abs/cond-mat/0202356",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-dep-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Do stocks become more dependent when markets fall, or do we only see fat tails and changing volatility through the lens of correlation?</p><p>Take a side for US equity portfolios. Use at least one computation of your own that could have come out against you. State what evidence would change your mind. Then say for which decisions the answer matters.</p>",
      "whyItMatters": "One side calls for a separate crisis model. The other says that a volatility forecast with constant exposures is enough. The two lead to different hedges and different capital.",
      "hints": [
        "Fix the null first: normal, Student with constant correlation, or one factor with constant beta. Much of the disagreement is about the null.",
        "Decompose on bad days: slope, market variance, residual variance.",
        "An asymmetry between falls and rises cannot come from a symmetric law, whatever its tails."
      ],
      "keyPoints": [
        "Against a normal null the evidence is clear and replicable: exceedance correlations on joint falls are above the normal value, on joint rises much less so.",
        "Against a fat-tailed or constant-beta null the evidence shrinks. Selection raises correlation when the factor is heavy-tailed, even with constant links. In the lab the slopes of industries on the market on the worst $5\\%$ of days were $1.09$ (raw) and $0.97$ (volatility-standardised) times their usual value, with intervals of about $\\pm0.1$.",
        "A symmetric elliptical law cannot explain that joint losses exceed joint gains. Something asymmetric is needed; a market factor with a heavier left tail is one candidate, changing links another.",
        "The answer matters for conditional hedge ratios, for the correlation matrix used in stress tests, and for pricing downside risk. It matters little for next-day VaR of a long book, where volatility dominates."
      ],
      "followUps": [
        "Design a test with a one-factor model, a skewed heavy-tailed market and constant betas as the null.",
        "Does the answer change for single stocks, where residual risk is larger?"
      ],
      "source": {
        "label": "Longin & Solnik (2001) and Ang & Chen (2002) against the variance and fat-tail view",
        "url": "https://business.columbia.edu/sites/default/files-efs/pubfiles/1516/corr.pdf",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Dependence itself is asymmetric: correlations rise in falling markets beyond what a normal model allows, and models should say so.",
          "refs": [
            {
              "label": "Longin & Solnik (2001) — Extreme Correlation of International Equity Markets",
              "url": "https://solnik.people.ust.hk/Articles/A6-JoFLongin.pdf"
            },
            {
              "label": "Ang & Chen (2002) — Asymmetric Correlations of Equity Portfolios",
              "url": "https://business.columbia.edu/sites/default/files-efs/pubfiles/1516/corr.pdf"
            }
          ]
        },
        {
          "position": "Most of the apparent change comes from conditioning on volatile samples and from fat tails; with the right null it largely disappears.",
          "refs": [
            {
              "label": "Boyer, Gibson & Loretan (1997) — Pitfalls in Tests for Changes in Correlations",
              "url": "https://www.federalreserve.gov/Pubs/IFDP/1997/597/ifdp597.pdf"
            },
            {
              "label": "Campbell, Forbes, Koedijk & Kofman (2008) — Increasing correlations or just fat tails? (abstract)",
              "url": "https://www.sciencedirect.com/science/article/abs/pii/S0927539807000631"
            }
          ]
        }
      ]
    },
    {
      "id": "tail-dep-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the tail page of a daily risk report for a futures-hedged equity book of about $150$ names with style tilts, and a small overlay of sold index puts. The page has room for one table and one figure.</p><ol><li>Which split of the loss do you use for ES contributions: names, sectors, factors, instruments? Why?</li><li>How do you generate the scenarios, given that raw history mixes calm and volatile years?</li><li>How do you treat the puts?</li><li>Define a rule that decides when a difference between an ES share and a variance share is shown in red. It must not turn red every day by chance.</li><li>Which stress scenarios stand next to the ES, and how is each completed and rated for plausibility?</li></ol>",
      "whyItMatters": "The theory gives exact additive contributions. The sample gives noisy ones. A report that hides the noise will be ignored after the third false alarm.",
      "hints": [
        "Count tail days: with $1{,}000$ scenarios and $97.5\\%$ you average $25$ of them.",
        "Filtered scenarios (past returns divided by the volatility of their day, multiplied by today's) keep joint days together.",
        "A share can be unstable because its denominator, the ES of a hedged book, is small. Would contributions in basis points be better?"
      ],
      "keyPoints": [
        "A split into a few blocks that somebody can act on: market residual, main styles, specific risk, puts. Contributions add over blocks, so names can be a drill-down.",
        "Whole days of past factor and stock returns, rescaled by a volatility forecast, with the same days for all positions. State the number of tail days.",
        "Full repricing on each scenario, since the loss is not linear in the index return. This block is where ES and variance should disagree; check the sign and size against a hand calculation.",
        "A rule based on an interval of the difference (block bootstrap over days), a minimum size in basis points, and persistence over several days. Say how often it would have fired in the past.",
        "At least one factor shock completed by betas from a stressed period, one historical day, and one reverse stress at the loss limit. Report the distance $D$ for each and compare it with its own history, not with normal probabilities."
      ],
      "followUps": [
        "What would you remove from the page if the book had no options?",
        "How would you test, a year later, whether the page has been useful?"
      ],
      "source": {
        "label": "Original design question",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "tail-dep-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Connect the ES contributions of this module with the one-big-jump rule of an earlier one. A long-only book with weights $w_i$ holds names $X_i=b_iF+e_i$ with all parts independent, a common tail index $\\alpha\\gt1$, constants $c_F$ and $c_i$, and tails as in the factor theorem.</p><ol><li>Show that the tail of the book's loss has the constant $K(w)=c_F\\big(\\sum_jw_jb_j\\big)^\\alpha+\\sum_jw_j^\\alpha c_j$, and that VaR and ES at high levels are proportional to $K(w)^{1/\\alpha}$.</li><li>Assuming that limit and derivative may be exchanged, find each name's share of ES in the far tail.</li><li>Put $\\alpha=2$ in your formula. What do you recognise?</li><li>A book has one name at $20\\%$ and ten at $8\\%$, all with $b=1$, $c_F=1$ and noise with the same law as the factor but twice the scale. Compute the share of the common factor in the variance and in the far tail for $\\alpha=3$. Explain the direction.</li></ol>",
      "whyItMatters": "It shows with one formula how the far tail redistributes risk between the market and single names, and how that differs from a variance report.",
      "hints": [
        "Quantiles of a regularly varying tail: if $\\Pr(L\\gt x)\\sim K\\,h(x)$, then $\\mathrm{VaR}$ scales with $K^{1/\\alpha}$.",
        "Euler: the share is $\\frac{w_i}{\\alpha K}\\frac{\\partial K}{\\partial w_i}$.",
        "Twice the scale means $c=2^\\alpha$ in the tail and $4$ in the variance."
      ],
      "keyPoints": [
        "One big jump with weights: the loss is $BF+\\sum_jw_je_j$ with $B=\\sum_jw_jb_j$. Each independent term adds its constant. A quantile at level $1-p$ solves $Kh(x)=p$, so it scales as $K^{1/\\alpha}$. ES is $\\frac\\alpha{\\alpha-1}$ times VaR in the limit, the same factor for all books.",
        "Share of name $i$: $\\frac{c_FB^{\\alpha-1}w_ib_i+c_iw_i^\\alpha}{K(w)}$. The shares add to one. The exchange can be justified in two ways. ES is convex in $w$, and convex functions that converge pointwise to a differentiable limit have converging gradients; apply this to $\\mathrm{ES}_a(w)/\\mathrm{ES}_a(w_0)\\to(K(w)/K(w_0))^{1/\\alpha}$. Or compute $\\mathbb E[X_i\\mid L\\ge q]$ directly: with probability $c_FB^\\alpha/K$ the factor made the jump and name $i$ carries the part $w_ib_i/B$ of the loss, and with probability $c_iw_i^\\alpha/K$ its own noise did and it carries all of it.",
        "$\\alpha=2$ gives the variance share if $c_F$ and $c_i$ are read as variances: the same algebra with exponent $2$.",
        "Variance: factor $1$, specific $4(0.04+0.064)=0.416$, so the factor has $1/1.416=71\\%$. Far tail, $\\alpha=3$: specific $8(0.008+0.00512)=0.105$, so the factor has $1/1.105=90\\%$. Powers above $2$ punish small weights more, so specific jumps diversify away faster in the far tail than in the variance. The large name's own share falls from $25\\%$ to $24\\%$.",
        "The assumption that carries the result is independence of the specific parts. In the industry data of the lab, residual volatility rises for many industries at the same time."
      ],
      "followUps": [
        "What happens for a hedged book with $B=0$: which names own the far tail, and how does the share depend on size?",
        "With normal noise and a power-tailed factor, what is the limit of the shares? At which level would you see it?"
      ],
      "source": {
        "label": "Original question connecting two modules",
        "url": "",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "tail-dep-x1",
      "title": "How correlated can two rare events be?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Embrechts, McNeil & Straumann, §5 (attainable correlations)",
        "url": "https://people.math.ethz.ch/~embrecht/ftp/pitfalls.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$I_1$ and $I_2$ indicate that stock 1 or stock 2 closes at its daily limit down on a given day. $\\Pr(I_1=1)=p_1=2\\%$, $\\Pr(I_2=1)=p_2=8\\%$. Let $\\pi=\\Pr(I_1=I_2=1)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Find the smallest and largest possible correlation of $I_1$ and $I_2$.</p>",
          "hints": [
            "$\\operatorname{Cov}=\\pi-p_1p_2$. Bound $\\pi$."
          ],
          "solution": "<p>$0\\le\\pi\\le\\min(p_1,p_2)=0.02$; both ends are possible because $p_1+p_2\\le1$. The standard deviations are $\\sqrt{0.0196}=0.140$ and $\\sqrt{0.0736}=0.2713$, with product $0.03798$. Largest: $(0.02-0.0016)/0.03798=0.484$. Smallest: $-0.0016/0.03798=-0.042$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "covariance in terms of π"
            },
            {
              "pts": 1,
              "item": "bounds for π with the condition for the lower one"
            },
            {
              "pts": 2,
              "item": "both numbers"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>The estimated correlation of the indicators is $0.10$. Compute $\\Pr(I_1=1\\mid I_2=1)$ and $\\Pr(I_2=1\\mid I_1=1)$ and compare with the unconditional values.</p>",
          "hints": [
            "Solve for $\\pi$ first."
          ],
          "solution": "<p>$\\pi=0.0016+0.10\\cdot0.03798=0.0054$. $\\Pr(I_1\\mid I_2)=0.0054/0.08=6.7\\%$, against $2\\%$. $\\Pr(I_2\\mid I_1)=0.0054/0.02=27\\%$, against $8\\%$. A correlation that looks negligible multiplies both probabilities by $3.4$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "π"
            },
            {
              "pts": 1,
              "item": "both conditional probabilities"
            },
            {
              "pts": 1,
              "item": "the factor 3.4 and its reading"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Now let $p_1=p_2=p$ and let the indicators mark the worst fraction $p$ of two continuous losses. Express $\\lambda(p)$ through $p$ and the correlation $\\rho_I$ of the indicators. What follows as $p\\to0$?</p>",
          "hints": [
            "$\\lambda(p)=\\pi/p$ and the variance of an indicator is $p(1-p)$."
          ],
          "solution": "<p>$\\pi=p^2+\\rho_Ip(1-p)$, so $\\lambda(p)=p+\\rho_I(1-p)$. As $p\\to0$, $\\lambda(p)-\\rho_I(p)\\to0$. So tail dependence is the limit of the correlation of the exceedance indicators. With equal probabilities the upper bound of this correlation is $1$, which is why the definition uses each loss's own quantile.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "the identity"
            },
            {
              "pts": 1,
              "item": "limit and interpretation"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>A colleague fits “the” copula of $(I_1,I_2)$. Why is there no such object, and what do the data determine?</p>",
          "hints": [
            "Which values do the distribution functions of the indicators take?"
          ],
          "solution": "<p>The margins are discrete: the distribution functions take only the values $0$, $1-p_i$ and $1$. Equation $H=C(F,G)$ fixes $C$ at the single interior point $(1-p_1,1-p_2)$, where $C=1-p_1-p_2+\\pi$. Every copula with that value gives the same joint law. The data determine $\\pi$, nothing more about the copula.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "discrete margins, uniqueness fails"
            },
            {
              "pts": 1,
              "item": "only one value of C is identified"
            }
          ]
        }
      ],
      "takeaway": "For rare events a small correlation can mean a large increase in conditional probability. Always translate it."
    },
    {
      "id": "tail-dep-x2",
      "title": "Three copulas through one point",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Embrechts, Lindskog & McNeil, §3.5",
        "url": "https://people.math.ethz.ch/~embrecht/ftp/copchapter.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>For a pair of industries you estimate $\\lambda(1\\%)=0.33$. You want the value at $0.1\\%$, where there is no reliable estimate. Let $\\delta(u)=C(u,u)$ be the diagonal of the copula of the losses.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Show that $\\lambda(p)=\\frac{2p-1+\\delta(1-p)}p$, and that $\\lambda=2-\\delta'(1)$ if the left derivative at $1$ exists. Apply this to the Gumbel copula, $\\delta(u)=u^\\kappa$ with $1\\lt\\kappa\\le2$.</p>",
          "hints": [
            "$\\Pr(U\\gt u,V\\gt u)=1-2u+C(u,u)$.",
            "$\\delta(1)=1$."
          ],
          "solution": "<p>With $u=1-p$: $\\Pr(U\\gt u,V\\gt u)=1-2(1-p)+\\delta(1-p)=2p-1+\\delta(1-p)$. Divide by $p$. Since $\\delta(1)=1$, $\\lambda(p)=2-\\frac{\\delta(1)-\\delta(1-p)}p\\to2-\\delta'(1)$. Gumbel: $\\delta'(1)=\\kappa$, so $\\lambda=2-\\kappa$. ($\\kappa=2$ is independence. In the usual parametrisation $\\kappa=2^{1/\\theta}$.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "formula for λ(p)"
            },
            {
              "pts": 1,
              "item": "derivative"
            },
            {
              "pts": 1,
              "item": "Gumbel"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Fit $\\kappa$ to $\\lambda(1\\%)=0.33$ and give $\\lambda(0.1\\%)$ and $\\lambda$. Expand $(1-p)^\\kappa$ to second order.</p>",
          "hints": [
            "$(1-p)^\\kappa\\approx1-\\kappa p+\\frac{\\kappa(\\kappa-1)}2p^2$."
          ],
          "solution": "<p>$\\lambda(p)\\approx2-\\kappa+\\frac{\\kappa(\\kappa-1)}2p$. The last term at $p=1\\%$ is about $0.0057$, so $2-\\kappa\\approx0.3243$ and $\\kappa=1.6757$. At $0.1\\%$: $0.3243+0.0006=0.325$. The limit is $0.324$. Under this family the $1\\%$ value is almost the limit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "expansion"
            },
            {
              "pts": 1,
              "item": "κ"
            },
            {
              "pts": 1,
              "item": "values at 0.1% and in the limit"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Two other families through the same point: the mixture $C=w\\,M+(1-w)\\,\\Pi$ of the comonotone copula $M(u,v)=\\min(u,v)$ and independence $\\Pi(u,v)=uv$; and the Gaussian copula, for which the fit is $\\rho=0.762$ and a computer gives $\\lambda(0.1\\%)=0.218$ and $\\lambda(0.01\\%)=0.147$. Fit $w$ and give $\\lambda(0.1\\%)$. How many joint exceedances at $0.1\\%$ do the three models predict in $14{,}000$ days?</p>",
          "hints": [
            "For the mixture $\\lambda(p)=w+(1-w)p$."
          ],
          "solution": "<p>$\\Pr(U\\gt1-p,V\\gt1-p)=wp+(1-w)p^2$, so $\\lambda(p)=w+(1-w)p$. $0.33=w+0.01(1-w)$ gives $w=0.32/0.99=0.323$ and $\\lambda(0.1\\%)=0.324$. In $14{,}000$ days there are $14$ exceedances per loss at $0.1\\%$. Joint: $14\\cdot0.325=4.5$ (Gumbel), $4.5$ (mixture), $14\\cdot0.218=3.0$ (Gaussian).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "λ(p) for the mixture and w"
            },
            {
              "pts": 1,
              "item": "expected counts"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>Can the data decide between the three? What would you do?</p>",
          "hints": [
            "Treat the count as roughly binomial and compare its standard deviation with the difference."
          ],
          "solution": "<p>Not at this level. The count has a standard deviation of about $\\sqrt{14\\cdot0.3\\cdot0.7}\\approx1.7$, more with clustering, and the models differ by $1.5$. Reasonable steps: pool many pairs, compare the whole path of $\\lambda(p)$ from $5\\%$ to $0.5\\%$, and report the range $0.22$ to $0.33$ for $0.1\\%$ as model uncertainty.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "noise against difference"
            },
            {
              "pts": 1,
              "item": "a sensible procedure"
            }
          ]
        }
      ],
      "takeaway": "One point of the joint tail does not determine the next one. The family you choose does, and the data can hardly check it."
    },
    {
      "id": "tail-dep-x3",
      "title": "Two heavy factors and a hedge",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Extends Malevergne & Sornette, §2, to pairs and two factors",
        "url": "https://arxiv.org/abs/cond-mat/0202356",
        "relation": "motivated by"
      },
      "stem": "<p>Two stocks: $X_i=b_iF+g_iG+e_i$, $i=1,2$. $F$ (market), $G$ (sector), $e_1,e_2$ are independent, and each has $\\Pr(\\cdot\\gt x)\\sim h(x)$ with $h\\in RV(-\\alpha)$, that is, all tail constants are $1$. All $b_i\\gt0$. Laws are continuous.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "<p>Let $g_i\\gt0$ and $S_i=b_i^\\alpha+g_i^\\alpha+1$. Show that $\\lambda=\\min\\big(\\frac{b_1^\\alpha}{S_1},\\frac{b_2^\\alpha}{S_2}\\big)+\\min\\big(\\frac{g_1^\\alpha}{S_1},\\frac{g_2^\\alpha}{S_2}\\big)$. You may use the one-big-jump rule in this form: up to $o(p)$, a stock exceeds its level only because exactly one of its independent parts exceeds its own level.</p>",
          "hints": [
            "Find $\\Pr(F\\gt x_i/b_i)$ in terms of $p$, where $\\Pr(X_i\\gt x_i)=p$.",
            "Both stocks exceed because of the same factor, or because of two different parts. What is the order of the second case?"
          ],
          "solution": "<p>One stock: $p=\\Pr(X_i\\gt x_i)\\sim S_ih(x_i)$, so $\\Pr(F\\gt x_i/b_i)\\sim b_i^\\alpha h(x_i)\\sim\\frac{b_i^\\alpha}{S_i}p$ and $\\Pr(G\\gt x_i/g_i)\\sim\\frac{g_i^\\alpha}{S_i}p$.</p><p>Both stocks: if different parts are responsible, two independent variables are large at once, with probability $O(p^2)$. The events that use the same part are $\\{F\\gt\\max_ix_i/b_i\\}$ and $\\{G\\gt\\max_ix_i/g_i\\}$. The noise terms are not shared. The first has probability $\\min_i\\frac{b_i^\\alpha}{S_i}\\,p$ to leading order, the second $\\min_i\\frac{g_i^\\alpha}{S_i}\\,p$. Their intersection is $O(p^2)$. Add and divide by $p$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "probabilities of a factor passing each level"
            },
            {
              "pts": 1,
              "item": "different causes are of order p²"
            },
            {
              "pts": 2,
              "item": "same cause: maximum of levels gives minimum of shares; sum"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>$\\alpha=3$, $b_1=b_2=1$, $g_1=g_2=0.8$. Compute $\\lambda$. A one-factor model that puts $G$ into the noise and treats it as independent across stocks predicts what?</p>",
          "hints": [
            "$0.8^3=0.512$."
          ],
          "solution": "<p>$S=1+0.512+1=2.512$. $\\lambda=\\frac{1+0.512}{2.512}=0.602$. The one-factor model sees noise with constant $1.512$ and gives $\\frac1{2.512}=0.398$. It misses a third of the joint tail.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.602"
            },
            {
              "pts": 1,
              "item": "0.398 and comparison"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Both stocks are hedged perfectly against $F$. Compute $\\lambda$ for the residuals of the pair in (b), and for a pair with $g_1=0.8$, $g_2=0.4$. Then let $g_2=-0.8$ with $g_1=0.8$: what is $\\lambda$ for joint losses, and which joint event replaces it?</p>",
          "hints": [
            "Set $b_i=0$ in part (a).",
            "With opposite signs a large $G$ hurts one stock and helps the other."
          ],
          "solution": "<p>Equal loadings: $0.512/1.512=0.339$. Loadings $0.8$ and $0.4$: shares $0.339$ and $0.064/1.064=0.060$, so $\\lambda=0.060$. Opposite signs: a large $G$ makes stock 1 lose and stock 2 gain, so it produces no joint loss, and a large negative $G$ does the reverse. $\\lambda=0$ for the pair of losses. The joint extremes are now “one crashes, the other jumps up”, which is a joint loss for a position long stock 1 and short stock 2.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.339"
            },
            {
              "pts": 1,
              "item": "0.060 from the smaller share"
            },
            {
              "pts": 1,
              "item": "sign case with the long-short reading"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>A simulation with Pareto parts of index $3$ gives, for the pair in (b), $0.53$ at $1\\%$ for raw losses and $0.32$ for hedged ones. Is the theorem contradicted? Which conclusion for the risk of a hedged book is robust?</p>",
          "hints": [
            "Where is the limit, and where are you?"
          ],
          "solution": "<p>No. The limits are $0.602$ and $0.339$, and at $1\\%$ the approach is not complete. Robust is the statement about causes: hedging the market removes the market's share, and what remains is decided by the common factors that the hedge leaves in place. With a sector factor the hedged pair keeps more than half of the raw joint tail.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "limit against finite level"
            },
            {
              "pts": 1,
              "item": "the remaining common factor decides"
            }
          ]
        }
      ],
      "takeaway": "Each common heavy factor adds its own piece to tail dependence, and the smaller loading sets its size. A market hedge removes one piece only."
    },
    {
      "id": "tail-dep-x4",
      "title": "Reading a crisis correlation",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Boyer, Gibson & Loretan, Theorem 1",
        "url": "https://www.federalreserve.gov/Pubs/IFDP/1997/597/ifdp597.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A stock $y$ and the market $x$, daily, in percent. Calm year: market volatility $0.8$, stock volatility $1.5$, correlation $0.40$. Crisis year: market volatility $2.4$, stock volatility $2.4$, correlation $0.75$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Suppose beta and residual variance had stayed at their calm values. Which correlation and which stock volatility would the crisis year show?</p>",
          "hints": [
            "Odds form of the conditional correlation, variance ratio $9$."
          ],
          "solution": "<p>Calm odds: $0.16/0.84=0.1905$. Times $9$: $1.714$. So $\\rho^2=1.714/2.714=0.632$ and $\\rho=0.795$. Calm $\\beta=0.40\\cdot1.5/0.8=0.75$, residual variance $2.25\\cdot0.84=1.89$. Crisis variance of the stock: $0.75^2\\cdot5.76+1.89=3.24+1.89=5.13$, volatility $2.26$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.795"
            },
            {
              "pts": 1,
              "item": "stock volatility 2.26"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>What did in fact change? Decompose the crisis numbers into beta and residual variance.</p>",
          "hints": [
            "$\\beta=\\rho\\,\\sigma_y/\\sigma_x$."
          ],
          "solution": "<p>$\\beta=0.75\\cdot2.4/2.4=0.75$: unchanged. Residual variance: $5.76\\,(1-0.5625)=2.52$, up by a third from $1.89$. So the correlation rose from $0.40$ to $0.75$ with a constant beta, and it rose <em>less</em> than constant residual risk would have given.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "beta"
            },
            {
              "pts": 1,
              "item": "residual variance"
            },
            {
              "pts": 1,
              "item": "correct verbal conclusion"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>Another stock has the same two correlations and the same calm volatility, but a crisis volatility of $3.2$. What is its story?</p>",
          "hints": [
            "Repeat (b)."
          ],
          "solution": "<p>$\\beta=0.75\\cdot3.2/2.4=1.0$, up from $0.75$. Residual variance $10.24\\cdot0.4375=4.48$, up from $1.89$. Here the exposure did rise. The two stocks have identical correlations in both years, so correlations alone cannot separate the cases.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "beta 1.0 and residual 4.48"
            },
            {
              "pts": 1,
              "item": "correlation alone does not identify the change"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>Now select days inside one regime by $x\\gt u$. For a factor with an exponential right tail, $\\Pr(x\\gt t)=e^{-t/s}K$ for large $t$ and with $\\operatorname{Var}(x)=v$, find the limit of the correlation of the selected days. Place it between the normal and the Pareto case.</p>",
          "hints": [
            "The excess $x-u$ given $x\\gt u$ does not depend on $u$."
          ],
          "solution": "<p>For $u$ in the exponential range, $\\Pr(x-u\\gt t\\mid x\\gt u)=e^{-t/s}$, so $\\operatorname{Var}(x\\mid x\\gt u)=s^2$ for every such $u$. The odds are multiplied by $s^2/v$, a constant: $\\rho_A^2/(1-\\rho_A^2)=\\frac{s^2}{v}\\frac{\\rho^2}{1-\\rho^2}$. The correlation neither falls to zero, as for the normal factor, nor rises to one, as for a Pareto factor with $\\alpha\\gt2$. For a pure exponential variable $v=s^2$ and the correlation is unchanged at every threshold.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "memoryless excess"
            },
            {
              "pts": 1,
              "item": "constant ratio"
            },
            {
              "pts": 1,
              "item": "place between the two cases"
            }
          ]
        }
      ],
      "takeaway": "Correlation mixes three things. Report beta, factor volatility and residual volatility separately."
    },
    {
      "id": "tail-dep-x5",
      "title": "A trade that looks like a hedge",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Tasche, §2–3 (marginal contributions)",
        "url": "https://arxiv.org/abs/0708.2542",
        "relation": "motivated by"
      },
      "stem": "<p>A book is measured by historical ES at $97.5\\%$ on $160$ days, so the mean of its four worst days. A new trade can be added in size $t\\ge0$. The five worst days of the book, and the loss per unit of the trade on them (negative is a gain):</p><table><thead><tr><th>day</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody><tr><td>book</td><td>4.0</td><td>3.2</td><td>3.0</td><td>2.8</td><td>2.7</td></tr><tr><td>trade</td><td>−1.0</td><td>0.6</td><td>0.2</td><td>−0.6</td><td>3.0</td></tr></tbody></table><p>On all other days the book loses less than $1$ and the trade loses at most $0.5$ per unit.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Compute the ES of the book and the marginal ES of the trade at $t=0$. What does the margin suggest for $t=0.5$?</p>",
          "hints": [
            "Average the trade over the book's four worst days."
          ],
          "solution": "<p>ES $=(4.0+3.2+3.0+2.8)/4=3.25$. Marginal: $(-1.0+0.6+0.2-0.6)/4=-0.2$. Extrapolated to $t=0.5$: $3.25-0.10=3.15$. The trade looks like a hedge.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "ES"
            },
            {
              "pts": 1,
              "item": "marginal ES"
            },
            {
              "pts": 1,
              "item": "extrapolation"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Compute the ES at $t=0.5$ exactly.</p>",
          "hints": [
            "Recompute all five days and choose the four worst."
          ],
          "solution": "<p>Days: $3.5$, $3.5$, $3.1$, $2.5$, $4.2$. Any other day loses less than $1.25$. The four worst: $4.2+3.5+3.5+3.1=14.3$, ES $=3.575$. It rose by $10\\%$. Day 5, which was outside the tail, is now the worst day.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "new losses and the new set of worst days"
            },
            {
              "pts": 1,
              "item": "3.575"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Find the size at which the set of worst days first changes, the ES as a function of $t$ up to $0.5$, and the best size.</p>",
          "hints": [
            "Day 5 overtakes day 4 when $2.7+3t=2.8-0.6t$."
          ],
          "solution": "<p>$3.6t=0.1$, $t^\\star=0.0278$. For $t\\le t^\\star$: ES $=3.25-0.2t$. Beyond it day 5 replaces day 4: the sum is $4.0+3.2+3.0+2.7=12.9$ and the trade's sum is $-1.0+0.6+0.2+3.0=2.8$, so ES $=3.225+0.7t$. Up to $t=0.5$ no other day enters, because the smallest of these four stays above day 4 and above the other days. The minimum is at $t^\\star$ with ES $=3.244$, a gain of $0.2\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "switching point"
            },
            {
              "pts": 1,
              "item": "both linear pieces"
            },
            {
              "pts": 1,
              "item": "best size and its small gain"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>Prove that the extrapolation in (a) can never overstate the ES, for any trade and any size. What does this mean for reports that list “risk-reducing” trades by marginal ES?</p>",
          "hints": [
            "ES is convex in $t$."
          ],
          "solution": "<p>$r(t)=\\mathrm{ES}(L+tX)$ is convex. A convex function lies above its tangent, so $r(t)\\ge r(0)+t\\,r'(0)$. The margin is always the optimistic side. A list by marginal ES shows only candidates; each must be recomputed at its real size, and with an interval, since here one day decides.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "convexity and tangent"
            },
            {
              "pts": 1,
              "item": "consequence"
            }
          ]
        }
      ],
      "takeaway": "Marginal ES is a tangent to a convex function. It understates the risk of every finite trade."
    },
    {
      "id": "tail-dep-x6",
      "title": "The most plausible loss of a hedged book",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Original problem on the reverse stress test",
        "url": "",
        "relation": "original"
      },
      "stem": "<p>Losses of two factors, in percent a day: market (volatility $1.0$) and a style (volatility $0.6$), with correlation $-0.4$, so $\\Sigma=\\begin{pmatrix}1&-0.24\\\\-0.24&0.36\\end{pmatrix}$. The stock book has exposures $0.9$ to the market and $1.5$ to the style. You may sell $h$ units of market futures. Specific risk is ignored.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Find the $h$ with the smallest variance and the volatility of the hedged book. Compare with the beta-neutral hedge $h=0.9$.</p>",
          "hints": [
            "The market component of $\\Sigma w$ must vanish."
          ],
          "solution": "<p>With $w=(0.9-h,1.5)$, $(\\Sigma w)_1=(0.9-h)-0.24\\cdot1.5=0$ gives $0.9-h=0.36$, $h=0.54$. Variance: $0.1296+2\\cdot0.36\\cdot1.5\\cdot(-0.24)+2.25\\cdot0.36=0.1296-0.2592+0.81=0.6804$, volatility $0.825$. Beta neutral: $w=(0,1.5)$, volatility $0.9$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "condition"
            },
            {
              "pts": 1,
              "item": "h = 0.54"
            },
            {
              "pts": 1,
              "item": "both volatilities"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>For each hedge find the most plausible scenario in which the book loses $4\\%$, and its distance $D$. What happens to the market in each?</p>",
          "hints": [
            "$\\mathbf x^\\star=\\ell\\,\\Sigma w/(w^T\\Sigma w)$."
          ],
          "solution": "<p>Minimum variance: $\\Sigma w=(0,\\,-0.24\\cdot0.36+0.36\\cdot1.5)=(0,0.4536)$. $\\mathbf x^\\star=\\frac4{0.6804}(0,0.4536)=(0,2.67)$, $D=4/0.825=4.85$. The market does not move.</p><p>Beta neutral: $\\Sigma w=(-0.36,0.54)$. $\\mathbf x^\\star=\\frac4{0.81}(-0.36,0.54)=(-1.78,2.67)$, $D=4/0.9=4.44$. The market <em>rises</em> by $1.8\\%$ while the style loses.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "minimum-variance scenario and D"
            },
            {
              "pts": 2,
              "item": "beta-neutral scenario and D"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Show in general that a minimum-variance hedge with an instrument on factor 1 leads to a most plausible loss scenario with $x_1=0$. Why can this give false comfort?</p>",
          "hints": [
            "Differentiate the variance in the hedge."
          ],
          "solution": "<p>The variance $w^T\\Sigma w$ has derivative $2(\\Sigma w)_1$ in the position on factor 1. At the minimum it is zero. Since $\\mathbf x^\\star\\propto\\Sigma w$, $x_1^\\star=0$. So a reverse stress test under the same $\\Sigma$ will never point to the hedged factor. It says that the hedge is right <em>if</em> $\\Sigma$ is right, which is what one wanted to test.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "first-order condition"
            },
            {
              "pts": 1,
              "item": "scenario is proportional to Σw"
            },
            {
              "pts": 1,
              "item": "the test uses the same Σ as the hedge"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>The market loses $7\\%$. Complete the scenario with $\\Sigma$, and then with a crisis correlation of $+0.4$ (same volatilities). Give the loss of both hedged books in both cases.</p>",
          "hints": [
            "The style moves by $\\Sigma_{21}/\\Sigma_{11}$ times the market."
          ],
          "solution": "<p>Calm $\\Sigma$: style $=-0.24\\cdot7=-1.68$ (a gain). Minimum variance: $0.36\\cdot7-1.5\\cdot1.68=2.52-2.52=0$. Beta neutral: $-2.52$, a gain. Crisis: style $=+1.68$. Minimum variance: $2.52+2.52=5.04$. Beta neutral: $2.52$. The smaller hedge relied on the negative correlation, and it loses twice as much when the sign flips.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "completions"
            },
            {
              "pts": 1,
              "item": "calm losses"
            },
            {
              "pts": 1,
              "item": "crisis losses and the reason"
            }
          ]
        }
      ],
      "takeaway": "A stress test that uses the covariance matrix of the hedge cannot question the hedge. Complete scenarios with a second, stressed matrix."
    }
  ]
});
