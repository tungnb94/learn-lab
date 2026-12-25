# Brief: subject "hds" (High-Dimensional Statistics)

Reader: a working equity quant researcher. Strong in linear algebra, probability, convex optimisation (B&V done).
Goal: prove the theorems that ML and asset-pricing papers rely on, know which assumption each step uses, and know when a result fails on returns data.
Language: English, plain and direct, British spelling. No filler.

Rules: `content/readings/README.md` (full lessons) and `tools/SCHEMA.md` (module file, questions, problems). Both apply in full.
Models for depth, tone and data format: `content/readings/rl-theory/rlt-pg-2.html`, `data/rl-theory/rlt-pg.js`, `data/rl-theory/q/rlt-pg.js`.

## Rules for this subject
- READ THE SOURCE PAGES, not memory. The Read tool cannot open PDFs on this machine: render pages to PNG with PyMuPDF (`import fitz`) into your own scratch folder and look at them. Run Python with `PYTHONIOENCODING=utf-8`.
- Sources in `local/sources/` are private: never mention a local path in published files, link the public URL. Never copy or closely paraphrase wording.
- Prove the main results completely and name each assumption (independence, tails, Gaussianity, fixed p/n) where it is used. For results marked (S): exact statement, assumptions, the main idea, what fails without them.
- If a source is wrong or skips a step, give the correct version and say so in one sentence, naming the edition. Check it numerically first.
- Every number comes from a computation you ran. No invented empirical claims; cite a paper only after opening its page or abstract. If a source cannot be opened, say so in your report and do not cite details from memory.
- Each full lesson may add ONE section `<h3>What it means in practice</h3>` (150-350 words) for the equity angle, labelled as not from the source.
- Do not repeat what the site already teaches; state the result, link the lesson, go further. Existing: Hoeffding, union bound, sub-Gaussian martingales, Bernstein for bounded variables (`#/m/rlt-sample/learn/0`); Ledoit-Wolf 2004 constant-correlation shrinkage (`#/m/cvx-portfolio/learn/2`); Ledoit-Wolf 2004 shrinkage to the identity with proof, denoising, detoning (`#/m/fml-portfolio-ml/learn/1`); Marchenko-Pastur as a benchmark (`#/m/fml-portfolio-ml/learn/0`); E[max of N normals] bound, deflated Sharpe, false strategy theorem (`#/m/fml-backtest-overfitting/learn/1`), PBO (`/2`), FWER, FDR, Bonferroni, Holm idea, Harvey-Liu-Zhu (`/3`); LinUCB self-normalised bound (`#/m/rlt-bandit/learn/1`); lasso algorithms ISTA/FISTA and elastic net (`#/m/cvx-first-order/learn/5`).
- Refer to other modules of this subject as "an earlier module" / "a later module".
- Lesson length: as long as complete proofs need, usually 2500-6000 words; minutes 45-120.
- Data per module: 6-8 deep open questions, 5-7 multi-part scored problems with worked solutions, 2-3 projects (one a replication where a paper allows it), cheatsheet and flashcards 12-18 each, frontier. No multiple choice. Problems must not repeat a proof or example the lesson already gives. Project acceptance criteria must be run by you before you write them.
- Writers touch only their own module's files: `content/readings/hds/<lesson-id>.html`, `data/hds/<module>.js`, `data/hds/q/<module>.js`. Not `data/index.js`, `subject.js`, labs, or git. No commits.
- Check: `node tools/pack-readings.mjs --check`, `node --check` on both data files, every formula compiles in KaTeX, rubric points add up. (`tools/validate.js` only sees registered modules; the coordinator runs it.)
- Notation: n observations, p variables, $\gamma=p/n$ (say once that finance papers write $q=N/T$); $\|\cdot\|_{\psi_2}$, $\|\cdot\|_{\psi_1}$, $\|A\|$ operator norm, $\Sigma$ true and $\hat\Sigma$ sample covariance.

