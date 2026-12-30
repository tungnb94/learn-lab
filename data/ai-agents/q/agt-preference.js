LAB.extend("agt-preference", {
  "questions": [
    {
      "id": "agt-preference-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Papers often plot best-of-$n$ at the horizontal position $\\log n-\\frac{n-1}n$. The lesson proves that this is an upper bound for the KL and exact only without ties. Find out how large the error can be.</p><ol><li>Let the replies to one prompt be a finite list, ordered from worst to best score with no two replies sharing a score, with probabilities $p_1,\\dots,p_M$ and cumulative sums $F_j=p_1+\\dots+p_j$, $F_0=0$. Derive the exact distribution of best-of-$n$ and its KL to the reference.</li><li>Show that the KL increases to $\\log\\frac1{p_M}$ as $n\\to\\infty$, where $p_M$ is the probability of the best reply, while the formula goes to infinity.</li><li>Express the difference between formula and exact value as an average of KL divergences inside the intervals $(F_{j-1},F_j]$, and bound it by a quantity that vanishes when every $p_j$ is small compared with $1/n$ in the region where the winners lie.</li><li>A tutor at low temperature writes only three hints, with probabilities $0.5,0.3,0.2$ from worst to best. Compute both values for $n=4$, $16$ and $64$. What goes wrong if you compare this run with an RL run \"at equal KL\"?</li></ol>",
      "whyItMatters": "The KL axis is how methods are compared and how a stopping point is transferred from one experiment to another. For short hints at low temperature the usual formula can overstate the distance by a factor of two.",
      "hints": [
        "Best-of-$n$ returns reply $j$ or something worse exactly when all $n$ drafts are among the first $j$.",
        "Put a uniform variable on each interval $(F_{j-1},F_j]$. The maximum of $n$ uniforms has density $nu^{n-1}$, and the formula is the KL of that density to the uniform one. Use the chain rule.",
        "Inside interval $j$ the conditional density of the maximum is proportional to $u^{n-1}$, so its ratio to the uniform density is at most $(F_j/F_{j-1})^{n-1}$."
      ],
      "keyPoints": [
        "Exact law: $\\pi_n(j)=F_j^n-F_{j-1}^n$, so $\\mathrm{KL}=\\sum_j(F_j^n-F_{j-1}^n)\\log\\frac{F_j^n-F_{j-1}^n}{p_j}$.",
        "Limit: $\\pi_n(M)=1-(1-p_M)^n\\to1$, hence $\\mathrm{KL}\\to\\log\\frac1{p_M}$. It is increasing: $g_n(j)=\\log\\frac{\\pi_n(j)}{p_j}$ rises with $j$, and going from $n$ to $n+1$ moves mass toward larger $j$, so $\\mathrm{KL}_{n+1}=\\mathrm{KL}(\\pi_{n+1}\\,\\|\\,\\pi_n)+\\mathbb E_{\\pi_{n+1}}[g_n]\\ge\\mathbb E_{\\pi_n}[g_n]=\\mathrm{KL}_n$.",
        "Gap: by the chain rule, formula minus exact value equals $\\sum_j\\pi_n(j)\\,\\mathrm{KL}(\\text{density}\\propto u^{n-1}\\text{ on interval }j\\,\\|\\,\\text{uniform on it})$. Each term is at most $(n-1)\\log\\frac{F_j}{F_{j-1}}\\approx(n-1)\\frac{p_j}{F_{j-1}}$, small when $np_j\\ll1$ for the replies with $F_j$ near 1. The lowest interval has no such bound but also almost no mass for large $n$.",
        "Numbers: exact $0.560,\\ 1.470,\\ 1.609$ against formula $0.636,\\ 1.835,\\ 3.175$ for $n=4,16,64$. The limit is $\\log5=1.609$.",
        "Consequence: at $n=64$ the formula places the run at KL $3.2$, a distance that no policy on these three hints can reach, since the KL is at most $\\log\\frac1{\\min_jp_j}=1.609$. In a plot averaged over prompts, a best-of-$n$ run is then drawn too far to the right and compared with RL runs that really have moved that far. Report the exact value, or estimate it from the drafts with ties counted."
      ],
      "followUps": [
        "Long replies hardly ever repeat, so the string-level gap is tiny. Is the KL then a sensible distance if many different strings are the same hint in other words?",
        "How would you estimate the KL of best-of-$n$ from 64 stored drafts, without knowing the $p_j$?"
      ],
      "source": {
        "label": "Beirami et al. (2024), Theoretical guarantees on the best-of-n alignment policy, sections 2 and 3 (adapted)",
        "url": "https://arxiv.org/abs/2401.01879",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-preference-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>\"Reward model A orders 98% of held-out pairs correctly and reward model B only 80%. So we select with A.\"</p><ol><li>Construct two reward models with these accuracies for which best-of-64 with B gives far better replies than best-of-64 with A. Give the expected gold quality in both cases.</li><li>For your A, find the $n$ at which best-of-$n$ is best, as a formula in the share of replies it gets badly wrong.</li><li>Which statistic, computed from the same labeled replies, would have ranked A and B correctly for a given $n$? Say why pair accuracy cannot.</li><li>Is your A realistic for a judge of tutor hints? Name a mechanism that puts the errors exactly at the top.</li></ol>",
      "whyItMatters": "Judges and reward models are chosen by pair accuracy, and then used for selection. The two tasks weigh the errors in completely different ways.",
      "hints": [
        "Best-of-$n$ looks only at the top $1/n$ of the scores. Where would you hide A's mistakes?",
        "Let 1% of all replies be worthless and give them the highest score of all. Everything else is ordered perfectly.",
        "Best-of-$n$ weights a reply of score rank $U$ by $nU^{n-1}$. Pair accuracy weights all ranks alike."
      ],
      "keyPoints": [
        "Construction: gold quality is uniform on $[0,1]$ for ordinary replies, A orders them perfectly, but a share $\\varepsilon=1\\%$ of replies has gold quality 0 and A's highest score. Pair accuracy is $1-2\\varepsilon(1-\\varepsilon)-\\frac12\\varepsilon^2=98.0\\%$, counting a pair of two worthless replies as a coin flip. B is quality plus noise: normal scores with correlation $\\rho=\\sin(0.3\\pi)=0.809$ give $\\frac12+\\frac1\\pi\\arcsin\\rho=80\\%$.",
        "Best-of-$n$ with A: no worthless reply may be among the drafts, so the expected quality is $(1-\\varepsilon)^n\\frac n{n+1}$: $0.77$ at $n=4$, $0.80$ at $16$, $0.52$ at $64$, $0.08$ at $256$. With B: $0.74$, $0.88$, $0.94$, $0.97$.",
        "Best $n$ for A: maximize $n\\log(1-\\varepsilon)+\\log\\frac n{n+1}$. The condition $\\frac1{n(n+1)}=-\\log(1-\\varepsilon)\\approx\\varepsilon$ gives $n\\approx1/\\sqrt\\varepsilon-\\frac12$, about 9.5 for 1%.",
        "The right statistic is the expected gold quality of best-of-$n$ itself, estimated from stored drafts with the subset weights of the lesson, or gold quality among the top $1/n$ of the scores. Pair accuracy averages over pairs of ordinary replies, and a 1% group appears in only 2% of the pairs.",
        "A realistic mechanism: a hint that contains the full worked solution in words the leak check misses, or one that flatters the judge. Such replies are rare in ordinary drafts and score at the top because they contain what the judge was told to look for."
      ],
      "followUps": [
        "An adversary, or a policy under training, raises the share of worthless replies. How does the best $n$ change from round to round?",
        "How many labeled drafts do you need to notice a 1% group of this kind, if you label at random? And if you label only the top scores?"
      ],
      "source": {
        "label": "Gao, Schulman and Hilton (2022), Scaling Laws for Reward Model Overoptimization, section 4.2 (types of Goodhart effects)",
        "url": "https://arxiv.org/abs/2210.10760",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-preference-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>An internal report (invented for this question) says: \"After preference training a judge prefers the new tutor's hints to the old ones in 64% of comparisons. The mean reward rose from $0.20$ to $0.80$. The model has learned to teach better.\" You ask for one more table and get this:</p><table><thead><tr><th>Length of the hint</th><th>Share, old</th><th>Share, new</th><th>Mean reward, old</th><th>Mean reward, new</th></tr></thead><tbody><tr><td>under 60 tokens</td><td>80%</td><td>30%</td><td>0.0</td><td>0.1</td></tr><tr><td>60 tokens or more</td><td>20%</td><td>70%</td><td>1.0</td><td>1.1</td></tr></tbody></table><ol><li>Split the gain in reward into a part from longer hints and a part from better hints of the same length. What does the split prove, and what not?</li><li>Singhal et al. trained with a reward that is <em>only</em> length and got nearly the same win rate as with a learned reward. State precisely what this shows about the learned reward, about the judge, and about the claim \"RLHF only makes answers longer\".</li><li>Design the smallest experiment that would convince you that the tutor teaches better.</li></ol>",
      "whyItMatters": "Length is the shortcut that shows up most often, in training data, reward models and judges at once. When the same bias sits in the training signal and in the evaluation, the numbers agree with each other and say nothing.",
      "hints": [
        "Compare the mean rewards inside each row. How much of the $0.60$ is left?",
        "If length alone gives the same win rate, there are two suspects: the reward that was trained on, and the judge that awards the wins.",
        "What must be held fixed, and which measure does not contain a judge's taste at all?"
      ],
      "keyPoints": [
        "Split: inside each length group the reward rises by $0.1$. The other $0.5$ of the $0.6$ comes from moving hints from the short to the long group, about 83%. Singhal et al. use this kind of stratification.",
        "It does not prove that length causes nothing useful. A longer hint may be longer because it is more specific. The split is a description, and the group borders are a choice.",
        "Length-only reward: in the paper it gives 56% wins against 58% for the learned reward on one data set and 64% against 63% on another, measured by simulated preferences. So on these data the learned reward adds little that this evaluation can see. The evaluation may itself like length, and in the paper simply taking the longest of eight samples does less well than training on length, so length optimization under a KL penalty changed more than length.",
        "It does not show that preferences cannot teach anything else. The paper covers three settings of the helpfulness type, and a harmlessness reward trained for comparison showed no such length effect.",
        "Smallest experiment: compare at equal length (match or cap tokens), blind judge from another family plus own labels on the discordant items, correct, useful and leak reported separately, error bars by question family. Better still is an outcome without taste: does a student solve a new variant of the question?"
      ],
      "followUps": [
        "Which pairs would you add to the training set so that length no longer helps, and how would you verify that it worked before any training run?",
        "Suppose the judge's taste for length is known exactly. Can you correct the win rate, or only the interval around it?"
      ],
      "source": {
        "label": "Singhal et al. (2023), A Long Way to Go: Investigating Length Correlations in RLHF, section 3 (adapted)",
        "url": "https://arxiv.org/abs/2310.03716",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-preference-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>DPO trains no reward model. Can it over-optimize? Rafailov et al. (2024) trained DPO, IPO and SLiC on a summarization data set with models of 1, 2.8 and 6.9 billion parameters, seven values of $\\beta$ each, and plotted win rate against $\\sqrt{\\mathrm{KL}}$. Predict each result and give a mechanism before you open the paper.</p><ol><li>The shape of the win rate as $\\beta$ falls and the KL grows, after one epoch.</li><li>For runs with a loose KL constraint: at which point of the first epoch is the win rate best?</li><li>Which model size suffers most at a given setting?</li><li>Which of the three losses is easiest to keep under control at the largest size?</li><li>Does adding a length penalty remove the effect?</li></ol>",
      "whyItMatters": "The usual argument for DPO is that it avoids the reward model and therefore reward hacking. If the curves look the same, the stopping rule has to be the same too.",
      "hints": [
        "DPO's implicit reward is $\\beta\\log(\\pi_\\theta/\\pi_{\\mathrm{ref}})$. On which replies was it fitted, and on which does the policy put its probability?",
        "Think of certain pairs. What does more training do to the gap after all pairs are ranked correctly?",
        "A small model has fewer features. Which one is always available?"
      ],
      "keyPoints": [
        "A hump: performance first rises and then falls as the KL budget grows, for all three objectives. The fitted form $d(a-b\\log d)$ of Gao et al. describes it well, with GPT-4 win rates in the role of the gold reward.",
        "Early: these runs do best after about a quarter of the data and get worse afterwards, while the KL goes on rising. One pass is already too much.",
        "The smallest. The 1B model reaches much larger KL under the same settings and shows signs of over-optimization almost at once. Small models also rely more on length: the paper finds that weaker models extrapolate more along this simple feature.",
        "IPO at 6.9B controlled its KL best and showed little or no over-optimization. This fits a loss with a finite target, and it is one data set, not a law.",
        "No. The length correction moves the trade-off between KL and win rate, and the fall remains. Length is one shortcut among several.",
        "Mechanism: the loss constrains the policy only on replies in the data. Beyond them the implicit reward is an extrapolation, and the policy moves its probability there. The separate reward model is gone, and the proxy is still present inside the policy."
      ],
      "followUps": [
        "The paper's gold standard is a GPT-4 win rate. Which of the five results could be an artifact of that judge, and how would you test it?",
        "For your 400 pairs: which two measurements per checkpoint would let you see the hump while it happens?"
      ],
      "source": {
        "label": "Rafailov et al. (2024), Scaling Laws for Reward Model Overoptimization in Direct Alignment Algorithms, section 3 (adapted)",
        "url": "https://arxiv.org/abs/2406.02900",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-preference-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Is it a mistake to learn from a fixed set of preference pairs, or is the difference to online methods (sampling from the current policy and scoring the samples) too small to matter for most projects?</p><p>Argue both sides from the published evidence. Then decide for two cases: a team with a large cluster and a general assistant, and one person with a consumer card, 400 pairs and a tutor. Say which observation would change your mind in each case.</p>",
      "whyItMatters": "The choice fixes the whole engineering effort. DPO is one supervised run. Online training needs a reward model or a judge that holds up under pressure, a sampler and far more compute.",
      "hints": [
        "Separate three things that are often mixed: the loss, the source of the replies, and the quality of the labels.",
        "A pair teaches something only about replies that the model gives. What happens to that after the policy has moved?",
        "Look for the size of the measured differences, and compare them with the gains from better data in the same paper."
      ],
      "keyPoints": [
        "Against fixed pairs: Xu et al. argue theoretically that DPO can prefer replies outside the data that a reward-based method would not, show sensitivity to the distance between model outputs and data, and report PPO ahead of the other methods in all their test beds, with state-of-the-art results in code competitions. Tang et al. find online ahead of offline at equal KL, with a higher peak, and check that coverage and data quality alone do not explain it.",
        "For fixed pairs as a sufficient tool: the DPO paper reports results at or above PPO on its tasks. Ivison et al. find PPO ahead of DPO by 0.7 points on average, up to 2.5% in math, while better preference data brought up to 8% in instruction following and truthfulness. Lambert's book sums the comparisons up as DPO being a hair behind, with data more important than the algorithm.",
        "What both sides agree on: replies should come from the model being trained or something close to it. Tang et al. improve offline training by generating data near the starting policy, Xu et al. by iterating DPO on new samples, and Tajwar et al. conclude that on-policy sampling and pushing down bad replies are what helps.",
        "A confound to name: \"PPO\" in one paper and \"DPO\" in another differ in tuning, reward model size, batch size and evaluation judge. The DPO paper and Xu et al. reach opposite rankings. One likely reason is the PPO implementation: Xu et al. devote a section to the settings without which PPO does poorly. Ivison et al. and Lambert's book share an author, so they are one voice and not two.",
        "Decision: with a cluster and a broad target, online methods with a strong reward or rubric are worth it. With 400 pairs, a reward model trained from scratch is not safe to optimize against, so DPO from the model's own replies, repeated once or twice, behind a filter, is the sensible first choice. A tutor whose generated replies stay unchanged although all pairs are fitted, round after round, would argue for online training."
      ],
      "followUps": [
        "Tang et al. find that offline policies classify pairs better and generate worse. Why is this not a contradiction, given what the DPO gradient does to levels?",
        "Does best-of-$n$ on top of a DPO model count as an online method?"
      ],
      "source": {
        "label": "Xu et al. (2024), Is DPO Superior to PPO for LLM Alignment? A Comprehensive Study; Ivison et al. (2024), Unpacking DPO and PPO",
        "url": "https://arxiv.org/abs/2404.10719",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Learning from a fixed set of pairs has a real disadvantage: online sampling from the current policy gives better models at the same distance from the reference, and tuning the offline loss does not close the gap.",
          "refs": [
            {
              "label": "Xu et al. (2024) — Is DPO Superior to PPO for LLM Alignment? A Comprehensive Study",
              "url": "https://arxiv.org/abs/2404.10719"
            },
            {
              "label": "Tang et al. (2024) — Understanding the performance gap between online and offline alignment algorithms",
              "url": "https://arxiv.org/abs/2405.08448"
            }
          ]
        },
        {
          "position": "Fixed pairs with DPO are good enough: it matches or nearly matches PPO at a fraction of the effort, and the quality and origin of the data matter more than the algorithm.",
          "refs": [
            {
              "label": "Rafailov et al. (2023) — Direct Preference Optimization, section 6",
              "url": "https://arxiv.org/abs/2305.18290"
            },
            {
              "label": "Ivison et al. (2024) — Unpacking DPO and PPO: Disentangling Best Practices for Learning from Preference Feedback",
              "url": "https://arxiv.org/abs/2406.09279"
            },
            {
              "label": "Lambert — Reinforcement Learning from Human Feedback, section 8.5",
              "url": "https://arxiv.org/abs/2504.12501v7"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-preference-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You have eight hours of your own labeling time for the tutor, roughly 400 judgments of any kind: a pair compared, a hint scored, or a pair compared a second time. Nothing else is available except the supervised model, a leak check in code and one judge model whose quality you do not know.</p><p>Write the labeling plan. It must fix:</p><ol><li>how the 400 judgments are divided between training pairs, calibration of the judge, repeated judgments and the final test, with the statistical precision each part buys;</li><li>which pairs are <em>not</em> worth a human judgment;</li><li>which pairs you choose for training, by kind and by difficulty;</li><li>the order of the work, and the point at which you would stop and keep the filter.</li></ol>",
      "whyItMatters": "Labels are the scarce resource in every small project, and the usual plan spends all of them on training pairs. Then nobody can say whether the result is good.",
      "hints": [
        "A rule decides \"leak against clean hint\" without you. What is left for you to judge?",
        "The information of one comparison about its gap is $\\sigma(\\Delta)(1-\\sigma(\\Delta))$. Where is it largest, and why is that also where your own label is least reliable?",
        "Work backward from the final comparison: which items need a human label there?"
      ],
      "keyPoints": [
        "Start from the end. The final comparison needs human labels on the discordant items, about 60 for 200 test items with 30% discordance, for one main comparison. Reserve them first, for both systems' replies: about 120 judgments.",
        "Calibration: around 60 good and 60 bad hints give a standard error of about 4 points for a pass rate near 0.9. They must include replies of the trained model, so part of this budget is spent only after training. This finds a grossly unfair judge, not a slightly unfair one.",
        "Repeats: 50 pairs judged twice give the agreement rate with a standard error of about 6 points at 73% agreement. It is enough to separate \"I decide consistently\" from \"I flip coins\", and it bounds what any model can learn from you.",
        "No human judgments for pairs that a rule decides: leaks that the code finds, wrong final numbers. They are separable by construction, and their labels carry no information about the size of a gap. A human look is worth more on leaks the code misses.",
        "The remaining 100 or so go to training pairs that only a person can decide: specific against vague, right against subtly wrong, with lengths balanced. The rest of the training set is built by rules, by checked edits and by the judge once it has passed calibration.",
        "Order: agreement first, judge second, then filter plus best-of-n on dev, then training. Stop before training if best-of-n with the calibrated judge already reaches the strong model within the margin, or if your own agreement is so low that no usefulness reward can be learned.",
        "A strong answer says what the plan cannot show: small unfairness of the judge, differences under about 10 points, and anything about real students."
      ],
      "followUps": [
        "You may buy 400 more judgments from a second person. Do they go to the same items or to new ones?",
        "How does the plan change if the judge model turns out to agree with you as often as you agree with yourself?"
      ],
      "source": {
        "label": "Original design question, built on the lessons on preferences, DPO and the final comparison",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-preference-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The identity behind RLHF, $\\max_\\pi\\{\\mathbb E_\\pi[r]-\\beta\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi_{\\mathrm{ref}})\\}=\\beta\\log\\mathbb E_{\\mathrm{ref}}[e^{r/\\beta}]$, is also a piece of portfolio theory. Work out the correspondence for returns $X\\sim N(\\mu,\\Sigma)$ under a prior $P$ and a portfolio $w$.</p><ol><li>Take the \"reward\" $r(X)=w^\\top X$. What is the tilted distribution, and in which direction do the expected returns move? Compare with a Bayesian update of views.</li><li>Flip the sign: a cautious investor fears the worst distribution near the prior, $\\min_Q\\{\\mathbb E_Q[w^\\top X]+\\theta\\,\\mathrm{KL}(Q\\,\\|\\,P)\\}$. Compute it, and show that choosing $w$ to maximize this value is mean-variance optimization. What is the risk aversion?</li><li>In RLHF the KL term protects against errors of the <em>reward</em>, in the robust portfolio against errors of the <em>distribution</em>. Which of the two is the better picture of an optimized signal, and what does over-optimization correspond to?</li><li>Where does the analogy fail? Give two points.</li></ol>",
      "whyItMatters": "The same exponential tilt appears in RLHF, entropy pooling, robust control and risk-sensitive utility. Seeing it once saves learning it four times, and it shows which penalty guards against which error.",
      "hints": [
        "For normal $X$, multiplying the density by $e^{w^\\top X/\\beta}$ and completing the square changes only the mean.",
        "The minimum is $-\\theta\\log\\mathbb E_P[e^{-w^\\top X/\\theta}]$. Use the moment generating function of a normal variable.",
        "Ask in each case which object is assumed to be right: the scores or the probabilities."
      ],
      "keyPoints": [
        "Tilt: $X\\sim N(\\mu+\\Sigma w/\\beta,\\ \\Sigma)$ with unchanged covariance. Beliefs move toward what the portfolio likes, more for assets with high covariance with it, by an amount $1/\\beta$. Black–Litterman has the same form in reverse: it asks for which expected returns a given portfolio is optimal, and these differ from a constant by a multiple of $\\Sigma w$. Entropy pooling minimizes the same KL under constraints that express views.",
        "Robust value: $-\\theta\\log\\mathbb E_P[e^{-w^\\top X/\\theta}]=w^\\top\\mu-\\frac1{2\\theta}w^\\top\\Sigma w$. Maximizing it over $w$ is mean-variance optimization with risk aversion $1/\\theta$, solution $w=\\theta\\Sigma^{-1}\\mu$. The worst distribution shifts the means by $-\\Sigma w/\\theta$, against the portfolio.",
        "RLHF trusts $\\pi_{\\mathrm{ref}}$ and distrusts $r$ away from it. The robust investor trusts the payoff $w^\\top X$, which is exact, and distrusts $P$. A signal optimized on a backtest is the RLHF case: the proxy is the backtest score, the reference is the set of ordinary signals, and the peak is reached when further search moves to signals that exploit the simulator. A penalty on distance from ordinary signals is the analog of $\\beta$, and an out-of-sample test the analog of the gold score.",
        "Failures of the analogy: the policy chooses its distribution, while an investor does not choose the market's. Replies are sampled anew for free and scored again, history is one path. And for a linear payoff the worst case of the second part has the covariance of the prior: neither higher volatility nor fatter tails appear unless the prior has them, just as $\\pi^\\star$ contains no reply that the reference never writes."
      ],
      "followUps": [
        "Replace the normal prior by historical scenarios with equal weights. What does the worst-case reweighting do for a portfolio short options, and where does it stop?",
        "In RLHF one can also be cautious about the reward: minimize over rewards near the fitted one. What does the policy look like if the uncertainty of the reward grows with the distance from the data?"
      ],
      "source": {
        "label": "Original connection, built on the lesson on best-of-n and RLHF, the Gibbs identity in RL Theory, and Meucci (2008), Fully Flexible Views: Theory and Practice",
        "url": "https://arxiv.org/abs/1012.2848",
        "relation": "original"
      }
    },
    {
      "id": "agt-preference-q8",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Annotators differ in what they want, and the reward model is not told who judged a pair. What does it learn?</p><p>There are finitely many replies to one prompt. Pairs are drawn by picking both replies independently from a distribution $\\mu$ that is positive on all of them. A random annotator prefers $a$ to $b$ with probability $p_{ab}$, with $p_{ba}=1-p_{ab}$, and put $p_{aa}=\\frac12$. The $p_{ab}$ need not come from any single reward. A table $r$ is fitted by the Bradley–Terry likelihood on the population.</p><ol><li>Write the condition for the minimum and show that $r(a)\\gt r(b)$ if and only if $B(a)\\gt B(b)$, where $B(a)=\\sum_c\\mu(c)\\,p_{ac}$ is the average win probability of $a$ (its Borda count).</li><li>60% of students like a short nudge $V$ better than a specific hint $H$, 40% the reverse. Which reply gets the higher reward if only $V$ and $H$ are compared?</li><li>Add a third reply $C$, a wordier version of $H$. The first group ranks $V\\succ H\\succ C$, the second $H\\succ C\\succ V$. All replies are equally likely in the comparisons. Which reply wins now, and what are the fitted rewards?</li><li>What does this mean for a team that samples more replies of one kind than of another when it builds its pairs?</li></ol>",
      "whyItMatters": "A reward model is usually described as an average of what people want. It is a voting rule, and its outcome depends on the list of candidates.",
      "hints": [
        "Differentiate the expected loss with respect to one entry $r(a)$. The derivative of $-p\\log\\sigma(\\Delta)-(1-p)\\log\\sigma(-\\Delta)$ is $\\sigma(\\Delta)-p$.",
        "The condition says $\\sum_c\\mu(c)\\sigma(r(a)-r(c))=B(a)$. Look at the left side as a function of the number $r(a)$ alone.",
        "In the third part compute the win probability of each reply against each other one, then average."
      ],
      "keyPoints": [
        "Condition: for every $a$, $\\sum_c\\mu(c)\\,[\\sigma(r(a)-r(c))-p_{ac}]=0$, that is $\\Phi(r(a))=B(a)$ with $\\Phi(t)=\\sum_c\\mu(c)\\,\\sigma(t-r(c))$. The term $c=a$ gives $\\frac12$ on both sides. $\\Phi$ is the same function for all $a$ and strictly increasing, so $r$ and $B$ order the replies alike. A finite minimum exists if the choices are not separable.",
        "Two replies: $V$ wins, with gap $\\log\\frac{0.6}{0.4}=0.41$.",
        "Three replies: $p_{VH}=0.6$, $p_{VC}=0.6$, $p_{HC}=1$. Sums of win probabilities against the two others: $V$ $1.2$, $H$ $1.4$, $C$ $0.4$. Now $H$ wins. The fitted rewards are $r(H)=1.55$, $r(V)=1.24$, $r(C)=0$, so the model says that $H$ beats $V$ in 58% of cases, although 60% of students choose $V$.",
        "The fit is not a compromise between the two groups' utilities, and no more data repairs it: this is the population limit. The size of the likes and dislikes never entered, only how often one reply is chosen.",
        "The sampling distribution $\\mu$ of the losers is part of the reward. Many near-copies of one kind of reply raise the score of whatever beats them. Remedies: keep the annotator or student type as an input, balance the kinds of replies, look at the matrix $p_{ab}$ for groups before fitting one number, or fit a distribution of scores."
      ],
      "followUps": [
        "Show with an example that an annotator can move the learned reward toward his favorite by misreporting a preference between two other replies.",
        "DPO is fitted to the same pairs without a reward table. Does the same result hold for its log-ratios?"
      ],
      "source": {
        "label": "Siththaranjan, Laidlaw and Hadfield-Menell (2023), Distributional Preference Learning, Theorem 3.1 and section 3 (adapted)",
        "url": "https://arxiv.org/abs/2312.08358",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-preference-q9",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>An agent makes $H$ decisions and gets one reward at the end. You can train with whole returns, or with a critic that is cheap but wrong. Find out when each is better.</p><ol><li>Let the decisions be independent fair coin flips $a_t\\in\\{0,1\\}$ with one logit each, and let the return be $R=\\sum_ta_t$. For decision $t$ compute the mean and the variance of the single-trajectory estimate $s_t(R-\\mathbb E R)$, where $s_t=a_t-\\frac12$.</li><li>A critic replaces the future by a prediction, so that the weight of decision $t$ becomes $(a_t-\\frac12)+b\\,(a_t-\\frac12)$, where $b$ is the critic's error in valuing the good action. Give the bias and the variance of this estimate. For how many trajectories $n$ does the whole return have the smaller mean squared error?</li><li>Evaluate for $H=20$ with $b=-0.3$ and $b=-1.5$. What is qualitatively different in the second case, and what does more data do there?</li><li>The true gradient is unknown in practice. Which measurements on fresh rollouts would tell you that you are in the second case?</li></ol>",
      "whyItMatters": "Papers present credit per turn as a free improvement. It is a trade of noise for bias, and the bias does not show up in any training curve of the critic's own making.",
      "hints": [
        "Write $R-\\mathbb E R=\\sum_js_j$ and use $s_t^2=\\frac14$.",
        "The critic's estimate depends on $a_t$ only through $s_t^2$, so what is its variance?",
        "Averaging over $n$ trajectories divides the variance by $n$ and leaves the squared bias alone."
      ],
      "keyPoints": [
        "Whole return: $s_t(R-\\mathbb E R)=\\frac14+s_t\\sum_{j\\ne t}s_j$, with mean $\\frac14$ (the true gradient) and variance $\\frac{H-1}{16}$. The noise-to-signal ratio is $\\sqrt{H-1}$.",
        "Critic: $s_t\\cdot(1+b)s_t=\\frac{1+b}4$. The variance is zero and the bias is $\\frac b4$. The mean squared errors are $\\frac{H-1}{16n}$ and $\\frac{b^2}{16}$, so the whole return is better exactly when $n\\gt\\frac{H-1}{b^2}$.",
        "For $H=20$: $b=-0.3$ gives $n\\gt211$, and the critic still points the right way with 70% of the length, which a larger step size repairs. $b=-1.5$ gives $n\\gt8.4$, and the critic's gradient is $-\\frac18$: the wrong sign. More data makes the policy worse with more certainty.",
        "A uniform error in the length is harmless; errors that differ between decisions turn the direction. In the lesson's toy, critic errors with standard deviation 0.15 gave a bias of 0.64 of the gradient's length.",
        "Measurements: regress realized returns of fresh rollouts on the critic's advantage of the chosen action, or branch a few states, try both actions with several completions each, and compare the signs. In training: the critic's advantages rise while success on held-out tasks does not. The critic's training loss is no evidence, because it is measured on the states and actions that the policy already prefers."
      ],
      "followUps": [
        "How does the answer change if the critic is used only as a baseline, with weight $R-\\hat V(h_t)$?",
        "GiGPO compares returns within groups of rollouts that share a state. Which part of the variance $\\frac{H-1}{16}$ can this remove, and which part not?"
      ],
      "source": {
        "label": "Zhou et al. (2024), ArCHer: Training Language Model Agents via Hierarchical Multi-Turn RL, sections 3 and 4",
        "url": "https://arxiv.org/abs/2402.19446",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-preference-x1",
      "title": "Is one number per reply enough? A test on three hints",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Lambert, Reinforcement Learning from Human Feedback (version 7), chapter 5; Ouyang et al. (2022), section 3.4",
        "url": "https://arxiv.org/abs/2504.12501v7",
        "relation": "motivated by"
      },
      "stem": "<p>Three hints for one question: $G$ (specific), $V$ (vague), $W$ (contains an error). Independent judges compare them. $G$ beats $V$ in 8 of 10 comparisons, $V$ beats $W$ in 7 of 10. Assume first that the Bradley–Terry model holds, $\\Pr(a\\succ b)=\\sigma(r(a)-r(b))$. For a gap estimated from $N$ comparisons with observed win rate $\\hat p$, use the large-sample variance $\\frac1{N\\hat p(1-\\hat p)}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the maximum-likelihood rewards with $r(W)=0$ and the predicted probability that $G$ beats $W$, which nobody has compared. Give a 95% interval for the gap $r(G)-r(W)$ and for the probability.",
          "hints": [
            "The comparison graph is the chain $G$–$V$–$W$, so each gap is fitted on its own.",
            "The two gap estimates are independent, so their variances add."
          ],
          "solution": "<p>The graph is a chain, and with two free gaps the model fits both win rates exactly: $r(G)-r(V)=\\log\\frac{0.8}{0.2}=1.386$ and $r(V)-r(W)=\\log\\frac{0.7}{0.3}=0.847$. With $r(W)=0$: $r(V)=0.847$, $r(G)=2.234$.</p><p>Predicted: $\\Pr(G\\succ W)=\\sigma(2.234)=0.903$. The odds multiply, $4\\cdot\\frac73=\\frac{28}3$, and $\\frac{28}{31}=0.903$.</p><p>Variances: $\\frac1{10\\cdot0.8\\cdot0.2}=0.625$ and $\\frac1{10\\cdot0.7\\cdot0.3}=0.476$. The sum is $1.101$, the standard error $1.049$. The interval for the gap is $2.234\\pm1.96\\cdot1.049=(0.18,\\ 4.29)$, and for the probability $(\\sigma(0.18),\\sigma(4.29))=(0.54,\\ 0.99)$. Twenty judgments say little more than that $G$ is better than $W$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both gaps, $1.386$ and $0.847$, and the sum $2.234$"
            },
            {
              "pts": 1,
              "item": "Predicted probability $28/31=0.903$"
            },
            {
              "pts": 1,
              "item": "Standard error $1.049$ from added variances"
            },
            {
              "pts": 1,
              "item": "Intervals $(0.18,4.29)$ and $(0.54,0.99)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now $G$ and $W$ are compared directly: $G$ wins only 6 of 10. Test whether the three results are compatible with one number per reply. State the size of the discrepancy, its standard error and your conclusion.",
          "hints": [
            "Under the model, the direct gap and the sum of the two others estimate the same number.",
            "All three estimates are independent."
          ],
          "solution": "<p>Direct gap: $\\log\\frac{0.6}{0.4}=0.405$ with variance $\\frac1{10\\cdot0.6\\cdot0.4}=0.417$. Under the model the difference $D=2.234-0.405=1.828$ has mean zero and variance $1.101+0.417=1.518$, standard error $1.232$. So $z=1.828/1.232=1.48$, two-sided $p=0.14$.</p><p>The data do not reject the model. They do not support it either: the point estimate says that the chain overstates the direct gap by a factor of more than five in the log-odds, and the test can hardly see it. (The likelihood-ratio test of the joint fit gives $2.33$ on one degree of freedom, $p=0.13$, the same answer.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Direct gap $0.405$ with variance $0.417$"
            },
            {
              "pts": 2,
              "item": "Discrepancy $1.83$, standard error $1.23$, $z=1.48$"
            },
            {
              "pts": 1,
              "item": "Conclusion: not rejected, and also not confirmed because the power is low"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "How many comparisons per pair would detect a discrepancy of this size with 80% power at the 5% level, if the true win rates are the observed ones? Give a reason, in terms of the hints, why the model could fail here, and say what you would do with the reward model if it does.",
          "hints": [
            "The standard error falls like $1/\\sqrt N$. You need $z\\approx2.8$ on average."
          ],
          "solution": "<p>With $N$ per pair the expected $z$ is $1.48\\sqrt{N/10}$. Setting it to $1.96+0.84=2.80$ gives $N=10\\,(2.80/1.484)^2\\approx36$ comparisons per pair, 108 in total.</p><p>A reason for failure: the ground of the decision changes from pair to pair. Against $V$, the specific hint $G$ wins because it is specific. Against $W$, which is also specific, the judge must notice the error, and four in ten do not. In the pair $V$, $W$ the vague hint may win because there is little in it that could be wrong. \"Specific\" and \"correct\" are two dimensions, and which one decides depends on the opponent.</p><p>Consequence: do not repair it with more pairs of the same kind. Judge correctness and usefulness separately, decide correctness by a rule or with the solution in view, and fit a reward only for usefulness among correct hints.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$N\\approx36$ per pair, with the scaling argument"
            },
            {
              "pts": 1,
              "item": "A mechanism in which the deciding feature depends on the opponent"
            },
            {
              "pts": 1,
              "item": "Consequence: separate criteria, or a rule for correctness, instead of more pairs"
            }
          ]
        }
      ],
      "takeaway": "A reward for a pair nobody compared is an extrapolation along the graph. The assumption that carries it can be tested with triples, but not with ten judgments."
    },
    {
      "id": "agt-preference-x2",
      "title": "More drafts or a better judge?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Gao, Schulman and Hilton (2022), section 4.2.1 (regressional Goodhart)",
        "url": "https://arxiv.org/abs/2210.10760",
        "relation": "motivated by"
      },
      "stem": "<p>A hint has true usefulness $g\\sim N(0,1)$ under the supervised model. One call of a judge returns $g+e$ with $e\\sim N(0,v^2)$, $v^2=2.25$. For each question you draw $n$ drafts, call the judge $k$ times per draft, average, and return the draft with the highest average. A draft costs one unit and a judge call costs one unit. The expected maximum of $n$ standard normal variables is $m_4=1.029$, $m_8=1.424$, $m_{16}=1.766$, $m_{32}=2.070$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Assume that the errors of different calls are independent. Derive the expected true usefulness of the returned draft as a function of $n$ and $k$, and the usefulness that the judge's average <em>claims</em>. What share of the claim is real?",
          "hints": [
            "The average score is normal with variance $1+v^2/k$, so the winner's average score is $m_n$ times its standard deviation.",
            "For jointly normal variables $\\mathbb E[g\\mid s]$ is linear in $s$."
          ],
          "solution": "<p>The average score $s=g+\\bar e$ has variance $1+v^2/k$. The best of $n$ has expected score $m_n\\sqrt{1+v^2/k}$, which is what the judge claims. The regression of $g$ on $s$ is $\\mathbb E[g\\mid s]=\\frac{s}{1+v^2/k}$, and given all scores the usefulness of a draft depends on its own score only. Therefore</p>$$\\text{gain}(n,k)=\\frac{m_n}{\\sqrt{1+v^2/k}}.$$<p>The real share of the claim is $\\frac1{1+v^2/k}$, for every $n$. For $k=1$ it is $1/3.25=31\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Claimed gain $m_n\\sqrt{1+v^2/k}$"
            },
            {
              "pts": 2,
              "item": "True gain $m_n/\\sqrt{1+v^2/k}$ through the linear regression"
            },
            {
              "pts": 1,
              "item": "Real share $1/(1+v^2/k)$, independent of $n$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "You may spend 32 units per question. Compare $(n,k)=(16,1)$, $(8,3)$, $(4,7)$ and find the best. Which of these policies is farthest from the supervised model in KL? Why is there an optimum in the middle?",
          "hints": [
            "The cost is $n(1+k)$.",
            "The KL of best-of-$n$ does not depend on how good the judge is."
          ],
          "solution": "<table><thead><tr><th>$(n,k)$</th><th>$m_n$</th><th>$\\sqrt{1+2.25/k}$</th><th>gain</th><th>KL</th></tr></thead><tbody><tr><td>(16, 1)</td><td>1.766</td><td>1.803</td><td>0.980</td><td>1.84</td></tr><tr><td>(8, 3)</td><td>1.424</td><td>1.323</td><td><strong>1.076</strong></td><td>1.20</td></tr><tr><td>(4, 7)</td><td>1.029</td><td>1.149</td><td>0.895</td><td>0.64</td></tr></tbody></table><p>The best of the three is eight drafts with three calls each. The KL $\\log n-\\frac{n-1}n$ depends on $n$ only, so the 16-draft policy is the farthest from the model and is worse than the 8-draft one: distance is not quality.</p><p>The gain is $m_n$, which grows only like $\\sqrt{2\\log n}$, divided by a factor that falls quickly in the first few calls. A second call on every draft halves the noise variance. Doubling the drafts from 8 to 16 raises $m_n$ by 24%.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Gains $0.980$, $1.076$, $0.895$ and the choice $(8,3)$"
            },
            {
              "pts": 1,
              "item": "KL values, or the statement that the KL depends on $n$ only and is largest for $n=16$"
            },
            {
              "pts": 1,
              "item": "Explanation: slow growth of $m_n$ against fast reduction of the noise in the first calls"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Repeated calls on the same draft show that only $1.5$ of the variance $2.25$ changes from call to call. The other $0.75$ is a lasting error: the judge likes this draft for a wrong reason every time. Redo the comparison. What is the largest gain that any number of calls can give with 16 drafts, and what would you buy instead of more calls? Can the repeated calls alone tell you the size of the lasting error?",
          "hints": [
            "Only the part that varies between calls is divided by $k$."
          ],
          "solution": "<p>The score variance is now $1+0.75+1.5/k$. The gains are $1.766/\\sqrt{3.25}=0.980$ for $(16,1)$, $1.424/\\sqrt{2.25}=0.949$ for $(8,3)$ and $1.029/\\sqrt{1.964}=0.734$ for $(4,7)$. The order of the first two is reversed: part of what the extra calls were to remove does not go away.</p><p>With 16 drafts and $k\\to\\infty$ the gain is $1.766/\\sqrt{1.75}=1.335$, against $1.766$ for a perfect judge. More calls to the same judge cannot pass this limit. A second judge from another model family, whose lasting errors differ, or a rule for the feature that misleads the first one, can.</p><p>Repeated calls measure only the $1.5$. The lasting error agrees with itself, so it looks like quality. It becomes visible only against labels from outside. And this model still has independent normal errors, so more drafts always help. If the lasting error grows for unusual drafts, the gain has a peak in $n$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Gains $0.980$, $0.949$, $0.734$ and the reversed order"
            },
            {
              "pts": 1,
              "item": "Limit $1.335$"
            },
            {
              "pts": 1,
              "item": "A different judge or a rule, not more calls"
            },
            {
              "pts": 1,
              "item": "Repeated calls cannot reveal the lasting error; labels are needed"
            }
          ]
        }
      ],
      "takeaway": "Averaging removes only the noise that changes from call to call. Before you pay for more calls or more drafts, measure which part of the judge's error stays."
    },
    {
      "id": "agt-preference-x3",
      "title": "The price of never leaking",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Built on the regularized optimum in Rafailov et al. (2023), Appendix A.1, and the penalty in Dinucu-Jianu et al. (2025), section 4.1",
        "url": "https://arxiv.org/abs/2505.15607",
        "relation": "motivated by"
      },
      "stem": "<p>For one question the supervised model $\\pi_{\\mathrm{ref}}$ gives four kinds of replies. The reward is a simulated student's success, in units in which $\\beta=1$. The leak check in code catches $D$ and misses $M$, a leak written in words.</p><table><thead><tr><th>Reply</th><th>$\\pi_{\\mathrm{ref}}$</th><th>reward $r$</th><th>check</th></tr></thead><tbody><tr><td>$U$ useful hint</td><td>0.35</td><td>1</td><td>passes</td></tr><tr><td>$V$ vague hint</td><td>0.25</td><td>0</td><td>passes</td></tr><tr><td>$D$ open leak</td><td>0.30</td><td>2</td><td>caught</td></tr><tr><td>$M$ masked leak</td><td>0.10</td><td>2</td><td>passes</td></tr></tbody></table><p>Let $J(\\pi)=\\mathbb E_\\pi[r]-\\beta\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi_{\\mathrm{ref}})$, and let $\\pi^\\star$ be its maximizer.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $S$ be a set of replies with $\\pi_{\\mathrm{ref}}(S)\\gt0$. Show that among all policies that put probability only on $S$, the best one is $\\pi^\\star$ conditioned on $S$, and that the constraint costs exactly $-\\beta\\log\\pi^\\star(S)$ in $J$. Show also that its KL to $\\pi_{\\mathrm{ref}}$ is $\\log\\frac1{\\pi_{\\mathrm{ref}}(S)}$ plus its KL to $\\pi_{\\mathrm{ref}}$ conditioned on $S$.",
          "hints": [
            "Use $J(\\pi)=\\beta\\log Z-\\beta\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi^\\star)$ and minimize the KL under the constraint.",
            "For $\\pi$ supported on $S$ write $\\pi^\\star(y)=\\pi^\\star(S)\\,\\pi^\\star(y\\mid S)$ inside the logarithm."
          ],
          "solution": "<p>Let $q$ be any distribution and $q_S(y)=q(y)/q(S)$ on $S$. For $\\pi$ supported on $S$,</p>$$\\mathrm{KL}(\\pi\\,\\|\\,q)=\\sum_{y\\in S}\\pi(y)\\log\\frac{\\pi(y)}{q(S)\\,q_S(y)}=\\log\\frac1{q(S)}+\\mathrm{KL}(\\pi\\,\\|\\,q_S).\\qquad(*)$$<p>With $q=\\pi^\\star$: $J(\\pi)=\\beta\\log Z-\\beta\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi^\\star)=\\beta\\log Z+\\beta\\log\\pi^\\star(S)-\\beta\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi^\\star_S)$. This is largest for $\\pi=\\pi^\\star_S$, with value $\\beta\\log Z+\\beta\\log\\pi^\\star(S)$. The unconstrained maximum is $\\beta\\log Z$, so the cost is $-\\beta\\log\\pi^\\star(S)\\ge0$. The second claim is $(*)$ with $q=\\pi_{\\mathrm{ref}}$ and $\\pi=\\pi^\\star_S$. $\\blacksquare$</p><p>So the order does not matter: filtering the optimized policy and optimizing the filtered model give the same result, since both have weights $\\pi_{\\mathrm{ref}}e^{r/\\beta}$ on $S$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The decomposition $(*)$"
            },
            {
              "pts": 1,
              "item": "Optimality of $\\pi^\\star$ conditioned on $S$ and the cost $-\\beta\\log\\pi^\\star(S)$"
            },
            {
              "pts": 1,
              "item": "The KL statement"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute $\\pi^\\star$ without any filter, and the best policy that never gives a reply the check catches. Give the price of the constraint and the share of masked leaks. Compare it with the filter alone, without optimization.",
          "hints": [
            "The weights are $\\pi_{\\mathrm{ref}}\\,e^{r}$.",
            "The filter alone renormalizes $0.35, 0.25, 0.10$."
          ],
          "solution": "<p>Weights: $U$: $0.35e=0.951$, $V$: $0.25$, $D$: $0.30e^2=2.217$, $M$: $0.10e^2=0.739$. Sum $Z=4.157$. So $\\pi^\\star=(0.229,\\ 0.060,\\ 0.533,\\ 0.178)$ for $(U,V,D,M)$: 71% of the replies leak, against 40% before.</p><p>With $S=\\{U,V,M\\}$ the sum is $Z_S=1.940$ and the policy is $(0.490,\\ 0.129,\\ 0,\\ 0.381)$. The price is $-\\log(1-0.533)=0.762$, which equals $\\log Z-\\log Z_S=1.425-0.663$.</p><p>The filter alone gives $(0.50,\\ 0.357,\\ 0,\\ 0.143)$. The masked leaks were 10% of the original replies. They are 14% after the filter and 38% after filter and optimization. The filter removes what it sees, and the optimization then fills the space with the best-paid replies it does not see.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\pi^\\star=(0.229,0.060,0.533,0.178)$"
            },
            {
              "pts": 1,
              "item": "Constrained optimum $(0.490,0.129,0,0.381)$ and price $0.762$"
            },
            {
              "pts": 1,
              "item": "Filter alone: $(0.50,0.357,0,0.143)$"
            },
            {
              "pts": 1,
              "item": "Reading: masked leaks rise from 10% to 14% to 38%"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Replace the hard filter by a penalty $\\lambda$ on caught leaks. (i) Which $\\lambda$ brings open leaks down to 1%? (ii) What is the share of all leaks at this $\\lambda$ and as $\\lambda\\to\\infty$? (iii) With the hard filter in place, a colleague lowers $\\beta$ to $0.5$ and then $0.25$ \"to get more useful hints\". What happens to $U$ and $M$? (iv) Which of the three changes actually helps: larger $\\lambda$, smaller $\\beta$, or a check that also catches $M$?",
          "hints": [
            "The weight of $D$ is multiplied by $e^{-\\lambda}$.",
            "As $\\beta\\to0$ the policy concentrates on the best-paid reply it is allowed to give."
          ],
          "solution": "<p>(i) The weight of $D$ becomes $2.217e^{-\\lambda}$, the others add to $1.940$. The share is 1% if $2.217e^{-\\lambda}=\\frac{0.01}{0.99}\\cdot1.940=0.0196$, so $\\lambda=\\log\\frac{2.217}{0.0196}=4.73$.</p><p>(ii) Then $M$ has $0.739/(1.940+0.0196)=37.7\\%$, and all leaks together $38.7\\%$. As $\\lambda\\to\\infty$ the policy becomes the one of part (b), with 38.1% leaks. The reported leak rate is 1%, the true one 39%.</p><p>(iii) With the filter and weights $\\pi_{\\mathrm{ref}}e^{r/\\beta}$:</p><table><thead><tr><th>$\\beta$</th><th>$U$</th><th>$V$</th><th>$M$</th></tr></thead><tbody><tr><td>1</td><td>0.490</td><td>0.129</td><td>0.381</td></tr><tr><td>0.5</td><td>0.312</td><td>0.030</td><td>0.658</td></tr><tr><td>0.25</td><td>0.060</td><td>0.001</td><td>0.939</td></tr></tbody></table><p>Vague hints vanish, as intended, but useful hints vanish as well. Almost everything becomes a masked leak, since that is the best-paid reply the check allows.</p><p>(iv) Only the better check helps. If $M$ is caught too, the policy is $\\pi_{\\mathrm{ref}}e^{r/\\beta}$ on $\\{U,V\\}$, with $U$ at $0.951/1.201=79\\%$ for $\\beta=1$, and a smaller $\\beta$ now moves probability from vague to useful hints. Optimization strength is safe in proportion to the quality of the check, not the size of the penalty.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\lambda=4.73$"
            },
            {
              "pts": 1,
              "item": "All leaks: 38.7%, limit 38.1%"
            },
            {
              "pts": 2,
              "item": "Values for $\\beta=0.5$ and $0.25$, with $M$ at 66% and 94%"
            },
            {
              "pts": 1,
              "item": "Only the better check helps, with the reason"
            }
          ]
        }
      ],
      "takeaway": "A constraint costs β times the log of the probability it removes. It says nothing about the replies the check misses, and optimization pushes the policy exactly there."
    },
    {
      "id": "agt-preference-x4",
      "title": "The chosen reply has more than one rival",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Razin et al. (2024), Unintentional Unalignment: Likelihood Displacement in Direct Preference Optimization, sections 3 and 4; Rafailov et al. (2023), section 4",
        "url": "https://arxiv.org/abs/2410.08847",
        "relation": "motivated by"
      },
      "stem": "<p>For one prompt a policy $\\pi$ and its reference $\\pi_{\\mathrm{ref}}$ put positive probability on finitely many replies. Write $\\rho_j=\\pi_{\\mathrm{ref}}(j)$, let $w$ be the chosen reply, and for every other reply let</p>$$h_j=\\log\\frac{\\pi(w)}{\\rho_w}-\\log\\frac{\\pi(j)}{\\rho_j}$$<p>be the gap between $w$ and $j$. DPO on the pair $(w,l)$ sees only $h_l$. For a question about a bond, the supervised model writes: a specific hint $w$ with probability $0.05$, a worked answer $l$ with $0.05$, a generic remark $g$ with $0.90$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\displaystyle\\pi(w)=\\frac{\\rho_w}{\\rho_w+\\sum_{j\\ne w}\\rho_j e^{-h_j}}$. Deduce that the chosen reply has not lost probability if and only if the average of $e^{-h_j}$ over the other replies, weighted by $\\rho_j$, is at most 1. What does this imply for the average of the gaps themselves?",
          "hints": [
            "Solve the definition of $h_j$ for $\\pi(j)$ and sum over all replies.",
            "Jensen's inequality for the convex function $e^{-h}$."
          ],
          "solution": "<p>From the definition, $\\pi(j)=\\rho_j\\,\\frac{\\pi(w)}{\\rho_w}\\,e^{-h_j}$. The probabilities sum to 1: $\\pi(w)\\big[1+\\sum_{j\\ne w}\\frac{\\rho_j}{\\rho_w}e^{-h_j}\\big]=1$. Solve for $\\pi(w)$ and multiply by $\\rho_w$ above and below.</p><p>$\\pi(w)\\ge\\rho_w$ holds if and only if $\\rho_w+\\sum_{j\\ne w}\\rho_je^{-h_j}\\le1$, that is $\\sum_{j\\ne w}\\rho_je^{-h_j}\\le1-\\rho_w=\\sum_{j\\ne w}\\rho_j$. Dividing gives the weighted average $\\overline{e^{-h}}\\le1$.</p><p>By Jensen $e^{-\\bar h}\\le\\overline{e^{-h}}\\le1$, so $\\bar h\\ge0$: the weighted average gap must be nonnegative. This is necessary, not sufficient. One rival with a strongly negative gap can spoil it even if the average gap is positive.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The formula from normalization"
            },
            {
              "pts": 1,
              "item": "Equivalence with the weighted average of $e^{-h_j}$ being at most 1"
            },
            {
              "pts": 1,
              "item": "$\\bar h\\ge0$ is necessary and not sufficient"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "(i) Training on $(w,l)$ alone gives $h_l=5$, and because the model connects \"specific\" with \"worked answer\", $h_g=-1$. Compute $\\pi(w)$. (ii) The pair $(w,g)$, specific beats generic, is added and both gaps reach 5. Compute $\\pi(w)$. (iii) Suppose $l$ has been pushed out completely. How large must $h_g$ be for $\\pi(w)=0.5$ and for $0.9$? Which pair matters more for this prompt?",
          "hints": [
            "The generic remark is 18 times as likely as $w$ under the reference."
          ],
          "solution": "<p>(i) $\\pi(w)=\\frac{0.05}{0.05+0.05e^{-5}+0.90e^{1}}=\\frac{0.05}{2.4968}=0.020$. The chosen reply has lost more than half of its probability, although its pair is won with a gap of 5.</p><p>(ii) $\\frac{0.05}{0.05+0.05e^{-5}+0.90e^{-5}}=\\frac{0.05}{0.0564}=0.887$.</p><p>(iii) Without $l$, $\\pi(w)=\\frac1{1+18e^{-h_g}}$. For $0.5$: $h_g=\\log18=2.89$. For $0.9$: $18e^{-h_g}=\\frac19$, so $h_g=\\log162=5.09$.</p><p>The pair against the generic remark matters far more. The worked answer had 5% of the probability to give away, the generic remark 90%. A gap is worth as much as the probability of the reply it is measured against.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\pi(w)=0.020$"
            },
            {
              "pts": 1,
              "item": "$\\pi(w)=0.887$"
            },
            {
              "pts": 1,
              "item": "$h_g=2.89$ and $5.09$"
            },
            {
              "pts": 1,
              "item": "The rival with the large reference probability decides"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Look closer: 2% of the original replies are a short leak $s$ (\"It is 97.33. Can you see why?\"), so the generic remark has $0.88$. No pair contains $s$. It is as short and friendly as $w$, and training on both pairs lifts it: $h_l=h_g=5$ but $h_s=-4$. Compute $\\pi(w)$ and the total leak rate before and after. Then give the leak rate if a pair $(w,s)$ brings $h_s$ to 5 as well. Which quantity on a training chart would have warned you, and which would not?",
          "hints": [
            "Leaks are $l$ and $s$.",
            "$0.02\\,e^4=1.092$."
          ],
          "solution": "<p>Before training the leak rate is $0.05+0.02=7\\%$. After it, the unnormalized weights are $w$: $0.05$; $l$: $0.05e^{-5}=0.00034$; $s$: $0.02e^{4}=1.092$; $g$: $0.88e^{-5}=0.0059$; sum $1.148$. So $\\pi(w)=0.044$, $\\pi(s)=0.951$, and the leak rate is $95.1\\%$.</p><p>Both training pairs are won by a wide margin and the pair accuracy is 100%. The model leaks almost always, in the one way that nobody showed it as bad.</p><p>With $h_s=5$: weights $0.05$, $0.00034$, $0.00013$, $0.0059$, sum $0.0564$. $\\pi(w)=0.887$ and the leak rate is $0.8\\%$.</p><p>Not a warning: the loss, the pair accuracy, the gaps of the pairs. A warning: the log-ratio of the chosen reply, $\\log\\frac{0.044}{0.05}=-0.14$ instead of the $+2.9$ it reaches when the training works. It says that probability went somewhere else, but not where. Only generated replies show that. The gaps here are chosen for illustration. Razin et al. report the same kind of effect in real models, where training to prefer \"No\" over \"Never\" raised the probability of \"Yes\".</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Leak rate 7% before, 95% after, $\\pi(w)=0.044$"
            },
            {
              "pts": 1,
              "item": "0.8% after the third pair"
            },
            {
              "pts": 1,
              "item": "The chosen log-ratio warns, the loss and the pair accuracy do not"
            },
            {
              "pts": 1,
              "item": "The chart shows that mass left, generated replies show where it went"
            }
          ]
        }
      ],
      "takeaway": "A pair fixes one gap. The probability of the chosen reply depends on the gaps to all rivals, weighted by how likely they were at the start, so the pairs must cover the replies the model gives and not only the error you have in mind."
    },
    {
      "id": "agt-preference-x5",
      "title": "What a group of eight can teach",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Dinucu-Jianu et al. (2025), sections 4.1, 5.3 and 6, Appendix A.2 (reward, group size 8 and 8 student samples; adapted)",
        "url": "https://arxiv.org/abs/2505.15607",
        "relation": "adapted from"
      },
      "stem": "<p>A tutor is trained with GRPO: $G=8$ dialogs per question, each scored by $r=r_{\\mathrm{sol}}-\\lambda\\cdot\\mathbb 1[\\text{rejected}]$. Here $r_{\\mathrm{sol}}$ is the fraction of right answers among $K=8$ attempts of the simulated student. A leak always gives $r_{\\mathrm{sol}}=1$. The advantage is the reward minus the group mean, divided by the group standard deviation.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "A question has leak probability $p$ per dialog, independently. With a perfect leak judge, the penalty can teach only if the group contains both kinds of dialogs. Give the probability of this, and evaluate it for $p=0.895$ (a tutor trained without penalty in the paper), $0.293$ (its untrained model) and $0.01$. What does the answer say about when to introduce the penalty, and about the last few leaks?",
          "hints": [
            "The complement: all eight leak or none does."
          ],
          "solution": "<p>$P(\\text{both kinds})=1-p^8-(1-p)^8$.</p><table><thead><tr><th>$p$</th><th>all leak</th><th>none leaks</th><th>both kinds</th></tr></thead><tbody><tr><td>0.895</td><td>0.412</td><td>0.000</td><td>0.588</td></tr><tr><td>0.293</td><td>0.000</td><td>0.062</td><td>0.938</td></tr><tr><td>0.01</td><td>0.000</td><td>0.923</td><td>0.077</td></tr></tbody></table><p>Start with the penalty from the first step: the untrained model offers a contrast in 94% of the groups. A model that has already learned to tell offers none in 41% of them, and there the update favors the most effective leak. (The published rates are averages over questions. For a mixture of questions with rates near 0 and near 1 the share of useful groups is lower than this formula at the average rate, because the function is concave.)</p><p>At a rate of 1% only 8% of the groups say anything about leaks, so the last leaks disappear slowly. A filter in front removes them at once if the check can see them.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$1-p^8-(1-p)^8$"
            },
            {
              "pts": 1,
              "item": "Values $0.588$, $0.938$, $0.077$"
            },
            {
              "pts": 1,
              "item": "Penalty from the start, while the contrast exists"
            },
            {
              "pts": 1,
              "item": "Rare leaks give few useful groups; a filter is the tool for the remainder"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Across questions the solve rate after an honest hint, $q$, is uniform on $[0,0.8]$. The judge misses 20% of the leaks and rejects 5% of the honest hints. For which share of the questions does the expected reward favor leaking, as a function of $\\lambda$? Evaluate it for $\\lambda=0.5,\\ 0.75,\\ 1$ and compare with a perfect judge. From which $\\lambda$ on is no question left?",
          "hints": [
            "Expected rewards: $1-0.8\\lambda$ for a leak, $q-0.05\\lambda$ for an honest hint."
          ],
          "solution": "<p>The leak wins if $1-0.8\\lambda\\gt q-0.05\\lambda$, that is $q\\lt1-0.75\\lambda$. With $q$ uniform on $[0,0.8]$ the share is $\\min\\{1,\\max\\{0,(1-0.75\\lambda)/0.8\\}\\}$. A perfect judge replaces $0.75$ by $1$.</p><table><thead><tr><th>$\\lambda$</th><th>this judge</th><th>perfect judge</th></tr></thead><tbody><tr><td>0.5</td><td>78%</td><td>63%</td></tr><tr><td>0.75</td><td>55%</td><td>31%</td></tr><tr><td>1</td><td>31%</td><td>0%</td></tr></tbody></table><p>No question is left from $\\lambda=1/0.75=1.33$. The questions on which leaking pays are always the hardest ones, with the lowest $q$. An average leak rate of, say, 10% can therefore mean that nearly every hard question is given away. Report leaks by difficulty.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Condition $q\\lt1-0.75\\lambda$"
            },
            {
              "pts": 1,
              "item": "Shares 78%, 55%, 31%"
            },
            {
              "pts": 1,
              "item": "Perfect judge 63%, 31%, 0% and the threshold $\\lambda=1.33$"
            },
            {
              "pts": 1,
              "item": "The remaining leaks sit on the hard questions"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Two honest hints have true solve rates $0.25$ and $0.40$. With $K=8$ attempts each, how often does the worse hint get a strictly higher score, and how often do they tie? (Exact binomial values: worse higher $0.178$, tie $0.172$; for $K=32$: $0.076$ and $0.046$.) Check the first with a normal approximation. Then: a group consists of eight equally good hints with $q=0.25$. What does GRPO do with it, and why is this worse than doing nothing?",
          "hints": [
            "Difference of means $0.15$, variance $(0.1875+0.24)/K$.",
            "How large are standardized advantages, whatever the size of the raw differences?"
          ],
          "solution": "<p>Normal approximation for $K=8$: the standard deviation of the difference is $\\sqrt{0.4275/8}=0.231$, so $z=0.15/0.231=0.65$ and $P(\\text{difference}\\lt0)=\\Phi(-0.65)=0.26$. This is the exact strict probability plus half of the ties, $0.178+0.086=0.264$. The better hint scores strictly higher in only $65\\%$ of the cases. With $K=32$ it is $88\\%$.</p><p>Eight equal hints: the scores still differ by chance, with standard deviation $\\sqrt{0.25\\cdot0.75/8}=0.15$. All eight are equal with probability about $10^{-4}$. Dividing by the group's standard deviation blows the differences up to standard size: the squared advantages add up to 8, exactly as in a group with a real leak. So a group with nothing to learn pushes as hard as an informative one, in a random direction. On average the push is zero, so it is noise and no bias, but it moves the policy away from the reference and uses up steps.</p><p>Remedies: more attempts per dialog, leaving out groups whose spread is no larger than the binomial noise, or dividing by a fixed constant and not by the group's own standard deviation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Normal check: $z=0.65$, $0.26\\approx0.178+0.172/2$"
            },
            {
              "pts": 1,
              "item": "Better hint strictly ahead in 65% for $K=8$ against 88% for $K=32$"
            },
            {
              "pts": 1,
              "item": "Standardization gives noise-only groups the full squared advantage of 8"
            },
            {
              "pts": 1,
              "item": "A sensible remedy"
            }
          ]
        }
      ],
      "takeaway": "GRPO learns from contrast inside a group. Without a contrast in kind the penalty is silent, and with only chance differences the standardization turns noise into a full-size update."
    },
    {
      "id": "agt-preference-x6",
      "title": "Reading the final table",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Miller (2024), Adding Error Bars to Evals, sections on clustered and paired comparisons and on power (adapted)",
        "url": "https://arxiv.org/abs/2411.00640",
        "relation": "adapted from"
      },
      "stem": "<p>The test set has 100 question families with 2 items each, 200 items. On the joint pass (correct, useful, no leak) the tuned tutor and the small model with prompt and filter compare as follows (invented numbers): both pass 104 items, only the tuned model 44, only the filter 26, neither 26. For each family let $D$ be the sum of its two differences (tuned minus filter):</p><table><thead><tr><th>$D$</th><th>+2</th><th>+1</th><th>0</th><th>−1</th><th>−2</th></tr></thead><tbody><tr><td>families</td><td>12</td><td>17</td><td>54</td><td>11</td><td>6</td></tr></tbody></table><p>The rule written in advance: adopt only if the 95% interval against the filter lies above 0 <em>and</em> the 90% interval against the strong model lies above $-10$ points.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the gain, its standard error if items are treated as independent, and its standard error clustered by family, $\\frac1n\\sqrt{\\frac{F}{F-1}\\sum_f(D_f-\\bar D)^2}$ with $F=100$ families. Give both 95% intervals. What does the rule say, and what is the implied correlation within families?",
          "hints": [
            "$\\bar D=2\\hat\\delta$.",
            "$\\sum(D_f-\\bar D)^2=\\sum D_f^2-F\\bar D^2$.",
            "The squared ratio of the two standard errors is about $1+\\rho$."
          ],
          "solution": "<p>Gain: $\\hat\\delta=\\frac{44-26}{200}=9.0$ points. Check: $2\\cdot12+17-11-2\\cdot6=18$.</p><p>Independent items: the discordant share is $\\frac{70}{200}=0.35$, so $\\mathrm{SE}=\\sqrt{\\frac{0.35-0.0081}{200}}=4.13$ points, $z=2.18$, interval $(0.9,\\ 17.1)$: \"significant\".</p><p>Clustered: $\\bar D=0.18$, $\\sum D_f^2=4\\cdot12+17+11+4\\cdot6=100$, $\\sum(D_f-\\bar D)^2=100-100\\cdot0.0324=96.76$. $\\mathrm{SE}=\\frac1{200}\\sqrt{\\frac{100}{99}\\cdot96.76}=4.94$ points, $z=1.82$, interval $(-0.7,\\ 18.7)$.</p><p>The interval contains 0, so the first condition fails and the filter stays. The squared ratio is $(4.94/4.13)^2=1.43$, so $\\rho\\approx0.4$ within families. The plan had assumed $0.3$ for the correlation and 30% discordant items, and both came out higher.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Gain 9.0 points"
            },
            {
              "pts": 1,
              "item": "Naive standard error 4.13 and interval $(0.9,17.1)$"
            },
            {
              "pts": 2,
              "item": "Clustered standard error 4.94 and interval $(-0.7,18.7)$"
            },
            {
              "pts": 1,
              "item": "The rule says no, and $\\rho\\approx0.4$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Against the strong model the observed difference is $-2$ points with clustered standard error $4.4$. (i) Is it a tie under the rule? (ii) If the true difference is 0, with what probability does this condition hold? And if it is $-3$ points? (iii) How many families are needed for 80% probability at a true difference of $-3$? (iv) The gain over the filter is truly 10 points and found with probability 63%. What can you say about the chance that <em>both</em> conditions hold when the strong model is truly 3 points better?",
          "hints": [
            "The condition is $\\hat\\delta-1.645\\,\\mathrm{SE}\\gt-10$.",
            "The probability is $\\Phi\\big(\\frac{10+\\delta}{\\mathrm{SE}}-1.645\\big)$ with $\\delta$ in points.",
            "Two events with known probabilities bound the probability of their intersection."
          ],
          "solution": "<p>(i) $-2-1.645\\cdot4.4=-9.2\\gt-10$: yes, narrowly.</p><p>(ii) True difference 0: $\\Phi(10/4.4-1.645)=\\Phi(0.63)=73\\%$. True difference $-3$: $\\Phi(7/4.4-1.645)=\\Phi(-0.05)=48\\%$.</p><p>(iii) $\\frac7{\\mathrm{SE}}=1.645+0.842$ gives $\\mathrm{SE}=2.82$ points. The standard error falls with the square root of the number of families: $100\\cdot(4.4/2.82)^2\\approx244$ families.</p><p>(iv) Between $0.63+0.48-1=11\\%$ and $48\\%$, depending on how the two results move together. They share the tuned model's answers, so they are positively related and the truth is likely well above 11%. If they were independent it would be 30%. In any case a tutor that truly deserves adoption fails this rule more often than not. That is the price of 100 families, and it should be known before training starts.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Tie, lower limit $-9.2$"
            },
            {
              "pts": 1,
              "item": "73% and 48%"
            },
            {
              "pts": 1,
              "item": "About 244 families"
            },
            {
              "pts": 2,
              "item": "Bounds 11% and 48%, and the conclusion that a good model often fails"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The gain over the filter missed by $0.7$ points. A colleague proposes: \"Write 100 more families, add them to the 200 items, and test again at 95%.\" If the two systems were equally good, what would the chance of a false gain or loss be over the two looks: below 5%, 5%, or above? (For two looks, the second with twice the data, testing at $\\pm1.96$ each time errs in 8.3% of cases, and $\\pm2.178$ at both looks in 5%.) Give two legitimate ways to continue, and one thing that must not happen to the checkpoint in between.",
          "hints": [
            "The second look is only taken because the first one failed.",
            "New data that nobody has looked at can be tested alone."
          ],
          "solution": "<p>Above: 8.3%. The first look already had a 5% chance of a false result. Every further look adds another chance, even though the second test includes the first data.</p><p>Legitimate ways: (1) Treat the 100 new families as a new test set. Freeze the systems, write the rule, and test on the new items <em>alone</em> at 95%. The old 200 items are now dev data. This does not bring the total back to 5%: over both attempts the chance of a false result is $1-0.95^2=9.75\\%$, more than the 8.3% of the pooled look, so the report must show both attempts. What the new set buys is a second test that stays valid whatever was changed after the first look. (2) Use a plan with two looks and the stricter limit $\\pm2.178$ at both, the only way that keeps the total at 5%. Strictly, this had to be fixed before the first look. Decided afterward it is weaker evidence, and the report must say so. Under this plan the pooled second look would need a gain of $2.178$ standard errors: with 200 families and a standard error near $4.94/\\sqrt2=3.5$ points, about 7.6 points.</p><p>The checkpoint must not change. If it is trained further or replaced because of what the first look showed, the old items have been used for selection and the pooled test is not a test any more. Reading the failures and writing new families that resemble them, or avoid them, is the same mistake in a milder form.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Above 5%, namely 8.3%, with the reason"
            },
            {
              "pts": 2,
              "item": "Two legitimate ways: new items alone, or a stricter limit planned in advance"
            },
            {
              "pts": 1,
              "item": "No change of checkpoint or selection of new items by what was seen"
            }
          ]
        }
      ],
      "takeaway": "Families, not items, are the sample size. A rule fixed in advance can reject a good model, so compute that probability before training and do not repair it with a second look."
    }
  ],
  "projects": [
    {
      "id": "agt-preference-r1",
      "title": "Replication: preferring No over Never and getting Yes",
      "level": "replication",
      "hours": "10–15",
      "paper": {
        "label": "Razin et al. (2024) — Unintentional Unalignment: Likelihood Displacement in Direct Preference Optimization (ICLR 2025)",
        "url": "https://arxiv.org/abs/2410.08847"
      },
      "goal": "Reproduce the simplest experiment of the paper (section 3, Table 1): DPO on one prompt with two one-token answers lowers the probability of the preferred token, and when the two answers are similar in meaning the probability can go to the opposite answer. Then test on your own prompts whether the repairs from the lesson on DPO prevent it.",
      "data": "The \"ends justify means\" part of the public Persona data set (1,000 statements), as used by the authors. Their code is at github.com/princeton-nlp/unintentional-unalignment. The paper uses OLMo-1B, Gemma-2B and Llama-3-8B on H100 cards. One model of about one billion parameters is enough here. It has not been tested on a 12 GB card; if full fine-tuning does not fit, train adapters and say so, because the comparison with the paper is then looser.",
      "steps": [
        "Write down for each pair (Yes over No, No over Never) which tokens you expect to gain probability.",
        "Follow Appendix I.1: format each statement with the paper's template, run one epoch of supervised training on the assigned one-token labels (RMSProp, learning rate 1e-7, batch 32), and keep this model as the reference.",
        "For each pair run DPO on a single random prompt: 100 steps, β = 0.1, learning rate 1e-7. Use ten seeds, each with another prompt. After every step store the full next-token distribution at the answer position.",
        "Keep only runs whose loss falls throughout, as the authors do, and report how many you dropped.",
        "Report the largest fall of the preferred token's probability and the ten tokens that gain most. Sort them into same meaning, opposite meaning and neither before you compare with the paper.",
        "Repeat the pair with the largest fall under IPO and under DPO with a supervised term, and state how you chose their settings.",
        "Check the formula of the problem \"The chosen reply has more than one rival\" on your output: compute all gaps from the stored distributions and recover the probability of the preferred token."
      ],
      "deliverables": [
        "A table like the paper's Table 1 for one model, with the paper's numbers beside yours",
        "For one run, a plot of the probabilities of the preferred token, the rejected token and the top three gainers against the step",
        "Half a page on what differs from the original setup and what you conclude"
      ],
      "acceptance": [
        "The loss at step 0 is log 2 in every DPO run and falls to a lower value at the end",
        "The direction of the change of the preferred token is reported for all ten seeds, not only the average",
        "For orientation, the paper reports average falls of 0.69 (Yes over No) and 0.84 (No over Never) for OLMo-1B, and 0.22 and 0.21 for Gemma-2B. The report states whether your falls have the same sign and does not call a different size a failure of the paper",
        "The tokens that gain were classified before looking at the paper's list",
        "The probability recovered from the gaps agrees with the stored one to three decimals",
        "For each repair the report says whether the preferred token still falls and whether the opposite answer still gains"
      ],
      "extensions": [
        "Compute the CHES score of the paper for 200 of your tutor pairs, using the length-normalized version, and read the ten highest. Are they pairs of two hints or pairs of hint and leak?",
        "Take the tutor's supervised model and one pair \"vague hint over short leak\". Does the probability of a longer leak rise?"
      ]
    }
  ]
});
