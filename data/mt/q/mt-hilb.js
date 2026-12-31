LAB.extend("mt-hilb", {
  "questions": [
    {
      "id": "mt-hilb-q1",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>For two closed <em>subspaces</em>, projecting back and forth converges to the nearest point of the intersection. Portfolio constraints are convex sets, not subspaces: position caps, long-only, sector bands. A colleague projects on them in turn until nothing changes and calls the result \"the nearest feasible portfolio\".</p><ol><li>In the plane, find two closed convex sets and a starting point for which this gives a feasible point that is <em>not</em> the nearest one.</li><li>Which step of the subspace argument fails?</li><li>Show that the result depends on the order of the constraints, and say what this does to a backtest.</li><li>Dykstra's algorithm repairs the method with a small change: before each projection, add back the correction made the last time this set was visited. Why does this help, and when is the change unnecessary?</li></ol>",
      "whyItMatters": "Clip, renormalise, clip again is a standard piece of portfolio code. It returns something feasible, not the closest portfolio to the target.",
      "hints": [
        "Try two half-planes: $x_2\\le0$ and $x_1+x_2\\le0$.",
        "Start at $(2,1)$. The first projection moves only $x_2$. Is the second one already in both sets?",
        "Compare with condition (2) of the projection theorem: is $\\langle y-p,c-p\\rangle\\le0$ for all feasible $c$?"
      ],
      "keyPoints": [
        "Example: $C_1=\\{x_2\\le0\\}$, $C_2=\\{x_1+x_2\\le0\\}$, $y=(2,1)$. $C_1$ first: $(2,0)$, then $(1,-1)$, which is feasible, so the iteration stops. The nearest feasible point is $(0.5,-0.5)$, reached in one step if $C_2$ comes first.",
        "Distances from $y$: $\\sqrt5=2.24$ for $(1,-1)$ against $\\sqrt{4.5}=2.12$. With $p=(1,-1)$ and the feasible $c=(0.5,-0.5)$, $\\langle y-p,c-p\\rangle=\\langle(1,2),(-0.5,0.5)\\rangle=0.5\\gt0$, so (2) fails.",
        "For subspaces every removed piece is orthogonal to the intersection, so the sum of the pieces is too, and orthogonality characterises the projection. For half-spaces the first step removes something that the second step would have made unnecessary, and it is never given back.",
        "Order dependence means that a change in the code's constraint order changes positions with no change in the signal.",
        "Dykstra keeps a correction vector per set and adds it back before projecting again, so an early over-correction can be undone. For affine sets the corrections are orthogonal to the set's directions and have no effect, so plain alternation is enough. A quadratic program gives the answer directly for problems of ordinary size."
      ],
      "followUps": [
        "When is it acceptable to use the cheap alternation, and how would you measure the damage on your own constraint set?"
      ],
      "source": {
        "label": "Shumway & Stoffer, Theorem B.1 (projection theorem), extended to convex sets",
        "url": "",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-hilb-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A report says: \"The signal is projected on the orthogonal complement of market beta, size and 11 sectors, so the strategy has no factor exposure.\" The live portfolio, a ranked long-short book built from this signal, has a realised beta of $0.15$.</p><ol><li>List the places between the projection and the realised beta where the exact zero can be lost. For each one say whether it is algebra, estimation or time.</li><li>Betas are measured with noise: $\\hat b=b+u$ with $u$ independent of everything. The signal is $s=cb+e$ with $e$ unrelated to $b$. Compute the average product of the neutralised signal with the <em>true</em> $b$. When is it zero?</li><li>Which of the losses can be repaired by projecting again at the end, and which cannot?</li></ol>",
      "whyItMatters": "Exact orthogonality to an estimate is easily reported as neutrality to the thing itself.",
      "hints": [
        "Follow the vector: signal, projection, rank, scaling by volatility, caps, drift between rebalances.",
        "Neutralising on $\\hat b$ alone subtracts $\\hat c\\,\\hat b$ with $\\hat c=\\mathrm{Cov}(s,\\hat b)/\\mathrm{Var}(\\hat b)$.",
        "$\\mathrm{Var}(\\hat b)=\\mathrm{Var}(b)+\\mathrm{Var}(u)$. Write the reliability ratio $r=\\mathrm{Var}(b)/\\mathrm{Var}(\\hat b)$."
      ],
      "keyPoints": [
        "Algebra: ranking, winsorising, caps and volatility scaling are not projections and are applied after one. Neutral in signal space is not neutral in weights unless weights are proportional to the signal.",
        "Estimation: with cross-sectionally centred variables, $\\hat c=cr$, and the neutralised signal is $s-cr\\hat b$. Its covariance with $b$ is $c\\,\\mathrm{Var}(b)-cr\\,\\mathrm{Var}(b)=c(1-r)\\mathrm{Var}(b)$. It is zero only if betas are measured without error ($r=1$) or the signal never loaded on beta ($c=0$).",
        "Time: betas move, and weights drift with prices between rebalances.",
        "Projecting the final weights on the final exposures repairs the algebra. It cannot repair estimation error: the covariance with the true beta stays.",
        "Remedies for estimation: shrunk or longer-window betas raise r; a futures hedge sized on the book's own realised beta uses different information.",
        "A realised beta also has sampling error. Before looking for a bug, ask whether 0.15 is far from zero given the length of the live sample."
      ],
      "followUps": [
        "If a signal is a proxy for beta (c large), would you rather neutralise it or drop it? What does r have to be for neutralisation to be worth it?"
      ],
      "source": {
        "label": "Deisenroth, Faisal & Ong, MML §3.8.2 (projection onto general subspaces)",
        "url": "https://mml-book.github.io/",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-hilb-q3",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>Take a linear network of $L$ layers, each a $256\\times256$ matrix with independent $N(0,1/256)$ entries, before any training. The norm of one such matrix is close to $2$.</p><ol><li>Predict, for $L=8$: the product of the layer norms, the norm of the product matrix, and the factor by which a <em>typical</em> input is stretched.</li><li>Explain why the three numbers are so far apart.</li><li>What does this say about a certificate based on the product bound for a deep network, and about the claim that depth makes networks sensitive?</li><li>How would you expect training to change the picture?</li></ol><p>Then simulate.</p>",
      "whyItMatters": "Certified bounds on deep models are often astronomically large. You need to know whether that says something about the model or about the bound.",
      "hints": [
        "For a fixed $x$ and independent entries of variance $1/m$, what is $\\mathbb E\\|Wx\\|_2^2$?",
        "Equality in ‖AB‖ ≤ ‖A‖‖B‖ needs the top output direction of B to be the top input direction of A. How close are two independent random directions in dimension 256?",
        "Simulate 30 draws for L = 1, 2, 4, 8 and compare all three numbers."
      ],
      "keyPoints": [
        "Product of norms: about $2^8=256$ (our simulation: $236$; at width 256 a single norm averages $1.98$).",
        "Norm of the product: about $4.6$ in the simulation. For large width it follows $\\sqrt{(L+1)^{L+1}/L^L}$, which is $4.81$ at $L=8$ and grows like $\\sqrt{eL}$: a square root in depth, not an exponential.",
        "Typical stretch: $1$, since $\\mathbb E\\|Wx\\|^2=\\|x\\|^2$ layer by layer.",
        "The top directions of independent layers are nearly orthogonal in high dimension. The input that is stretched most by one layer meets the next one as an ordinary vector.",
        "The product bound is a worst case over alignments that random layers do not have. An exponential bound does not show exponential sensitivity. It also gives no certificate worth having for deep models unless every norm is held near one.",
        "Training aligns layers, because gradients are products of neighbouring layers. So the gap can shrink, and in the lab of this module it did when the norms were capped. This is an empirical statement and must be measured."
      ],
      "followUps": [
        "Repeat with orthogonal initial matrices. Which of the three numbers change?"
      ],
      "source": {
        "label": "Miyato et al. (2018), inequality (7)",
        "url": "https://arxiv.org/abs/1802.05957",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-hilb-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The representer theorem speaks of values $f(x_i)$. Prices are not point values. Let $L_1,\\dots,L_n$ be bounded linear functionals on an RKHS $H$ and minimise $\\sum_iw_i(b_i-L_i(h))^2+\\lambda\\|h\\|^2$ with $w_i\\gt0$.</p><ol><li>State and prove the representer theorem for this problem.</li><li>For $L_i(h)=\\sum_jC_{ij}h(t_j)$ (coupon bond $i$ pays $C_{ij}$ at $t_j$) find the representer of $L_i$, the matrix of inner products and the solution.</li><li>Is $L(h)=h'(t)$, a forward rate, allowed for the kernel $\\min(s,t)$? For the kernel with norm $h'(0)^2+\\int h''^2$?</li><li>Two bonds have identical cash flows and different quotes. What does the method do?</li></ol>",
      "whyItMatters": "Curves, surfaces and mimicking portfolios are observed through averages and sums, not at points. The same theorem covers all of them.",
      "hints": [
        "By Riesz, each functional is an inner product with some element of H. Project on their span.",
        "The representer of $L$ evaluated at $x$ is $L$ applied to $k(\\cdot,x)$.",
        "For part 3 ask whether the functional is bounded: can a function with small norm have a large slope at one point?"
      ],
      "keyPoints": [
        "Let $r_i$ be the representer of $L_i$. If $h=g+u$ with $g$ in the span of the $r_i$ and $u$ orthogonal to it, then $L_i(u)=\\langle u,r_i\\rangle=0$, so the fit is unchanged and $\\|h\\|^2=\\|g\\|^2+\\|u\\|^2$. Hence $h=\\sum_i\\beta_ir_i$.",
        "$r_i(x)=\\sum_jC_{ij}k(x,t_j)$, $\\langle r_i,r_l\\rangle=(CKC^T)_{il}$, $\\beta=(CKC^T+\\lambda W^{-1})^{-1}b$, and on the grid $h=KC^T\\beta$.",
        "For $\\min(s,t)$ the norm is $\\int h'^2$, and $h'$ can be large on a short interval at little cost. Evaluation of $h'$ is not bounded, so a forward rate at a point is not determined by this norm. For the second norm, $|h'(t)|\\le|h'(0)|+\\sqrt t\\,(\\int h''^2)^{1/2}$, so it is bounded, with representer $x\\mapsto\\partial_tk(x,t)$.",
        "$CKC^T$ is singular, but $\\lambda W^{-1}$ makes the matrix invertible. The two quotes are averaged with weights $w_i$ and then shrunk. With $\\lambda=0$ there would be no exact fit."
      ],
      "followUps": [
        "Add the constraint that the discount curve is decreasing. Which part of the argument survives?"
      ],
      "source": {
        "label": "Celary, Krühner & Eksi (2025) — Reproducing kernel Hilbert space methods for modelling the discount curve",
        "url": "https://arxiv.org/abs/2506.03342",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-hilb-q5",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>With the kernel $\\min(s,t)$ on time, kernel ridge is a random walk plus noise seen by a smoother.</p><ol><li>Which stationary model for a slowly moving mean corresponds to the kernel $e^{-|s-t|/\\ell}$ on daily dates? Relate $\\ell$ to the autoregressive coefficient.</li><li>What does the forecast for a date $h$ days after the last observation look like under the two kernels? Which one would you use for an alpha that decays?</li><li>What does a Gaussian kernel in time assume about the same mean, and why might that be a poor description of a market quantity?</li><li>A colleague uses kernel ridge over all dates $1..T$ to clean a signal and then backtests the cleaned signal. Name the problem and the smallest change that removes it.</li></ol>",
      "whyItMatters": "Choosing a kernel in time is choosing a time-series model. Seeing the model makes it easier to reject a bad kernel.",
      "hints": [
        "Compute the covariance of a stationary AR(1), $\\mathrm{Cov}(\\mu_s,\\mu_t)$.",
        "For the forecast use $k_x$ for $x=T+h$: every entry is multiplied by the same factor.",
        "How many derivatives does a draw from a Gaussian-kernel process have?"
      ],
      "keyPoints": [
        "A stationary AR(1) has covariance $\\tau^2\\varphi^{|s-t|}$, so $\\varphi=e^{-1/\\ell}$ and the half-life is $\\ell\\log2$.",
        "For $x=T+h$: $k_x=e^{-h/\\ell}k_T$, so the forecast is $e^{-h/\\ell}$ times the estimate at $T$. With $\\min(s,t)$ it stays flat. Decay is a claim about the state and belongs in the kernel.",
        "A Gaussian kernel gives draws that are infinitely smooth. Such a path can in principle be extrapolated from a short stretch, which is far too strong for a mean that is hit by news.",
        "The full-sample fit is a smoother: values at t use observations after t. Refit with data up to t for each t. For the first two kernels this is a Kalman filter and costs one step per date.",
        "Only the last point of a smoother is a filter value."
      ],
      "followUps": [
        "Build the kernel for 'a slow component plus a fast one'. What is the corresponding state-space model?"
      ],
      "source": {
        "label": "Original; uses Rasmussen & Williams, eqs. (2.23)–(2.24)",
        "url": "https://gaussianprocess.org/gpml/chapters/",
        "relation": "original"
      }
    },
    {
      "id": "mt-hilb-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design a kernel on (stock, month) pairs for forecasting next-month residual returns from 20 characteristics, with 500 stocks and 15 years of data.</p><ol><li>Write it as a sum of at most four terms, each with a sentence on what it assumes. Prove that the sum is positive definite.</li><li>What does your kernel forecast for a stock with no close peers, and for a month far from the training sample?</li><li>Choose the order of magnitude of $\\lambda$ from an assumed $R^2$ of $0.5\\%$. What fraction of the forecast variance would you give to the linear term?</li><li>The panel has 90,000 rows. How do you compute the fit?</li><li>Write the validation plan. Which comparison would make you give up the nonlinear terms?</li></ol>",
      "whyItMatters": "The kernel is where domain knowledge enters. Without a plan for rejecting it, a flexible kernel will always look slightly better in sample.",
      "hints": [
        "Start from the linear kernel, which reproduces ridge, and add terms only for effects you can name.",
        "Products restrict similarity: same sector and similar characteristics.",
        "For the size, count the memory of K at 90,000 rows and look for a kernel of low rank."
      ],
      "keyPoints": [
        "For example: linear in characteristics; Gaussian in a few of them with a length-scale of the order of the typical distance; the Gaussian term times a same-sector indicator; a slowly decaying time factor multiplying some term if effects drift. Sums, products and indicators of a partition are positive definite.",
        "Far from the data every decaying term returns to zero. Only the linear term extrapolates, for better or worse.",
        "With $k(x,x)=1$ and total variance one, $\\lambda=\\sigma^2/\\tau^2\\approx0.995/0.005=199$, divided among terms by their prior shares. A prior that gives most of the variance to the linear term must be argued, for instance from the strength of linear benchmarks.",
        "K has 8.1 billion entries, 65 GB in double precision. Use random features or a set of a few thousand inducing points, which turns the problem into ridge in that many columns.",
        "Validation on contiguous blocks of months with a gap, the same λ rule for all candidates, and one linear ridge as the benchmark. Cross-sectional dependence means that months, not rows, are the observations.",
        "Give up the nonlinear terms if their added out-of-sample performance is within its month-block standard error or is lost to the extra turnover."
      ],
      "followUps": [
        "How would you test the time factor without using it to choose the training window by hindsight?"
      ],
      "source": {
        "label": "Original; uses the closure rules in Gretton's notes, section 3",
        "url": "https://www.gatsby.ucl.ac.uk/~gretton/coursefiles/lecture4_introToRKHS.pdf",
        "relation": "original"
      }
    },
    {
      "id": "mt-hilb-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Is the ridge penalty in kernel regression needed? One line of work shows that kernel interpolation ($\\lambda\\to0$) can predict well. Another shows that it cannot.</p><ol><li>State precisely what each side proves: dimension, kernel, noise, what goes to infinity.</li><li>In one dimension with the Laplace kernel, a long length-scale and dense data, the interpolant is close to linear interpolation. Compute its excess risk for pure noise of variance $\\sigma^2$, averaged over the position between two points. Does it fall with $n$?</li><li>Explain why high dimension can act like a penalty. Which part of the kernel matrix plays the role of $\\lambda I$?</li><li>Your data: 14 correlated volatility features, or 20 characteristics with $R^2$ of $0.5\\%$. Which side describes your problem?</li></ol>",
      "whyItMatters": "The success of interpolating models in machine learning is sometimes quoted as a reason to drop regularisation in return prediction.",
      "hints": [
        "Between two points at fraction $t$ the interpolated noise is $(1-t)\\varepsilon_1+t\\varepsilon_2$.",
        "In high dimension two independent points are nearly orthogonal. What do the off-diagonal and diagonal entries of K look like?",
        "Think of effective dimension, not the number of columns."
      ],
      "keyPoints": [
        "For: Liang and Rakhlin bound the risk of minimum-norm interpolation when the dimension is comparable to $n$, for smooth kernels and data with favourable eigenvalue decay. Against: Rakhlin and Zhai prove that Laplace-kernel interpolation is inconsistent in fixed (odd) dimension for every choice of the width. Li, Zhang and Lin show in fixed dimension, for kernels whose eigenvalues decay like a power (Sobolev-type kernels and tangent kernels on the sphere; the Gaussian kernel is not covered), that the error is at least of order $n^{-\\epsilon}$ for every $\\epsilon\\gt0$. This rules out any polynomial rate. It does not by itself prove inconsistency.",
        "$\\sigma^2\\int_0^1\\big((1-t)^2+t^2\\big)dt=\\frac23\\sigma^2$, whatever $n$ is. More data give more noise to interpolate at the same rate.",
        "In high dimension the diagonal of $K$ exceeds what the smooth part explains by a constant, roughly $K\\approx\\text{(low-degree part)}+cI$. The constant $c$ acts as a ridge penalty.",
        "The results do not contradict each other: the asymptotic regimes differ.",
        "Correlated financial features have low effective dimension, and the noise is large. Both point to the second side. Where interpolation is not harmful, the best penalty is small, and a penalty tuned over a grid that reaches down to very small values loses little. The burden is on dropping it."
      ],
      "followUps": [
        "Design a simulation in which the effective dimension grows and find where interpolation catches up with tuned ridge at an R² of 1%."
      ],
      "source": {
        "label": "Rakhlin & Zhai (2018) — Consistency of Interpolation with Laplace Kernels is a High-Dimensional Phenomenon",
        "url": "https://arxiv.org/abs/1812.11167",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Interpolation with a kernel can generalise: in high dimension the geometry of the data regularises implicitly.",
          "refs": [
            {
              "label": "Liang & Rakhlin (2018) — Just Interpolate: Kernel \"Ridgeless\" Regression Can Generalize",
              "url": "https://arxiv.org/abs/1808.00387"
            }
          ]
        },
        {
          "position": "In fixed dimension it does not: noise is reproduced and the error does not vanish, or falls slower than any power of n.",
          "refs": [
            {
              "label": "Rakhlin & Zhai (2018) — Consistency of Interpolation with Laplace Kernels is a High-Dimensional Phenomenon",
              "url": "https://arxiv.org/abs/1812.11167"
            },
            {
              "label": "Li, Zhang & Lin (2023) — Kernel interpolation generalizes poorly",
              "url": "https://arxiv.org/abs/2303.15809"
            }
          ]
        }
      ]
    },
    {
      "id": "mt-hilb-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>\"We forecast returns with a Gaussian process and size each position by posterior mean over posterior variance. The model knows when it does not know, so we are protected in unusual markets.\"</p><ol><li>What does the posterior variance depend on? What does it not depend on?</li><li>Which variance belongs in the sizing rule: that of $f(x)$ or that of the return? How different are they at an $R^2$ of $1\\%$?</li><li>Construct a case with a small posterior variance and a badly wrong forecast.</li><li>In what sense is the claim right, and which experiment would show whether the protection is worth anything?</li></ol>",
      "whyItMatters": "Error bars that come from the prior look exactly like error bars that come from the data.",
      "hints": [
        "Look for y in the variance formula.",
        "$\\mathrm{Var}(r)=v+\\sigma^2$ with $v\\le\\tau^2$.",
        "Double the length-scale and see what happens to v at an unusual point."
      ],
      "keyPoints": [
        "It depends on the inputs, the kernel and $\\sigma^2$. It does not depend on $y$: two years of bad forecasts leave it unchanged unless the hyperparameters are re-estimated.",
        "For the risk of the position it is $v+\\sigma^2$. With $\\tau^2=0.01$ and $\\sigma^2=0.99$ this lies between $0.99$ and $1.00$, so the \"model uncertainty\" part changes sizes by at most 1%. Dividing by $v$ alone would size by the kernel's idea of density.",
        "A length-scale that is too long makes distant points count as neighbours: $v$ is small everywhere and the mean is a smooth average over different regimes. Volatility clustering is another case, since a constant $\\sigma^2$ is wrong on exactly the unusual days.",
        "What is right: with a decaying kernel the mean returns to zero far from the data, so positions shrink. That comes from the mean, not from the variance, and only for inputs that are unusual in the chosen features.",
        "Test: sort days by v and compare realised squared forecast errors and realised performance across groups, against a plain volatility forecast."
      ],
      "followUps": [
        "Which quantity would you monitor live to notice that the kernel has become wrong?"
      ],
      "source": {
        "label": "Rasmussen & Williams, §2.2, eqs. (2.23)–(2.26)",
        "url": "https://gaussianprocess.org/gpml/chapters/",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "mt-hilb-r1",
      "title": "Interpolate or shrink? Kernel regression without a penalty in low and higher dimension",
      "level": "replication",
      "hours": "5–8",
      "paper": {
        "label": "Rakhlin & Zhai (2018) — Consistency of Interpolation with Laplace Kernels is a High-Dimensional Phenomenon",
        "url": "https://arxiv.org/abs/1812.11167"
      },
      "goal": "Rakhlin and Zhai prove that interpolation with the kernel $e^{-c\\|x-y\\|}$ is not consistent when the dimension stays fixed, whatever the width $c$, even if it is chosen from the data. Reproduce the phenomenon in their setting (points in the unit ball, noise $\\pm1$), find the exact constant in one dimension, and measure how much a penalty buys. This is a check of a theorem by simulation. The paper itself has no table to match.",
      "data": "None. Simulation with stated seeds.",
      "steps": [
        "Draw $n$ points uniformly from the unit ball in $\\mathbf R^d$, $y=\\sin(3x_1)+\\xi$ with $\\xi=\\pm1$. Use $d=1,3,9$ and $n=50,200,800$, with 20, 20 and 8 repetitions.",
        "Fit the minimum-norm interpolant for $c\\in\\{0.1,0.3,1,3,10,30\\}$ through one eigendecomposition per $c$. Record the mean squared error against the true function on 1,000 new points, and keep the best $c$ with hindsight, which can only favour interpolation.",
        "Do the same for kernel ridge with $\\lambda$ from $10^{-2}$ to $10^3$, also with the best choice in hindsight.",
        "On paper: for $d=1$ and small $c$ the interpolant is nearly linear between neighbours. Show that the error from the noise is $\\frac23$ of the noise variance, for every $n$.",
        "Plot error against n on logarithmic axes for both methods and each dimension.",
        "Explain what the d = 9 results can and cannot say about consistency."
      ],
      "deliverables": [
        "Script with seeds.",
        "Figure with six curves.",
        "The derivation of 2/3.",
        "Half a page: what would you conclude for a model with 14 correlated features?"
      ],
      "acceptance": [
        "$d=1$, $c=0.1$: error 0.67, 0.66, 0.66 at $n=50,200,800$ (within 0.03 of 2/3). It does not fall with $n$.",
        "d = 1, best ridge: about 0.07, 0.035, 0.011. It falls with n.",
        "d = 3: best interpolation about 0.29, 0.26, 0.20; best ridge about 0.17, 0.09, 0.03.",
        "d = 9: best interpolation about 0.25, 0.14, 0.10; best ridge about 0.21, 0.08, 0.05. The gap is small at n = 50 and grows in relative terms.",
        "Allow 15% for other seeds. In every cell ridge has the smaller error, and the text says that both methods were tuned with hindsight."
      ],
      "extensions": [
        "Repeat with nine features that share one strong factor and find which dimension they behave like.",
        "Repeat with the noise raised to an R² of 1% and compare with the forecast zero."
      ]
    }
  ],
  "problems": [
    {
      "id": "mt-hilb-x1",
      "title": "The nearest long-only portfolio",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Shumway & Stoffer, Theorem B.1, applied to a convex set",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Let $S=\\{w\\in\\mathbf R^n:w_i\\ge0,\\ \\sum_iw_i=1\\}$ and let $g$ be a target that may have negative entries. The nearest portfolio in $S$ is $p=P_Sg$ in the Euclidean norm. Use the condition $\\langle g-p,\\ c-p\\rangle\\le0$ for all $c\\in S$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that if there is a number $\\tau$ with $p_i=\\max(g_i-\\tau,0)$ and $\\sum_ip_i=1$, then $p=P_Sg$.",
          "hints": [
            "Compare $g_i-p_i$ with $\\tau$ in the two cases $p_i\\gt0$ and $p_i=0$.",
            "$\\sum_i(c_i-p_i)=0$."
          ],
          "solution": "<p>$p$ is in $S$. If $p_i\\gt0$ then $g_i-p_i=\\tau$. If $p_i=0$ then $g_i\\le\\tau$, so $g_i-p_i\\le\\tau$. For $c\\in S$,</p>$$\\langle g-p,c-p\\rangle=\\sum_i(g_i-p_i-\\tau)(c_i-p_i),$$<p>because $\\sum_i(c_i-p_i)=1-1=0$. Terms with $p_i\\gt0$ vanish. Terms with $p_i=0$ are $(g_i-\\tau)c_i\\le0$. So the sum is $\\le0$, and by the projection theorem $p$ is the nearest point.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "p lies in S"
            },
            {
              "pts": 1,
              "item": "Uses that the differences sum to zero to subtract τ"
            },
            {
              "pts": 2,
              "item": "Both cases, and the conclusion from the projection theorem"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $p$ for $g=(0.6,0.5,-0.3,0.2)$. Compare its squared distance to $g$ with that of the usual fix: set negative weights to zero and rescale to sum one.",
          "hints": [
            "Guess which entries stay positive, solve for τ, then check the guess."
          ],
          "solution": "<p>Suppose entries 1, 2, 4 stay positive: $1.3-3\\tau=1$, $\\tau=0.1$, $p=(0.5,0.4,0,0.1)$. Check: $g_3=-0.3\\le\\tau$ and the others exceed $\\tau$. Squared distance: $3\\cdot0.01+0.09=0.12$.</p><p>Clip and rescale: $(0.6,0.5,0,0.2)/1.3=(0.462,0.385,0,0.154)$, squared distance $0.1246$. It is feasible but not nearest. The projection subtracts the same amount from every position, rescaling takes the same percentage.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "τ = 0.1 and p, with the check"
            },
            {
              "pts": 1,
              "item": "0.12 against 0.125"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Two targets differ by little: $g=(0.02,0.01,-0.5,-0.5)$ and $g'=(0.01,0.02,-0.5,-0.5)$. Compute the distance between the two results for both methods. Which theorem explains the difference?",
          "hints": [
            "$\\|g-g'\\|=0.0141$.",
            "For the projection only the first two entries stay positive."
          ],
          "solution": "<p>Projection: $0.03-2\\tau=1$, $\\tau=-0.485$, giving $(0.505,0.495,0,0)$ and $(0.495,0.505,0,0)$. Check: $-0.5\\le-0.485$. Distance $0.0141$, equal to the distance of the targets.</p><p>Clip and rescale: $(\\frac23,\\frac13,0,0)$ and $(\\frac13,\\frac23,0,0)$. Distance $\\frac{\\sqrt2}3=0.471$, that is 33 times as large.</p><p>A projection on a closed convex set satisfies $\\|P_Sg-P_Sg'\\|\\le\\|g-g'\\|$. Rescaling divides by the sum of the positive parts, here $0.03$, and multiplies noise by about $1/0.03$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both projections and the distance 0.0141"
            },
            {
              "pts": 1,
              "item": "Clip-and-rescale distance 0.471"
            },
            {
              "pts": 1,
              "item": "Names the 1-Lipschitz property and the small divisor"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Give one reason why a portfolio manager might still prefer another method to this projection.",
          "hints": [
            "In which norm is it nearest?"
          ],
          "solution": "<p>\"Nearest\" is measured in the Euclidean norm, which ignores volatility and correlation. The projection in the norm $\\sqrt{x^T\\Sigma x}$ minimises tracking variance and in general gives other weights, by a quadratic program. A second reason: if the total size of $g$ carries information, a target with sum far from one is changed a lot by any such projection.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Names a concrete reason, such as the norm that ignores risk"
            },
            {
              "pts": 1,
              "item": "Says what would be done instead or when it matters"
            }
          ]
        }
      ],
      "takeaway": "Projecting on a convex set is a threshold, not a rescaling, and it cannot amplify noise."
    },
    {
      "id": "mt-hilb-x2",
      "title": "A pricing rule is a vector: the stochastic discount factor by Riesz",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Riesz representation, applied to payoffs in L²",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>There are three equally likely states tomorrow. Payoffs are vectors in $\\mathbf R^3$ with $\\langle x,y\\rangle=\\mathbb E[xy]=\\frac13\\sum_sx_sy_s$. Two assets trade: a bond with payoff $\\mathbf 1=(1,1,1)$ and price $1$, and a stock with payoff $s=(2,1,0)$ and price $0.9$. Let $M=\\mathrm{span}\\{\\mathbf 1,s\\}$ be the traded payoffs and $\\pi:M\\to\\mathbf R$ the linear pricing rule.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find the unique $m\\in M$ with $\\pi(x)=\\mathbb E[mx]$ for all $x\\in M$.",
          "hints": [
            "Put $m=a\\mathbf 1+bs$ and price both assets."
          ],
          "solution": "<p>$\\mathbb E[s]=1$, $\\mathbb E[s^2]=\\frac53$. The two conditions are $a+b=1$ and $a+\\frac53b=0.9$. Subtract: $\\frac23b=-0.1$, so $b=-0.15$, $a=1.15$ and</p>$$m=1.15\\cdot\\mathbf 1-0.15\\,s=(0.85,\\ 1,\\ 1.15).$$<p>Uniqueness is Riesz's theorem on the Hilbert space $M$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Two correct pricing equations"
            },
            {
              "pts": 2,
              "item": "m = (0.85, 1, 1.15)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Describe all $m'\\in\\mathbf R^3$ that price both assets. Show that $m$ has the smallest variance among them.",
          "hints": [
            "$m'-m$ is orthogonal to $M$.",
            "Pythagoras."
          ],
          "solution": "<p>$\\mathbb E[(m'-m)x]=0$ for all $x\\in M$, so $m'-m\\in M^\\perp$. Orthogonal to $\\mathbf 1$ and $(2,1,0)$: multiples of $(1,-2,1)$. So $m'=m+c\\,(1,-2,1)$.</p><p>By Pythagoras $\\mathbb E[m'^2]=\\mathbb E[m^2]+\\mathbb E[(m'-m)^2]\\ge\\mathbb E[m^2]$. All of them have the same mean, since $\\mathbb E[m']=\\pi(\\mathbf 1)=1$. So $m$, the projection of every $m'$ on $M$, has the smallest variance.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "M⊥ and the family m + c(1,−2,1)"
            },
            {
              "pts": 2,
              "item": "Pythagoras and equal means"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Let $x$ be an excess return, $x\\in M$ with $\\pi(x)=0$. Show $\\dfrac{|\\mathbb E[x]|}{\\mathrm{sd}(x)}\\le\\dfrac{\\mathrm{sd}(m')}{\\mathbb E[m']}$ for every $m'$ that prices the assets. Evaluate both sides for $x=s-0.9$ and $m'=m$.",
          "hints": [
            "$0=\\mathbb E[m'x]=\\mathbb E[m']\\mathbb E[x]+\\mathrm{Cov}(m',x)$."
          ],
          "solution": "<p>$0=\\pi(x)=\\mathbb E[m'x]=\\mathbb E[m']\\,\\mathbb E[x]+\\mathrm{Cov}(m',x)$. By Cauchy-Schwarz $\\mathbb E[m']|\\mathbb E[x]|=|\\mathrm{Cov}(m',x)|\\le\\mathrm{sd}(m')\\,\\mathrm{sd}(x)$, and $\\mathbb E[m']=1\\gt0$. Divide.</p><p>For $x=s-0.9$, which costs $0.9-0.9=0$: $\\mathbb E[x]=0.1$, $\\mathrm{sd}(x)=\\sqrt{2/3}=0.816$, ratio $0.1225$. $\\mathrm{Var}(m)=\\frac13(0.0225+0+0.0225)=0.015$, $\\mathrm{sd}(m)=0.1225$. Equality: $m$ is linear in $s$, so the correlation is $-1$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Covariance identity and Cauchy-Schwarz"
            },
            {
              "pts": 1,
              "item": "Sharpe ratio 0.1225"
            },
            {
              "pts": 1,
              "item": "sd(m) = 0.1225, with the reason for equality"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Suppose the stock price were $0.05$. Compute $m$ and say what a negative entry of $m$ does and does not imply.",
          "hints": [
            "Solve again: $\\frac23b=0.05-1$."
          ],
          "solution": "<p>$b=-1.425$, $a=2.425$, $m=(-0.425,1,2.425)$. A negative entry of this particular $m$ does not prove an arbitrage, because other $m'=m+c(1,-2,1)$ may be positive. Here $c=0.45$ gives $(0.025,0.1,2.875)$, all positive, so prices are free of arbitrage. Riesz gives a pricing vector, not a positive one.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "m = (−0.425, 1, 2.425)"
            },
            {
              "pts": 1,
              "item": "Another m′ can be positive; no conclusion about arbitrage"
            }
          ]
        }
      ],
      "takeaway": "Linear pricing is an inner product. Its representer in the space of traded payoffs is the discount factor with the smallest variance, and its standard deviation divided by its mean is the largest Sharpe ratio."
    },
    {
      "id": "mt-hilb-x3",
      "title": "What a robust forecast does to a portfolio",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Dual norms and worst-case errors (lesson on norms); MML §3.1 for the norms",
        "url": "https://mml-book.github.io/",
        "relation": "motivated by"
      },
      "stem": "<p>A manager holds $n$ uncorrelated stocks with unit variance and maximises $\\alpha^Tw-\\frac\\gamma2\\|w\\|_2^2$, but knows $\\alpha$ only up to an error $\\delta$ with $\\|\\delta\\|\\le\\epsilon$. She maximises the worst case: $\\max_w\\min_{\\|\\delta\\|\\le\\epsilon}(\\alpha+\\delta)^Tw-\\frac\\gamma2\\|w\\|_2^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Take $\\|\\delta\\|_\\infty\\le\\epsilon$ (every forecast is off by at most $\\epsilon$). Find the optimal $w$.",
          "hints": [
            "The inner minimum is a dual norm.",
            "The problem separates by stock."
          ],
          "solution": "<p>The inner minimum is $\\alpha^Tw-\\epsilon\\|w\\|_1$. The problem is $\\sum_i\\big(\\alpha_iw_i-\\epsilon|w_i|-\\frac\\gamma2w_i^2\\big)$. For one stock, $w_i$ should have the sign of $\\alpha_i$, and with $u=|w_i|\\ge0$ the term is $(|\\alpha_i|-\\epsilon)u-\\frac\\gamma2u^2$, maximal at $u=\\max(|\\alpha_i|-\\epsilon,0)/\\gamma$. So</p>$$w_i=\\frac{\\mathrm{sign}(\\alpha_i)}\\gamma\\max(|\\alpha_i|-\\epsilon,0).$$",
          "rubric": [
            {
              "pts": 2,
              "item": "Penalty ε‖w‖₁"
            },
            {
              "pts": 2,
              "item": "Soft-threshold solution"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Take $\\|\\delta\\|_2\\le\\epsilon$ instead. Show that $w=\\frac1\\gamma\\max\\big(1-\\frac\\epsilon{\\|\\alpha\\|_2},0\\big)\\alpha$.",
          "hints": [
            "Fix $\\|w\\|_2=u$. Which direction is best?"
          ],
          "solution": "<p>The inner minimum is $\\alpha^Tw-\\epsilon\\|w\\|_2$. For fixed $\\|w\\|_2=u$ the best direction is that of $\\alpha$, by Cauchy-Schwarz, with value $(\\|\\alpha\\|_2-\\epsilon)u-\\frac\\gamma2u^2$. The maximum over $u\\ge0$ is at $u=\\max(\\|\\alpha\\|_2-\\epsilon,0)/\\gamma$. Then $w=u\\,\\alpha/\\|\\alpha\\|_2$, which is the claim.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Direction by Cauchy-Schwarz"
            },
            {
              "pts": 2,
              "item": "Optimal length and result"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Compute both for $\\alpha=(3,1,-2,0.5)$, $\\epsilon=1$, $\\gamma=2$. Compare with $\\epsilon=0$.",
          "hints": [
            "$\\|\\alpha\\|_2=\\sqrt{14.25}=3.775$."
          ],
          "solution": "<p>$\\epsilon=0$: $w=\\alpha/2=(1.5,0.5,-1,0.25)$.</p><p>$\\ell_\\infty$ error: $(1,0,-0.5,0)$. Two stocks are dropped.</p><p>$\\ell_2$ error: factor $1-1/3.775=0.735$, so $w=(1.10,0.37,-0.74,0.18)$. Same shape, 26% smaller.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unconstrained case"
            },
            {
              "pts": 1,
              "item": "(1, 0, −0.5, 0)"
            },
            {
              "pts": 1,
              "item": "(1.10, 0.37, −0.74, 0.18)"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The two answers disagree about whether to hold weak forecasts. What must you know about the errors to choose?",
          "hints": [
            "Think of one common error against many separate ones."
          ],
          "solution": "<p>The box allows every forecast to be wrong by $\\epsilon$ at once and in the worst direction, so a forecast below $\\epsilon$ has no guaranteed value. The ball limits the total error: if one forecast is badly wrong, the others are nearly right, so weak forecasts still help as a group. One needs to know how large errors are per stock and whether they are likely to be adverse together. A box with $\\epsilon$ equal to one standard error is a very cautious view for many stocks: its Euclidean radius is $\\epsilon\\sqrt n$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Per-stock against joint error budget"
            },
            {
              "pts": 1,
              "item": "Consequence for weak forecasts"
            }
          ]
        }
      ],
      "takeaway": "The error set decides the penalty through the dual norm: a box thresholds, a ball rescales."
    },
    {
      "id": "mt-hilb-x4",
      "title": "The exact Lipschitz constant of a very small network",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Miyato et al. (2018), §2.1, inequality (7)",
        "url": "https://arxiv.org/abs/1802.05957",
        "relation": "motivated by"
      },
      "stem": "<p>Let $f(x)=W_2\\,\\phi(W_1x)$ on $\\mathbf R^2$ with ReLU $\\phi$, $W_1=\\begin{pmatrix}1&2\\\\2&-2\\end{pmatrix}$ (singular values $3$ and $2$) and $W_2=(1,1)$. On a region where the set of active units is fixed, $f$ is linear with gradient $W_2DW_1$, where $D$ is diagonal with entries $0$ or $1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the product bound and the four possible gradients with their norms.",
          "hints": [
            "The rows of W₁ are added over the active units."
          ],
          "solution": "<p>$\\|W_2\\|=\\sqrt2$, so the bound is $3\\sqrt2=4.24$. Gradients: both active $(3,0)$, norm $3$; first only $(1,2)$, norm $\\sqrt5=2.24$; second only $(2,-2)$, norm $\\sqrt8=2.83$; none $(0,0)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Bound 4.24"
            },
            {
              "pts": 2,
              "item": "Four gradients and norms"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that $\\mathrm{Lip}(f)=3$. Do not forget to show that the value is reached.",
          "hints": [
            "Integrate the gradient along the segment from $x$ to $x'$.",
            "$W_1$ is invertible, so every sign pattern of $W_1x$ occurs."
          ],
          "solution": "<p><em>Upper bound.</em> Along the segment from $x$ to $x'$, $f$ is piecewise linear with gradients of norm at most $3$ on finitely many pieces. Adding the changes over the pieces gives $|f(x)-f(x')|\\le3\\|x-x'\\|$.</p><p><em>Reached.</em> Both units are active where $x_1+2x_2\\gt0$ and $2x_1-2x_2\\gt0$, for example near $(1,0)$. There $f(x)=3x_1$, and moving along $x_1$ changes $f$ at rate $3$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Upper bound along a segment"
            },
            {
              "pts": 1,
              "item": "A point in the region with both units active"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The bound is 41% too large although all units are active on the critical region. Explain with singular vectors.",
          "hints": [
            "The top left singular vector of $W_1$ is $u_1=(-1,2)/\\sqrt5$, up to sign. Compare with the direction of $W_2$."
          ],
          "solution": "<p>Equality needs the direction read by $W_2$, $(1,1)/\\sqrt2$, to be the direction in which $W_1$ has its largest output, $u_1=\\pm(-1,2)/\\sqrt5$. Their cosine is $\\frac1{\\sqrt{10}}=0.32$. The other singular direction $u_2=(2,1)/\\sqrt5$ has cosine $\\frac3{\\sqrt{10}}=0.95$. So $\\|W_2W_1\\|=\\sqrt2\\sqrt{(3\\cdot0.316)^2+(2\\cdot0.949)^2}=\\sqrt2\\sqrt{0.9+3.6}=3$. The second layer reads mostly the weaker direction of the first.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Condition for equality"
            },
            {
              "pts": 2,
              "item": "Cosines and the value 3 recovered"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "You estimate $\\|W_1\\|$ by power iteration on $W_1^TW_1$ from a start with $\\tan\\theta_0=2$. How many steps guarantee a relative error of the norm below $0.1\\%$? Is dividing $W_1$ by the estimate enough to certify $\\|W_1\\|\\le1$?",
          "hints": [
            "$\\|W_1x_k\\|\\ge\\sigma_1\\cos\\theta_k$ and $\\cos\\theta=1/\\sqrt{1+\\tan^2\\theta}$."
          ],
          "solution": "<p>It suffices that $\\cos\\theta_k\\ge0.999$, that is $\\tan\\theta_k\\le0.0448$. $2\\,(4/9)^k\\le0.0448$ gives $k\\ge\\log(44.7)/\\log(2.25)=4.69$, so $k=5$.</p><p>It is not a certificate. The estimate is at most $\\sigma_1$, so after division the norm is $\\sigma_1/\\hat\\sigma\\ge1$. After five steps it is at most $1/\\cos\\theta_5=1.0006$. Dividing by $\\hat\\sigma/0.999$ would certify, but only if $\\theta_0$ and the gap are known.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "k = 5 with the argument"
            },
            {
              "pts": 1,
              "item": "Estimate is a lower bound, so no certificate"
            }
          ]
        }
      ],
      "takeaway": "The product of norms assumes that each layer's strongest output is the next layer's strongest input."
    },
    {
      "id": "mt-hilb-x5",
      "title": "Which of these are kernels?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Gretton, Introduction to RKHS, sections 3.1–3.2",
        "url": "https://www.gatsby.ucl.ac.uk/~gretton/coursefiles/lecture4_introToRKHS.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Decide for each function on $\\mathbf R\\times\\mathbf R$ (or the set stated) whether it is positive definite. A proof or a small counterexample is needed.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "$k(x,y)=\\cos(x-y)$. If it is a kernel, describe its RKHS.",
          "hints": [
            "Addition theorem."
          ],
          "solution": "<p>$\\cos(x-y)=\\cos x\\cos y+\\sin x\\sin y=\\phi(x)^T\\phi(y)$ with $\\phi(x)=(\\cos x,\\sin x)$. So it is positive definite. The RKHS has dimension two: all functions $a\\cos x+b\\sin x$, with $\\|f\\|^2=a^2+b^2$. Kernel ridge with it fits one sine wave of period $2\\pi$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Feature map"
            },
            {
              "pts": 1,
              "item": "The two-dimensional space"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "$k(x,y)=\\max(1-|x-y|,0)$.",
          "hints": [
            "Length of the overlap of two unit intervals."
          ],
          "solution": "<p>Let $\\mathbf 1_x$ be the indicator of $[x,x+1]$. The overlap of $[x,x+1]$ and $[y,y+1]$ has length $\\max(1-|x-y|,0)$, so $k(x,y)=\\int\\mathbf 1_x(u)\\mathbf 1_y(u)\\,du$, an inner product in $L^2(\\mathbf R)$. It is positive definite. (The parabola $\\max(1-u^2,0)$ is not, although the two curves look alike.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Feature map as an overlap, or an equivalent idea"
            },
            {
              "pts": 1,
              "item": "States why an inner product is positive definite"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "$k(s,t)=\\max(s,t)$ on $[0,\\infty)$, and the distance $|x-y|$.",
          "hints": [
            "Two points are enough."
          ],
          "solution": "<p>$\\max$ at the points $1,2$: $\\begin{pmatrix}1&2\\\\2&2\\end{pmatrix}$ has determinant $-2$. Not positive definite.</p><p>$|x-y|$ at $0,1$: $\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$ has eigenvalues $\\pm1$. Not positive definite. In general a positive definite $k$ satisfies $k(x,y)^2\\le k(x,x)k(y,y)$; both functions violate this.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both counterexamples"
            },
            {
              "pts": 1,
              "item": "States the 2×2 condition"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "You estimate pairwise correlations of three stocks on different windows and get $0.9$, $0.9$ and $0.3$. Is the matrix a valid kernel matrix? If not, how large must the third correlation be?",
          "hints": [
            "$\\det=1+2abc-a^2-b^2-c^2$."
          ],
          "solution": "<p>$\\det=1+2\\cdot0.243-0.81-0.81-0.09=-0.224\\lt0$. Not valid: no three return series have these correlations. With $a=b=0.9$ the determinant is $1+1.62c-1.62-c^2\\ge0$, that is $(c-0.62)(c-1)\\le0$, so $0.62\\le c\\le1$. An optimiser given the original matrix would find a portfolio with negative variance.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Determinant −0.224"
            },
            {
              "pts": 2,
              "item": "Range 0.62 to 1"
            }
          ]
        }
      ],
      "takeaway": "To prove positive definiteness, find features. To disprove it, two or three points usually suffice."
    },
    {
      "id": "mt-hilb-x6",
      "title": "The sector kernel is a shrunk sector mean",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Kernel ridge in the sum form; Bach, §7.2 for the representer theorem",
        "url": "https://www.di.ens.fr/~fbach/ltfp_book.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Stocks belong to sectors. Let $k(x,y)=1$ if $x$ and $y$ are in the same sector and $0$ otherwise. You observe $y_i$ for $n$ stocks, $n_g$ of them in sector $g$ with mean $\\bar y_g$, and fit kernel ridge with $\\sum_i(y_i-f(x_i))^2+\\lambda\\|f\\|^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $k$ is positive definite and describe $H$ and its norm.",
          "hints": [
            "One feature per sector."
          ],
          "solution": "<p>With $\\phi(x)$ the unit vector of the sector of $x$, $k(x,y)=\\phi(x)^T\\phi(y)$. $H$ consists of the functions that are constant within sectors, $f=\\sum_gc_g\\mathbf 1_g$, with $\\|f\\|^2=\\sum_gc_g^2$. Check of (3): $\\langle f,k(\\cdot,x)\\rangle=c_{g(x)}=f(x)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Feature map"
            },
            {
              "pts": 2,
              "item": "Space and norm"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that the fit is $\\hat c_g=\\dfrac{n_g}{n_g+\\lambda}\\,\\bar y_g$ and that $\\mathrm{df}=\\sum_g\\dfrac{n_g}{n_g+\\lambda}$.",
          "hints": [
            "The problem separates by sector.",
            "$K$ is block diagonal with blocks of ones."
          ],
          "solution": "<p>The objective is $\\sum_g\\big[\\sum_{i\\in g}(y_i-c_g)^2+\\lambda c_g^2\\big]$. Setting the derivative to zero: $-2n_g(\\bar y_g-c_g)+2\\lambda c_g=0$, which gives the claim. Each term is strictly convex, so this is the minimum.</p><p>A block of ones of size $n_g$ has the eigenvalue $n_g$ once and $0$ otherwise. By $\\mathrm{df}=\\sum_jd_j/(d_j+\\lambda)$ the formula follows.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Shrunk mean"
            },
            {
              "pts": 2,
              "item": "Eigenvalues and df"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Three sectors have $n_g=5,20,1$ and means $2,1,-3$ (percent per month). Compute the fits for $\\lambda=5$ and $\\lambda=20$. If single-stock noise has a standard deviation of $9\\%$ and true sector effects have a standard deviation of $2\\%$, which $\\lambda$ does the Gaussian process view suggest?",
          "hints": [
            "$\\lambda=\\sigma^2/\\tau^2$."
          ],
          "solution": "<p>$\\lambda=5$: factors $\\frac12,\\frac45,\\frac16$, fits $1.0,\\ 0.8,\\ -0.5$, $\\mathrm{df}=1.47$. $\\lambda=20$: factors $0.2,0.5,0.048$, fits $0.40,\\ 0.50,\\ -0.14$, $\\mathrm{df}=0.75$. The most extreme sample mean belongs to the smallest sector and is shrunk the most. At $\\lambda=20$ the order of the first two sectors is reversed.</p><p>The prior is $\\tau^2k$, so $\\lambda=\\sigma^2/\\tau^2=81/4=20.25$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both sets of fits"
            },
            {
              "pts": 1,
              "item": "λ ≈ 20"
            },
            {
              "pts": 1,
              "item": "Remark on small sectors or on the change of order"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Someone copies $\\lambda=20$ into software that minimises $\\frac1n\\sum_i(y_i-f(x_i))^2+\\lambda\\|f\\|^2$ with $n=26$. What are the fitted sector effects, and what should have been entered?",
          "hints": [
            "Multiply the objective by n."
          ],
          "solution": "<p>The software solves the sum form with $n\\lambda=520$. The factors are $\\frac5{525}=0.0095$, $\\frac{20}{540}=0.037$, $\\frac1{521}=0.0019$, and the fits $0.019,\\ 0.037,\\ -0.006$: practically zero. The right input is $20/26=0.77$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "λ becomes 520, with the fits"
            },
            {
              "pts": 1,
              "item": "0.77"
            }
          ]
        }
      ],
      "takeaway": "A partition kernel gives shrinkage of group means. The penalty is the ratio of noise variance to the variance of true group effects."
    }
  ]
});