## Sources
- HDP: Vershynin, High-Dimensional Probability, 2nd ed., https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf (`hds/hdp2.pdf`)
- RH: Rigollet & Hutter, High-Dimensional Statistics, https://arxiv.org/abs/2310.19244 (`hds/rigollet-hutter.pdf`)
- LNV: Livan, Novaes, Vivo, Introduction to Random Matrices, arXiv 1712.07903 (`hds/1712.07903.pdf`)
- BBP: Bun, Bouchaud, Potters, Cleaning large correlation matrices, arXiv 1610.08104 (`hds/1610.08104.pdf`)
- HMRT: Hastie, Montanari, Rosset, Tibshirani, arXiv 1903.08560 (`hds/1903.08560.pdf`)
- S300C: unofficial student notes of Candes's STATS 300C, Spring 2025, https://web.stanford.edu/~lindrew/stats300C.pdf (`hds/stats300c-2025.pdf`). Check every theorem against the original paper; call them "unofficial notes".
- DML: Chernozhukov et al. 2018, arXiv 1608.00060 (`hds/dml.pdf`)
- Conformal: Angelopoulos & Bates 2107.07511; Angelopoulos, Barber, Bates 2411.11824 (ABB); CQR 1905.03222; jackknife+ 1905.02928; covariate shift 1904.06019; Gibbs & Candes 2106.00170 (all `hds/<id>.pdf`)
- Efron & Hastie, Computer Age Statistical Inference: the authors' site did not answer on 2026-12-25; try again when needed.
Never spoof a browser, and leave a site that refuses automated access.

## Modules and lessons (reviewed; approved by the user 2026-12-25)

(P) = proved in full. (S) = exact statement, assumptions, idea, what fails.

Reading alone:
- Modules 1, 7, 9 and 11 need nothing else.
- Module 2 needs 1.
- Module 3 lesson 1 needs 2; lessons 2-4 need only lesson 2's MP.
- Module 4 needs module 3 lesson 2.
- Module 5 needs module 1, lessons 1 and 3.
- Module 6 needs module 3 lesson 2.
- Module 8 needs module 7 lesson 2, for lesson 3 only.
- Module 10 needs module 5 for the double lasso only.

