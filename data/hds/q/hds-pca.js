LAB.extend("hds-pca", {
  "questions": [
    {
      "id": "hds-pca-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Davis-Kahan bounds the rotation of an eigenvector. First-order perturbation theory computes it.</p><ol><li>Let $\\Sigma$ have distinct eigenvalues $\\lambda_1\\gt\\dots\\gt\\lambda_p$ with eigenvectors $v_j$, and let $\\hat\\Sigma=\\Sigma+H$ with $H$ small. Show that, to first order, $\\hat v_1\\approx v_1+\\sum_{j\\ge2}\\frac{v_j^THv_1}{\\lambda_1-\\lambda_j}v_j$.</li><li>For Gaussian data compute $\\operatorname{Var}(v_j^THv_1)$ and deduce $\\mathbb E\\sin^2\\angle(\\hat v_1,v_1)\\approx\\frac1n\\sum_{j\\ge2}\\frac{\\lambda_1\\lambda_j}{(\\lambda_1-\\lambda_j)^2}$.</li><li>Apply it to the one-factor model ($p=100$, $n=2500$, $\\ell=25$), and to the pair of eigenvalues $8.0$ and $7.6$ with $n=1000$. In which case can you trust the first order?</li><li>Compare with Davis-Kahan. Which features of the problem does the sum see that the bound does not?</li></ol>",
      "whyItMatters": "This sum is the standard error of a principal component. It tells you which other component the noise comes from, which a bound with one gap cannot.",
      "hints": [
        "Write $\\hat v_1=v_1+\\sum_{j\\ge2}c_jv_j$ and multiply the eigenvalue equation by $v_j^T$. Drop products of small terms.",
        "In the eigenbasis the coordinates are independent $N(0,\\lambda_j)$. So $v_j^THv_1=\\frac1n\\sum_ia_{ij}a_{i1}$ for $j\\ne1$.",
        "First order needs all $c_j$ to be small. Compute $c_2$ for the close pair."
      ],
      "keyPoints": [
        "From $v_j^T(\\Sigma+H)\\hat v_1=\\hat\\lambda_1v_j^T\\hat v_1$: $\\lambda_jc_j+v_j^THv_1\\approx\\lambda_1c_j$, so $c_j\\approx\\frac{v_j^THv_1}{\\lambda_1-\\lambda_j}$.",
        "$\\operatorname{Var}(v_j^THv_1)=\\frac{\\lambda_1\\lambda_j}n$ and the sum of the $c_j^2$ is $\\sin^2$ to this order.",
        "One factor: $\\frac{p-1}n\\cdot\\frac{1+\\ell}{\\ell^2}$, so $\\sin\\approx0.041$. This agrees with the simulation of the lesson ($0.041$), while Davis-Kahan gave $0.113$. Close pair: $\\sqrt{8\\cdot7.6/(0.4^2\\cdot1000)}=0.62$, not small. The expansion fails, and it fails because of mixing with $v_2$ alone.",
        "The bound uses the worst direction and the smallest gap for everything. The sum weights every direction with its own gap and variance, and it uses only the off-diagonal part of $H$: the error in the variance of the factor itself does not appear."
      ],
      "followUps": [
        "Which $\\lambda_j$ contribute most when the spectrum below the factor is a power law?",
        "How would you estimate the sum from data, and what bias do the sample eigenvalues introduce when $p/n$ is not small?"
      ],
      "source": {
        "label": "HDP §4.1.6 and RH §5.4 (the bounds that this refines)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-pca-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<ol><li>Construct covariance matrices $\\Sigma_n$ and estimators $\\hat\\Sigma_n$ with $\\|\\hat\\Sigma_n-\\Sigma_n\\|/\\|\\Sigma_n\\|\\to0$ such that $\\angle(\\hat v_2,v_2)$ does not converge to $0$, although $\\hat v_1$ converges.</li><li>Strengthen the example: $\\|\\hat\\Sigma_n-\\Sigma_n\\|\\to0$ in absolute terms, all eigenvalues of $\\Sigma_n$ bounded.</li><li>In your example, does the space spanned by $\\hat v_1,\\hat v_2$ converge? Construct another where the leading pair of vectors diverges as a space and yet the variance explained by it converges.</li><li>A colleague validates a new covariance estimator by its operator-norm error and then trades its third eigenvector. What should be tested instead?</li></ol>",
      "whyItMatters": "Convergence of a covariance matrix is routinely quoted as evidence for the stability of its factors. The two are different statements.",
      "hints": [
        "The market makes $\\|\\Sigma\\|$ large, so a relative error hides everything of order one.",
        "For the absolute version let the gap between the second and third eigenvalue shrink faster than the error.",
        "If $\\lambda_2-\\lambda_3\\to0$, exchanging $v_2$ and $v_3$ hardly costs any variance."
      ],
      "keyPoints": [
        "Example: $\\Sigma_n=\\operatorname{diag}(p,2,2-\\delta,1,\\dots)$ with $p\\to\\infty$ and an error of size $\\epsilon$ that rotates the coordinates 2 and 3. Relative error $\\epsilon/p\\to0$, but the rotation is of order $\\epsilon/\\delta$.",
        "Absolute version: $\\delta_n\\to0$ and $\\epsilon_n\\to0$ with $\\epsilon_n\\gg\\delta_n$. The perturbation $\\epsilon_n(e_2e_3^T+e_3e_2^T)$ turns $v_2$ by nearly 45 degrees.",
        "In both, the span of the first two moves as well, because the gap at its edge is $\\lambda_2-\\lambda_3$. The span of the first three converges. The explained variance converges in every case: the loss is at most $2r\\|\\hat\\Sigma-\\Sigma\\|$ for $r$ components, with no gap.",
        "Test what is used: the angle between subspaces on independent samples, the gap relative to the estimated error, or the realised variance of the hedged portfolio."
      ],
      "followUps": [
        "Is there an example in which $\\hat v_1$ fails as well but the relative error still tends to zero?",
        "Which statement survives for heavy-tailed returns, where $\\|\\hat\\Sigma-\\Sigma\\|$ has no fast rate?"
      ],
      "source": {
        "label": "HDP §4.1.6 (eigenvectors of nearby matrices)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-pca-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A research note counts factors as follows. “We standardise the daily returns of 250 stocks over 1000 days. We permute each column over time, compute the largest eigenvalue, and repeat this 500 times. The 95% quantile is 2.27. In the original data 21 eigenvalues are larger. Hence there are 21 significant factors, and we hedge all of them.”</p><ol><li>Which null hypothesis does the permutation simulate? List everything it destroys.</li><li>Give a data-generating process with <em>no</em> correlation between stocks for which the procedure still reports about 20 factors. Which property of real returns does it represent?</li><li>Propose a null that keeps this property and explain what it assumes in turn.</li><li>Even if all 21 are real, is hedging all of them justified? Use the overlap formula.</li></ol>",
      "whyItMatters": "Permutation tests look assumption-free. The one used here is a test of a joint hypothesis, and in equities the uninteresting half of it is always false.",
      "hints": [
        "After permuting column by column, day $t$ of stock 1 is paired with day $s$ of stock 2. What happened to days on which everything moved a lot?",
        "Look at the table at the end of the Marchenko-Pastur lesson.",
        "Flipping signs leaves absolute values in place."
      ],
      "keyPoints": [
        "The null is independence across stocks. It destroys correlation of returns and also correlation of <em>volatilities</em>, and it does not keep the time order. The quantile reproduces the MP edge $2.25$ plus a small fluctuation.",
        "Uncorrelated stocks with a common volatility: with one $t_4$ shock per day about 18 eigenvalues exceed $2.25$, with a persistent common volatility about 19.",
        "Multiply every entry by an independent random sign. This keeps all absolute values, hence common volatility and tails, and removes correlation. It assumes symmetric returns given volatility. On the 49 industry portfolios, one year at a time, the mean largest eigenvalue is $1.98$ under permutation and $3.36$ under sign flips.",
        "Slightly above the edge the squared overlap $\\frac{1-\\gamma/\\ell^2}{1+\\gamma/\\ell}$ is near zero. Such a hedge has the cost of a hedge and hardly any of its effect. Rank components by estimated overlap, not by significance."
      ],
      "followUps": [
        "The market itself creates common volatility. How would you order the steps: remove the market, adjust for volatility, build the null?",
        "How would you test the last few components after accepting the first ones? (See deflation in parallel analysis.)"
      ],
      "source": {
        "label": "Dobriban & Owen (2019) — Deterministic parallel analysis; BBP §3.1.3 on fat tails",
        "url": "https://arxiv.org/abs/1711.04155",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-pca-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You have four years of daily returns, $n=1000$, on $p=250$ stocks. For this thought experiment the returns are Gaussian, uncorrelated between stocks and over time, with unit variance. You estimate the correlation matrix in three ways: (A) from daily returns, (B) from 200 non-overlapping weekly returns, (C) from about 1000 overlapping five-day returns.</p><ol><li>Predict the support of the eigenvalue distribution in (A) and (B). How many eigenvalues are zero?</li><li>Rank the largest eigenvalue in the three cases and guess the value in (C) before computing anything.</li><li>Compute the edge in (C): the data matrix is $A^{1/2}Z$ with a Toeplitz covariance $A$ over time. Argue that the eigenvalues of $A$ follow the spectral density $f$ of the moving sum, and that the edge is $\\min_g\\big\\{\\frac1g+\\mathbb E\\frac{f}{1-\\gamma fg}\\big\\}$.</li><li>What is the effective number of observations in (C)? Is there one number?</li></ol>",
      "whyItMatters": "Overlapping returns are used to reduce noise and asynchronous-trading effects. They change the spectrum in a way that looks like factors.",
      "hints": [
        "In (B) $\\gamma=1.25$.",
        "(C) contains the information of (A) in a blurred form. It cannot be worse than (B) in every respect, nor better than (A).",
        "For five-day sums scaled to unit variance, $f(\\omega)=\\frac15\\big|\\sum_{k=0}^4e^{ik\\omega}\\big|^2$, with maximum $5$."
      ],
      "keyPoints": [
        "(A): $[0.25,\\,2.25]$, no zeros. (B): $[(1-\\sqrt{1.25})^2,(1+\\sqrt{1.25})^2]=[0.014,\\,4.49]$ for the positive part, and $1-1/1.25=20\\%$ of the eigenvalues, 50 of them, are zero.",
        "Order: (A) $2.25$, (C), (B) $4.49$. The formula gives $3.92$ for (C). Simulated top eigenvalues with $n=1000$ average $3.81$, with about 32 of 250 above $2.25$.",
        "$\\hat\\Sigma=\\frac1nZ^TAZ$. Rotating $Z$ over time replaces $A$ by its eigenvalues, which for a long stationary series are distributed like $f$ at uniformly spread frequencies. Then the derivation of the MP equation applies with weights over time instead of over stocks.",
        "No single number. Matching the upper edge to a plain MP law gives $\\sqrt{\\gamma_{\\mathrm{eff}}}=\\sqrt{3.92}-1=0.98$, so about 260 effective observations. But all 250 eigenvalues are positive and the shape is different."
      ],
      "followUps": [
        "Do the same for daily returns with autocorrelation $0.1$ and $0.3$. (Edges $2.27$ and $2.46$.)",
        "If there is a true factor with $\\ell=1$ in daily returns, in which of the three designs does it separate best from the noise?"
      ],
      "source": {
        "label": "BBP §3.2 (general Marchenko-Pastur equation)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-pca-q5",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>You look for one factor in noise of unit variance and may choose the universe. Stocks are sorted by the size of their loadings, $b_1^2\\ge b_2^2\\ge\\dots$, in units where the factor has variance one. With the first $m$ stocks and $n$ days the strength is $\\ell_m=\\sum_{j\\le m}b_j^2$.</p><ol><li>Which function of $m$ should be maximised if you want to detect the factor by its eigenvalue? Show that adding stock $m+1$ helps, to first order, if and only if $b_{m+1}^2\\gt\\frac{\\ell_m}{2m}$, half of the average so far.</li><li>For $b_j^2\\propto j^{-a}$ find the critical value of $a$ that separates “take everything” from “take a few”.</li><li>For $b_j^2\\propto e^{-j/L}$ show that the best $m$ is about $1.26\\,L$.</li><li>Change the goal: you want a good estimate of the loadings (large overlap), or a factor return with little noise. Does the optimal universe change?</li></ol>",
      "whyItMatters": "The size of the universe is usually chosen for reasons of data coverage. For a local factor it decides whether the factor can be found at all.",
      "hints": [
        "The condition is $\\ell_m\\gt\\sqrt{m/n}$. Maximise the ratio of the two sides.",
        "$\\sum_{j\\le m}j^{-a}\\approx\\frac{m^{1-a}}{1-a}$ for $a\\lt1$.",
        "With $x=m/L$ maximise $\\frac{1-e^{-x}}{\\sqrt x}$."
      ],
      "keyPoints": [
        "Maximise $\\ell_m/\\sqrt m$. The logarithmic derivative is $\\frac{b_{m+1}^2}{\\ell_m}-\\frac1{2m}$, which gives the rule of half the average.",
        "$\\ell_m/\\sqrt m\\sim m^{1/2-a}$. For $a\\lt\\frac12$ add all stocks. For $a\\gt\\frac12$ stop early. With $a=0.8$ the best $m$ is $5$; with 3000 stocks the ratio is a third of its maximum.",
        "Condition $e^x=1+2x$, with solution $x\\approx1.26$. At the optimum the last stock has a squared loading of $28\\%$ of the first.",
        "The overlap depends on $\\ell$ and $\\gamma=m/n$ with loss $\\approx\\gamma/\\ell$ for strong factors. That is minimised by a large $\\ell_m/m$, the average loading: fewer stocks. A factor return with loadings known has noise $1/\\ell_m$ and always gains from more stocks. Three goals, three universes."
      ],
      "followUps": [
        "The order of the stocks is not known in advance. If you sort by estimated loadings on the same data, what goes wrong, and what does sparse PCA do about it?",
        "How do unequal idiosyncratic variances change the rule?"
      ],
      "source": {
        "label": "BBP §3.3.2 (outlier condition)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-pca-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>The risk team asks whether an “AI supply chain” theme deserves its own factor. It touches 12 stocks in a universe of 500. You have three years of daily returns, $n=750$. Design the study.</p><ol><li>Power first: for signal-to-noise ratios $s=0.05,0.1,0.2,0.3$ per theme stock, compute the strength $\\ell$, the threshold, and the overlap, in the full universe and in a universe of 60 related stocks. State what your study can and cannot detect.</li><li>Fix the pipeline: which factors are removed first, how volatility is treated, which null is used, and which statistic decides. Everything must be fixed before looking at the result.</li><li>The 12 names were chosen because they moved together last year. Which part of your design does this invalidate, and how do you repair it?</li><li>Suppose the factor is statistically clear. Give a criterion, in terms of portfolio risk, for adding it to the model.</li></ol>",
      "whyItMatters": "Adding factors is a decision with a cost. This is how a threshold theorem turns into a sample-size calculation.",
      "hints": [
        "$\\ell=12s$ and $\\gamma=500/750$ or $60/750$.",
        "If the group is known in advance, you do not need PCA at all. Compare the variance of its equal-weighted residual return with what independence predicts.",
        "Selection on past comovement makes the in-sample $s$ too large. Time order gives a clean sample."
      ],
      "keyPoints": [
        "Full universe: threshold $0.82$, so $s=0.05$ ($\\ell=0.6$) is invisible. Squared overlaps for $s=0.1,0.2,0.3$: $0.35,0.69,0.80$. In 60 stocks the threshold is $0.28$ and the overlaps for $s=0.05,0.1,0.2,0.3$ are $0.69,0.89,0.95,0.97$.",
        "Pipeline: regress on existing factors, divide by cross-sectional volatility, restrict the universe by an outside criterion (supply-chain data), use a sign-flip null, and decide with the variance of the predefined basket. That test has one degree of freedom and beats any eigenvalue test when the group is known.",
        "The selection invalidates every in-sample $p$-value. Repair: evaluate only on data after the selection date, or repeat the selection inside the null.",
        "Criterion: out-of-sample error of the predicted variance for portfolios that are actually held, or for the largest feasible exposure to the theme. A factor nobody is exposed to does not matter, even if it is real."
      ],
      "followUps": [
        "The theme started 18 months ago. How does the calculation change if only the last 375 days contain it?",
        "How would you retire a factor?"
      ],
      "source": {
        "label": "Original question; formulas from BBP §3.3.2 and §4.1",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "original"
      }
    },
    {
      "id": "hds-pca-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The Marchenko-Pastur derivation is a pattern: isolate one row or column with the Schur complement, replace a quadratic form by a trace, and note that the trace is the unknown itself.</p><ol><li>Carry the pattern through once more for $\\frac1p\\operatorname{tr}(\\hat\\Sigma+\\lambda I)^{-1}$ with $\\lambda\\gt0$. Which steps become simpler on the negative real axis? Which sign and which transform does a paper on ridge regression use?</li><li>Compare with leave-one-out formulas in regression: removing one observation changes a prediction by a factor $1/(1-h_{ii})$. Identify the leverage $h_{ii}$ with an object of the derivation. What does the concentration step say about leverages when $p/n$ is fixed?</li><li>Where does the pattern need independence, and between which objects? Name one dependence that breaks it and one that can be repaired.</li></ol>",
      "whyItMatters": "The same three steps return in ridge regression, in covariance cleaning, and in the analysis of cross-validation. Recognising them saves three derivations.",
      "hints": [
        "At $z=-\\lambda$ all denominators are positive, and the resolvent has norm at most $1/\\lambda$.",
        "With observation $x_i$ (a row), $\\frac1nx_i^T(\\hat\\Sigma+\\lambda)^{-1}x_i$ is the ridge leverage. Write it with the resolvent that leaves $x_i$ out.",
        "In the lesson one <em>column</em> was removed. The same works with one row."
      ],
      "keyPoints": [
        "On the negative axis everything is real and positive, no imaginary parts are needed for the bounds, and uniqueness follows from monotonicity. HMRT's $m(-\\lambda)=-g(-\\lambda)$ is the positive quantity.",
        "$h_{ii}=\\frac{q_i}{1+q_i}$ with $q_i=\\frac1nx_i^T(\\hat\\Sigma_{-i}+\\lambda)^{-1}x_i$ and $\\Sigma=I$: $q_i\\approx\\gamma\\,m(-\\lambda)$. All leverages concentrate at the same value. For $\\lambda\\to0$ and $\\gamma\\lt1$, $m\\to\\frac1{1-\\gamma}$, so $q=\\frac\\gamma{1-\\gamma}$ and $h=\\gamma$, as it must be since the leverages sum to $p$.",
        "Independence between the removed vector and the resolvent of the rest. Volatility common to a whole day can be repaired, because it is a weight per row. Dependence between consecutive rows breaks the independence, but for Gaussian data a rotation over time restores it.",
        "This is why cross-validation shortcuts based on the average leverage work well for $p/n$ fixed, and why they fail when a few days have most of the weight."
      ],
      "followUps": [
        "Do the same computation for general $\\Sigma$. Which equation replaces the quadratic?",
        "What is the analogue of a spike in ridge regression?"
      ],
      "source": {
        "label": "BBP App. C.2 and HMRT (connection drawn here)",
        "url": "https://arxiv.org/abs/1903.08560",
        "relation": "original"
      }
    },
    {
      "id": "hds-pca-q8",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>“A factor is what moves a non-vanishing share of all stocks. Everything else is idiosyncratic by definition, and a method that ignores it is right to do so.” Defend and attack this position for a quant equity portfolio. Then state which definition you would write into the specification of a risk model, and which into that of an alpha model.</p>",
      "whyItMatters": "The choice of estimator is usually presented as a technical matter. It fixes what counts as risk that must be hedged.",
      "hints": [
        "Look at what diversification can do: a loading on ten stocks disappears in an equal-weighted index and not in a book of forty names.",
        "Consistency of the Bai-Ng and Ahn-Horenstein estimators is proved under the pervasive definition. What do the theorems promise about other factors?",
        "Consider what an optimiser does with a common risk that the model calls idiosyncratic."
      ],
      "keyPoints": [
        "For: only pervasive risk survives diversification, and only for it is the pair (factor, loading) well identified. Without a gap the number of factors is not even defined.",
        "Against: real portfolios are not infinitely diversified, and optimised ones concentrate on exactly those combinations that the model believes to be diversifiable. A sector with $s=0.3$ and 20 members has $\\ell=6$: visible, estimable with overlap above $0.7$ in all but extreme designs, and below the Bai-Ng threshold for 500 stocks and 1250 days ($6.8$).",
        "A defensible compromise: define factors relative to the use. Risk model: everything with $\\ell$ above the detection threshold <em>and</em> a possible exposure of the book. Alpha model: pervasive factors, because there the question is compensation for risk that cannot be diversified.",
        "The definitions are not testable against each other on one sample, since they agree on strong factors and differ only in what they call the rest."
      ],
      "followUps": [
        "How would your answer change for a universe of 3000 small caps, or of 40 futures?",
        "Short panels: with 24 months, which definition can be implemented at all?"
      ],
      "source": {
        "label": "Bai & Ng (2002), Assumption B, against Onatski (2005), Assumption 2",
        "url": "https://academiccommons.columbia.edu/doi/10.7916/D8RX9Q99",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Pervasive only. Factors are defined by loadings that do not vanish on average. This gives identification, consistent estimates and a clear separation from idiosyncratic risk.",
          "refs": [
            {
              "label": "Bai & Ng (2002)",
              "url": "http://www.columbia.edu/~sn2294/pub/ecta02.pdf"
            },
            {
              "label": "Ahn & Horenstein (2013), abstract",
              "url": "https://doi.org/10.3982/ECTA8968"
            }
          ]
        },
        {
          "position": "Weaker factors count. Loadings may be local or grow slowly, and PCA still estimates them, at a slower rate. Leaving them out misstates risk.",
          "refs": [
            {
              "label": "Onatski (2005)",
              "url": "https://academiccommons.columbia.edu/doi/10.7916/D8RX9Q99"
            },
            {
              "label": "Bai & Ng (2021) — Approximate Factor Models with Weaker Loadings",
              "url": "https://arxiv.org/abs/2109.03773"
            },
            {
              "label": "Freyaldenhoven (2017) — local factors",
              "url": "https://ideas.repec.org/jmp/2017/pfr361.pdf"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "hds-pca-x1",
      "title": "What a noisy covariance matrix still tells you",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "HDP §4.1.6 (perturbation of eigenvalues and eigenvectors)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A covariance matrix $\\Sigma$ of 100 assets has the eigenvalues $8,\\ 3,\\ 2.6$ and then $1$, repeated. An estimate satisfies $\\|\\hat\\Sigma-\\Sigma\\|\\le\\epsilon=0.5$. $\\hat v_k$ and $v_k$ are the eigenvectors, $\\hat P_r$ and $P_r$ the projections onto the top $r$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Give intervals for $\\hat\\lambda_1,\\hat\\lambda_2,\\hat\\lambda_3,\\hat\\lambda_4$. Between which neighbours is a gap in the sample spectrum guaranteed?",
          "hints": [
            "Weyl moves each eigenvalue by at most $\\epsilon$."
          ],
          "solution": "<p>Weyl: $\\hat\\lambda_1\\in[7.5,8.5]$, $\\hat\\lambda_2\\in[2.5,3.5]$, $\\hat\\lambda_3\\in[2.1,3.1]$, $\\hat\\lambda_4\\in[0.5,1.5]$. Guaranteed gaps: between 1 and 2 at least $7.5-3.5=4$, between 3 and 4 at least $2.1-1.5=0.6$. The intervals for 2 and 3 overlap, so no gap is guaranteed there.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Four correct intervals"
            },
            {
              "pts": 1,
              "item": "The two guaranteed gaps and the missing one"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "What does Davis-Kahan say about $\\hat v_1$, about $\\hat v_2$, about the span of the first two and about the span of the first three?",
          "hints": [
            "For a span only the gap at its lower end matters.",
            "A bound above 1 is empty."
          ],
          "solution": "<p>$\\hat v_1$: gap $5$, $\\sin\\le2\\cdot0.5/5=0.2$. $\\hat v_2$: gap $\\min(5,0.4)=0.4$, bound $2.5$, empty. Span of two: gap $\\lambda_2-\\lambda_3=0.4$, bound $2.5$, empty. Span of three: gap $2.6-1=1.6$, $\\sin\\Theta\\le1/1.6=0.625$. The three-dimensional space is controlled although two of its three axes are not.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.2$ for $\\hat v_1$"
            },
            {
              "pts": 1,
              "item": "Empty bound for $\\hat v_2$ with the right gap"
            },
            {
              "pts": 2,
              "item": "Empty for two, $0.625$ for three, with the gap at the edge"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Prove that for every $r$, with no assumption on gaps, $\\ \\operatorname{tr}(P_r\\Sigma)-2r\\epsilon\\le\\operatorname{tr}(\\hat P_r\\Sigma)\\le\\operatorname{tr}(P_r\\Sigma)$. Interpret this for $r=2$.",
          "hints": [
            "$\\operatorname{tr}(P\\Sigma)$ is maximised over projections of rank $r$ by $P_r$, and $\\operatorname{tr}(P\\hat\\Sigma)$ by $\\hat P_r$.",
            "$|\\operatorname{tr}(PH)|\\le r\\|H\\|$ for a projection $P$ of rank $r$."
          ],
          "solution": "<p>The upper bound holds because $P_r$ maximises $\\operatorname{tr}(P\\Sigma)$ over projections of rank $r$. For the lower bound note that $\\operatorname{tr}(PH)$ is a sum of $r$ quadratic forms $x^THx$ with unit vectors, so $|\\operatorname{tr}(PH)|\\le r\\|H\\|\\le r\\epsilon$ for $H=\\hat\\Sigma-\\Sigma$. Then</p>$$\\operatorname{tr}(P_r\\Sigma)\\le\\operatorname{tr}(P_r\\hat\\Sigma)+r\\epsilon\\le\\operatorname{tr}(\\hat P_r\\hat\\Sigma)+r\\epsilon\\le\\operatorname{tr}(\\hat P_r\\Sigma)+2r\\epsilon.$$<p>For $r=2$: the best plane has variance $11$, the estimated one at least $9$, although its position is not controlled at all. If the estimated plane misses $v_2$, it does so by using $v_3$, which has almost the same variance.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Upper bound by optimality"
            },
            {
              "pts": 2,
              "item": "Chain through $\\hat\\Sigma$ with the optimality of $\\hat P_r$"
            },
            {
              "pts": 1,
              "item": "$|\\operatorname{tr}(PH)|\\le r\\|H\\|$"
            },
            {
              "pts": 1,
              "item": "Interpretation: variance is safe where direction is not"
            }
          ]
        }
      ],
      "takeaway": "Explained variance needs no gap. Directions need one. If your use of PCA is only about variance, unstable eigenvectors are not a problem."
    },
    {
      "id": "hds-pca-x2",
      "title": "The sine of twice the angle",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "RH §5.4 (Theorem 5.9) — a sharper companion",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "motivated by"
      },
      "stem": "<p>$A$ and $B=A+H$ are symmetric with top unit eigenvectors $u$ and $v$, $\\delta=\\lambda_1(A)-\\lambda_2(A)\\gt0$ and $\\varphi=\\angle(u,v)\\in(0,\\pi/2)$. Choose signs so that $v=\\cos\\varphi\\,u+\\sin\\varphi\\,w$ with a unit vector $w\\perp u$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Prove $\\sin2\\varphi\\le\\dfrac{2\\|H\\|}\\delta$.",
          "hints": [
            "Take the vector $y=-\\sin\\varphi\\,u+\\cos\\varphi\\,w$, orthogonal to $v$ in the same plane.",
            "$y^TBv=0$. Compute $y^TAv$."
          ],
          "solution": "<p>$y$ is a unit vector with $y^Tv=0$, and $Bv=\\lambda_1(B)v$, so $y^TBv=0$ and $y^TAv=-y^THv$. Since $Au=\\lambda_1u$ and $w\\perp u$, $u^TAw=0$ and</p>$$y^TAv=-\\sin\\varphi\\cos\\varphi\\,\\lambda_1+\\sin\\varphi\\cos\\varphi\\,w^TAw=-\\tfrac12\\sin2\\varphi\\,(\\lambda_1-w^TAw).$$<p>As $w\\perp u$, $w^TAw\\le\\lambda_2$. Hence $\\frac12\\sin2\\varphi\\cdot\\delta\\le|y^THv|\\le\\|H\\|$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The vector $y$ and $y^TBv=0$"
            },
            {
              "pts": 2,
              "item": "$y^TAv$ computed, cross terms vanish"
            },
            {
              "pts": 2,
              "item": "$w^TAw\\le\\lambda_2$ and conclusion"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The bound in (a) also allows angles near $90$ degrees. Show that if $\\|H\\|\\lt\\delta/2$ then $\\varphi\\lt45$ degrees, and deduce $\\sin\\varphi\\le\\sqrt2\\,\\|H\\|/\\delta$.",
          "hints": [
            "Consider $A+tH$ for $t\\in[0,1]$. Does the top eigenvalue stay simple?",
            "$\\sin\\varphi=\\frac{\\sin2\\varphi}{2\\cos\\varphi}$."
          ],
          "solution": "<p>Let $B_t=A+tH$. By Weyl the gap of $B_t$ is at least $\\delta-2t\\|H\\|\\gt0$, so the top eigenvector is unique up to sign and depends continuously on $t$, and so does the angle $\\varphi_t$, with $\\varphi_0=0$. By (a), $\\sin2\\varphi_t\\le2t\\|H\\|/\\delta\\lt1$ for all $t$. A continuous path from $0$ would have to pass $45$ degrees, where $\\sin2\\varphi=1$, to reach larger angles. So $\\varphi_1\\lt45$ degrees. Then $\\cos\\varphi\\gt\\frac1{\\sqrt2}$ and $\\sin\\varphi=\\frac{\\sin2\\varphi}{2\\cos\\varphi}\\le\\frac{\\|H\\|}{\\delta\\cos\\varphi}\\le\\frac{\\sqrt2\\|H\\|}\\delta$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Continuity argument with a positive gap along the path"
            },
            {
              "pts": 1,
              "item": "45 degrees cannot be crossed"
            },
            {
              "pts": 1,
              "item": "Constant $\\sqrt2$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "In the lesson, $p=100$, $n=2500$, $\\ell=25$ gave $\\|\\hat\\Sigma-\\Sigma\\|\\approx1.41$ and a true sine of $0.041$. Compute the bounds from Davis-Kahan, from (b), and directly from (a). What explains the remaining gap?",
          "hints": [
            "$\\delta=25$. From (a), $\\varphi\\le\\frac12\\arcsin(\\cdot)$."
          ],
          "solution": "<p>Davis-Kahan: $2\\cdot1.41/25=0.113$. From (b): $0.080$. From (a): $\\varphi\\le\\frac12\\arcsin0.113=0.0565$, so $\\sin\\varphi\\le0.056$. The rest is not a matter of constants. (a) is sharp only if $H$ acts entirely between $u$ and $w$. Here the block of $H$ that couples $u$ to the other directions has a norm of about $1.0$, and $1.0/25$ is close to the true sine. The remainder of $\\|H\\|=1.41$ comes from the error in the factor's own variance, in the direction $uu^T$ (about $0.6$), and from the error inside the noise (about $0.4$). To first order neither rotates $u$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three numbers"
            },
            {
              "pts": 1,
              "item": "The parts of $H$ that do not rotate $u$"
            }
          ]
        }
      ],
      "takeaway": "For small angles the constant 2 in Davis-Kahan can be replaced by 1. What cannot be repaired by a better constant is that the operator norm counts errors that do not rotate."
    },
    {
      "id": "hds-pca-x3",
      "title": "The noise band when volatility changes",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "BBP §3.2 (Marchenko-Pastur equation; edges from the inverse map)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      },
      "stem": "<p>Returns are uncorrelated between $p$ stocks, but each day has its own variance: row $i$ of $X$ is $\\sqrt{w_i}\\,z_i^T$ with independent standard normal $z_i$. The $w_i\\ge0$ are independent of the $z_i$, with distribution $W$ and $\\mathbb Ew=1$. Let $p/n\\to\\gamma$ and $g(z)=\\lim\\frac1p\\operatorname{tr}(z-\\hat\\Sigma)^{-1}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Derive $$z=\\frac1g+\\mathbb E\\Big[\\frac w{1-\\gamma wg}\\Big].$$ State clearly which concentration step you use.",
          "hints": [
            "Either exchange the roles of days and stocks in formula (11) of the Marchenko-Pastur lesson, or remove one <em>day</em> with the Sherman-Morrison formula.",
            "With $G=(z-\\hat\\Sigma)^{-1}$ start from $zG-\\hat\\Sigma G=I$ and take $\\frac1p\\operatorname{tr}$.",
            "$\\frac1nz_i^TG_{-i}z_i\\approx\\frac1n\\operatorname{tr}G=\\frac pn\\,g$."
          ],
          "solution": "<p>Take $\\frac1p\\operatorname{tr}$ of $zG=I+\\hat\\Sigma G$: $\\ zg=1+\\frac1p\\sum_i\\frac{w_i}nz_i^TGz_i$. Let $G_{-i}$ be the resolvent without day $i$. By Sherman-Morrison,</p>$$z_i^TGz_i=\\frac{z_i^TG_{-i}z_i}{1-\\frac{w_i}nz_i^TG_{-i}z_i}.$$<p>$z_i$ is independent of $G_{-i}$, so by the lemma on quadratic forms $\\frac1nz_i^TG_{-i}z_i\\approx\\frac1n\\operatorname{tr}G_{-i}\\approx\\gamma g$. (Removing one day changes the trace by at most $1/\\eta$.) Therefore</p>$$zg=1+\\frac1p\\sum_{i=1}^nw_i\\frac{\\gamma g}{1-\\gamma w_ig}\\to1+g\\,\\mathbb E\\Big[\\frac w{1-\\gamma wg}\\Big],$$<p>because $\\frac np\\gamma=1$. Divide by $g$. For $w=1$ this is $z=\\frac1g+\\frac1{1-\\gamma g}$, the quadratic of the lesson.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Trace identity"
            },
            {
              "pts": 2,
              "item": "Sherman-Morrison with the day removed"
            },
            {
              "pts": 1,
              "item": "Concentration step, with independence named"
            },
            {
              "pts": 1,
              "item": "Limit and check with $w=1$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "The upper edge is the minimum of the right side over $0\\lt g\\lt\\frac1{\\gamma w_{\\max}}$ (take $W$ with finitely many values). Prove that changing volatility always raises it: the edge is at least $(1+\\sqrt\\gamma)^2$, with equality only for constant $w$.",
          "hints": [
            "For fixed $g$ look at $w\\mapsto\\frac w{1-\\gamma wg}$. Is it convex?",
            "Jensen, with $\\mathbb Ew=1$."
          ],
          "solution": "<p>Fix $g$ in the admissible interval. The function $\\phi_g(w)=\\frac w{1-\\gamma wg}$ has second derivative $\\frac{2\\gamma g}{(1-\\gamma wg)^3}\\gt0$ on $[0,w_{\\max}]$, so it is strictly convex. By Jensen $\\mathbb E\\phi_g(w)\\ge\\phi_g(1)$, with equality only if $w$ is constant. So $z_W(g)\\ge z_1(g)$ for every admissible $g$. Since $w_{\\max}\\ge1$, the admissible interval is contained in that of $w=1$. Therefore</p>$$\\min_gz_W(g)\\ge\\min_{0\\lt g\\lt1/\\gamma}z_1(g)=(1+\\sqrt\\gamma)^2.$$<p>The minimum of $z_W$ is attained inside the interval, since $z_W\\to\\infty$ at both ends. There the inequality is strict unless $w$ is constant.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Strict convexity"
            },
            {
              "pts": 1,
              "item": "Jensen"
            },
            {
              "pts": 1,
              "item": "Smaller interval"
            },
            {
              "pts": 1,
              "item": "Strictness"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "$\\gamma=\\frac14$. On 90% of the days $w=0.5$, on 10% $w=5.5$. Evaluate the right side at $g=\\frac49$, which is very close to the minimiser. Compare with the usual edge and say what an analyst who uses the usual edge would conclude.",
          "hints": [
            "$\\gamma wg=\\frac w9$."
          ],
          "solution": "<p>With $\\gamma wg=w/9$: $\\ \\frac1g=2.25$; calm days $0.9\\cdot\\frac{0.5}{1-0.0556}=0.4765$; wild days $0.1\\cdot\\frac{5.5}{1-0.6111}=1.4143$. Sum: $4.14$. The usual edge is $2.25$. A simulation with $p=250$, $n=1000$ (100 samples) gave a mean top eigenvalue of $4.04$ and about 31 eigenvalues above $2.25$. The analyst would report about 30 factors in data without any correlation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Set-up"
            },
            {
              "pts": 2,
              "item": "4.14"
            },
            {
              "pts": 1,
              "item": "Comparison with 2.25 and the false factors"
            }
          ]
        }
      ],
      "takeaway": "Common volatility enters the Marchenko-Pastur law as a weight per day, and any such weight widens the noise band. The remedy is to divide each day by its volatility before looking at the spectrum."
    },
    {
      "id": "hds-pca-x4",
      "title": "More stocks than days",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "LNV §14.1–14.2; BBP §3.2",
        "url": "https://arxiv.org/abs/1712.07903",
        "relation": "motivated by"
      },
      "stem": "<p>1000 stocks, 500 days, independent data with $\\Sigma=I$. Use the limit $\\gamma=2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Give the share of zero eigenvalues of $\\hat\\Sigma$, the band of the positive ones, and the average of the positive ones.",
          "hints": [
            "$\\operatorname{rank}\\hat\\Sigma\\le n$. The average of all eigenvalues is 1."
          ],
          "solution": "<p>Share of zeros $1-\\frac1\\gamma=\\frac12$. Band $(1\\pm\\sqrt2)^2=[0.172,\\,5.83]$. The average over all eigenvalues is $\\frac1p\\operatorname{tr}\\hat\\Sigma\\to1$. Half of them are zero, so the positive ones average $2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "One half"
            },
            {
              "pts": 1,
              "item": "Band"
            },
            {
              "pts": 1,
              "item": "Average 2"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that the positive eigenvalues of $\\hat\\Sigma$, divided by $\\gamma$, follow the Marchenko-Pastur law with ratio $1/\\gamma$.",
          "hints": [
            "Compare $\\frac1nX^TX$ with $\\frac1pXX^T$."
          ],
          "solution": "<p>The positive eigenvalues of $\\frac1nX^TX$ are those of $\\frac1nXX^T=\\frac pn\\cdot\\frac1pXX^T$. The $n\\times n$ matrix $\\frac1pXX^T=\\frac1p(X^T)^TX^T$ is a sample covariance matrix with $n$ variables and $p$ observations, and the entries are still independent with variance $1$. Its ratio is $n/p\\to1/\\gamma\\lt1$, so its eigenvalues follow the law with parameter $1/\\gamma$ and there is no atom. Multiplying by $p/n\\to\\gamma$ gives the claim. Check: $\\gamma(1\\pm\\gamma^{-1/2})^2=(\\sqrt\\gamma\\pm1)^2$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Same positive eigenvalues, exchange of roles"
            },
            {
              "pts": 1,
              "item": "Factor $\\gamma$ and ratio $1/\\gamma$"
            },
            {
              "pts": 1,
              "item": "Check of the edges"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Compute the limit of $\\frac1n\\operatorname{tr}\\hat\\Sigma^+$, the average of $1/\\lambda$ over the positive eigenvalues, for general $\\gamma\\gt1$. What happens for $\\gamma\\downarrow1$ and for $\\gamma\\to\\infty$? Give the value here.",
          "hints": [
            "Use (b) and $\\int\\rho_c(x)/x\\,dx=\\frac1{1-c}$ for $c\\lt1$."
          ],
          "solution": "<p>If $y$ has the law with ratio $c=1/\\gamma$, the positive eigenvalues are $\\gamma y$, and the average of the inverses is $\\frac1\\gamma\\cdot\\frac1{1-1/\\gamma}=\\frac1{\\gamma-1}$. Here it is $1$ (simulation with $p=1000$, $n=500$: $1.003$). For $\\gamma\\downarrow1$ it explodes, as from the other side, where $\\frac1{1-\\gamma}$ does. For $\\gamma\\to\\infty$ it tends to $0$, because all positive eigenvalues are close to $\\gamma$. A pseudo-inverse is most dangerous when the number of stocks is near the number of days, not when it is much larger.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$\\frac1{\\gamma-1}$"
            },
            {
              "pts": 1,
              "item": "Value 1"
            },
            {
              "pts": 1,
              "item": "Both limits, with the meaning"
            }
          ]
        }
      ],
      "takeaway": "The case $p\\gt n$ is the case $p\\lt n$ with rows and columns exchanged. The inverse is worst at $p=n$, on both sides."
    },
    {
      "id": "hds-pca-x5",
      "title": "One factor, read from one eigenvalue",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "BBP §3.3.2, §4.1.2",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      },
      "stem": "<p>360 stocks, 1000 days, returns scaled to unit idiosyncratic variance, a one-factor model. The largest sample eigenvalue is $2.86$ and the others look like the Marchenko-Pastur band. Use the limits for $\\gamma=0.36$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Is there a factor? Estimate its strength $\\ell$ and the angle between $\\hat v$ and the true direction.",
          "hints": [
            "Edge $(1+0.6)^2$.",
            "$\\ell^2-(\\lambda_1-1-\\gamma)\\ell+\\gamma=0$, larger root."
          ],
          "solution": "<p>The edge is $2.56\\lt2.86$, so yes (the Tracy-Widom scale is about $0.02$). $\\lambda_1-1-\\gamma=1.5$, and $\\ell=\\frac12(1.5+\\sqrt{2.25-1.44})=\\frac12(1.5+0.9)=1.2$. Overlap: $\\frac{1-0.36/1.44}{1+0.36/1.2}=\\frac{0.75}{1.3}=0.577$. Angle: $\\arccos\\sqrt{0.577}\\approx40.6$ degrees.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Edge and decision"
            },
            {
              "pts": 2,
              "item": "$\\ell=1.2$"
            },
            {
              "pts": 1,
              "item": "Overlap and angle"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "What does the sample say about the variance of the portfolio $\\hat v$? What is its true variance? By what factor is its <em>volatility</em> overstated?",
          "hints": [
            "$\\hat v^T\\Sigma\\hat v=1+\\ell(\\hat v^Tv)^2$."
          ],
          "solution": "<p>Sample: $2.86$. Truth: $1+1.2\\cdot0.577=1.69$. Volatility is overstated by $\\sqrt{2.86/1.69}=1.30$, that is by 30%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sample value"
            },
            {
              "pts": 1,
              "item": "1.69"
            },
            {
              "pts": 1,
              "item": "Factor 1.30"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "You hedge by projecting out $\\hat v$: from a portfolio $a$ you hold $a-(\\hat v^Ta)\\hat v$. Take $a=v$, the pure factor portfolio. How much factor variance is left per unit of $\\|\\cdot\\|^2$ of the hedged portfolio, and in absolute terms? Compare with the unhedged portfolio.",
          "hints": [
            "Let $o=(\\hat v^Tv)^2$. The hedged portfolio $r$ has $\\|r\\|^2=1-o$ and $r^Tv=1-o$."
          ],
          "solution": "<p>$r=v-(\\hat v^Tv)\\hat v$, $\\|r\\|^2=1-o=0.423$ and $r^Tv=1-o$. Factor variance: $\\ell(r^Tv)^2=1.2\\cdot0.423^2=0.215$, down from $1.2$. Per unit of $\\|r\\|^2$: $\\ell(1-o)=0.508$, down from $1.2$. After rescaling the hedged portfolio to the old gross size, 42% of the factor variance is still there.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\|r\\|^2$ and $r^Tv$"
            },
            {
              "pts": 1,
              "item": "0.215"
            },
            {
              "pts": 1,
              "item": "0.508"
            },
            {
              "pts": 1,
              "item": "Statement about rescaling"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The factor lives in a fixed group of stocks, so that $\\ell=1.2$ does not change when unrelated stocks are added. At which size of the universe does it disappear?",
          "hints": [
            "$\\sqrt{p/n}=\\ell$."
          ],
          "solution": "<p>$p/n=\\ell^2=1.44$, so $p=1440$. From there on the top eigenvalue is at the edge and the overlap is zero, in the limit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Condition"
            },
            {
              "pts": 1,
              "item": "1440"
            }
          ]
        }
      ],
      "takeaway": "One eigenvalue gives strength, angle, true variance and hedge quality. All follow from the threshold formulas, and none is what the raw sample suggests."
    },
    {
      "id": "hds-pca-x6",
      "title": "Measuring the overlap without knowing the factor",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "BBP §4.1–4.2 (overlaps, also between independent samples)",
        "url": "https://arxiv.org/abs/1610.08104",
        "relation": "motivated by"
      },
      "stem": "<p>Gaussian spiked model $\\Sigma=I+\\ell vv^T$ with $\\ell\\gt\\sqrt\\gamma$. Split the sample into two independent halves with $n$ observations each, $p/n\\to\\gamma$, and let $\\hat v^{(1)},\\hat v^{(2)}$ be the top sample eigenvectors. Let $o=\\frac{1-\\gamma/\\ell^2}{1+\\gamma/\\ell}$ be the limit of the squared overlap with $v$ for one half.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write $\\hat v=c\\,v+\\sqrt{1-c^2}\\,\\xi$ with $\\xi\\perp v$, $\\|\\xi\\|=1$. Show that $\\xi$ is uniformly distributed on the unit sphere of $v^\\perp$ and independent of $c$.",
          "hints": [
            "Take an orthogonal matrix $O$ with $Ov=v$. What is the distribution of the rotated data?"
          ],
          "solution": "<p>Let $O$ be orthogonal with $Ov=v$. Then $O\\Sigma O^T=\\Sigma$, so the rotated observations $OX_i$ have the same distribution as the $X_i$. Their sample covariance is $O\\hat\\Sigma O^T$ with top eigenvector $O\\hat v=c\\,v+\\sqrt{1-c^2}\\,O\\xi$. So $(c,O\\xi)$ has the same distribution as $(c,\\xi)$ for every rotation $O$ of $v^\\perp$. Conditionally on $c$ the law of $\\xi$ is therefore invariant under all rotations of $v^\\perp$, and the only such law is the uniform one. It does not depend on $c$. (Fix the sign by $c\\ge0$; for $c=0$, which has probability zero, choose arbitrarily.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$O\\Sigma O^T=\\Sigma$"
            },
            {
              "pts": 2,
              "item": "Joint invariance"
            },
            {
              "pts": 1,
              "item": "Uniform and independent"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Prove that $|\\hat v^{(1)T}\\hat v^{(2)}|\\to o$ in probability.",
          "hints": [
            "Expand the product. How large is the inner product of two independent uniform unit vectors in dimension $p-1$?"
          ],
          "solution": "<p>$\\hat v^{(1)T}\\hat v^{(2)}=c_1c_2+\\sqrt{(1-c_1^2)(1-c_2^2)}\\;\\xi^{(1)T}\\xi^{(2)}$, up to a sign. The mixed terms vanish because $\\xi\\perp v$. The halves are independent, so $\\xi^{(1)}$ and $\\xi^{(2)}$ are independent and uniform, and $\\mathbb E(\\xi^{(1)T}\\xi^{(2)})^2=\\frac1{p-1}\\to0$. And $c_i^2\\to o$, so $c_1c_2\\to\\sqrt o\\sqrt o=o$ with the sign convention $c_i\\ge0$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Expansion"
            },
            {
              "pts": 2,
              "item": "Second moment $\\frac1{p-1}$, independence of halves"
            },
            {
              "pts": 1,
              "item": "Limit $o$, not $\\sqrt o$ or $o^2$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "$p=250$, two halves of 1000 days. The two first components have the inner product $0.60$. What is the angle between them, what is the angle of each to the true factor, and what $\\ell$ does this suggest? An analyst says: “the components of the two halves are 53 degrees apart, so each is about 53 degrees wrong.” Comment. Why is this diagnostic safer than the formula with $\\lambda_1$?",
          "hints": [
            "$\\frac{1-\\gamma/\\ell^2}{1+\\gamma/\\ell}=0.6$ with $\\gamma=\\frac14$: a quadratic in $\\ell$."
          ],
          "solution": "<p>Between the halves: $\\arccos0.6=53$ degrees. To the truth: $\\arccos\\sqrt{0.6}=39$ degrees. Two independent errors add up as in Pythagoras, so the distance between the estimates is larger than the error of each. Strength: $1-\\frac{0.25}{\\ell^2}=0.6+\\frac{0.15}\\ell$, that is $0.4\\ell^2-0.15\\ell-0.25=0$, with $\\ell=\\frac{0.15+\\sqrt{0.0225+0.4}}{0.8}=1$. (Simulation with $\\ell=1$: mean inner product $0.598$, mean squared overlap with the truth $0.596$.) The formula with $\\lambda_1$ needs the noise variance and the absence of common volatility. The split needs only that the errors of the halves are independent and have no preferred direction. If noise eigenvalues are unequal, the error has preferred directions and the split becomes too optimistic.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both angles"
            },
            {
              "pts": 1,
              "item": "$\\ell=1$"
            },
            {
              "pts": 1,
              "item": "The analyst confuses the two"
            },
            {
              "pts": 1,
              "item": "What the split does and does not assume"
            }
          ]
        }
      ],
      "takeaway": "The absolute inner product of two independent estimates is the squared cosine of each with the truth. This gives the quality of a principal component from data alone."
    },
    {
      "id": "hds-pca-x7",
      "title": "Which rule sees the second factor?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Bai & Ng (2002); Ahn & Horenstein (2013) as restated in Fan, Guo & Zheng",
        "url": "https://arxiv.org/abs/1909.10710",
        "relation": "motivated by"
      },
      "stem": "<p>500 stocks, 2000 days, unit noise variance, two orthogonal factors: the market with $\\ell_1=99$, and a second factor with strength $\\ell_2$. Use the limits of the spiked model with $\\gamma=\\frac14$: $\\lambda_i=\\rho(\\ell_i)=(1+\\ell_i)(1+\\gamma/\\ell_i)$ and $\\lambda_3=\\lambda_+$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the eigenvalue ratio rule chooses $2$ rather than $1$ if and only if $\\rho(\\ell_2)\\gt\\sqrt{\\rho(\\ell_1)\\,\\lambda_+}$. Compute the smallest such $\\ell_2$.",
          "hints": [
            "Compare $\\lambda_1/\\lambda_2$ with $\\lambda_2/\\lambda_3$.",
            "Invert $\\rho$ with the debiasing formula."
          ],
          "solution": "<p>The rule prefers $2$ iff $\\frac{\\lambda_2}{\\lambda_3}\\gt\\frac{\\lambda_1}{\\lambda_2}$, that is $\\lambda_2^2\\gt\\lambda_1\\lambda_3$. (The later ratios tend to $1$.) $\\rho(99)=100\\cdot(1+\\frac{0.25}{99})=100.25$, $\\lambda_+=2.25$, geometric mean $15.02$. Inverting: $b=15.02-1.25=13.77$ and $\\ell_2=\\frac12(13.77+\\sqrt{13.77^2-1})=13.75$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Condition"
            },
            {
              "pts": 1,
              "item": "15.02"
            },
            {
              "pts": 1,
              "item": "13.75"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Do the same for the Bai-Ng PC criterion with the first penalty, taking $\\hat\\sigma^2=1$, and for pure detection. Order the three requirements.",
          "hints": [
            "Threshold $(1+\\gamma)\\ln\\frac{np}{n+p}$ with $\\frac{np}{n+p}=400$."
          ],
          "solution": "<p>Threshold $1.25\\ln400=7.49$, so $b=6.24$ and $\\ell_2=\\frac12(6.24+\\sqrt{6.24^2-1})=6.20$. Detection: $\\ell_2\\gt\\sqrt\\gamma=0.5$. Order: $0.5\\lt6.2\\lt13.75$. In simulations with $\\ell_2=10$ PC always found two factors and ER always one; with $\\ell_2=4$ both found one, although the second eigenvalue was clearly outside the noise.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "7.49 and 6.20"
            },
            {
              "pts": 1,
              "item": "Order"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now remove the market first. Suppose it is known, so that you work on data with only the second factor and noise. What do the two rules require now? Which of them profits, and why?",
          "hints": [
            "The ratio rule now compares $\\rho(\\ell_2)/\\lambda_+$ with ratios of noise eigenvalues.",
            "Does the threshold of PC depend on the market?"
          ],
          "solution": "<p>Ratio rule: the first ratio is $\\rho(\\ell_2)/\\lambda_+$, a constant above $1$ for every $\\ell_2\\gt\\sqrt\\gamma$. All later ratios tend to $1$, because noise eigenvalues of fixed rank converge to the same edge. So in the limit the rule finds the factor as soon as it is detectable at all, $\\ell_2\\gt0.5$. In simulations it was right in 94% of 300 samples with $\\ell_2=0.75$, and in all of 20 samples each with $\\ell_2=1$, $1.5$ and $2$. (It never answers zero, so without a factor it would be wrong every time.) PC: the threshold depends on $p$, $n$ and $\\hat\\sigma^2$ and not on the market. It still needs $6.2$. The ratio rule was limited by the dominant factor, PC by its own logarithm.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Ratio rule: any $\\ell_2\\gt\\sqrt\\gamma$, with the reason"
            },
            {
              "pts": 1,
              "item": "Never zero"
            },
            {
              "pts": 1,
              "item": "PC unchanged, with the reason"
            }
          ]
        }
      ],
      "takeaway": "The ratio rule fails relative to the strongest factor, the penalty rule relative to a fixed level. Removing known factors repairs the first and not the second."
    }
  ],
  "projects": [
    {
      "id": "hds-pca-r1",
      "title": "Replicate Bai & Ng (2002), Tables I and V, and test the stated preprocessing",
      "level": "replication",
      "hours": "4–6",
      "paper": {
        "label": "Bai & Ng (2002) — Determining the Number of Factors in Approximate Factor Models (Econometrica 70)",
        "url": "http://www.columbia.edu/~sn2294/pub/ecta02.pdf"
      },
      "goal": "Reproduce the averages of the estimated number of factors for the six PC and IC criteria in the simplest design (Table I, r = 1) and in the noisy one (Table V, r = 5 with idiosyncratic variance twice the common variance). The paper says that each series is demeaned and standardised to unit variance before the eigenvectors are computed. Run the simulation with and without the standardisation: it matters for the numbers. The exercise can show which version reproduces the published tables. It cannot show what the authors' code did.",
      "data": "None (simulation). Factors, loadings and errors are independent standard normal; the errors are multiplied by √θ with θ = 1 in Table I and θ = 10 in Table V. 1000 replications, k_max = 8.",
      "steps": [
        "Implement V(k) from the eigenvalues of the smaller of the two cross-product matrices, and the six criteria with penalties g₁, g₂, g₃. The PC versions use σ̂² = V(k_max).",
        "Check the threshold form of the PC criterion on random samples: the minimiser equals the number of eigenvalues above p·π·σ̂² among the first k_max.",
        "Run the designs (N, T) = (100, 40), (100, 60), (100, 100) for Table I and additionally (200, 60), (200, 100), (60, 200) for Table V, in three versions: raw data, demeaned, demeaned and standardised.",
        "Compare each version with the published numbers and decide which one the authors used.",
        "Explain why standardising hurts the criteria in Table V although all series have the same distribution of variances. Hint: what does dividing by an estimated standard deviation do to the loadings, and to the noise eigenvalues of series with small loadings?",
        "Predict the Table V results from the threshold formula: compute the typical fifth eigenvalue and compare it with p·π·σ̂²."
      ],
      "deliverables": [
        "Code with the check of the threshold form.",
        "Table: published and three replicated versions, side by side.",
        "Half a page on the role of standardisation and on the power calculation."
      ],
      "acceptance": [
        "Demeaned data reproduce the published averages. Check run with 1000 replications: Table V, N = 100, T = 60 gave 4.77, 4.39, 5.06 (PC) and 3.72, 2.57, 4.97 (IC), against 4.78, 4.41, 5.06, 3.73, 2.61, 4.96 in the paper. Require agreement within 0.1 in all cells except IC₂ at T = 40, where 0.15 is allowed.",
        "Table I, third PC criterion: 2.97, 2.40, 3.24 for (100, 40), (100, 60), (100, 100), against 2.97, 2.41, 3.24 in the paper (tolerance 0.1).",
        "Raw data without demeaning come close in Table V (largest difference 0.18 in a check run) but miss the third PC criterion of Table I: 2.64, 2.19, 3.12.",
        "Demeaned and standardised data do not reproduce them: 1.48 instead of 2.61 for IC₂ at (100, 60) in Table V, and 5.3 instead of 3.24 for the third PC criterion at (100, 100) in Table I.",
        "The threshold form agrees with direct minimisation in every sample.",
        "The note says which preprocessing the published tables are consistent with, and does not claim to know what the authors ran."
      ],
      "extensions": [
        "Tables VI to VIII add serial and cross-sectional correlation. Predict first which criteria overestimate.",
        "Add the eigenvalue ratio and the edge difference to Table V. (In a check run on standardised data both averaged above 4.5 at N = 100, T = 60.)"
      ]
    }
  ]
});
