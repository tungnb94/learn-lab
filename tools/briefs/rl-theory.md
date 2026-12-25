# Brief: subject "rl-theory" (Reinforcement Learning Theory)

Source: Agarwal, Jiang, Kakade, Sun, *Reinforcement Learning: Theory and Algorithms* (AJKS), working draft of 31 January 2022.
Local PDF: `local/sources/pen-paper/ajks_rl_theory.pdf` (PDF page = book page + 8). Public page for links: https://rltheorybook.github.io/
Second source for intuition: Sutton & Barto, 2nd ed. (S&B), local `local/sources/pen-paper/sutton_barto_rl2.pdf`, public http://incompleteideas.net/book/the-book-2nd.html
READ THE SOURCE PAGES FROM THE PDF (Read tool with `pages`), not from memory. Math text extracted from the PDF is garbled; look at the pages.

Reader: a working equity quant researcher. Strong in linear algebra, probability, convex optimisation (B&V done). New to RL theory.
Goal: be able to prove the theorems that RL papers rely on, and know which assumption each step uses.
Language: English, plain and direct, British spelling. No filler, no "in this lesson we will".

Rules: `content/readings/README.md` (full lessons) and `tools/SCHEMA.md` (module file, questions, problems). Both apply in full.
Models to match in depth and tone: `content/readings/convex-opt/cvx-duality-3.html`, `data/convex-opt/cvx-duality.js`, `data/convex-opt/q/cvx-duality.js`.

## Lessons
Module 1 `rlt-mdp` "Markov decision processes and dynamic programming" (AJKS ch. 1):
1. `rlt-mdp-1` MDPs, policies, values and the Bellman consistency equations: §1.1.1-1.1.2
2. `rlt-mdp-2` Bellman optimality: why a stationary deterministic policy is enough: §1.1.3
3. `rlt-mdp-3` The Bellman operator is a contraction: value iteration and Q-error amplification: §1.3 intro, §1.3.1
4. `rlt-mdp-4` Policy iteration: monotone improvement and convergence: §1.3.2
5. `rlt-mdp-5` Finite-horizon MDPs and backward induction: §1.2, §1.3.3
6. `rlt-mdp-6` The linear programming approach, duality and occupancy measures: §1.3.4
7. `rlt-mdp-7` Sampling models, advantages and the performance difference lemma: §1.4-1.5
Later modules (refer to them only as "a later module"): 2 `rlt-sample` (ch. 2), 3 `rlt-pg` (ch. 11-12), 4 `rlt-npg` (ch. 13-14: NPG, CPI, TRPO, PPO), 5 `rlt-bandit` (ch. 6), 6 `rlt-lqr` (ch. 16).

## Extra rules for this subject
- Notation is the source's: MDP $M=(\mathcal S,\mathcal A,P,r,\gamma,\mu)$, $r\in[0,1]$, $V^\pi,Q^\pi,V^\star,Q^\star$, $P^\pi$, $\mathcal T$, $\pi_Q$, $V_Q$, $d^\pi_{s_0}$, $A^\pi$. Finite $\mathcal S,\mathcal A$ in this module.
- Prove every result of the covered sections completely, with each use of $\gamma\lt1$, finiteness, stationarity, bounded rewards or monotonicity named where it is used.
  The source is a draft with some gaps and typos: check every step yourself. If the source's statement or proof is wrong or skips something, give the correct version and say so in one sentence.
- After the source's own material each full lesson may add ONE section `<h3>What it means in practice</h3>` (150-350 words): the equity or RL-paper angle (turnover, effective horizon $1/(1-\gamma)$, small data, which papers use the result). Label it as not from the source. No invented empirical claims.
- Every number must come from a computation you ran (Python/NumPy). Hand calculations use the running example.
- Length: as long as complete proofs need, usually 2500-6000 words.

## Running example (use the same one everywhere in module 1)
Two states: $w$ ("weak") and $h$ ("strong"). Two actions: $a$ ("collect") and $b$ ("build"). $\gamma=0.9$.
- $r(w,a)=0.3$, stays in $w$ with probability 1. $r(w,b)=0$, goes to $h$ with probability 0.5, stays in $w$ with 0.5.
- $r(h,a)=1$, stays in $h$ with probability 0.8, falls to $w$ with 0.2. $r(h,b)=0.6$, stays in $h$ with probability 1.
Policy written $(\pi(w),\pi(h))$. Exact values: $(a,a)$: $V=(3,5.5)$. $(b,b)$: $V=(4.9091,6)=(54/11,6)$. Optimal $(b,a)$: $V^\star=(450/73,550/73)\approx(6.1644,7.5342)$.
Policy iteration from the myopic policy $(a,a)$ goes $(a,a)\to(b,b)\to(b,a)$: the action in $h$ is switched to $b$ and then back to $a$, a good illustration.

# Part 2 of the brief: Stanford companions and modules 2-6