### 1 `hds-conc` Concentration inequalities

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Sub-Gaussian variables and the general Hoeffding inequality | HDP 2.6-2.7; RH 1.1-1.2 | Equivalent definitions (P); ψ2 norm, centring (P); sub-Gaussian Hoeffding (P, mx-t7 item 1); Khintchine (S). Link `rlt-sample-1` for bounded Hoeffding and martingales. |
| 2 | Sub-exponential variables and Bernstein | HDP 2.8-2.9; RH 1.3 | Equivalent definitions (P); square of sub-Gaussian is sub-exponential (P); Bernstein, two regimes (P); chi-square tail as corollary (P). |
| 3 | The maximum of N variables | RH 1.4 (Theorems 1.14, 1.16); HDP 2.7.3, Exercise 2.38; link `fml-backtest-overfitting-2` | E max and tail for sub-Gaussians without independence (P); max over a polytope (P); Gaussian lower bound, E max ≥ (1−o(1))√(2 log N) (P, writer's own proof); best of N Sharpe ratios as hand calculation. |
| 4 | Random vectors: norm concentration, isotropy, Johnson-Lindenstrauss | HDP 3.1, 3.2, 3.4; RH Theorem 1.28 (stated there for a random projection, not a Gaussian matrix) | Concentration of the norm (P); isotropy and sub-Gaussian vectors (P for definitions and examples); JL for Gaussian matrices (P); random-subspace JL, HDP 5.3 (S). |

### 2 `hds-cov` How wrong is a sample covariance matrix

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Nets and the operator norm of a random matrix | HDP 4.2, 4.4; RH Theorem 1.19 | Covering numbers of the ball (P); norm on a net (P); Theorem 4.4.3, ‖A‖ ≲ √m+√n+t (P). |
| 2 | Two-sided bounds and covariance estimation | HDP 4.6-4.7 | Theorem 4.6.1 (P); Theorem 4.7.1, error (√(p/n)+p/n)‖Σ‖ (P); why this does not vanish when p/n is fixed. |
| 3 | Matrix Bernstein and heavier tails | HDP 5.4, 5.6; RH 1.5 | Matrix Bernstein (P given Lieb's inequality, Lieb (S)); Theorem 5.6.1 with the log factor (P); what the bounded-norm assumption means for returns (S). |

### 3 `hds-pca` PCA, spikes and factor models

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Perturbation: Weyl and Davis-Kahan, PCA when p/n is small | HDP 4.1 (Lemma 4.1.14, Theorem 4.1.15, Lemma 4.1.16); RH 5.4 (Theorem 5.9, Corollary 5.10, Theorem 5.11) | Weyl (P); Davis-Kahan sin θ (P); application to a one-factor spiked covariance (P, mx-t7 item 4); Wedin (S). |
| 2 | The Stieltjes transform and Marchenko-Pastur | LNV 8.1-8.3, 14.1-14.2; BBP 3.2, Appendix C.2 | Inversion formula (P); self-consistent equation by Schur complement (P, with the one concentration step stated; Hanson-Wright (S)); MP density and edges (P); notation across LNV, BBP and HMRT. Link `fml-portfolio-ml-1`. |
| 3 | The spiked model and the BBP transition | BBP 3.3, 4.1 | Rank-one spike: outlier location and threshold (P given lesson 2); eigenvector overlap (P); Tracy-Widom edge (S); general spikes (S). |
| 4 | How many factors | Bai & Ng 2002; Onatski 2010; Ahn & Horenstein 2013; BBP 7.3 | All (S): the three estimators, their assumptions on factor strength, the idea of each consistency proof, and where each fails (weak factors, p/n not small). |

### 4 `hds-rmt` Cleaning a covariance matrix

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | In-sample and out-of-sample risk of an optimised portfolio | BBP 7.1.1-7.1.3 | Predicted, true and realised risk and the factor (1−q) (P for the Wishart case given MP; general case (S)). |
| 2 | The oracle and the rotationally invariant estimator | BBP 6.1-6.5, with 5.3 and 6.4.2 | Oracle eigenvalues (P); RIE formula 6.26 (S with derivation idea); null case and linear shrinkage as special cases (P); clipping compared (7.2). Link the existing Ledoit-Wolf proofs. |
| 3 | Nonlinear shrinkage | Ledoit & Wolf 2017 (§2-4), 2020 (§2-4) | Loss for portfolio selection, oracle (P); analytical formula through the Hilbert transform (S); kernel estimator and bandwidth (S). |

### 5 `hds-sparse` Sparse regression

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Least squares in fixed design | RH 2.1-2.2 | Theorem 2.2 (P); ℓ1-ball constraint, Theorem 2.4 (P); ℓ0 constraint, Theorem 2.6 (P). |
| 2 | The sequence model, thresholding, and the BIC estimator | RH 2.3; 2.4 up to Theorem 2.14 | Hard and soft thresholding, Theorem 2.11 (P); BIC oracle bound (P). |
| 3 | The lasso: basic inequality and the slow rate | RH 2.4, Theorem 2.15 | Basic inequality (P, mx-t7 item 3); slow rate with no design assumption (P). |
| 4 | The fast rate, support recovery, and correlated designs | RH 2.4 (INC, Lemma 2.17, Theorem 2.18, eq. 2.23); Zhao & Yu 2006; Wainwright 2009; HDP 9.4-9.5 | Fast rate under RE (P); INC ⇒ RE (P); random designs satisfy it (P for k² log d, (S) for k log d); support recovery (S); noise-free recovery (S); lasso against ridge and elastic net under correlation (S plus simulation); Slope (S). |
| 5 | Minimax lower bounds: two hypotheses | RH 4.1-4.3 | Reduction to testing (P); Neyman-Pearson, TV, KL, Pinsker (P); Theorem 4.9 (P). |
| 6 | (Optional) Many hypotheses: Fano and sparse rates | RH 4.4-4.5 | Fano (P); Varshamov-Gilbert (S); Corollaries 4.13, 4.15 (P given VG). |

### 6 `hds-ridge` Ridge regression and double descent

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Ridge and ridgeless risk conditional on X | HMRT 2.1-2.4, 3 | Bias-variance in the eigenbasis of XᵀX/n for ridge and its λ→0 limit (P, mx-t7 item 6, pp-g7); Lemma 1 (P); Theorem 1 isotropic limit and the blow-up at γ=1 (P given MP). |
| 2 | Misspecified models: when more parameters help | HMRT 5.1-5.2; 5.3-5.4; 4 | Lemma 2 (P); Theorem 4 (P given lesson 1); latent space model (S); correlated features, Theorem 2 (S). |
| 3 | Optimal ridge and cross-validation | HMRT 6.1, 7 | Limiting ridge risk, isotropic (P given MP; general Theorem 5 (S)); λ* = σ²γ/r² (P); leave-one-out shortcut (P); Theorem 7 (S). |
| 4 | Reading "The Virtue of Complexity" | Kelly, Malamud & Zhou; HMRT 8 | All (S): which HMRT result each claim uses, the role of misspecification and random features, what the Sharpe claims assume. |

### 7 `hds-mult` Multiple testing

Skeleton: unofficial S300C notes. Cite the primary papers.

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Global testing | S300C lectures 1-3; Donoho & Jin 2004 | Bonferroni size (P); Fisher (P); detection threshold √(2 log n) for sparse alternatives (P for the Bonferroni side); chi-square against Bonferroni (P); higher criticism (S). |
| 2 | FWER and FDR | S300C lectures 4-6; Benjamini & Hochberg 1995; Benjamini & Yekutieli 2001; Storey, Taylor & Siegmund 2004 | Closure principle (P); Holm, full proof (P); BH under independence (P, mx-t7 item 5, pp-g7); BH under PRDS and the log factor (S); Storey's estimate (S). Link `fml-backtest-overfitting-4`. |
| 3 | (Optional) Knockoffs and conditional randomisation | S300C lectures 7-9; Barber & Candès 2015; Candès, Fan, Janson & Lv 2018 | Sign-flip property (P); FDR control of the knockoff filter (P, martingale argument); constructing knockoffs (S). |
| 4 | E-values and optional continuation | S300C lectures 10-12; Ramdas & Wang, arXiv 2410.23614 | 1/E is a p-value (P); products and optional stopping (P, Ville); likelihood-ratio e-values and log-optimality (S); e-BH under arbitrary dependence (P). |

### 8 `hds-eb` Empirical Bayes

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | James-Stein and Stein's identity | Stein 1981; Wasserman AoNS ch. 7; S300C lectures 17-18 | Stein's identity and SURE (P); JS risk and dominance for p ≥ 3 (P; mx-t7 asks for the idea only, but the proof is one page); shrink to the grand mean, p ≥ 4 (S); empirical Bayes reading (P). Link Ledoit-Wolf. |
| 2 | Tweedie's formula and selection bias | Efron 2011 §1-3, 5 | Tweedie's formula (P, mx-t7 item 7, pp-g7); the Gaussian prior recovers JS (P); Lindsey's method for log f (S); selection bias correction (P for the statement, by simulation). |
| 3 | Local FDR and thousands of signals | Efron 2011 §6; Efron 2008 (Statistical Science, two-groups model) | Two-groups model, Fdr and fdr (P for the Bayes identities); BH as empirical Bayes (P); empirical null (S). |

### 9 `hds-boot` Bootstrap for dependent data

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | The bootstrap and where it breaks | Wasserman AoNS ch. 3; Efron & Hastie ch. 10-11 if reachable | Plug-in principle; bootstrap variance of a mean (P); percentile and studentised intervals (S for consistency); failures: maximum of uniforms, infinite variance, dependence (P by direct calculation). |
| 2 | Block and stationary bootstrap, block length | Künsch 1989; Politis & Romano 1994 §1-2; Politis & White 2004 with Patton et al. 2009 | Long-run variance; block-bootstrap variance of the mean and its bias O(1/b) (P); rate b ∝ n^(1/3) (S); the stationary bootstrap series is stationary (P); validity (S, mx-t7 idea-only); automatic block length (S). |
| 3 | Testing Sharpe ratios and data snooping | Ledoit & Wolf 2008 §3; White 2000; Hansen 2005; Romano & Wolf 2005 | Asymptotic variance of a Sharpe difference by the delta method (P); studentised circular-block test (S); Reality Check procedure and its least-favourable null (S); SPA and stepdown (S). |

### 10 `hds-dml` Double/debiased machine learning

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Frisch-Waugh-Lovell and the bias of plugging in ML | DML §1; CausalML book ch. 1, 4 | FWL (P, mx-t7 item 8, pp-g7); regularisation bias of the naive estimator (P, the decomposition in §1.1); double lasso (S). |
| 2 | Neyman orthogonality | DML §2.1-2.2, §4.1 | Definition; Gateaux derivative of the residual-on-residual score is zero (P, mx-t7 item 8); the naive score is not orthogonal (P); general constructions (S). |
| 3 | Cross-fitting and the DML theorem | DML §3 (Assumptions 3.1-3.2, Theorem 3.1), §4.1 (Theorem 4.1); CausalML book ch. 9 | Partially linear model with sample splitting under product-rate conditions (P, three-term argument); general Theorem 3.1 (S); overfitting bias without splitting (P by example); DML1 against DML2 (S). |

### 11 `hds-conf` Conformal prediction

Concept and proofs first.

| # | Lesson | Source | Results |
|---|---|---|---|
| 1 | Exchangeability, full and split conformal | ABB ch. 1-3; Angelopoulos & Bates §1, App. D | Quantile lemma (P); marginal coverage and the 1/(n+1) upper bound (P); permutation-test view (P); full conformal (P). |
| 2 | Conditional coverage and its limits | ABB ch. 4 (4.1, 4.3-4.6) | Training-conditional coverage has a Beta distribution (P); impossibility of test-conditional coverage (P, discrete argument; continuous (S)); Mondrian and label-conditional (P). |
| 3 | Adaptive widths: pinball loss, CQR, jackknife+ and CV+ | Koenker & Hallock 2001; arXiv 1905.03222; ABB ch. 6; arXiv 1905.02928 | Pinball loss identifies quantiles (P); CQR coverage (P); jackknife+ 1−2α (S with the tournament idea); the plain jackknife can fail (S). |
| 4 | When the distribution moves | arXiv 1904.06019; ABB 7.1-7.2, 7.4, 8.3; arXiv 2106.00170 | Weighted exchangeability and covariate-shift coverage (P); fixed-weight coverage gap (S); adaptive conformal inference long-run bound (P), and why it is a long-run average only (the roadmap's own caveat in uq-1). |
| 5 | (Optional) Conformal p-values with BH, conformal risk control | ABB 10.1, 10.3 | (S). Needs module 7 lesson 2. |

### Where each mx-t7 and pp-g7 item is taught

**Proved**
- Item 1, sub-Gaussian Hoeffding: 1.1. E max ≤ √(2 log N): 1.3.
- Item 2, Ledoit-Wolf intensity: existing `fml-portfolio-ml-2`, restated in 4.2.
- Item 3, lasso basic inequality and bound under RE: 5.3-5.4.
- Item 4, Davis-Kahan on a factor model: 3.1.
- Item 5, BH under independence: 7.2.
- Item 6, ridge risk conditional on X: 6.1.
- Item 7, Tweedie: 8.2.
- Item 8, FWL and Neyman orthogonality: 10.1-10.2.

**Idea only**
- James-Stein: 8.1. Stationary bootstrap validity: 9.2. JL: 1.4. MP and the self-consistent equation: 3.2. Ridgeless limit: 6.1. BBP: 3.3. Lasso support recovery: 5.4. BH under dependence: 7.2.

**Hand calculations**
- Best Sharpe of 100 signals: 1.3. 2×2 shrinkage: 4.2. BH with five p-values: 7.2. MP edges at q = 0.25: 3.2.

### Notes for writers
- Lesson ids are `<module>-<number>`, numbers as in the tables. Optional lessons carry "(optional)" in their title.
- Section, theorem and page numbers for papers not listed under Sources come from memory: check them on opening. If no lawful open copy can be read, write only what you could verify (abstract, or other papers you opened that state the result) and report it.
- "Proved in full" items are a minimum. If a proof in the table turns out to need a tool the subject does not teach, state that tool precisely as an assumption and report it.
- The proof list items (mx-t7, pp-g7) are exam material for the reader: keep those proofs clean enough to reproduce by hand.
- Simulated figures: the reviews of modules 1 and 2 found several that came from too few draws and did not reproduce. Use at least 200-400 repetitions (more for heavy tails), report medians or exact values where means are unstable, print only the digits that are stable, and say how many repetitions were used.
- A remark that a source is "wrong" needs certainty after considering innocent readings; otherwise describe what it says and what you find, without a verdict.
