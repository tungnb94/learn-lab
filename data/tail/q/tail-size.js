LAB.extend("tail-size", {
  "questions": [
    {
      "id": "tail-size-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The lesson fixes the crash size $c$. Let it be random: each crash costs a fraction $C$ of the exposure, $0\\lt C\\le c_1\\lt1$, with mean $\\bar c$.</p><ol><li>Write $g$ and $g'$. Show that the best size is smaller than for a crash of fixed size $\\bar c$ at the same rate, unless $C$ is constant.</li><li>Take $\\mu=\\sigma=10\\%$, $\\lambda=0.05$ and $C=10\\%$ or $30\\%$ with equal probability. Find $f^*$ and the growth, and compare with $c=20\\%$.</li><li>What happens to $f^*$ if you add a crash of $90\\%$ with a tiny rate? And as that rate tends to zero?</li><li>What does this say about sizing from an expected loss in a crash?</li></ol>",
      "whyItMatters": "A stress test usually reports one number per scenario. The answer shows which number a size should be based on.",
      "hints": [
        "Differentiate under the expectation: $g'(f)=\\mu-f\\sigma^2-\\lambda\\mathbb E\\frac{C}{1-fC}$.",
        "Is $C\\mapsto\\frac{C}{1-fC}$ convex or concave? Then Jensen.",
        "For part 3, the optimum must stay below $1/0.9$ for every positive rate."
      ],
      "keyPoints": [
        "$C/(1-fC)$ is strictly convex in $C$ for $f\\gt0$, $fC\\lt1$, so $\\mathbb E\\frac C{1-fC}\\gt\\frac{\\bar c}{1-f\\bar c}$. Then $g'$ is smaller at every $f$ and its zero lies further left. (If the fixed-size optimum exceeds $1/c_1$, the claim is immediate.)",
        "$f^*=2.96$ against $4.15$, growth $0.189$ against $0.240$. The ruin point moves from $5$ to $3.33$.",
        "Any positive rate for a $90\\%$ crash forces $f^*\\lt1.11$. The limit as the rate vanishes is $\\min(f^*_{\\text{without}},1.11)=1.11$ here, although the rate-zero answer is $2.96$: a discontinuity.",
        "The mean loss in a crash is too optimistic. The spread of crash sizes matters, and the upper end of the support matters most. That end is an assumption and not an estimate."
      ],
      "followUps": [
        "Is there a similar comparison for the crash rate when the rate is random and unknown?",
        "A stop order reduces the usual crash loss but not the worst one. What is it worth in this model?"
      ],
      "source": {
        "label": "Motivated by Busseti, Ryu & Boyd §2.3 (general returns)",
        "url": "https://arxiv.org/abs/1603.06183",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-size-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A due-diligence memo says: “The strategy has a ten-year backtest with a maximum drawdown of $12\\%$ at $10\\%$ volatility. We set the stop-out at $15\\%$, which leaves a margin of safety. A bootstrap of the daily returns confirms that $15\\%$ is exceeded in only a few percent of the years.”</p><ol><li>List the errors, in order of importance.</li><li>Which of them would make the limit too tight, and which too loose?</li><li>What would you compute instead, and what would you ask the manager for?</li></ol>",
      "whyItMatters": "Limits of this kind are signed every year. The memo contains one number from one path and one simulation that removes the effect in question.",
      "hints": [
        "How many draws of a ten-year maximum drawdown does a ten-year backtest contain?",
        "What does a bootstrap of single days do to volatility waves?",
        "The backtest was chosen among others. What does that do to its drift, and what does the drift do to its drawdown?"
      ],
      "keyPoints": [
        "One path gives one draw. The maximum drawdown over ten years has a wide law, so 12% may be luck in either direction.",
        "Shuffled days destroy volatility waves and autocorrelation. In the lesson, falls above 40% in one year were some 30 to 50 times as frequent in the market data as in the shuffled series ($4.7\\%$ against about $0.1\\%$, and the small number is noisy). The confirmation is therefore empty.",
        "Selection: the drift of a chosen backtest is biased upwards, and a high drift hides drawdowns. After launch, both drift and drawdown are worse.",
        "The horizons do not match: a stop-out runs for as long as the mandate, and the probability of hitting it grows with time.",
        "All of these make the true probability of hitting the limit larger than stated. For the manager the limit is too tight; for the investor it says little about whether the edge is gone.",
        "Better: simulate the mandate's horizon with a volatility model or long blocks, with a shrunk drift; report the false-alarm rate, and the power against a zero drift. Ask for daily returns, exposures, and the number of variants tried."
      ],
      "followUps": [
        "Rewrite the clause so that it fires on evidence about the edge and not on market volatility.",
        "How would you use total profit since launch in the same clause?"
      ],
      "source": {
        "label": "Motivated by Chekhlov, Uryasev & Zabarankin §1 and 6",
        "url": "https://www.cis.upenn.edu/~mkearns/finread/drawdown.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-size-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>The theorem on random volatility needs $\\sigma$ to be independent of the shocks. Let $X_t=\\int_0^t\\sigma_sdW_s$ again, but let $\\sigma_t$ depend on the past of $X$. $\\Lambda=\\int\\sigma^2$ is still the realised variance.</p><ol><li>Find a rule for $\\sigma_t$ with random $\\Lambda$ for which $\\Pr(\\mathrm{MDD}\\gt x)=0$ for all large $x$.</li><li>Find a rule for which $\\mathbb E\\,\\mathrm{MDD}\\gt\\sqrt{\\pi/2}\\sqrt{\\mathbb E\\Lambda}$, the bound of the theorem.</li><li>Where exactly does the proof fail?</li><li>In stock indices volatility rises after falls. Which direction do you expect for the drawdown tail, and why is it not settled by the theorem?</li></ol>",
      "whyItMatters": "Volatility targeting, stops and leverage effects are all rules of this kind. The theorem covers none of them.",
      "hints": [
        "Switch the volatility off at a chosen moment. Then $\\Lambda$ is the time of the switch.",
        "For part 2, think of $D=M-X$, which moves like $|W|$. When should you stop, if you want a large maximum of $|W|$ for a small expected time?",
        "Try: stop as soon as the drawdown has recovered by an amount $a$ from its worst value."
      ],
      "keyPoints": [
        "$\\sigma=1$ until the drawdown reaches $d$, then $0$. $\\Lambda$ is the random hitting time, and $\\mathrm{MDD}=d$ exactly. The tail is empty although $\\Lambda$ is random. (Here $\\mathbb E\\Lambda=d^2$. To be sure that the switch comes before a fixed horizon $T$, run the clock faster: $\\sigma_t=1/(T-t)$ in place of $1$ until the switch. The maximum drawdown does not depend on the clock.)",
        "$\\sigma=1$ until $D$ has recovered by $a$ from its maximum, then $0$. The maximum is $a$ plus an exponential variable with mean $a$, so $\\mathbb E\\,\\mathrm{MDD}=2a$. Since $D^2-t$ is a martingale, $\\mathbb E\\Lambda=\\mathbb E(\\mathrm{MDD}-a)^2=2a^2$. The ratio is $2/\\sqrt2=1.41\\gt1.25$. A simulation with time step $0.001$ gave $1.40$. (Both steps use that $D$ moves like $|W|$ up to the stop: the maximum must first reach $a$, and from then on each new maximum is followed by a fall of $a$ before the next one at rate $1/a$.)",
        "Conditioning on the volatility path changes the law of $W$ when the two are dependent. After conditioning, $X$ is no longer a Gaussian process with independent increments.",
        "After a fall the volatility is higher, so deep falls get deeper: a heavier tail is plausible. But high volatility also makes recoveries fast, and the size depends on persistence. It has to be simulated or estimated."
      ],
      "followUps": [
        "Is 1.41 the largest possible ratio? Look up the maximal inequality for reflected Brownian motion.",
        "A desk halves its size after each loss of one volatility unit. Which of the two examples does it resemble?"
      ],
      "source": {
        "label": "Motivated by the reflected-Brownian representation in Magdon-Ismail et al.",
        "url": "https://www.cs.rpi.edu/~magdon/ps/journal/drawdown_journal.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-size-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The first lab found for one-year windows of the US market: median drawdown $10.7\\%$, 99% point $50.2\\%$, and a fall above $20\\%$ in $24.8\\%$ of the windows. For each change below, predict the direction and rough size of the change in these three numbers. Then compute.</p><ol><li>Use only the days since January 1946.</li><li>Scale each day's return by a volatility forecast made the evening before (exponentially weighted variance, decay $0.94$, exposure at most 4), and rescale so that the average volatility is the same as before.</li><li>Look at the path only once a week.</li><li>Use half a year in place of a year.</li></ol>",
      "whyItMatters": "Each change removes one ingredient: an era, the volatility waves, the within-week extremes, or time.",
      "hints": [
        "For part 2 use the theorem on random volatility. What does a constant variance do to the median?",
        "For part 4, start from the square-root scaling and ask whether the tail follows it.",
        "For part 3, by how much can the peak and the trough move within a week?"
      ],
      "keyPoints": [
        "Since 1946: volatility 15.3% in place of 17.1%. Median 10.1%, 99% point 44%, P(> 20%) 18.7%. The tail is not only the 1930s: normal days with the same mean and volatility have a 99% point of 29%.",
        "Scaled returns: median rises to 16.2%, P(> 20%) rises to 31%, while the 99% point falls to 39% and P(> 40%) falls from 4.7% to 0.8%. This is the theorem in reverse. The tail is still heavier than normal, since forecasts are late.",
        "Weekly view: 9.7%, 48.9% and 20.4%. The deep falls hardly change; the frequency near the threshold does.",
        "Half a year: 8.1%, 42% and 13.0%. The median falls by a factor of about 0.76, near the 0.71 of the square root. The 99% point falls much less, because the worst falls happen within months."
      ],
      "followUps": [
        "Which of the four changes would you accept in a presentation to investors, and which would you call cosmetic?",
        "Repeat part 2 with a GJR forecast that reacts more to falls."
      ],
      "source": {
        "label": "Motivated by Goldberg & Mahmoud §2, on horizon and data frequency",
        "url": "https://arxiv.org/abs/1404.7493",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-size-q5",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>Design the sizing policy for a book of 80 stocks hedged with index futures. Some of the stocks can be locked at a daily price limit or suspended. Specify:</p><ol><li>the two or three quantities that set the gross exposure, and which data each uses;</li><li>the crash scenario: who writes it, how its size is argued, how often it is revised;</li><li>what happens after a loss, with the reason in each case;</li><li>who may override the policy, and what must be written down.</li></ol><p>Then attack it: give one market history in which your policy does badly although every input was right.</p>",
      "whyItMatters": "Most sizing rules fail at their joints: two limits that contradict each other, or a cut that nobody is allowed to reverse.",
      "hints": [
        "Take the minimum of a growth size, an ES size and a crash size. Which one will bind in practice?",
        "What does the hedge do on a day when the stocks are locked and the future trades?",
        "Separate three reasons for a cut: less capital, more volatility, less belief in the edge."
      ],
      "keyPoints": [
        "A crash limit in units of capital as the first constraint: exposure times the largest loss without a trade. For stocks that can lock, that loss covers several days. The ES limit uses a volatility forecast and today's holdings. The growth size uses a shrunk drift and serves as an upper bound.",
        "The crash size is a judgement with an owner, a date and an argument (past forced unwindings, several limit days, a gap in the hedge). Its frequency is secondary, as the lesson shows.",
        "After a loss: scale with capital; scale with the volatility forecast; revise the drift by total profit and time. The distance from the peak is reported but does not set the size, unless a contract says so.",
        "Overrides reduce size freely, increase it only with a second signature and a note.",
        "Honest attack: a slow loss with low volatility and no crash leaves all limits quiet, or a volatility spike with a fast rebound makes the policy sell low and buy back late."
      ],
      "followUps": [
        "What changes if investors can withdraw when the drawdown exceeds 15%?",
        "How would you test the policy without fitting it to one historical path?"
      ],
      "source": {
        "label": "Original design question for this module",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "tail-size-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>At the true Kelly size, $1/V_n$ is a non-negative martingale with mean one. In the <a href='#/m/tail-var/learn/2'>lesson on testing forecasts</a> and its projects, non-negative processes with mean at most one under a null hypothesis are used as sequential tests (e-values). Connect the two.</p><ol><li>Let the null be “the excess return $R$ has mean at most zero”. Show that $V_n=\\prod(1+fR_t)$ with a fixed $f\\ge0$ is a valid sequential test: $\\Pr(V_n\\ge1/\\alpha\\text{ for some }n)\\le\\alpha$ under the null.</li><li>If the edge is real, which $f$ makes this test grow fastest, and what is its growth rate?</li><li>Compare with $\\Pr(V_n\\le x\\text{ for some }n)\\le x$ at full Kelly. Which law is assumed in each statement?</li><li>A strategy has grown its capital by a factor of $20$ at a size fixed in advance. What has been shown, and what do leverage and selection do to the claim?</li></ol>",
      "whyItMatters": "It gives an exact meaning to the sentence “the track record speaks for itself”, and shows its limits.",
      "hints": [
        "Under the null, $\\mathbb E(1+fR)\\le1$. Which inequality turns this into a statement about the whole path?",
        "The expected log of the test statistic per period is the growth rate of wealth.",
        "In part 4 the size must be fixed, or chosen from the past only."
      ],
      "keyPoints": [
        "Under the null $V_n$ is a non-negative supermartingale with $V_0=1$ (independent returns, $1+fR\\ge0$), and the maximal inequality gives the bound. It holds at any stopping time, so one may look every day.",
        "The Kelly size $f^*$ maximises $\\mathbb E\\log(1+fR)$, the expected log-evidence per period. For small returns that rate is about $\\mathrm{SR}^2/2$ per year.",
        "The first statement is about the null law and large wealth. The second is about the true law and small wealth. Under the true law at $f^*$ it is the reciprocal that is a martingale.",
        "A factor of 20 at a size chosen in advance is evidence at level 5% against a non-positive mean. If the best of 100 strategies is shown, nothing has been established. If the size was chosen with hindsight, neither. And the test says that the mean was positive over the period, not that it will stay so.",
        "A Sharpe ratio of 1 needs about 2 log 20 = 6 years at full Kelly size to reach a factor of 20 at its typical growth rate."
      ],
      "followUps": [
        "Average the wealth of 100 strategies, with equal starting capital. Why is the average still a valid test?",
        "What does a crash of size $c\\gt1/f$ do to the test, and is that a bug?"
      ],
      "source": {
        "label": "Original question connecting this module with an earlier one",
        "url": "#/m/tail-var/learn/2",
        "relation": "original"
      }
    },
    {
      "id": "tail-size-q7",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Should drawdown risk be measured on one path or on a law of paths? Chekhlov, Uryasev and Zabarankin define CDaR as a function of a single historical path, constrain it, and argue that averaging over many drawdowns makes it stable. Goldberg and Mahmoud define CED as a tail mean over the distribution of maximum drawdowns, which first needs a model or many windows.</p><p>State the strongest case for each. Then decide for three uses: choosing weights, setting a stop-out limit, and reporting to investors. Support one of your decisions with a computation.</p>",
      "whyItMatters": "The two definitions look alike and answer different questions. Software often offers one under the name of the other.",
      "hints": [
        "Count the separate episodes that enter each number.",
        "Which of the two changes if you reorder the same returns? Which if you change the simulation model?",
        "For the limit, ask what a false-alarm rate is a property of."
      ],
      "keyPoints": [
        "For the path: no model, no overlapping windows, what the investor has lived through, and a linear programme of moderate size.",
        "Against it: few independent episodes. In a century of market data the worst 5% of days come from two. An optimiser fits their timing, and in the industry test of the lesson it did worse than minimum variance.",
        "For the law of paths: it has a horizon and a probability, so it can set a limit with a stated false-alarm rate. It splits into contributions.",
        "Against it: the answer is the model. With independent days and with volatility waves the one-year 95% CED was 30% and 42%. With rolling windows it is again a few episodes, seen many times.",
        "A defensible split: weights by variance with a CDaR constraint on simulated paths; limits from a law of paths; investors see the realised path next to the simulated range."
      ],
      "followUps": [
        "Does CDaR averaged over many simulated paths combine the advantages? What does it no longer tell?",
        "Which of the two would you defend before a regulator?"
      ],
      "source": {
        "label": "Motivated by the two papers cited on each side",
        "url": "https://arxiv.org/abs/1404.7493",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Measure and constrain drawdowns on the observed path. CDaR takes many drawdowns into account and yields more stable portfolios than the maximum drawdown, without a model of returns.",
          "refs": [
            {
              "label": "Chekhlov, Uryasev & Zabarankin (2003) — Portfolio Optimization with Drawdown Constraints",
              "url": "https://www.cis.upenn.edu/~mkearns/finread/drawdown.pdf"
            }
          ]
        },
        {
          "position": "Risk is a property of a distribution. The maximum drawdown over a fixed horizon is a random variable, and its tail mean is the proper analogue of expected shortfall.",
          "refs": [
            {
              "label": "Goldberg & Mahmoud (2016) — Drawdown: From Practice to Theory and Back Again",
              "url": "https://arxiv.org/abs/1404.7493"
            }
          ]
        }
      ]
    },
    {
      "id": "tail-size-q8",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Combine the two halves of the second lesson. An investor keeps a floor $F_t=\\varrho M_t$ at a fraction $\\varrho$ of the running peak $M$ of discounted wealth and holds the exposure $mC_t$, $C=V-F$, in the crash model with parameters $\\mu,\\sigma,\\lambda,c$.</p><ol><li>Between new peaks, what process does $C$ follow? For which $m$ can the floor never be broken?</li><li>The intraday book shows for continuous prices that $C_tM_t^{\\varrho/(1-\\varrho)}$ is unaffected by new peaks. Use it to show that log wealth grows at the rate $(1-\\varrho)\\,g(m)$ with $g$ from the lesson.</li><li>Which multiplier is best, and does the floor constraint $m\\lt1/c$ ever bind?</li><li>Put in $\\mu=\\sigma=10\\%$, $\\lambda=0.05$, $c=0.2$, $\\varrho=0.9$. Give growth, exposure at a new peak, and the loss in a crash. Compare with holding a constant exposure that loses the same in a crash.</li></ol>",
      "whyItMatters": "A drawdown floor and a crash limit are often imposed separately. The calculation shows that they are one constraint, and what it costs.",
      "hints": [
        "Read the wealth equation of the lesson with the cushion in place of wealth.",
        "A crash changes $C$ by the factor $1-mc$ and leaves $M$ alone.",
        "The ratio $C/M$ is at most $1-\\varrho$. If $g(m)\\gt0$ it has a stationary law, so $\\log C$ and $\\log M$ grow at the same rate."
      ],
      "keyPoints": [
        "$C$ follows the wealth equation of the lesson with $f=m$: growth $g(m)$, crash factor $1-mc$. The floor holds for ever exactly when $m\\le1/c$; at $m=1/c$ a crash takes the whole cushion.",
        "$H=CM^{\\varrho/(1-\\varrho)}$ has log growth $g(m)$, crashes included, since $M$ does not move in a crash. Let $g(m)\\gt0$. Then $\\log C-\\log M=\\log H-\\frac1{1-\\varrho}\\log M$ is a process with independent increments and positive drift, held below $\\log(1-\\varrho)$ by the rise of $M$. Such a process has a stationary law, so $\\frac1{1-\\varrho}\\cdot\\frac{\\log M_t}t\\to g(m)$, and $\\varrho M\\le V\\le M$ gives the same rate for wealth. (If $g(m)\\le0$ the peak stops rising, wealth sinks towards the floor, and the growth rate is zero.)",
        "$m^*=f^*$, the Kelly size with crash, which is below $1/c$. So the floor constraint does not bind for an investor who knows $c$.",
        "$m=4.15$: exposure at the peak $0.415$, growth $0.1\\times0.240=0.024$ a year, a crash costs $8.3\\%$ of wealth. A constant exposure of $0.415$ grows at $g(0.415)=0.0415-0.0009-0.0043=0.036$ and loses the same in a crash. The difference is the price of the guarantee against slow losses. (A simulation of the floor rule over 100 years gave a growth of $0.0244\\pm0.0001$.)"
      ],
      "followUps": [
        "How does the comparison change for a floor at 70%?",
        "With an uncertain $c$, is it better to lower $m$ or to raise the floor?"
      ],
      "source": {
        "label": "Motivated by Cont & Tankov §1.1 and 2; the peak-floor argument is in the intraday book, ch. 14",
        "url": "https://hal.science/hal-00129413",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "tail-size-x1",
      "title": "Lognormal variance and the drawdown of a year",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Magdon-Ismail et al., scaling of the expected maximum drawdown",
        "url": "https://www.cs.rpi.edu/~magdon/ps/journal/drawdown_journal.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A driftless book has realised variance $\\Lambda$ in a year, independent of the shocks. $G(y)=\\Pr(\\max_{t\\le1}|W_t|\\gt y)$, and $G(y)\\approx4\\bar\\Phi(y)$ for $y\\ge1.4$. The reference is a book with constant variance $v=\\mathbb E\\Lambda$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Let $\\Lambda=v\\,e^{sU-s^2/2}$ with $U\\sim N(0,1)$. By which factor is the expected maximum drawdown lower than the reference? Compute it for $s=1$, and compute the kurtosis of the annual return for the same $s$.</p>",
          "hints": [
            "$\\mathbb Ee^{aU}=e^{a^2/2}$.",
            "Kurtosis of a variance mixture: $3\\,\\mathbb E\\Lambda^2/(\\mathbb E\\Lambda)^2$."
          ],
          "solution": "<p>$\\mathbb E\\sqrt\\Lambda=\\sqrt v\\,e^{-s^2/4}\\,\\mathbb Ee^{sU/2}=\\sqrt v\\,e^{-s^2/4+s^2/8}=\\sqrt v\\,e^{-s^2/8}$. The factor is $e^{-s^2/8}$, for $s=1$ equal to $0.882$. Given $\\Lambda$ the annual return is $N(0,\\Lambda)$, so its kurtosis is $3\\,\\mathbb E\\Lambda^2/v^2=3e^{s^2}=8.15$. A large kurtosis goes with a $12\\%$ <em>smaller</em> mean drawdown.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "factor $e^{-s^2/8}$"
            },
            {
              "pts": 1,
              "item": "0.882"
            },
            {
              "pts": 1,
              "item": "kurtosis 8.15"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Now $\\Lambda=\\frac12v$ with probability $0.8$ and $3v$ with probability $0.2$. Check the mean. Compute the probability of a maximum drawdown above $2.5\\sqrt v$ and compare with the reference. ($\\bar\\Phi(2.5)=0.00621$, $\\bar\\Phi(3.536)=0.000203$, $\\bar\\Phi(1.443)=0.0745$.)</p>",
          "hints": [
            "Scale: $x/\\sqrt\\Lambda=2.5/\\sqrt{0.5}$ and $2.5/\\sqrt3$."
          ],
          "solution": "<p>Mean: $0.4v+0.6v=v$. Reference: $4\\times0.00621=0.0248$. Mixture: $0.8\\times4\\times0.000203+0.2\\times4\\times0.0745=0.0006+0.0596=0.060$. That is $2.4$ times the reference. Nearly all of it comes from the wild years.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "mean variance checked"
            },
            {
              "pts": 1,
              "item": "reference 0.0248"
            },
            {
              "pts": 2,
              "item": "mixture 0.060 and the ratio"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>A manager holds this book and considers scaling it to constant variance $v$. What happens to the expected maximum drawdown and to the probability in part b? An investor says: “Volatility targeting reduces drawdowns.” Correct the sentence.</p>",
          "hints": [
            "Which of the two books is the reference?"
          ],
          "solution": "<p>Scaling turns the book into the reference. The expected maximum drawdown <em>rises</em>: in part b from the factor $0.8\\sqrt{0.5}+0.2\\sqrt3=0.912$ to $1$. The probability of a drawdown above $2.5\\sqrt v$ falls from $6.0\\%$ to $2.5\\%$. Correct: at equal average variance, targeting makes ordinary drawdowns slightly larger and rare ones much rarer. This assumes a perfect forecast, no drift, and volatility independent of returns.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "mean rises"
            },
            {
              "pts": 1,
              "item": "tail falls"
            },
            {
              "pts": 1,
              "item": "corrected sentence with an assumption named"
            }
          ]
        }
      ],
      "takeaway": "Moving volatility trades a smaller typical drawdown for a larger rare one. Volatility targeting trades back."
    },
    {
      "id": "tail-size-x2",
      "title": "CDaR of two assets on one path",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Chekhlov, Uryasev & Zabarankin §2 and 4",
        "url": "https://www.cis.upenn.edu/~mkearns/finread/drawdown.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Weekly returns in percent over eight weeks. Asset 1: $2,-4,1,-3,2,4,-1,2$. Asset 2: $1,0,-2,1,-3,2,1,1$. Returns add up, the start counts as a peak, and the portfolio is $w=(\\frac12,\\frac12)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Compute the drawdowns of the portfolio, their average, $\\mathrm{CDaR}_{0.75}$ and $\\mathrm{CDaR}_{0.7}$.</p>",
          "hints": [
            "Weekly portfolio returns: $1.5,-2,\\dots$",
            "For $a=0.7$ the tail holds $2.4$ weeks."
          ],
          "solution": "<p>Portfolio returns: $1.5,-2,-0.5,-1,-0.5,3,0,1.5$. Cumulative: $1.5,-0.5,-1,-2,-2.5,0.5,0.5,2$. Peak $1.5$ until week 7. Drawdowns: $0,2,2.5,3.5,4,1,1,0$. Average $14/8=1.75$. $\\mathrm{CDaR}_{0.75}$: worst two weeks, $(4+3.5)/2=3.75$. $\\mathrm{CDaR}_{0.7}$: $(4+3.5+0.4\\times2.5)/2.4=8.5/2.4=3.54$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "drawdown path"
            },
            {
              "pts": 1,
              "item": "average and 3.75"
            },
            {
              "pts": 1,
              "item": "3.54 with the fractional week"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Split $\\mathrm{CDaR}_{0.75}$ into contributions of the two assets, and compare with their stand-alone CDaR. Which inequality do you check?</p>",
          "hints": [
            "In the two worst weeks, use each asset's own fall since the <em>portfolio's</em> peak in week 1."
          ],
          "solution": "<p>The peak is week 1. Asset 1: cumulative $2,-2,-1,-4,-2,\\dots$, so its falls since week 1 are $6$ (week 4) and $4$ (week 5). Asset 2: cumulative $1,1,-1,0,-3,\\dots$, falls $1$ and $4$. Contributions: $\\frac12\\cdot\\frac{6+4}2=2.5$ and $\\frac12\\cdot\\frac{1+4}2=1.25$, sum $3.75$. Alone, asset 1 has drawdowns $0,4,3,6,4,0,1,0$ and $\\mathrm{CDaR}_{0.75}=5$; asset 2 has $0,0,2,1,4,2,1,0$ and $3$. $\\frac12\\cdot5+\\frac12\\cdot3=4\\ge3.75$, which is convexity with homogeneity.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "contributions 2.5 and 1.25"
            },
            {
              "pts": 1,
              "item": "stand-alone 5 and 3"
            },
            {
              "pts": 1,
              "item": "inequality named and checked"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Show for any path that $\\mathrm{CDaR}_a$ does not decrease in $a$ and lies between the average and the maximum drawdown. Then explain in two sentences why a risk limit on $\\mathrm{CDaR}_{0.75}$ of a daily path over ten years still rests on few events.</p>",
          "hints": [
            "Fix $\\zeta$ in the defining formula. How does the bracket depend on $a$?"
          ],
          "solution": "<p>For fixed $\\zeta$, $\\zeta+\\frac1{(1-a)N}\\sum(D_k-\\zeta)^+$ does not decrease in $a$, and a minimum over $\\zeta$ of such functions does not decrease either. At $a=0$: $\\zeta+\\frac1N\\sum(D_k-\\zeta)^+\\ge\\frac1N\\sum D_k$, with equality for $\\zeta\\le\\min D_k$: the average. Upper bound: put $\\zeta=\\max D_k$, which gives the maximum for every $a$. Few events: drawdowns on neighbouring days differ by one day's return, so hundreds of tail days can belong to one fall from one peak. The number of separate falls, and not $(1-a)N$, measures the information.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "monotone in $a$"
            },
            {
              "pts": 1,
              "item": "both bounds"
            },
            {
              "pts": 1,
              "item": "episodes and not days"
            }
          ]
        }
      ],
      "takeaway": "CDaR is ES of a path's drawdowns: it splits into contributions and diversifies, but its sample size is the number of episodes."
    },
    {
      "id": "tail-size-x3",
      "title": "Several strategies, one crash",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Busseti, Ryu & Boyd §2 (several bets with a joint law)",
        "url": "https://arxiv.org/abs/1603.06183",
        "relation": "motivated by"
      },
      "stem": "<p>$n$ strategies have independent continuous returns with $\\mu=10\\%$ and $\\sigma=10\\%$ each. Each loses $c=20\\%$ of its exposure in a crash, and crashes have rate $\\lambda=0.05$ per year. Every strategy gets the same size $f$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Suppose all strategies crash <em>at the same time</em>. Write the growth rate and show that the best $f$ solves $(A-f)(\\frac1{nc}-f)=\\frac{\\lambda}{n\\sigma^2}$ with $A=\\mu/\\sigma^2$.</p>",
          "hints": [
            "The joint crash costs $nfc$ of capital."
          ],
          "solution": "<p>Drift $nf\\mu$, variance $nf^2\\sigma^2$, crash factor $1-nfc$: $g(f)=nf\\mu-\\frac n2f^2\\sigma^2+\\lambda\\log(1-nfc)$. $g'=n\\big(\\mu-f\\sigma^2-\\frac{\\lambda c}{1-nfc}\\big)=0$. Multiply $(\\mu-f\\sigma^2)(1-nfc)=\\lambda c$ by $\\frac1{n\\sigma^2c}$: $(A-f)(\\frac1{nc}-f)=\\frac\\lambda{n\\sigma^2}$. $g$ is concave, and the smaller root is the maximiser, as for $n=1$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "growth rate"
            },
            {
              "pts": 2,
              "item": "equation"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Compute $f$, the total exposure $nf$ and the loss in a crash for $n=1,2,4$.</p>",
          "hints": [
            "$n=2$: $\\frac12\\big(12.5-\\sqrt{7.5^2+10}\\big)$."
          ],
          "solution": "<p>$n=1$: $4.146$, total $4.15$, loss $83\\%$. $n=2$: $\\frac12(10+2.5-\\sqrt{56.25+10})=2.180$, total $4.36$, loss $87\\%$. $n=4$: $\\frac12(10+1.25-\\sqrt{76.56+5})=1.109$, total $4.44$, loss $89\\%$. The total hardly grows.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$n=2$"
            },
            {
              "pts": 1,
              "item": "$n=4$"
            },
            {
              "pts": 1,
              "item": "totals and losses"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Find the limit of the total exposure as $n\\to\\infty$. Compare growth for $n=4$ ($0.310$) with four strategies whose crashes are independent of each other. (For independent crashes the growth rates add.)</p>",
          "hints": [
            "For large $n$, $f\\to0$ and $nf$ stays bounded.",
            "One strategy grows at $0.240$."
          ],
          "solution": "<p>Let $F=nf$. Multiplying the equation by $n$: $(A-F/n)(\\frac1c-F)=\\frac\\lambda{\\sigma^2}$, so $F\\to\\frac1c-\\frac{\\lambda}{\\mu}=5-0.5=4.5$: the continuous risk is diversified away and only the crash limits the size. Independent crashes: two never coincide, each strategy can run at its own $f^*=4.15$, total $16.6$, growth $4\\times0.240=0.96$ against $0.31$. Four strategies with a common crash are worth little more than one.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "limit 4.5"
            },
            {
              "pts": 1,
              "item": "0.96 against 0.31"
            },
            {
              "pts": 1,
              "item": "interpretation"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>The four strategies had pairwise correlations near zero in ten years of daily returns. Which of the two models does this support?</p>",
          "hints": [
            "How likely is it that ten years contain a crash?"
          ],
          "solution": "<p>Neither. With $\\lambda=0.05$ the sample has no crash with probability $e^{-0.5}=61\\%$, and then both models produce the same data. Common holdings, common funding and common investors are the evidence to look for.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "the data cannot tell"
            },
            {
              "pts": 1,
              "item": "what kind of evidence could"
            }
          ]
        }
      ],
      "takeaway": "Diversification raises the total size only as far as the crashes are separate. Quiet-time correlation does not show whether they are."
    },
    {
      "id": "tail-size-x4",
      "title": "Checking a published multiplier",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Adapted from Cont & Tankov §3.1 and 4 (Kou model, Table 1 and Figure 2)",
        "url": "https://hal.science/hal-00129413",
        "relation": "adapted from"
      },
      "stem": "<p>Cont and Tankov model a log price with downward jumps that arrive at rate $\\lambda p$ per year and have exponential size with mean $\\eta$ (in logs). For a Microsoft series they estimate $\\lambda=83.5$, $p=0.34$, $\\eta=0.0262$, and read from a figure that a loss probability of $5\\%$ over five years corresponds to a multiplier of about $5.5$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Show that the floor of a CPPI with multiplier $m$ is broken within $T$ years with probability $1-\\exp\\big(-T\\lambda p(1-\\frac1m)^{1/\\eta}\\big)$. The diffusion part never breaks it.</p>",
          "hints": [
            "A log jump $-y$ is a fall of $1-e^{-y}$. When does it exceed $1/m$?"
          ],
          "solution": "<p>The floor breaks at the first jump with $1-e^{-y}\\gt\\frac1m$, that is $y\\gt-\\log(1-\\frac1m)$. An exponential jump does this with probability $\\exp(\\log(1-\\frac1m)/\\eta)=(1-\\frac1m)^{1/\\eta}$. Such jumps form a Poisson process with rate $\\lambda p(1-\\frac1m)^{1/\\eta}$. The floor holds until $T$ if there is none, with probability $e^{-T\\cdot\\text{rate}}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "threshold for the log jump"
            },
            {
              "pts": 2,
              "item": "thinned Poisson process"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Compute the probability for $m=5$, $T=5$, and the multiplier for a probability of $5\\%$. Does the paper's reading hold?</p>",
          "hints": [
            "$1/\\eta=38.17$.",
            "Solve $(1-\\frac1m)^{38.17}=\\frac{0.0513}{141.95}$."
          ],
          "solution": "<p>$T\\lambda p=5\\times28.39=141.95$. $m=5$: $0.8^{38.17}=e^{-8.517}=0.000200$, product $0.0284$, probability $2.8\\%$. For $5\\%$: $-\\log0.95=0.0513$, $0.0513/141.95=0.000361$, $\\log=-7.926$, divided by $38.17$: $-0.2077$, so $1-\\frac1m=0.8125$ and $m=5.33$. The reading of about $5.5$ is right to the accuracy of a figure.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "2.8%"
            },
            {
              "pts": 2,
              "item": "$m=5.33$ and the comparison"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Keep the rate of falls larger than $5\\%$ from this model, but let larger falls follow a power law with index $3$. Compute the five-year probability at $m=5.33$ and the multiplier for $5\\%$. What do you conclude?</p>",
          "hints": [
            "Rate of falls above $5\\%$: $28.39\\times0.95^{38.17}$."
          ],
          "solution": "<p>Rate above $5\\%$: $28.39\\times0.95^{38.17}=28.39\\times0.1412=4.01$ a year. At $1/m=18.75\\%$: $4.01\\times(0.05/0.1875)^3=0.0760$ a year, so $1-e^{-0.38}=32\\%$ in five years against $5\\%$. For $5\\%$ the rate must be $0.01026$, so $(0.05m)^3=0.00256$ and $m=2.74$. Two models that agree on $5\\%$ falls differ by a factor of two in the multiplier. The exponential law was fitted to daily returns, in which falls of $19\\%$ hardly occur. The result depends on the extrapolation, and so should the discussion.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "rate 4.01"
            },
            {
              "pts": 1,
              "item": "32%"
            },
            {
              "pts": 1,
              "item": "$m=2.74$"
            },
            {
              "pts": 1,
              "item": "the tail assumption decides"
            }
          ]
        }
      ],
      "takeaway": "The formula for gap risk is simple and exact. The multiplier it gives is an extrapolation of the jump tail."
    },
    {
      "id": "tail-size-x5",
      "title": "A promise about the worst loss",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Adapted from the drawdown bound in Busseti, Ryu & Boyd §4",
        "url": "https://arxiv.org/abs/1603.06183",
        "relation": "adapted from"
      },
      "stem": "<p>A mandate says: the probability of <em>ever</em> losing half the capital must be at most $10\\%$. $\\mu=\\sigma=10\\%$. Use $\\Pr(\\text{ever}\\le x)\\le x^\\theta$ with the exponent of the second lesson.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Find the required $\\theta$. Without crashes, $\\theta=\\frac2q-1$ at the multiple $q$ of Kelly. Which size does the manager choose?</p>",
          "hints": [
            "$0.5^\\theta=0.1$."
          ],
          "solution": "<p>$\\theta=\\log0.1/\\log0.5=3.32$. $q=\\frac2{1+\\theta}=0.463$. Kelly without crashes is $\\mu/\\sigma^2=10$, so $f=4.63$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\theta=3.32$"
            },
            {
              "pts": 2,
              "item": "$f=4.63$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>In truth crashes of $20\\%$ arrive at rate $0.05$. Show that at $f=4.63$ even $\\theta=1$ is not reached, and that the bound at this size is weaker than one half. (Use $k(1)=-f\\,g'(f)$.)</p>",
          "hints": [
            "Compare $4.63$ with $f^*=4.15$."
          ],
          "solution": "<p>$g'(4.63)=0.10-0.0463-\\frac{0.05\\times0.2}{1-0.9255}=0.0537-0.1342=-0.081\\lt0$, so $f\\gt f^*$ and $k(1)=0.373\\gt0$. The zero of $k$ lies below one, and the bound is above $\\frac12$. (Numerically $\\theta=0.565$ and the bound is $0.68$.) A single crash costs $93\\%$ of capital.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "sign of $g'$ or $k(1)$"
            },
            {
              "pts": 1,
              "item": "$\\theta\\lt1$ and its meaning"
            },
            {
              "pts": 1,
              "item": "loss in a crash"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Verify that $f=2.39$ meets the mandate, by inserting $\\theta=3.32$ into $k$. What share of the best growth ($0.240$) does it keep, and what does one crash cost?</p>",
          "hints": [
            "$1-fc=0.522$."
          ],
          "solution": "<p>$f\\mu-\\frac12f^2\\sigma^2=0.239-0.0286=0.2104$, times $-3.32$: $-0.699$. $\\frac12\\theta^2f^2\\sigma^2=0.5\\times11.03\\times0.0571=0.315$. $0.522^{-3.32}=e^{2.16}=8.66$, so the crash term is $0.05\\times7.66=0.383$. The sum is $-0.001$, zero within rounding. Growth: $0.2104+0.05\\log0.522=0.2104-0.0325=0.178$, or $74\\%$ of the best. A crash costs $48\\%$, just short of the loss that the mandate forbids.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "three terms and the sum"
            },
            {
              "pts": 1,
              "item": "74%"
            },
            {
              "pts": 1,
              "item": "48%"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>A simulation at $f=2.39$ shows a probability clearly below $10\\%$. Name two reasons.</p>",
          "hints": [
            "When is the bound an equality for Brownian motion?"
          ],
          "solution": "<p>The bound is an equality only if wealth hits the level exactly; a crash jumps past it, and then the martingale is larger than $x^{-\\theta}$ at that moment. And a simulation has a finite horizon, while the bound is for all time.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "overshoot"
            },
            {
              "pts": 1,
              "item": "finite horizon"
            }
          ]
        }
      ],
      "takeaway": "A drawdown promise needs the law of the crash. The same promise gives twice the size when the crash is left out."
    },
    {
      "id": "tail-size-x6",
      "title": "What a flat year is worth",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Motivated by the random-drift model in the intraday book, §14.2.2, and by shrinkage of Kelly sizes in the stochastic notes, §6.7",
        "url": "intraday-book/ch14.html#sec-risk-stops",
        "relation": "motivated by"
      },
      "stem": "<p>A strategy earns $dX=\\mu\\,dt+\\sigma\\,dW$ per unit with $\\sigma=8\\%$. Before launch, $\\mu\\sim N(m_0,\\tau^2)$ with $m_0=8\\%$ and $\\tau=4\\%$. The size is proportional to the posterior mean of $\\mu$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Find the total profit $X_t$ at which the size has fallen to half of the starting size, as a function of $t$. Evaluate it at $t=1,2,4,5$ years.</p>",
          "hints": [
            "Set the posterior mean equal to $\\frac12m_0$.",
            "$\\sigma^2/\\tau^2=4$."
          ],
          "solution": "<p>$\\frac{m_0/\\tau^2+X/\\sigma^2}{1/\\tau^2+t/\\sigma^2}=\\frac{m_0}2$ gives $X=\\frac{m_0}2t-\\frac{m_0}2\\frac{\\sigma^2}{\\tau^2}=0.04t-0.16$. At $t=1$: $-12\\%$. $t=2$: $-8\\%$. $t=4$: $0$. $t=5$: $+4\\%$. After four years without profit the size is halved, and after five years even a small gain is not enough.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "line in $t$"
            },
            {
              "pts": 1,
              "item": "values"
            },
            {
              "pts": 1,
              "item": "interpretation"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>At which total profit does the size become zero? Interpret the result.</p>",
          "hints": [
            "Set the numerator to zero."
          ],
          "solution": "<p>$X=-m_0\\sigma^2/\\tau^2=-32\\%$, for every $t$. The switch-off level depends on the prior and not on time: time only makes the posterior more precise, while its sign is decided by whether losses outweigh the prior evidence, which is worth $\\sigma^2/\\tau^2=4$ years of data.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$-32\\%$"
            },
            {
              "pts": 1,
              "item": "independent of time"
            },
            {
              "pts": 1,
              "item": "prior worth four years"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>With the prior taken seriously, how likely is it that total profit after one year is at or below the level of part a? ($\\Phi(-2.24)=0.0125$.)</p>",
          "hints": [
            "Law of $X_1$ with $\\mu$ integrated out."
          ],
          "solution": "<p>$X_1\\sim N(0.08,\\,0.0064+0.0016)$, standard deviation $0.0894$. $\\Pr(X_1\\le-0.12)=\\Phi(-0.20/0.0894)=\\Phi(-2.24)=1.3\\%$. A halving within a year is rare if the prior was honest. If it happens often across strategies, the priors were too optimistic.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "predictive law and probability"
            },
            {
              "pts": 1,
              "item": "use as a check of priors"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>A desk halves any strategy that falls $10\\%$ from its peak. Give two histories with the same $X_2=+10\\%$ that this rule treats differently. When is the desk's rule defensible?</p>",
          "hints": [
            "One path goes straight up, the other overshoots."
          ],
          "solution": "<p>History one rises steadily to $10\\%$: no cut. History two rises to $22\\%$ and falls to $10\\%$: cut by half. Under a constant drift the posterior is the same, $\\frac{50+15.6}{625+312.5}=7.0\\%$, so the treatment should be the same. The rule is defensible if the drift can change (then the recent fall counts more), if volatility rose during the fall, or if a contract is written on the drawdown.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "two paths"
            },
            {
              "pts": 1,
              "item": "equal posterior"
            },
            {
              "pts": 1,
              "item": "one valid reason"
            }
          ]
        }
      ],
      "takeaway": "With a constant drift, belief depends on profit and time alone. A flat period is evidence too."
    },
    {
      "id": "tail-size-x7",
      "title": "Smoothed marks",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Goldberg & Mahmoud §5.2, on serial correlation",
        "url": "https://arxiv.org/abs/1404.7493",
        "relation": "motivated by"
      },
      "stem": "<p>True daily returns $r_t$ are independent with mean $\\mu_d$ and variance $\\sigma_d^2$. The book reports $r_t^{\\text{rep}}=(1-\\vartheta)r_t+\\vartheta r_{t-1}$, for example because some prices are stale. Take $\\vartheta=0.3$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Compute the volatility of the reported returns relative to the true one and their first autocorrelation.</p>",
          "hints": [
            "Only neighbouring days share a shock."
          ],
          "solution": "<p>Variance factor $(1-\\vartheta)^2+\\vartheta^2=0.49+0.09=0.58$, volatility factor $0.762$. Autocovariance $\\vartheta(1-\\vartheta)\\sigma_d^2=0.21\\sigma_d^2$, autocorrelation $0.21/0.58=0.36$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.762"
            },
            {
              "pts": 1,
              "item": "0.36"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Show that the reported and the true cumulative returns never differ by more than $2\\vartheta\\max_{0\\le k\\le n}|r_k|$ in absolute value. Conclude what the maximum drawdown looks like in units of the <em>reported</em> volatility for long horizons.</p>",
          "hints": [
            "Sum the definition over the days and cancel.",
            "$|\\mathrm{MDD}(x)-\\mathrm{MDD}(y)|\\le2\\max|x-y|$."
          ],
          "solution": "<p>$\\sum_{t\\le k}r_t^{\\text{rep}}=\\sum_{t\\le k}r_t+\\vartheta(r_0-r_k)$, and $|\\vartheta(r_0-r_k)|\\le2\\vartheta\\max|r|$. So the two maximum drawdowns differ by at most $4\\vartheta\\max|r|$, which is negligible against $\\sqrt n$ when the variance is finite. The drawdown is nearly the true one, while the volatility shows only $76\\%$. In units of reported volatility the drawdown is larger by $1/0.762=1.31$. (Simulation of one year with normal shocks: $1.28$.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "identity and bound"
            },
            {
              "pts": 1,
              "item": "same drawdown in the limit"
            },
            {
              "pts": 1,
              "item": "factor 1.31"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>The manager computes the Kelly size from reported mean and variance. Which multiple of the true Kelly size does he hold, and what share of the best growth is left? (Continuous-return formula: share $2q-q^2$ at multiple $q$.) Below which volatility factor would the growth be zero?</p>",
          "hints": [
            "The mean is unchanged by smoothing."
          ],
          "solution": "<p>The mean is the same and the variance is $0.58$ of the true one: $q=1/0.58=1.72$. Share $2\\times1.724-1.724^2=0.476$. Growth is zero at $q=2$, a variance factor of $\\frac12$, which is the case $\\vartheta=\\frac12$: a volatility factor of $0.707$. Half Kelly on the reported numbers is $0.86$ of true Kelly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$q=1.72$"
            },
            {
              "pts": 1,
              "item": "0.476"
            },
            {
              "pts": 1,
              "item": "limit 0.707"
            },
            {
              "pts": 1,
              "item": "uses that the mean is unchanged"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>Give a correction of the volatility that needs only the reported returns.</p>",
          "hints": [
            "Which quantity did part b show to be unaffected?"
          ],
          "solution": "<p>Use the long-run variance: $\\sigma_{\\text{rep}}^2(1+2\\sum_j\\rho_j)=0.58\\times(1+2\\times0.362)=1.00$ in units of $\\sigma_d^2$. In practice, the variance of monthly returns divided by the number of days, or a sum of a few autocorrelations.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "long-run variance"
            },
            {
              "pts": 1,
              "item": "check that it returns the true value"
            }
          ]
        }
      ],
      "takeaway": "Smoothing hides volatility and not drawdowns. Compare the two before sizing anything by its reported Sharpe ratio."
    }
  ]
});
