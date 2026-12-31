LAB.module("mt", {
  "id": "mt-dist",
  "order": 5,
  "title": "Distances between distributions, and approximation",
  "summary": "How far apart two distributions are, measured with a kernel and by moving mass; what a robust portfolio over a ball of distributions really penalises; and how networks and random features approximate functions, up to the kernel limit of very wide networks. The thread to follow: every distance is a largest difference of means over a class of functions, and every guarantee has an assumption that returns can break.",
  "sources": [
    {
      "label": "Gretton, Borgwardt, Rasch, Schölkopf & Smola (2012) — A Kernel Two-Sample Test",
      "url": "https://jmlr.org/papers/v13/gretton12a.html"
    },
    {
      "label": "Peyré & Cuturi — Computational Optimal Transport",
      "url": "https://arxiv.org/abs/1803.00567"
    },
    {
      "label": "Kuhn, Mohajerin Esfahani, Nguyen & Shafieezadeh-Abadeh (2019) — Wasserstein Distributionally Robust Optimization",
      "url": "https://arxiv.org/abs/1908.08729"
    },
    {
      "label": "Rahimi & Recht (2007) — Random Features for Large-Scale Kernel Machines",
      "url": "https://people.eecs.berkeley.edu/~brecht/papers/07.rah.rec.nips.pdf"
    },
    {
      "label": "Sutherland & Schneider (2015) — On the Error of Random Fourier Features",
      "url": "https://arxiv.org/abs/1506.02785"
    },
    {
      "label": "Jacot, Gabriel & Hongler (2018) — Neural Tangent Kernel",
      "url": "https://arxiv.org/abs/1806.07572"
    },
    {
      "label": "Chizat, Oyallon & Bach (2019) — On Lazy Training in Differentiable Programming",
      "url": "https://arxiv.org/abs/1812.07956"
    }
  ],
  "lessons": [
    {
      "id": "mt-dist-1",
      "title": "Has the distribution moved? Maximum mean discrepancy",
      "minutes": 95,
      "links": [
        {
          "label": "Gretton et al. (2012), §2.2–2.3 and §8",
          "url": "https://jmlr.org/papers/v13/gretton12a.html"
        },
        {
          "label": "Gretton, lecture notes on kernels, §4",
          "url": "https://www.gatsby.ucl.ac.uk/~gretton/coursefiles/lecture4_introToRKHS.pdf"
        },
        {
          "label": "Chwialkowski, Sejdinovic & Gretton (2014), §4.1",
          "url": "https://arxiv.org/abs/1408.5404"
        },
        {
          "label": "On this site: kernels and kernel ridge",
          "url": "#/m/mt-hilb/learn/2"
        },
        {
          "label": "On this site: clustered rows break a two-sample test",
          "url": "#/m/asd-deploy-monitor/learn/3"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The one place where Riesz is used: it turns “the average of $f$ under $P$” into an inner product.</li><li>“Largest difference of means” and “distance between two means” are the same number, by Cauchy-Schwarz.</li><li>In the permutation theorem, find the single assumption on the data. Then ask whether daily returns satisfy it.</li><li>What the bandwidth does in the frequency formula.</li></ul><h3>Predict before you read</h3><ol><li>Two samples come from the same law. Can the unbiased estimate of $\\mathrm{MMD}^2$ be negative? How often?</li><li>A stationary GARCH series is cut in half and tested at the 5% level with permuted days. How often is a change reported: 5%, 15% or 50%?</li><li>With 500 days on each side, which is easier to detect: a Sharpe ratio that falls from one to zero, or volatility that rises by half?</li></ol><h3>Leave with</h3><p>MMD compares two laws through the average of a kernel. The permutation test is valid for every sample size, but only for exchangeable data.</p><h3>Equity-QR angle</h3><p>A distribution test on raw returns is a volatility test. Divide by past volatility first if you want to ask about shape, and use other tools if you want to ask about the mean.</p>"
    },
    {
      "id": "mt-dist-2",
      "title": "Moving mass: Wasserstein distance and robust portfolios",
      "minutes": 100,
      "links": [
        {
          "label": "Peyré & Cuturi, Remarks 2.28–2.32 and ch. 6",
          "url": "https://arxiv.org/abs/1803.00567"
        },
        {
          "label": "Kuhn et al. (2019), §1–3 and Proposition 3",
          "url": "https://arxiv.org/abs/1908.08729"
        },
        {
          "label": "Mohajerin Esfahani & Kuhn (2015), §7.1–7.2",
          "url": "https://arxiv.org/abs/1505.05116"
        },
        {
          "label": "On this site: robust optimisation over an uncertain mean",
          "url": "#/m/cvx-portfolio/learn/2"
        },
        {
          "label": "On this site: strong duality",
          "url": "#/m/cvx-duality/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The proof on the line: a distance between numbers is the length of the set of thresholds between them.</li><li>Which direction of the duality takes one line, and which needs a linear program.</li><li>The worst law for a linear loss moves every scenario by the same vector. What does that say about the word “distributional”?</li><li>The penalty is a dual norm, never squared.</li></ul><h3>Predict before you read</h3><ol><li>Volatility goes from $1\\%$ to $1.5\\%$ a day and the mean stays. Is $W_1$ zero, about $0.4\\%$ or about $0.5\\%$?</li><li>The transport cost is the largest error over all stocks. What does robustness then do to a fully invested long-only book?</li><li>Two random halves of the same 2,000 days of 49 industry returns: how far apart are they in $W_1$, compared with a typical mean return of $0.05\\%$ a day?</li></ol><h3>Leave with</h3><p>Wasserstein distance has the unit of the data. A Wasserstein ball turns into a norm penalty, and its radius is a tuning constant.</p><h3>Equity-QR angle</h3><p>Before you add “distributional robustness” to an optimiser, write down the penalty that it amounts to on your feasible set. Sometimes it is a constant.</p>"
    },
    {
      "id": "mt-dist-3",
      "title": "Approximating a function: ReLU networks and random features",
      "minutes": 95,
      "links": [
        {
          "label": "Rahimi & Recht (2007), §1–3",
          "url": "https://people.eecs.berkeley.edu/~brecht/papers/07.rah.rec.nips.pdf"
        },
        {
          "label": "Sutherland & Schneider (2015), §1–2",
          "url": "https://arxiv.org/abs/1506.02785"
        },
        {
          "label": "Prince, Understanding Deep Learning, §3.2",
          "url": "https://udlbook.github.io/udlbook/"
        },
        {
          "label": "On this site: the general Hoeffding inequality",
          "url": "#/m/hds-conc/learn/0"
        },
        {
          "label": "On this site: reading “The Virtue of Complexity”",
          "url": "#/m/hds-ridge/learn/3"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The network of the first theorem is written down from the values of $f$. No training takes place.</li><li>Bochner turns a kernel into an average, and an average can be sampled.</li><li>Two forms of random features with the same mean. The bounds and the variances rank them differently.</li><li>Inequality (4): the error of the kernel is divided by $\\lambda$.</li></ul><h3>Predict before you read</h3><ol><li>How many random features are needed for an error of $0.1$ in one kernel value: 100, 1,000 or 100,000? Does the dimension matter?</li><li>The exact kernel solution costs $n^3$. At $n=500$, are 1,000 random features faster?</li><li>When the signal explains 2% of the variance, how much accuracy is lost with 300 features?</li></ol><h3>Leave with</h3><p>A wide model with random features is kernel ridge with a noisy kernel. Its number of features is a computing budget and not a measure of complexity.</p><h3>Equity-QR angle</h3><p>At the signal-to-noise ratio of returns you shrink hard, and hard shrinkage forgives a crude kernel. A few hundred features and several seeds go a long way.</p>"
    },
    {
      "id": "mt-dist-4",
      "title": "Very wide networks are kernel methods, sometimes",
      "minutes": 35,
      "links": [
        {
          "label": "Jacot, Gabriel & Hongler (2018)",
          "url": "https://arxiv.org/abs/1806.07572"
        },
        {
          "label": "Lee et al. (2019), §2",
          "url": "https://arxiv.org/abs/1902.06720"
        },
        {
          "label": "Chizat, Oyallon & Bach (2019), §1–2",
          "url": "https://arxiv.org/abs/1812.07956"
        }
      ],
      "focus": "<p>This short lesson is complete on this page. It answers one question: in which sense is a very wide network a kernel method, and when does that picture stop being true? Sources: Jacot, Gabriel and Hongler (2018); Lee et al. (2019), §2; Chizat, Oyallon and Bach (2019), §1 and §2.</p>\n<h3>The linearised network</h3>\n<p>Let $f(x;\\theta)$ be a network with $p$ parameters and one output, started at $\\theta_0$. Near $\\theta_0$, to first order,</p>\n$$f_{\\text{lin}}(x;\\theta)=f(x;\\theta_0)+\\nabla_\\theta f(x;\\theta_0)^T(\\theta-\\theta_0).$$\n<p>This is linear in $\\theta$ and still nonlinear in $x$. It is a regression on $p$ fixed features, the gradients at the start. The kernel of these features is the <strong>tangent kernel</strong></p>\n$$\\Theta(x,x')=\\nabla_\\theta f(x;\\theta_0)^T\\nabla_\\theta f(x';\\theta_0).$$\n<p>Write $J$ for the $n\\times p$ matrix of gradients at the training points, $\\Theta=JJ^T$ for the kernel matrix, $\\Theta(x,X)$ for the row of kernel values between $x$ and the training points, and $f_0$ for the outputs at the start.</p>\n<div class=\"thm\"><p><strong>Theorem (gradient descent on the linear model is kernel regression).</strong> Train $f_{\\text{lin}}$ by gradient descent with step $\\eta$ on the squared loss $\\frac12\\|f(X)-y\\|^2$. After $t$ steps</p>\n$$f_t(x)=f_0(x)+\\Theta(x,X)\\,\\Theta^{-1}\\big(I-(I-\\eta\\Theta)^t\\big)\\,(y-f_0(X)),$$\n<p>provided $\\Theta$ is invertible. If also $0\\lt\\eta\\lt2/\\lambda_{\\max}(\\Theta)$, then as $t\\to\\infty$ this tends to $f_0(x)+\\Theta(x,X)\\Theta^{-1}(y-f_0(X))$, kernel regression on the residual $y-f_0(X)$ without penalty.</p></div>\n<p><em>Proof.</em> Let $r_t=f_t(X)-y$. One step is $\\theta_{t+1}=\\theta_t-\\eta J^Tr_t$, so $r_{t+1}=r_t-\\eta JJ^Tr_t=(I-\\eta\\Theta)r_t$ and $r_t=(I-\\eta\\Theta)^tr_0$. Summing the steps, $\\theta_t-\\theta_0=-\\eta J^T\\sum_{s\\lt t}(I-\\eta\\Theta)^sr_0$. The geometric sum is $\\eta\\sum_{s\\lt t}(I-\\eta\\Theta)^s=\\Theta^{-1}(I-(I-\\eta\\Theta)^t)$. Multiply by $\\nabla_\\theta f(x;\\theta_0)^T$, note $\\nabla_\\theta f(x;\\theta_0)^TJ^T=\\Theta(x,X)$, and insert $r_0=f_0(X)-y$. For the limit, $\\Theta$ is positive definite, so all eigenvalues of $I-\\eta\\Theta$ lie strictly between $-1$ and $1$. $\\blacksquare$</p>\n<p>Along an eigenvector of $\\Theta$ with eigenvalue $\\mu$, the share $1-(1-\\eta\\mu)^t$ of the target has been fitted after $t$ steps. Directions with large $\\mu$ are learned first. Stopping early leaves the directions with small $\\mu$ mostly unfitted, much like the ridge factor $\\frac\\mu{\\mu+\\lambda}$ of <a href=\"#/m/mt-hilb/learn/2\">kernel ridge</a>.</p>\n<h3>Why width makes the linear model accurate (stated)</h3>\n<p><strong>Theorem (Jacot et al.; quantitative form in Lee et al., Theorem 2.1).</strong> Let all hidden layers have width $m$, use the scaling $1/\\sqrt m$ in each layer (the “tangent” parametrisation), a smooth activation, and squared loss, and let the limiting kernel be positive definite on the training points. As $m\\to\\infty$ the kernel at the start converges in probability to a fixed function of the architecture. For a step size below a critical value, and with probability close to one over the random start, the kernel and the outputs differ from those of the linear model by $O(m^{-1/2})$ during the whole training (Lee et al. state this for inputs of norm at most one and call their statement informal; the precise version is in their appendix, which we did not check). <em>Idea.</em> Every single weight moves very little, because the work is shared by many; the gradient depends smoothly on the weights, so it hardly moves; but the sum of many small moves changes the output by order one.</p>\n<p>Our own run: one hidden layer, $\\tanh$, 20 training points with three inputs, output zero at the start, 2,000 full gradient steps (training error zero to four digits), 3 seeds.</p>\n<table><thead><tr><th>width</th><th>32</th><th>128</th><th>512</th><th>2,048</th></tr></thead><tbody><tr><td>relative change of the kernel matrix</td><td>0.49</td><td>0.17</td><td>0.057</td><td>0.014</td></tr><tr><td>distance to the linear model on new points, relative</td><td>0.52</td><td>0.31</td><td>0.11</td><td>0.029</td></tr></tbody></table>\n<p>The kernel change falls by a factor of three to four when the width is multiplied by four, close to $1/m$ and faster than the general $m^{-1/2}$, which would give two. The reason is our start: to make the output zero, every unit has a twin with the same inner weights and the opposite outer weight. The twins move in opposite directions, and their first-order contributions to the change of the kernel cancel, so what remains is of second order. A start without twins would show the slower rate.</p>\n<h3>By hand: laziness is a matter of scale, not only of width</h3>\n<p>Chizat, Oyallon and Bach point out that the same thing happens to <em>any</em> smooth model if its output is multiplied by a large $\\alpha$ and it starts at output zero. They call it <strong>lazy training</strong>. The smallest example has two parameters.</p>\n<div class=\"ex\"><p>Fit one target value $y$ with $f(a,b)=\\alpha ab$, start $a=1$, $b=0$, gradient flow on $\\frac12(f-y)^2$. The gradient of $f$ is $\\alpha(b,a)$, so the tangent kernel is the number $\\Theta=\\alpha^2(a^2+b^2)$, at the start $\\alpha^2$.</p><ul><li><em>A conserved quantity.</em> $\\dot a=-\\alpha(f-y)b$ and $\\dot b=-\\alpha(f-y)a$, so $\\frac d{dt}(a^2-b^2)=0$ and $a^2-b^2=1$ always.</li><li><em>The end.</em> Training ends at $ab=y/\\alpha$. From $(a^2+b^2)^2=(a^2-b^2)^2+4a^2b^2$ we get $a^2+b^2=\\sqrt{1+4y^2/\\alpha^2}$.</li><li><em>Change of the kernel</em> for $y=1$: $\\alpha=1$: $\\sqrt5-1=124\\%$. $\\alpha=3$: $\\sqrt{1+\\frac49}-1=20\\%$. $\\alpha=10$: $\\sqrt{1.04}-1=2\\%$.</li></ul><p>In all three cases the target is fitted exactly. For $\\alpha=10$ the parameters go from $(1,0)$ to $(1.005,0.0995)$ while the linear model ends at $(1,0.1)$: practically the same. For $\\alpha=1$ the “feature” $a$ grows from $1$ to $1.27$, and the linear model misses that.</p></div>\n<p>Width and scale are the same effect. In the network above every unit contributes $1/\\sqrt m$, so a wide network is a sum of many small parts whose joint gradient is large compared with what any one of them has to change. Raising $\\alpha$ to $16$ at width 128 made the kernel change fall from $0.17$ to $0.0035$, without a single extra unit. (In general the change falls like $1/\\alpha$; with the twin start it falls faster.)</p>\n<h3>Where the analogy fails</h3>\n<ul><li><strong>No feature learning.</strong> In the lazy regime the features are those of the random start. A kernel chosen by a random draw cannot discover that 3 of 100 characteristics matter. Networks in practice often work outside this regime; Chizat et al. find that convolutional networks lose performance when they are pushed into it.</li><li><strong>The parametrisation decides.</strong> With the factor $\\frac1m$ in place of $\\frac1{\\sqrt m}$ for two layers, the wide limit is a different one, in which the weights do move.</li><li><strong>The theorem is about gradient descent with small steps, squared loss and fixed depth and data as the width grows.</strong> It says nothing directly about large steps, or about depth that grows with width.</li></ul>\n<h3>Leave with</h3><p>A very wide network, trained gently and scaled as in the theorem, is kernel regression with the tangent kernel at its random start. That explains why it can fit everything and still behave. It does not explain what networks learn beyond kernels.</p>\n<h3>Equity-QR angle</h3><p>For a small tabular return model, compare your network with kernel ridge on its own tangent kernel, or simply with <a href=\"#/m/mt-dist/learn/2\">random features</a>. If the forecasts agree, the network learned no features, and the cheaper model with a penalty you can control is the better choice.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Mean embedding",
      "formula": "\\mu_P(t)=\\mathbb E_Pk(X,t),\\qquad \\mathbb E_Pf(X)=\\langle f,\\mu_P\\rangle",
      "note": "Exists if E√k(X,X) is finite, so always for a bounded kernel."
    },
    {
      "term": "MMD",
      "formula": "\\mathrm{MMD}=\\sup_{\\|f\\|\\le1}(\\mathbb E_Pf-\\mathbb E_Qf)=\\|\\mu_P-\\mu_Q\\|",
      "note": "Witness function: μ_P − μ_Q, up to a factor."
    },
    {
      "term": "Unbiased estimate of MMD²",
      "formula": "\\frac1{m(m-1)}\\sum_{i\\ne j}k(x_i,x_j)+\\frac1{n(n-1)}\\sum_{i\\ne j}k(y_i,y_j)-\\frac2{mn}\\sum_{i,j}k(x_i,y_j)",
      "note": "Independent observations. Can be negative."
    },
    {
      "term": "MMD in frequencies",
      "formula": "\\mathrm{MMD}^2=\\int|\\varphi_P(w)-\\varphi_Q(w)|^2\\Lambda(dw),\\qquad\\text{Gaussian kernel: }\\Lambda=N(0,h^{-2}I)",
      "note": "Large h: only the means count, h²MMD² → ‖difference of means‖²."
    },
    {
      "term": "Permutation p-value",
      "formula": "p=\\frac{1+\\#\\{b:T_b\\ge T_0\\}}{B+1},\\qquad\\Pr(p\\le\\alpha)\\le\\alpha",
      "note": "Every sample size, every statistic. Needs an exchangeable pooled sample."
    },
    {
      "term": "Wasserstein distance",
      "formula": "W_p(P,Q)=\\inf_{X\\sim P,\\,Y\\sim Q}(\\mathbb E\\|X-Y\\|^p)^{1/p}",
      "note": "Unit of the data. W₁ ≤ W_p."
    },
    {
      "term": "W₁ on the line",
      "formula": "W_1=\\int|F-G|\\,dt=\\int_0^1|F^{-1}(u)-G^{-1}(u)|\\,du",
      "note": "Two samples of equal size: mean absolute difference of the sorted values."
    },
    {
      "term": "Location, scale, shape",
      "formula": "W_2^2=(m_1-m_2)^2+(s_1-s_2)^2+2s_1s_2(1-\\rho)",
      "note": "On the line. ρ is the correlation of the quantile functions; 1 for two normal laws."
    },
    {
      "term": "Kantorovich-Rubinstein",
      "formula": "W_1(P,Q)=\\sup_{\\mathrm{Lip}(\\phi)\\le1}(\\mathbb E_P\\phi-\\mathbb E_Q\\phi)",
      "note": "Loss with Lipschitz constant L: expected values differ by at most L·W₁."
    },
    {
      "term": "Robust linear loss",
      "formula": "\\sup_{W_p(Q,\\hat P)\\le\\varepsilon}\\mathbb E_Q[-w^T\\xi]=-\\hat\\mu^Tw+\\varepsilon\\|w\\|_*",
      "note": "Dual norm of the transport cost, not squared. Unbounded support."
    },
    {
      "term": "Robust standard deviation",
      "formula": "\\sup_{W_2(Q,\\hat P)\\le\\varepsilon}\\mathrm{sd}_Q(w^T\\xi)=\\mathrm{sd}_{\\hat P}(w^T\\xi)+\\varepsilon\\|w\\|_*",
      "note": "Same for the root mean square, hence the square-root lasso."
    },
    {
      "term": "Robust long-only weights",
      "formula": "w_i\\propto(\\hat\\mu_i-\\nu)_+,\\qquad\\Big(\\sum_j(\\hat\\mu_j-\\nu)_+^2\\Big)^{1/2}=\\varepsilon",
      "note": "Euclidean cost, no risk term. The radius sets the breadth."
    },
    {
      "term": "Rate of the empirical law",
      "formula": "\\mathbb EW_1(\\hat P_n,P)\\asymp n^{-1/d}\\ (d\\ge3),\\qquad n^{-1/2}\\ (d=1)",
      "note": "Upper bound under enough moments, lower bound for laws with a density. Do not choose ε this way."
    },
    {
      "term": "ReLU interpolation",
      "formula": "\\sup_{[0,1]}|g-f|\\le\\omega_f(1/n),\\qquad\\le\\tfrac L{2n}\\text{ if Lipschitz}",
      "note": "n units and an intercept, n+1 knots. Existence, not learning."
    },
    {
      "term": "Random Fourier features",
      "formula": "z(x)=\\tfrac1{\\sqrt D}(\\cos w_j^Tx,\\sin w_j^Tx)_{j\\le D},\\qquad\\mathbb Ez(x)^Tz(y)=k(x-y)",
      "note": "Gaussian kernel: w ~ N(0, h⁻²I)."
    },
    {
      "term": "Error at one pair",
      "formula": "\\Pr(|z(x)^Tz(y)-k|\\ge\\epsilon)\\le2e^{-D\\epsilon^2/2}\\ \\text{(pairs)},\\quad2e^{-D\\epsilon^2/3}\\ \\text{(phases)}",
      "note": "D counts draws; pairs have 2D columns."
    },
    {
      "term": "Crude kernel, strong ridge",
      "formula": "\\|S_\\lambda(K)-S_\\lambda(\\hat K)\\|\\le\\|K-\\hat K\\|/\\lambda,\\qquad S_\\lambda(K)=K(K+\\lambda I)^{-1}",
      "note": "The more you shrink, the fewer features you need."
    },
    {
      "term": "Linearised training",
      "formula": "f_t(x)=f_0(x)+\\Theta(x,X)\\Theta^{-1}(I-(I-\\eta\\Theta)^t)(y-f_0(X))",
      "note": "Tangent kernel Θ, squared loss, step below 2/λ_max."
    }
  ],
  "flashcards": [
    {
      "q": "Where is Riesz used in the theory of MMD?",
      "a": "$f\\mapsto\\mathbb E_Pf(X)$ is linear and bounded by $\\|f\\|\\,\\mathbb E\\sqrt{k(X,X)}$. Riesz gives the element $\\mu_P$ with $\\mathbb E_Pf=\\langle f,\\mu_P\\rangle$."
    },
    {
      "q": "Why is the largest difference of means over the unit ball equal to $\\|\\mu_P-\\mu_Q\\|$?",
      "a": "The difference for $f$ is $\\langle f,\\mu_P-\\mu_Q\\rangle$. Cauchy-Schwarz bounds it by $\\|\\mu_P-\\mu_Q\\|$ and the normalised difference attains the bound."
    },
    {
      "q": "Why are the terms $i=j$ left out of the estimate of $\\mathrm{MMD}^2$?",
      "a": "$\\mathbb Ek(X,X')$ is about two <em>independent</em> draws. $k(x_i,x_i)=1$ for the Gaussian kernel is the largest value and adds a bias of order $\\frac1m+\\frac1n$."
    },
    {
      "q": "What does the Gaussian-kernel MMD see for a very large bandwidth?",
      "a": "Only the means: $h^2\\,\\mathrm{MMD}^2\\to\\|\\mathbb EX-\\mathbb EY\\|^2$. In the frequency formula all weight sits near $w=0$."
    },
    {
      "q": "State the assumption and the conclusion of the permutation theorem.",
      "a": "The pooled sample is exchangeable under the null. Then $p=\\frac{1+\\#\\{T_b\\ge T_0\\}}{B+1}$ satisfies $\\Pr(p\\le\\alpha)\\le\\alpha$ for every sample size and statistic."
    },
    {
      "q": "Why does a permutation test reject too often on daily returns that did not change?",
      "a": "Volatility clusters, so days within one period resemble each other. Shuffled labels mix calm and wild days evenly, which real periods do not. In our GARCH simulation it rejected 49% of the time at the 5% level."
    },
    {
      "q": "May the median-rule bandwidth be computed from the data being tested?",
      "a": "Yes, from the <em>pooled</em> sample: it is the same for every permutation and is part of the statistic. Computing it from one group, or choosing the best of several afterwards, breaks the argument."
    },
    {
      "q": "Prove $W_1\\ge\\int|F-G|$ in two lines.",
      "a": "$\\mathbb E|X-Y|=\\int[\\Pr(X\\le t\\lt Y)+\\Pr(Y\\le t\\lt X)]\\,dt$, and the two probabilities differ by $F(t)-G(t)$, so their sum is at least $|F(t)-G(t)|$."
    },
    {
      "q": "KS, $W_1$ and total variation: what changes when an extreme loss is moved from $-5\\%$ to $-20\\%$?",
      "a": "KS and total variation do not change if the order of the points stays the same. $W_1$ grows by the mass times $15$ points."
    },
    {
      "q": "$W_2$ between $N(m_1,s_1^2)$ and $N(m_2,s_2^2)$?",
      "a": "$\\sqrt{(m_1-m_2)^2+(s_1-s_2)^2}$. Cauchy-Schwarz on the covariance gives the lower bound for any two laws with these moments; the increasing linear map attains it."
    },
    {
      "q": "Worst-case expected loss of $-w^T\\xi$ over a Wasserstein ball, and the worst law?",
      "a": "$-\\hat\\mu^Tw+\\varepsilon\\|w\\|_*$. The worst law shifts every scenario by $\\varepsilon v$ with $-w^Tv=\\|w\\|_*$. It is the robust-mean problem."
    },
    {
      "q": "Which transport cost makes the robust penalty useless for a fully invested long-only book?",
      "a": "The maximum norm. Its dual is $\\|w\\|_1$, which equals one for every such book."
    },
    {
      "q": "Why not choose the radius so that the ball contains the true law?",
      "a": "That radius is of order $n^{-1/d}$. For 49 industries and 1,000 days it is several percent a day, against mean returns of about $0.05\\%$. The guarantee only needs a few features of the law, so tune the radius."
    },
    {
      "q": "How does a ReLU network interpolate a function on $[0,1]$?",
      "a": "One unit per knot, with coefficient equal to the change of slope at the knot. The error is at most $\\omega_f(1/n)$, and $\\frac L{2n}$ for Lipschitz $f$."
    },
    {
      "q": "Why is $z(x)^Tz(y)$ unbiased for the kernel?",
      "a": "Bochner: $k(\\delta)=\\mathbb E\\cos(w^T\\delta)$, and $\\cos A\\cos B+\\sin A\\sin B=\\cos(A-B)$. In the phase form the extra cosine has a uniform angle and mean zero."
    },
    {
      "q": "Why do weak signals need fewer random features?",
      "a": "They call for a large $\\lambda$, and the fit changes by at most $\\|K-\\hat K\\|/\\lambda$ in norm. A heavily shrunk smoother has few degrees of freedom to get wrong."
    },
    {
      "q": "What is the tangent kernel, and what does gradient descent on the linearised network converge to?",
      "a": "$\\Theta(x,x')=\\nabla_\\theta f(x)^T\\nabla_\\theta f(x')$ at the start. The limit is kernel regression without penalty on $y-f_0(X)$; along an eigenvalue $\\mu$ the share fitted after $t$ steps is $1-(1-\\eta\\mu)^t$."
    },
    {
      "q": "What is lazy training, and what is missing in it?",
      "a": "The model fits the data while its gradient features stay as they were at the start, because the output scale or the width is large. No features are learned."
    }
  ],
  "projects": [
    {
      "id": "mt-dist-p1",
      "title": "A drift report that does not cry wolf",
      "level": "core",
      "hours": "6–9",
      "goal": "Build the report you would want each quarter: did the distribution of a return series change, by how much, and in what respect? First measure the false-alarm rate of every test on simulated data without change. Then run it on public data. An AI assistant can write the code; you predict the size of each test before you see it and explain each row of the final table.",
      "data": "Kenneth French Data Library: Fama/French 3 Factors [Daily] and 49 Industry Portfolios [Daily] (free). Market return = Mkt-RF + RF. The numbers below are from the file downloaded 31 December 2026, last day 30 October 2026. Simulated GARCH(1,1) with α = 0.10, β = 0.88 and normal shocks.",
      "steps": [
        "Write the unbiased MMD² with a Gaussian kernel and the median bandwidth of the pooled sample. Test it against the example with samples (0,1) and (1,2).",
        "Write a permutation test with a block length. Check on independent normal data that it rejects about 5% of the time at the 5% level.",
        "Before running: write down the rejection rate you expect on GARCH paths of 1,000 days without change, for single days and for blocks of 20, 50 and 100 days, and for KS with its usual p-value. Then simulate 1,000 paths.",
        "Repeat after dividing each return by an exponentially weighted volatility (weight 0.94) of earlier days only.",
        "Run all tests on the adjacent four-year blocks of the US market from 1999. Add W₁, W₂ and the split into location, scale and shape.",
        "Plot the witness function for the pair 2015-18 against 2019-22, raw and scaled, and say in one sentence what each shows.",
        "Do the same for three industries of your choice, and correct for the number of tests."
      ],
      "deliverables": [
        "Tested functions for MMD², the block permutation test, W₁ and the split of W₂².",
        "Table of false-alarm rates with your predictions next to them.",
        "The market table and two witness plots.",
        "One page: the report format you would use every quarter, and the alarm rule with its expected number of false alarms per year."
      ],
      "acceptance": [
        "Example: MMD² = 0.0389 (unbiased) and 0.4323 (with the diagonal).",
        "Independent normal data: rejection between 3% and 7%.",
        "GARCH, 1,000 paths of 1,000 days: single days about 49%, blocks of 20, 50 and 100 days about 31%, 17% and 8%, KS about 28%, single days after scaling about 5%; each within 4 points.",
        "Market, 2011-14 against 2015-18: p about 0.01 with single days and about 0.3 with blocks of 100 days. W₁ = 0.11 % a day, scale share about 59%.",
        "After scaling, exactly one of the six comparisons is below 5% with single days (1999-2002 against 2003-06, p about 0.02).",
        "The three shares of W₂² add to one."
      ],
      "extensions": [
        "Replace the block permutation by the wild bootstrap of Chwialkowski, Sejdinovic and Gretton and compare the false-alarm rates (memory 20 and 50 days gave 27% and 21% in our run).",
        "Use the vector of 49 industry returns, scaled, and ask whether the correlation structure moved. Which kernel bandwidth can see it?"
      ]
    },
    {
      "id": "mt-dist-p2",
      "title": "Replication: how much Wasserstein robustness helps in a simulated market",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "Mohajerin Esfahani & Kuhn (2015) — Data-driven Distributionally Robust Optimization Using the Wasserstein Metric, §7.2",
        "url": "https://arxiv.org/abs/1505.05116"
      },
      "goal": "Repeat the portfolio experiment of the paper in its simulated market of ten assets, where the truth is known. The object is the curve of true performance against the radius: it should improve up to a critical radius, then deteriorate towards the equal-weighted portfolio. Then ask how you would find the good radius without knowing the truth.",
      "data": "None. Return of asset i: common factor N(0, 2%) plus own part N(3%·i, 2.5%·i), all independent, i = 1..10. The second argument must be read as a standard deviation (with a variance the performance numbers of the paper cannot be matched). Objective: E(loss) + 10·CVaR of the loss at the 20% level, no short sales, ℓ₁ transport cost.",
      "steps": [
        "Derive the linear program (27) of the paper for unbounded support: the penalty is 51·ε·max w, because the steepest slope of the loss is 1 + 10/0.2 = 51.",
        "Write the true objective in closed form for a normal portfolio return and find the best portfolio numerically.",
        "For N = 30 and N = 300 training returns solve the program over a grid of radii from 0 to 1. Average the true performance, the reliability (how often the optimal value is above the true performance) and the effective number of holdings over at least 40 samples.",
        "Compare with the claims in the text of §7.2.A of the paper: improvement up to a critical radius, reliability near one at that radius, equal weights for large radii.",
        "Choose the radius by 5-fold cross-validation and by the bootstrap of §7.2.C. How much of the possible gain do you keep?",
        "Replace the normal market by returns with a drift that changes halfway through the sample. Does a larger radius help?"
      ],
      "deliverables": [
        "Solver with a test against the closed form for large ε.",
        "Figure: performance and reliability against ε for both sample sizes.",
        "Table: performance of ε = 0, best ε, cross-validated ε and equal weights.",
        "Half a page: what did robustness buy that a cap on the largest position would not?"
      ],
      "acceptance": [
        "True optimum −1.352; equal weights −1.073.",
        "N = 30 (100 samples, our run): −1.11 at ε = 0, best about −1.26 near ε = 0.05, −1.07 for ε ≥ 0.3. Each within 0.03.",
        "N = 300 (40 samples): −1.325 at ε = 0, best about −1.335 near ε = 0.01, reliability 0.8 there.",
        "Reliability at N = 30 rises from 0 at ε = 0 to at least 0.8 at ε = 0.05 and to 1 at ε = 0.1.",
        "The effective number of holdings increases with ε and reaches 10.",
        "The write-up says that the penalty is a multiple of the largest weight and tests that against a plain position cap."
      ],
      "extensions": [
        "Use Euclidean transport cost and compare the paths of the weights.",
        "Run N = 3,000 and check whether the best radius falls about like N^(−1/2)."
      ]
    },
    {
      "id": "mt-dist-p3",
      "title": "Watch a network turn into a kernel",
      "level": "stretch",
      "hours": "6–10",
      "goal": "See lazy training happen and stop happening. Train small one-layer networks of growing width and of growing output scale, compare each with kernel regression on its own tangent kernel, and find a target for which leaving the lazy regime clearly pays.",
      "data": "None. 20 training points with three normal inputs and an intercept, target sin(2x₁) + x₂x₃, 200 new points.",
      "steps": [
        "Write the network f(x) = (α/√m) Σ aⱼ tanh(wⱼᵀx) with every unit doubled and the second copy with opposite sign, so that f = 0 at the start. Write the tangent kernel in closed form and check it against numerical gradients.",
        "Solve the two-parameter example of the lesson numerically and compare the final kernel with √(1 + 4y²/α²).",
        "Train by full gradient descent with step 1/λ_max(Θ) for 2,000 steps at widths 32, 128, 512, 2,048 and α = 1. Record the relative change of the kernel matrix and the distance to the linear model after the same number of steps.",
        "Fix the width at 128 and vary α = 1, 4, 16.",
        "Change the target to one that depends on a single direction in 20 dimensions and use a few hundred points. Compare the test error of small-α training with that of the tangent kernel.",
        "Write down which of your results the theorem of Lee et al. predicts and which it does not."
      ],
      "deliverables": [
        "Kernel function with a gradient check.",
        "Two tables: width and output scale.",
        "One figure for the single-direction target: test error against α.",
        "Half a page: how would you find out whether a production model is in the lazy regime?"
      ],
      "acceptance": [
        "Two-parameter model, y = 1: final a² + b² = 2.2361, 1.2019 and 1.0198 for α = 1, 3, 10.",
        "Relative kernel change at widths 32, 128, 512, 2,048: about 0.49, 0.17, 0.057, 0.014 (mean of 3 seeds, within a factor of 1.5).",
        "Distance to the linear model falls from about 0.5 to about 0.03 over the same widths.",
        "At width 128 the kernel change is about 0.17, 0.044 and 0.0035 for α = 1, 4, 16.",
        "Training error is below 1e-3 in every run of the two tables, so the runs are comparable."
      ],
      "extensions": [
        "Use mean-field scaling 1/m and see how the kernel change depends on the width.",
        "Repeat with SGD and a large step size."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The basic theory of this module is settled; recent work is about using it. For kernel tests: choosing the kernel without cheating, and computing the test on large samples. For Wasserstein robustness: how to set the radius when the data drift, and whether the gain is more than diversification. For random features and wide networks: what they say about return prediction and how far the kernel picture reaches. The papers below were opened in December 2026 and only their abstracts or first pages were read; the descriptions rest on those, and none has been replicated here.",
    "threads": [
      {
        "title": "Choosing the kernel and paying for it",
        "why": "The power of MMD depends on the kernel, and choosing it on the tested data breaks the test. Ni and Huo treat the choice as model selection with a penalty for the size of the search space, and claim that the test stays valid although the kernel is optimised on the tested data. Choi, Pandey and Sarkar compute an approximate permutation test in less than quadratic time in fixed dimension and keep the optimal rate. Both assume independent observations.",
        "refs": [
          {
            "label": "Ni & Huo (May 2026) — Kernel Selection is Model Selection",
            "url": "https://arxiv.org/abs/2605.06883"
          },
          {
            "label": "Choi, Pandey & Sarkar (December 2026) — Minimax-Optimal Kernel Two-sample Testing in Sub-quadratic Time",
            "url": "https://arxiv.org/abs/2612.05470"
          }
        ]
      },
      {
        "title": "Tests without permutations",
        "why": "A studentised statistic built as a martingale has a normal limit, so one looks up a quantile and needs no permutations. Laumann, Liu and Barahona carry this idea from two-sample tests to tests of independence. The theory is for independent observations. A version for clustered volatility would be useful in finance, and is not in the paper.",
        "refs": [
          {
            "label": "Laumann, Liu & Barahona (May 2026) — A Martingale Kernel Independence Test",
            "url": "https://arxiv.org/abs/2605.22549"
          },
          {
            "label": "Chwialkowski, Sejdinovic & Gretton (2014) — A Wild Bootstrap for Degenerate Kernel Tests",
            "url": "https://arxiv.org/abs/1408.5404"
          }
        ]
      },
      {
        "title": "The radius under drift",
        "why": "If the law moves over time, old data are worth less and the ball should be centred at a weighted empirical law. Keehan, Anderson and Wiesemann bound the distance for such weights and report that triangular weights are a good simple choice (their experiments are on a newsvendor problem, not on portfolios). Long validates a grid of radii for a CVaR constraint on a reweighted validation set with a block bootstrap. Both replace “the ball contains the truth” by something that can be estimated.",
        "refs": [
          {
            "label": "Keehan, Anderson & Wiesemann (2025, revised November 2026) — Don't Look Back in Anger: Wasserstein DRO with Nonstationary Data",
            "url": "https://arxiv.org/abs/2510.18566"
          },
          {
            "label": "Long (2025) — Shift-Aware Gaussian-Supremum Validation for Wasserstein-DRO CVaR Portfolios",
            "url": "https://arxiv.org/abs/2512.16748"
          }
        ]
      },
      {
        "title": "Is robustness more than breadth?",
        "why": "For a long-only book and the penalised form of the robust objective, Chen shows that the radius sets the effective number of holdings and nothing else, and that a comparison with a benchmark of equal breadth leaves no in-sample advantage. On his A-share panels most, but not all, of the realised gain is recovered by a breadth rule. This is the sceptical reading of the formulas in this module.",
        "refs": [
          {
            "label": "Chen (2026) — Wasserstein penalisation as an endogenous breadth constraint in penalised mean–variance portfolio selection",
            "url": "https://arxiv.org/abs/2611.30046"
          },
          {
            "label": "Blanchet, Chen & Zhou (2018) — Distributionally Robust Mean-Variance Portfolio Selection with Wasserstein Distances",
            "url": "https://arxiv.org/abs/1802.04885"
          }
        ]
      },
      {
        "title": "Random features and return prediction",
        "why": "Dörsek studies the framework of Kelly, Malamud and Zhou from the side of function spaces. He finds structural limits of their sequence of models and proves convergence of ridge timing strategies in an infinite-dimensional model when the shrinkage vanishes slowly. Guo, Huang, Li and Yu find double descent in the data and yet no gain over the historical average.",
        "refs": [
          {
            "label": "Dörsek (December 2026) — A Hilbert space perspective on the virtue of complexity in return prediction",
            "url": "https://arxiv.org/abs/2612.47386"
          },
          {
            "label": "Guo, Huang, Li & Yu (August 2026) — (Mis)Understanding Benign Overfitting in Equity Return Prediction",
            "url": "https://arxiv.org/abs/2608.23761"
          }
        ]
      }
    ],
    "openQuestions": [
      "Is there a two-sample test for returns whose size is right at a few hundred days with persistent volatility, without first removing the volatility?",
      "How should a radius be chosen when it is re-estimated every month and the choice itself becomes a source of turnover?",
      "For which return targets does a trained network beat kernel ridge on its own tangent kernel out of sample, after costs?",
      "What is the right reference distance for “the inputs moved too far to trust the model”? Neither a p-value nor W₁ alone answers it."
    ],
    "brainstorm": [
      "Take the last alarm of a drift monitor you have seen. Was it volatility? How would the scaled test have looked?",
      "Write down the feasible set of your optimiser. For each of the three transport norms, what penalty do you get and what would it change?",
      "Pick a nonlinear model you use. How would you compute or approximate its tangent kernel, and what would you learn from the comparison?"
    ]
  }
});