AJKS is the spine: its section order, notation, theorems and proofs. Stanford courses are companions: use them for intuition, algorithms, worked examples and finance applications, link them in "Study from", and name them where their material is used. Never copy their wording or slides.
Local copies in `local/sources/rl-theory/` (private, never published):
- CS234 (Brunskill, Winter 2026), page https://web.stanford.edu/class/cs234/modules.html, slides `https://web.stanford.edu/class/cs234/slides/lecture<n>post.pdf`: L2 MDP planning, L3 policy evaluation, L5-L7 policy gradient, L11-L12 fast RL and bandits (local `cs234-l<n>.pdf`).
- CME 241 (Rao, Winter 2026), page https://cme241.github.io/calendar/, free book https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf (local `cme241-book.pdf`): ch. 4 MDP, 5 DP, 10 order execution, 14 policy gradient, 15 bandits.
- EE365 (Lall/Boyd, 2014), page https://web.stanford.edu/class/ee365/lectures.html, slides `https://web.stanford.edu/class/ee365/lectures/<name>.pdf`: mdp, dp, dpproof, value, lq, lqr, lqtrading (local `ee365-<name>.pdf`).
- EE363 (Lall, Spring 2026), page https://web.stanford.edu/class/ee363/lectures.html: 015_dlqr, 016_lqrlagrange, 017_dlqrss, 019_stoch_lqr (local `ee363-<name>.pdf`).
Open the slides you cite; cite only what they contain.

## Module 2 `rlt-sample` "Sample complexity with a generative model" (AJKS ch. 2, PDF pages 29-38; Appendix A for concentration)
1. `rlt-sample-1` Concentration, the simulation lemma and the naive model-based bound: Appendix A (Hoeffding, union bound, Bernstein statement), §2.1
2. `rlt-sample-2` Sublinear sample complexity: why you need not learn the model: §2.2
3. `rlt-sample-3` Minimax rates, variance lemmas and the effective horizon: §2.3-2.6 (full proofs of the variance lemmas; for Theorem 2.6 and the lower bound: exact statement, assumptions, main idea, what fails without them)
## Module 3 `rlt-pg` "Policy gradient and natural policy gradient" (AJKS ch. 11-12, PDF pages 125-140)
1. `rlt-pg-1` The policy gradient theorem and the likelihood ratio method: ch. 11 intro, §11.1
2. `rlt-pg-2` Non-convexity, stochastic gradient ascent and baselines: §11.2
3. `rlt-pg-3` Vanishing gradients and global convergence of softmax policy gradient: §12.1-12.2 (Theorem 12.3: statement, assumptions, idea)
4. `rlt-pg-4` Log barrier regularisation and gradient domination: §12.3
5. `rlt-pg-5` The natural policy gradient, Fisher information and mirror descent: §12.4 (full proof of the convergence theorem; derive the link to mirror descent / exponentiated gradient, which AJKS only hints at)
## Module 4 `rlt-npg` "From NPG to TRPO and PPO" (AJKS ch. 13-14, PDF pages 141-159)
1. `rlt-npg-1` Compatible function approximation and policy classes: §13.1-13.2
2. `rlt-npg-2` The NPG regret lemma and Q-NPG: §13.3-13.5
3. `rlt-npg-3` Conservative policy iteration: §14.1
4. `rlt-npg-4` TRPO, PPO and generalised advantage estimation: §14.2, with GAE from Schulman et al. (arXiv 1506.02438), TRPO (1502.05477), PPO (1707.06347); end with the link to GRPO (an AI Agents lesson, `agt-self-improving-4`, covers it)
## Module 5 `rlt-bandit` "Bandits: UCB and LinUCB" (AJKS ch. 6, PDF pages 71-80). Optional before Phase 3.
1. `rlt-bandit-1` Regret and the UCB algorithm: §6.1
2. `rlt-bandit-2` Linear bandits and LinUCB: §6.2-6.3 (full regret and confidence proofs)
## Module 6 `rlt-lqr` "Linear quadratic regulators" (AJKS ch. 16, PDF pages 175-187). Optional before Phase 3.
1. `rlt-lqr-1` The LQR model and the Riccati equation, with trading under quadratic costs: §16.1-16.2, EE365 lqtrading; link to Garleanu-Pedersen (2013) and Almgren-Chriss
2. `rlt-lqr-2` LQR as a convex program and its dual: §16.3
3. `rlt-lqr-3` Policy iteration, Gauss-Newton and NPG for LQR: §16.4 (skip §16.5)

The running example of module 1 is reused wherever a small MDP is needed. Refer to other modules as "an earlier module" / "a later module".
AJKS restarts equation numbers in some chapters; do not cite its equation numbers, cite sections, lemma and theorem numbers.
Lesson minutes: 45-120. Data files per module: same counts and rules as module 1 (scaled down for modules 5-6: 5-6 questions, 4-5 problems, 10-14 cheatsheet entries and flashcards, 1-2 projects).

# Part 3: two editions of the book

The book has a newer working draft: Agarwal, Brantley, Jiang, Kakade, Sun (ABJKS), 27 June 2026, https://rltheorybook.github.io/rltheorybook_ABJKS.pdf (local `local/sources/rl-theory/abjks-2026.pdf`, PDF page = printed page + 12). The lessons follow the numbering of the 31 January 2022 draft (AJKS), https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf. Link that PDF when citing 2022 sections.
Chapter map, 2022 -> 2026: 1 -> 1, 2 -> 2 (Theorem 2.8 discounted lower bound -> 2.7; Theorem 2.9 finite horizon -> 2.8; §2.5 merged elsewhere), 6 bandits -> 5, 11 -> 9, 12 -> 10, 13 -> 11, 14 -> 12 (new §12.2.2 limitations of average trust regions, §12.3 orthogonalised policy gradient), 16 LQR -> 14.
Any statement that "the source is wrong" must say which draft it refers to ("the 2022 draft") and be checked against the 2026 draft: if 2026 corrects it, say so; if it is still there, say "both drafts".
