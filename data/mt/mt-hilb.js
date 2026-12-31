LAB.module("mt", {
  "id": "mt-hilb",
  "order": 4,
  "title": "Function spaces and kernels",
  "summary": "Projection, linear functionals, norms and kernels: the small set of theorems behind least squares, neutralisation, conditional expectation, Lipschitz bounds and kernel ridge. The thread to follow: the error of a best approximation is orthogonal to everything you were allowed to use.",
  "sources": [
    {
      "label": "Shumway & Stoffer — Time Series Analysis and Its Applications, 4th ed., Appendix B.1 (Hilbert spaces and the projection theorem)",
      "url": ""
    },
    {
      "label": "Deisenroth, Faisal & Ong — Mathematics for Machine Learning, §3.8, 4.5, 4.6",
      "url": "https://mml-book.github.io/"
    },
    {
      "label": "Gretton — Introduction to RKHS, and some simple kernel algorithms (lecture notes)",
      "url": "https://www.gatsby.ucl.ac.uk/~gretton/coursefiles/lecture4_introToRKHS.pdf"
    },
    {
      "label": "Bach — Learning Theory from First Principles, §7.1–7.3",
      "url": "https://www.di.ens.fr/~fbach/ltfp_book.pdf"
    },
    {
      "label": "Shalev-Shwartz & Ben-David — Understanding Machine Learning, ch. 16",
      "url": ""
    },
    {
      "label": "Rasmussen & Williams (2006) — Gaussian Processes for Machine Learning, §2.2, 6.1, 6.2",
      "url": "https://gaussianprocess.org/gpml/chapters/"
    },
    {
      "label": "Miyato, Kataoka, Koyama & Yoshida (2018) — Spectral Normalization for Generative Adversarial Networks",
      "url": "https://arxiv.org/abs/1802.05957"
    }
  ],
  "lessons": [
    {
      "id": "mt-hilb-1",
      "title": "Projection: one theorem, many uses",
      "minutes": 85,
      "links": [
        {
          "label": "Shumway & Stoffer, Appendix B.1",
          "url": ""
        },
        {
          "label": "MML §3.8 (orthogonal projections)",
          "url": "https://mml-book.github.io/"
        },
        {
          "label": "On this site: conditional expectation as a projection",
          "url": "stochastic-notes/ch01.html#sec-prob-projection"
        },
        {
          "label": "On this site: Frisch-Waugh-Lovell",
          "url": "#/m/hds-dml/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Three assumptions, three places: convexity at the midpoint, completeness for the limit, closedness to keep the limit. Mark them in the proof.</li><li>The parallelogram law. It is the only point where an inner product is needed and a general norm would fail.</li><li>Rule (iv): projections add only when the subspaces are orthogonal. The four-stock example is what goes wrong otherwise.</li><li>Riesz with the risk inner product: the mean-variance portfolio appears without any optimisation.</li></ul><h3>Predict before you read</h3><ol><li>You remove market beta from a signal, then size, and the two exposures have correlation $0.7$. What is left of the market beta: nothing, a little, or possibly more than at the start?</li><li>Is there always a best linear forecast that uses finitely many lags, if you may choose how many?</li><li>Your regressors are perfectly collinear. Is the residual still well defined?</li></ol><h3>Leave with</h3><p>To check that something is the best approximation, check that the error is orthogonal to everything that was allowed.</p><h3>Equity-QR angle</h3><p>Neutralise against all factors in one projection. One at a time leaves exposure behind, and most when the factors are most alike.</p>"
    },
    {
      "id": "mt-hilb-2",
      "title": "Norms and operators: how far can a model move?",
      "minutes": 85,
      "links": [
        {
          "label": "MML §4.5–4.6 (singular values, matrix approximation)",
          "url": "https://mml-book.github.io/"
        },
        {
          "label": "Miyato et al. (2018), §2.1–2.2 and Appendix A",
          "url": "https://arxiv.org/abs/1802.05957"
        },
        {
          "label": "Gutmann, Pen and Paper Exercises, §1.6 (power method)",
          "url": "https://arxiv.org/abs/2206.13446"
        },
        {
          "label": "On this site: conjugate functions and dual norms",
          "url": "#/m/cvx-functions/learn/3"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>In every dual-norm proof: an upper bound by Hölder, then one vector that reaches it.</li><li>The dimension count in Eckart-Young. Two subspaces whose dimensions add to more than $n$ must meet.</li><li>Upper bounds against lower bounds. A product of norms is certified. A power iteration or a gradient search approaches from below.</li><li>Which layers the product bound leaves out.</li></ul><h3>Predict before you read</h3><ol><li>You maximise a forecast under a cap on gross exposure and nothing else. How many stocks do you hold?</li><li>Every entry of a $500\\times500$ covariance error is $0.02$. How wrong can the variance of a portfolio with $\\|w\\|_2=1$ be?</li><li>A small trained network has a product of layer norms of $16$. How large is the largest gradient you would find by searching: about $16$, about $2$, or about $0.2$?</li></ol><h3>Leave with</h3><p>A limit on $\\|w\\|$ is worth $\\|\\alpha\\|_*$, and an error in $\\alpha$ costs $\\|w\\|_*$. The norm of a matrix is its largest singular value.</p><h3>Equity-QR angle</h3><p>The sensitivity of a forecast to its features is a turnover number. Bound it by construction, then measure it on real days.</p>"
    },
    {
      "id": "mt-hilb-3",
      "title": "Kernels, the representer theorem and kernel ridge",
      "minutes": 90,
      "links": [
        {
          "label": "Gretton, Introduction to RKHS, sections 3, 4 and 7",
          "url": "https://www.gatsby.ucl.ac.uk/~gretton/coursefiles/lecture4_introToRKHS.pdf"
        },
        {
          "label": "Bach, Learning Theory from First Principles, §7.1–7.3",
          "url": "https://www.di.ens.fr/~fbach/ltfp_book.pdf"
        },
        {
          "label": "Shalev-Shwartz & Ben-David, §16.2–16.3",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The proof of the representer theorem is the projection theorem plus one line. Say which line uses the reproducing property.</li><li>In the kernel ridge proof, how the cross terms cancel. Nothing is differentiated and $K$ may be singular.</li><li>The two conventions for $\\lambda$. A factor $n$ is easy to lose.</li><li>What the kernel says far from the data: zero, flat or linear.</li></ul><h3>Predict before you read</h3><ol><li>A similarity gives $s(A,B)=1$ and $s(B,C)=1$ but $s(A,C)=0$, with $s=1$ on the diagonal. Can it be an inner product of features?</li><li>You double the kernel and double $\\lambda$. What happens to the forecast?</li><li>On a forecast of volatility with 14 features, how much does a Gaussian kernel add to a linear one in $R^2$: $0.10$, $0.03$ or less than $0.01$?</li></ol><h3>Leave with</h3><p>Learning a function in a space of infinite dimension reduces to $n$ coefficients, and with squared loss each coefficient is a residual divided by $\\lambda$.</p><h3>Equity-QR angle</h3><p>The kernel is your definition of similar stocks and similar days. With noisy targets that definition matters more than the fitting algorithm.</p>"
    },
    {
      "id": "mt-hilb-4",
      "title": "Gaussian processes: kernel ridge with error bars",
      "minutes": 45,
      "links": [
        {
          "label": "Rasmussen & Williams, §2.2 and §6.2",
          "url": "https://gaussianprocess.org/gpml/chapters/"
        },
        {
          "label": "Kanagawa, Hennig, Sejdinovic & Sriperumbudur (2018), a review of the connections",
          "url": "https://arxiv.org/abs/1807.02582"
        }
      ],
      "focus": "<p>This short lesson has no separate reading file. It uses kernel ridge in the sum form from the previous lesson, $\\hat f(x)=k_x^T(K+\\lambda I)^{-1}y$ with $k_x=(k(x,x_1),\\dots,k(x,x_n))^T$, and the function $v(x)=k(x,x)-k_x^T(K+\\lambda I)^{-1}k_x$.</p>\n<h3>A prior over functions</h3>\n<p>A <strong>Gaussian process</strong> with mean zero and covariance $k$ is a random function $f$ such that $(f(x_1),\\dots,f(x_n))$ is $N(0,K)$ for every choice of points. Any positive definite kernel will do, because $K$ is then a valid covariance matrix. Before the data arrive, $k(x,x')$ says how strongly we believe that $f(x)$ and $f(x')$ move together.</p>\n<div class=\"thm\"><p><strong>Theorem (posterior).</strong> Let $f$ be a Gaussian process with mean zero and covariance $k$, and $y_i=f(x_i)+\\varepsilon_i$ with $\\varepsilon_i\\sim N(0,\\sigma^2)$, independent of each other and of $f$. Given $y$, $f(x)$ is normal with</p>\n$$\\text{mean}\\quad k_x^T(K+\\sigma^2I)^{-1}y,\\qquad\\text{variance}\\quad k(x,x)-k_x^T(K+\\sigma^2I)^{-1}k_x.$$</div>\n<p><em>Proof.</em> The vector $(y,f(x))$ is jointly Gaussian with mean zero. $\\mathrm{Cov}(y)=K+\\sigma^2I$, since noise and function are independent, and $\\mathrm{Cov}(f(x),y)=k_x^T$. For jointly Gaussian vectors, $\\mathbb E[b\\mid a]=\\mathrm{Cov}(b,a)\\mathrm{Cov}(a)^{-1}a$ and $\\mathrm{Var}(b\\mid a)=\\mathrm{Var}(b)-\\mathrm{Cov}(b,a)\\mathrm{Cov}(a)^{-1}\\mathrm{Cov}(a,b)$. Insert $a=y$, $b=f(x)$. $\\blacksquare$</p>\n<p>So the posterior mean <strong>is</strong> kernel ridge, and the posterior variance is $v(x)$, with $\\lambda=\\sigma^2$. The value of $\\lambda$ depends on the convention:</p>\n<ul>\n<li>sum of squares $+\\,\\lambda\\|f\\|^2$: $\\lambda=\\sigma^2$;</li>\n<li>mean of squares $+\\,\\lambda'\\|f\\|^2$: $\\lambda'=\\sigma^2/n$;</li>\n<li>prior covariance $\\tau^2k$ with $k(x,x)=1$: $\\lambda=\\sigma^2/\\tau^2$ in the sum form, and the variance is $\\tau^2v(x)$. (Divide numerator and denominator by $\\tau^2$.)</li>\n</ul>\n<p>The penalty has a meaning now: noise variance over signal variance.</p>\n<h3>By hand: a Gaussian process you already know</h3>\n<p>Take $k(s,t)=\\min(s,t)$, the covariance of Brownian motion, with $x=(1,2,3)$, $y=(2,0,3)$, $\\sigma^2=1$. The previous lesson inverted $K+I$ and found the fit $1,1,2$. For the variance at $x=2$: $k_x=(1,2,2)$ and $(K+I)^{-1}k_x=\\frac1{13}(2,6,3)$, so $v(2)=2-\\frac{2+12+6}{13}=\\frac6{13}=0.46$. The prior variance was $2$. At $x=3$, $v=\\frac8{13}=0.62$. At $x=5$, two steps after the last observation, the mean is still $2$ and $v=5-\\frac{31}{13}=2.62=\\frac8{13}+2$: one unit of variance is added per step.</p>\n<p>At the points $1,2,3$ this model is a random walk plus noise, with both variances equal to one. It is the local level model of an <a href=\"#/m/mt-spec/learn/4\">earlier module</a>, so the Kalman filter must agree at the last point. Start with $m=0$, $P=0$ and add $1$ to $P$ before each observation:</p>\n<table><thead><tr><th>$y$</th><th>gain</th><th>$m$</th><th>$P$</th></tr></thead><tbody>\n<tr><td>2</td><td>0.500</td><td>1.0</td><td>0.500</td></tr>\n<tr><td>0</td><td>0.600</td><td>0.4</td><td>0.600</td></tr>\n<tr><td>3</td><td>0.615</td><td>2.0</td><td>0.615</td></tr>\n</tbody></table>\n<p>The last row gives mean $2$ and variance $\\frac8{13}$. At earlier points the two differ. The fit at $x=1$ is $1.0$ in both, but at $x=2$ the filter says $0.4$ and kernel ridge says $1.0$, because kernel ridge also uses the observation at $x=3$. <strong>Kernel ridge on time is a smoother.</strong> In a backtest it must be refitted with past data only.</p>\n<h3>What changes and what does not</h3>\n<p>The forecasts of kernel ridge and of the Gaussian process are identical. New are a variance, and a likelihood for choosing the kernel (stated):</p>\n$$\\log p(y)=-\\tfrac12y^T(K+\\sigma^2I)^{-1}y-\\tfrac12\\log\\det(K+\\sigma^2I)-\\tfrac n2\\log2\\pi.$$\n<p>The first term rewards fit, the second charges for flexibility. Three cautions.</p>\n<ul>\n<li>The variance does not contain $y$. It reports where the data are and what the prior believes. If the kernel is wrong, the error bars are wrong, and the formula does not notice.</li>\n<li>It is the variance of $f(x)$. A new observation has variance $v(x)+\\sigma^2$.</li>\n<li>The posterior mean lies in the space $H$ of the kernel, but draws of $f$ in general do not. Brownian paths have no derivative, while $H$ for $\\min(s,t)$ consists of integrals of square-integrable derivatives. The norm $\\|f\\|^2$ is not \"minus twice the log prior\" of a random draw.</li>\n</ul>\n<h3>At the noise level of returns</h3>\n<p>Suppose the features explain 1% of the variance: $\\tau^2=0.01$, $\\sigma^2=0.99$, $\\lambda=99$. How much does the posterior learn? With $k(x,x)=1$ there is an exact link to the effective degrees of freedom $\\mathrm{df}=\\operatorname{tr}K(K+\\lambda I)^{-1}$. The matrix of posterior covariances at the data points is $\\tau^2\\big(K-K(K+\\lambda I)^{-1}K\\big)=\\tau^2\\lambda K(K+\\lambda I)^{-1}$. Take the trace and divide by $n$:</p>\n$$\\frac{\\text{average posterior variance}}{\\text{prior variance}}=\\frac{\\lambda\\,\\mathrm{df}}n.$$\n<p>We drew $n$ observations of three independent standard normal features and used a Gaussian kernel (seed 4). Each cell shows $\\mathrm{df}$, then this ratio.</p>\n<table><thead><tr><th>length-scale $\\ell$</th><th>$n=250$</th><th>$n=1000$</th><th>$n=3000$</th></tr></thead><tbody>\n<tr><td>0.25</td><td>2.5 / 0.98</td><td>9.8 / 0.97</td><td>28.5 / 0.94</td></tr>\n<tr><td>1</td><td>2.1 / 0.83</td><td>6.3 / 0.62</td><td>13.3 / 0.44</td></tr>\n<tr><td>4</td><td>1.0 / 0.41</td><td>2.0 / 0.20</td><td>3.2 / 0.11</td></tr>\n</tbody></table>\n<p>The fit uses between 1 and 30 degrees of freedom out of hundreds or thousands of observations, whatever the kernel. Whether anything is learned depends on the length-scale. With a short one the variance hardly leaves the prior, because each point has few neighbours to share with. With a long one the function is nearly a constant plus a slope, and a few hundred observations go a long way. A confident posterior is here mostly a consequence of the assumed smoothness.</p>\n<p>Can the likelihood find the length-scale? We drew 500 samples of $n=1000$ from the model with $\\ell=1$ and the correct variances. On average the log-likelihood at $\\ell=0.5$ and at $\\ell=2$ was only $0.4$ and $0.3$ below the value at the truth, and a model without any signal was $1.1$ below (these averages move by about $0.1$ with the random draws). In 72% of the samples \"no signal\" was within two units of the best model. The likelihood is nearly flat, and tuning $\\ell$ on it mostly fits noise. Fix $\\ell$ from what you know about the features, or average over a few values.</p>\n<h3>Cost</h3>\n<p>An exact solution needs the matrix $K$ ($n^2$ numbers) and a Cholesky factorisation (of order $n^3$ operations). After that each forecast costs order $n$ for the mean and $n^2$ for the variance.</p>\n<pre><code class=\"language-python\">import numpy as np\nx, y, s2 = np.array([1., 2., 3.]), np.array([2., 0., 3.]), 1.0\nk = np.minimum.outer\nL = np.linalg.cholesky(k(x, x) + s2 * np.eye(3))\ndef post(t):\n    kt = np.minimum(t, x)\n    a, b = np.linalg.solve(L, y), np.linalg.solve(L, kt)\n    return b @ a, t - b @ b              # mean, variance of f(t)\nfor t in (2., 3., 5.): print(t, post(t)) # (1, .4615) (2, .6154) (2, 2.6154)\n</code></pre>\n<h3>Leave with</h3>\n<p>A Gaussian process is kernel ridge with $\\lambda=$ noise variance over signal variance. It adds a variance that depends on the inputs and the kernel only. With returns, that variance mostly restates how smooth you assumed the function to be.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Projection on a convex set",
      "formula": "p=P_Cy\\iff p\\in C,\\ \\langle y-p,c-p\\rangle\\le0\\ \\ \\forall c\\in C",
      "note": "C nonempty, closed, convex in a Hilbert space. Unique, and P_C is 1-Lipschitz."
    },
    {
      "term": "Projection on a subspace",
      "formula": "y=P_My+z,\\quad z\\perp M,\\qquad\\|y\\|^2=\\|P_My\\|^2+\\|z\\|^2",
      "note": "M closed. P is linear, symmetric and idempotent."
    },
    {
      "term": "Nested and orthogonal subspaces",
      "formula": "M_1\\subset M_2\\Rightarrow P_1P_2=P_1;\\qquad M_1\\perp M_2\\Rightarrow P_{M_1+M_2}=P_1+P_2",
      "note": "The first is the tower property, the second the Kalman update."
    },
    {
      "term": "Riesz representation",
      "formula": "L(x)=\\langle x,r\\rangle,\\qquad\\|L\\|=\\|r\\|",
      "note": "L bounded and linear on a Hilbert space. For the mean in the risk metric r = Σ⁻¹μ."
    },
    {
      "term": "Nearest neutral book",
      "formula": "h=g-\\Sigma^{-1}X(X^T\\Sigma^{-1}X)^{-1}X^Tg",
      "note": "Smallest tracking variance among books with Xᵀh = 0. With Σ = I: the regression residual."
    },
    {
      "term": "One factor at a time",
      "formula": "\\langle Q_bQ_ax,a\\rangle=-\\rho\\,\\langle Q_ax,b\\rangle",
      "note": "Unit vectors a, b with product ρ. Each further round multiplies the leftover by ρ²."
    },
    {
      "term": "Hölder and dual norms",
      "formula": "x^Ty\\le\\|x\\|_p\\|y\\|_q,\\ \\tfrac1p+\\tfrac1q=1;\\qquad\\|y\\|_*=\\max_{\\|x\\|\\le1}y^Tx",
      "note": "ℓ₁ and ℓ∞ are dual to each other, ℓ₂ to itself."
    },
    {
      "term": "Worst-case forecast error",
      "formula": "\\min_{\\|\\delta\\|\\le\\epsilon}(\\alpha+\\delta)^Tw=\\alpha^Tw-\\epsilon\\|w\\|_*",
      "note": "Entrywise errors give a gross-exposure penalty."
    },
    {
      "term": "Operator norm",
      "formula": "\\|A\\|=\\max_{\\|x\\|_2\\le1}\\|Ax\\|_2=\\sigma_1(A),\\qquad\\|AB\\|\\le\\|A\\|\\|B\\|",
      "note": "Bounds: Frobenius norm; square root of (largest column sum × largest row sum)."
    },
    {
      "term": "Eckart-Young",
      "formula": "\\min_{\\operatorname{rank}B\\le k}\\|A-B\\|=\\sigma_{k+1}(A)",
      "note": "Attained by the truncated SVD, which is not the only minimiser in this norm."
    },
    {
      "term": "Nuclear norm",
      "formula": "\\max_{\\|X\\|\\le1}\\operatorname{tr}(X^TY)=\\sum_i\\sigma_i(Y)",
      "note": "Dual of the operator norm."
    },
    {
      "term": "Lipschitz bound of a network",
      "formula": "\\mathrm{Lip}(f)\\le\\prod_l\\|W_l\\|",
      "note": "Activations with slope at most 1. Residual block: 1 + Lip(g). Not for attention."
    },
    {
      "term": "Power iteration",
      "formula": "\\tan\\theta_k\\le(\\sigma_2/\\sigma_1)^{2k}\\tan\\theta_0,\\qquad\\sigma_1\\cos\\theta_k\\le\\|Ax_k\\|\\le\\sigma_1",
      "note": "On AᵀA. Needs a gap and a start not orthogonal to v₁. Approaches the norm from below."
    },
    {
      "term": "Reproducing property",
      "formula": "f(x)=\\langle f,k(\\cdot,x)\\rangle,\\qquad|f(x)-f(y)|\\le\\|f\\|\\sqrt{k(x,x)+k(y,y)-2k(x,y)}",
      "note": "Gaussian kernel: f is Lipschitz with constant ‖f‖/ℓ."
    },
    {
      "term": "Kernel ridge, sum form",
      "formula": "\\min_f\\sum_i(y_i-f(x_i))^2+\\lambda\\|f\\|^2:\\quad\\alpha=(K+\\lambda I)^{-1}y,\\quad y-\\hat y=\\lambda\\alpha",
      "note": "With (1/n) in front of the sum: α = (K + nλI)⁻¹y."
    },
    {
      "term": "Effective degrees of freedom",
      "formula": "\\mathrm{df}(\\lambda)=\\operatorname{tr}K(K+\\lambda I)^{-1}=\\sum_j\\frac{d_j}{d_j+\\lambda}",
      "note": "dⱼ are the eigenvalues of K."
    },
    {
      "term": "Gaussian process posterior",
      "formula": "\\text{mean }k_x^T(K+\\sigma^2I)^{-1}y,\\qquad\\text{variance }k(x,x)-k_x^T(K+\\sigma^2I)^{-1}k_x",
      "note": "Kernel ridge with λ = σ²; λ = σ²/τ² if the prior is τ²k. The variance does not contain y."
    }
  ],
  "flashcards": [
    {
      "q": "Where does the proof of the projection theorem use convexity, completeness and closedness?",
      "a": "Convexity: the midpoint of $c_n$ and $c_m$ is in $C$, so its distance is at least $d$. Completeness: the Cauchy sequence has a limit. Closedness: the limit is in $C$."
    },
    {
      "q": "Give a closed subspace of an inner product space and a point with no nearest element.",
      "a": "Finite sequences, $M=\\{x:\\sum2^{-k}x_k=0\\}$, $y=e_1$. The infimum $\\sqrt3/2$ would need $y-m$ proportional to $(2^{-k})$, which has infinitely many nonzero entries."
    },
    {
      "q": "How do you verify a claimed projection without minimising?",
      "a": "Check that $p\\in M$ and that $y-p$ is orthogonal to a spanning set of $M$. By uniqueness that is enough."
    },
    {
      "q": "You neutralise against $a$, then against $b$. What exposure to $a$ is left?",
      "a": "For unit vectors, $-\\rho\\langle Q_ax,b\\rangle$: minus the correlation times what the second step removed. A joint projection leaves zero."
    },
    {
      "q": "What is the Riesz representer of expected return in the risk metric?",
      "a": "$\\Sigma^{-1}\\mu$, because $\\mu^Tw=w^T\\Sigma(\\Sigma^{-1}\\mu)$. Its norm is the maximal Sharpe ratio $\\sqrt{\\mu^T\\Sigma^{-1}\\mu}$."
    },
    {
      "q": "Why does the Kalman update not recompute the old estimate?",
      "a": "The innovation is orthogonal to the past, and projections on orthogonal subspaces add."
    },
    {
      "q": "Maximise $\\alpha^Tw$ under $\\|w\\|_1\\le1$, $\\|w\\|_2\\le1$, $\\|w\\|_\\infty\\le1$. Values and solutions?",
      "a": "$\\|\\alpha\\|_\\infty$ (one stock), $\\|\\alpha\\|_2$ (proportional to $\\alpha$), $\\|\\alpha\\|_1$ (all positions at the limit, with the sign of $\\alpha$)."
    },
    {
      "q": "Prove Eckart-Young in the operator norm in two sentences.",
      "a": "The kernel of a rank-$k$ matrix $B$ and $\\mathrm{span}(v_1,\\dots,v_{k+1})$ share a unit vector $x$, by dimension. Then $\\|A-B\\|\\ge\\|Ax\\|\\ge\\sigma_{k+1}$."
    },
    {
      "q": "Give two reasons why the product of layer norms overstates the sensitivity of a ReLU network.",
      "a": "Singular directions of successive layers are not aligned, and inactive units cut directions off."
    },
    {
      "q": "Does power iteration give an upper bound for $\\|A\\|$?",
      "a": "No. $\\|Ax_k\\|\\le\\|A\\|$ for every unit vector. The estimate rises to the norm from below."
    },
    {
      "q": "Why is the box function not a positive definite kernel?",
      "a": "At $0,1,2$ its matrix has determinant $-1$. A point cannot be identical to two points that have nothing in common."
    },
    {
      "q": "Why is the product of two positive definite kernels positive definite?",
      "a": "Write $L=\\sum_mg_mg_m^T$. Then $\\sum a_ia_jK_{ij}L_{ij}=\\sum_m(a\\circ g_m)^TK(a\\circ g_m)\\ge0$."
    },
    {
      "q": "When is a Hilbert space of functions an RKHS?",
      "a": "Exactly when $f\\mapsto f(x)$ is a bounded functional for every $x$. The kernel is then the Riesz representer of evaluation."
    },
    {
      "q": "Prove the representer theorem in three steps.",
      "a": "Project $f$ on the span of the $k(\\cdot,x_i)$. The orthogonal part vanishes at every $x_i$, so the loss is unchanged. It adds to the norm, so it must be zero."
    },
    {
      "q": "In kernel ridge, how are coefficients and residuals related?",
      "a": "$y_i-\\hat f(x_i)=\\lambda\\alpha_i$, from $(K+\\lambda I)\\alpha=y$."
    },
    {
      "q": "Which $\\lambda$ makes kernel ridge equal to the Gaussian process mean?",
      "a": "$\\sigma^2$ in the sum form, $\\sigma^2/n$ in the mean form, $\\sigma^2/\\tau^2$ if the prior covariance is $\\tau^2k$ and the penalty uses $k$."
    },
    {
      "q": "What is missing from the error bars of a Gaussian process?",
      "a": "The data $y$. The variance depends on inputs, kernel and noise level only, so a wrong kernel is not detected by it."
    }
  ],
  "projects": [
    {
      "id": "mt-hilb-p1",
      "title": "A discount curve by kernel ridge, judged on maturities it has not seen",
      "level": "core",
      "hours": "6–10",
      "goal": "Fit the US Treasury discount curve from par yields with the representer theorem for general linear functionals: each bond price is a linear functional of the curve, and the solution is a combination of their Riesz representers. Compare two norms, $\\int h'^2$ and $h'(0)^2+\\int h''^2$, and one simple benchmark. The point is to see what the choice of norm does between the data points, and to judge it by leaving maturities out. An AI assistant can write the code; you derive the estimator on paper first.",
      "data": "FRED, constant-maturity Treasury yields DGS1MO, DGS3MO, DGS6MO, DGS1, DGS2, DGS3, DGS5, DGS7, DGS10, DGS20, DGS30 (free CSV download). Use the 499 days from 2 January 2024 to 31 December 2025 with all series present, every fifth day (100 days). These are fitted par yields and not traded bonds, so the exercise tests interpolation and not pricing of real bonds.",
      "steps": [
        "Write the discount curve as $g=1+h$ with $h(0)=0$ and $h$ in an RKHS. A par bond with cash flows $c_j$ at times $t_j$ has price $\\sum_jc_jg(t_j)=1$. Show that this is $L(h)=1-\\sum_jc_j$ with $L(h)=\\sum_jc_jh(t_j)$, and find the Riesz representer of $L$.",
        "Derive the minimiser of $\\sum_iw_i(\\text{pricing error}_i)^2+\\lambda\\|h\\|^2$: $h=KC^T(CKC^T+\\lambda W^{-1})^{-1}b$ on the grid of cash-flow dates.",
        "Kernels: $\\min(s,t)$, and $st+\\frac16m^2(3M-m)$ with $m=\\min(s,t)$, $M=\\max(s,t)$. Verify the second one's reproducing property for the norm $h'(0)^2+\\int h''^2$.",
        "Treat maturities up to six months as one simple-interest payment and the rest as par bonds with semiannual coupons. Weight each instrument by one over squared duration, so that errors are in units of yield.",
        "Fit all 11 instruments for $\\lambda$ from $10^{-2}$ to $10^{-8}$. Record the in-sample error in basis points and whether $g$ is decreasing.",
        "Leave out each maturity from 3 months to 20 years in turn, refit, and compare the implied par yield with the quoted one. Benchmark: linear interpolation of the par yields in maturity.",
        "Explain the 20-year point. Is it a failure of the method, of the kernel, or information that the other maturities do not contain?"
      ],
      "deliverables": [
        "Derivation on one page.",
        "Table of leave-one-out errors by maturity for both kernels and the benchmark.",
        "Plot of the implied forward curve for both kernels on one day.",
        "Half a page on which norm you would use and why."
      ],
      "acceptance": [
        "With the second kernel and $\\lambda=10^{-4}$ the in-sample error is below 0.1 bp and $g$ is decreasing on all 100 days (check run on data downloaded 31 December 2026).",
        "Root mean squared leave-one-out error over nine maturities: about 9.2 bp for the second kernel, 12.1 bp for min(s,t), 9.6 bp for linear interpolation (tolerance 0.5 bp).",
        "Without the 20-year point: about 3.6, 8.7 and 6.4 bp.",
        "The 20-year yield alone is missed by about 26 bp with either kernel, and the note says why a smoothness penalty cannot fix that."
      ],
      "extensions": [
        "Use the Gaussian process view to put error bars on the held-out yields and check their coverage.",
        "Replace par yields by actual bond quotes if you have a source for them."
      ]
    },
    {
      "id": "mt-hilb-p2",
      "title": "What sequential neutralisation leaves behind",
      "level": "core",
      "hours": "4–7",
      "goal": "Measure the exposure that remains when a cross-sectional signal is neutralised one factor at a time instead of jointly, and explain its size month by month with the formula of the lesson, extended to three factors: for unit vectors, after removing $a$, $b$, $c$ in this order the exposure to $a$ is $-\\rho_{ab}\\langle Q_ax,b\\rangle-\\rho_{ac}\\langle Q_bQ_ax,c\\rangle$. Then test which later steps of a signal pipeline destroy an exact neutrality.",
      "data": "Kenneth French library (free): 49 Industry Portfolios [Daily], value-weighted, and Fama/French 3 Factors [Daily]. Use 2000 to 2025. Check for the missing codes −99.99 and −999.",
      "steps": [
        "At each month end compute betas on market, SMB and HML from the last 252 days and momentum over the last 252 days without the last 21. Standardise everything across the 49 industries. Use only past data.",
        "Neutralise momentum jointly, sequentially in the order market, SMB, HML, and in the reverse order.",
        "Record the correlation of each result with each beta, and the correlation between the results.",
        "Predict from the pairwise beta correlations in which months the leftover is large, before looking. Then derive the three-factor formula in the goal and check it month by month.",
        "Repeat the sequential pass three times and compare with the joint result.",
        "Take the joint result and apply, separately: ranks, winsorising at two standard deviations, and dropping the ten industries with the highest volatility. Measure the exposure that comes back.",
        "Neutralise in the risk metric with a shrunk covariance matrix and compare tracking variance with the plain projection."
      ],
      "deliverables": [
        "Code with a test that the joint residual is orthogonal to machine precision.",
        "Table of leftover exposures: median, 90% quantile, maximum.",
        "A scatter plot of leftover market beta against its predicted value.",
        "A one-paragraph rule for your own pipeline."
      ],
      "acceptance": [
        "300 month ends (January 2001 to December 2025). Joint projection: all correlations below 1e-10.",
        "First order: absolute correlation with market beta has median 0.14 and maximum 0.67; reverse order: correlation with HML beta has median 0.11 and maximum 0.57 (tolerance 0.01, October 2026 data file).",
        "After three rounds the median leftover market beta is about 0.01.",
        "The two one-pass signals have a median correlation of 0.95 and a minimum of 0.29.",
        "The three-factor formula reproduces the leftover exposure to market beta in every month to machine precision (it is an identity).",
        "Step 6, largest absolute correlation of the result with any of the three betas: after ranking, median 0.07 and maximum 0.31; after winsorising at two standard deviations, median 0.04 and maximum 0.21; after dropping the ten industries with the highest 252-day volatility (measured on the remaining 39), median 0.23 and maximum 0.69 (tolerance 0.02).",
        "What these criteria cover: steps 1 to 3, 5 and 6 and the formula were run on the data above. Step 7 was not run and has no reference number: there the only check is that the exposure of the result is zero and that its tracking variance, in the covariance matrix you used, is not above that of the plain projection. Step 4 is your own prediction and cannot be marked by a number."
      ],
      "extensions": [
        "Add sector dummies and count how often the exposure matrix is close to collinear.",
        "Replace exact neutrality by a quadratic penalty on exposure and trace the trade-off."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The theorems of this module are old. What is new is where they are used. In asset pricing, kernel methods now estimate discount curves and conditional factor models, with representer theorems that reduce the problem to matrices. In deep learning, operator norms have moved from a bound to a design tool: optimisers and weight constraints are written in terms of them. In statistics, the open question is how much regularisation kernel methods need.",
    "threads": [
      {
        "title": "Kernels in factor models",
        "why": "Beney and Filipovic replace the linear loadings of instrumented PCA by functions in an RKHS and choose loadings, factors and their number together by a convex problem with a trace norm penalty. A representer theorem reduces it to a matrix problem. The evidence in the paper is a simulation; performance on stock returns is still to be shown. Futter, Muca Cirone and Horvath parameterise trading strategies themselves as elements of an RKHS and keep a closed-form mean-variance solution.",
        "refs": [
          {
            "label": "Beney & Filipovic (2026) — Kernel conditional factor models",
            "url": "https://arxiv.org/abs/2612.39817"
          },
          {
            "label": "Futter, Muca Cirone & Horvath (2025) — Kernel Learning for Mean-Variance Trading Strategies",
            "url": "https://arxiv.org/abs/2507.10701"
          }
        ]
      },
      {
        "title": "Discount curves as kernel ridge problems",
        "why": "Bond prices are linear functionals of the discount curve, so the representer theorem applies directly. The recent question is whether the estimated curves can be the states of an arbitrage-free model through time. Celary, Eksi-Altay, Filipovic and Krühner characterise the kernels for which this holds for every grid of cash-flow dates.",
        "refs": [
          {
            "label": "Celary, Eksi-Altay, Filipovic & Krühner (2026) — Drift-invariant kernels for discount curve models",
            "url": "https://arxiv.org/abs/2611.09751"
          },
          {
            "label": "Celary, Krühner & Eksi (2025) — Reproducing kernel Hilbert space methods for modelling the discount curve",
            "url": "https://arxiv.org/abs/2506.03342"
          }
        ]
      },
      {
        "title": "Operator norms as a design tool",
        "why": "Bernstein and Newhouse read Adam, Shampoo and Prodigy as steepest descent under particular norms and argue for choosing the norm by the role of each layer. Newhouse and co-authors train transformers with Lipschitz bounds enforced during training. Their abstract also shows the price: to match a baseline on internet text, the certified bound has to grow to about 10 to the power 264.",
        "refs": [
          {
            "label": "Bernstein & Newhouse (2024) — Old Optimizer, New Norm: An Anthology",
            "url": "https://arxiv.org/abs/2409.20325"
          },
          {
            "label": "Newhouse, Hess, Cesista, Zahorodnii, Bernstein & Isola (2025) — Training Transformers with Enforced Lipschitz Constants",
            "url": "https://arxiv.org/abs/2507.13338"
          }
        ]
      },
      {
        "title": "Tighter Lipschitz bounds",
        "why": "The product of layer norms is cheap and loose, and the exact constant is NP-hard to compute. Semidefinite programs sit in between: they use what is known about the slope of the activation. Biertümpfel, Hu and Seiler give a formulation that also uses the bias terms and is less conservative on their examples.",
        "refs": [
          {
            "label": "Biertümpfel, Hu & Seiler (2026) — Lipschitz Bounds for Neural Networks Using a Two-Copy Linear Fractional Transformation",
            "url": "https://arxiv.org/abs/2610.22692"
          },
          {
            "label": "Scaman & Virmaux (2018) — Lipschitz regularity of deep neural networks: analysis and efficient estimation",
            "url": "https://arxiv.org/abs/1805.10965"
          }
        ]
      },
      {
        "title": "How much ridge does kernel regression need?",
        "why": "Interpolating kernels can predict well in high dimension and cannot in fixed dimension, under the assumptions of the respective papers. Penalty and length-scale also interact: when the scale changes with the sample size, Mu, Xiong and Shen show for product exponential kernels on grids that consistency at the training points holds exactly when the effective local sample size diverges.",
        "refs": [
          {
            "label": "Li, Zhang & Lin (2023) — Kernel interpolation generalizes poorly",
            "url": "https://arxiv.org/abs/2303.15809"
          },
          {
            "label": "Mu, Xiong & Shen (2026) — Training-point consistency of kernel ridge regression with varying correlation scales",
            "url": "https://arxiv.org/abs/2611.18095"
          }
        ]
      }
    ],
    "openQuestions": [
      "Do nonlinear loadings in characteristics survive on real stock returns once the linear part is in the kernel and costs are counted?",
      "How should the length-scale be set when the likelihood is almost flat, as it is at the noise level of returns?",
      "Can a Lipschitz constraint on a return model be turned into a turnover budget that is tight enough to be useful?",
      "Which kernels on companies (text, customers, analysts) are positive definite by construction and also stable through time?"
    ],
    "brainstorm": [
      "Take your signal pipeline and list the maps in order. Which are projections, which are Lipschitz, and which can turn a tiny input change into a large output change?",
      "Write down the inner product that your current neutralisation uses without saying so. Would you choose it if you had to defend it?",
      "Pick a model you use that has a ridge penalty. Which of the two conventions does the software follow, and what signal-to-noise ratio does your penalty imply?",
      "Design a kernel between two stocks in three terms: one linear, one for sector, one for time. What does each term forecast for a newly listed stock?",
      "Find a paper that reports Gaussian process error bars on returns. Which part of the interval comes from the data and which from the kernel?"
    ]
  }
});
