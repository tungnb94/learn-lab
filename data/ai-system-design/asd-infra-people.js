LAB.module("ai-system-design", {
  "id": "asd-infra-people",
  "order": 5,
  "title": "Infrastructure, teams and responsible ML",
  "summary": "Follows Kästner, Machine Learning in Production (free online), chapters 11 to 13 and 20 to 29. First the machinery a small team needs: a pipeline whose steps can be rerun, capacity and waiting, containers and cost with dated prices, versioning and provenance, technical debt and teams. Then what the system does to people: explanations and human oversight, fairness, safety and security, privacy of student data, and responsibility with documentation and the EU AI Act. Proved or worked by hand: retries with persistent failures, queues and token buckets, break-even utilization, when a person in the loop beats the model, the conflict between fairness criteria, and uniqueness in a table without names. Running example: the same course provider and design document as in the previous module.",
  "sources": [
    {
      "label": "Kästner, Machine Learning in Production: From Models to Products (free online, licence CC BY-NC-ND 4.0; the lessons are original text with their own examples)",
      "url": "https://mlip-cmu.github.io/book/"
    },
    {
      "label": "Sculley et al. (NeurIPS 2015) — Hidden Technical Debt in Machine Learning Systems",
      "url": "https://papers.nips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
    },
    {
      "label": "Dean & Barroso (2013) — The Tail at Scale",
      "url": "https://www.barroso.org/publications/TheTailAtScale.pdf"
    },
    {
      "label": "Vaccaro, Almaatouq & Malone (2024) — When combinations of humans and AI are useful: A systematic review and meta-analysis",
      "url": "https://arxiv.org/abs/2405.06087"
    },
    {
      "label": "Bansal et al. (CHI 2021) — Does the Whole Exceed its Parts? The Effect of AI Explanations on Complementary Team Performance",
      "url": "https://arxiv.org/abs/2006.14779"
    },
    {
      "label": "Barocas, Hardt & Narayanan — Fairness and Machine Learning: Limitations and Opportunities (free online book)",
      "url": "https://fairmlbook.org/"
    },
    {
      "label": "Chouldechova (2017) — Fair prediction with disparate impact: A study of bias in recidivism prediction instruments",
      "url": "https://arxiv.org/abs/1703.00056"
    },
    {
      "label": "Kleinberg, Mullainathan & Raghavan (2016) — Inherent Trade-Offs in the Fair Determination of Risk Scores",
      "url": "https://arxiv.org/abs/1609.05807"
    },
    {
      "label": "Ofqual (13 Aug 2020) — Awarding GCSE, AS & A levels in summer 2020: interim report",
      "url": "https://www.gov.uk/government/publications/awarding-gcse-as-a-levels-in-summer-2020-interim-report"
    },
    {
      "label": "OWASP Top 10 for LLM Applications 2026",
      "url": "https://genai.owasp.org/top-10-for-llm-applications-2026/"
    },
    {
      "label": "Narayanan & Shmatikov (2006) — How To Break Anonymity of the Netflix Prize Dataset",
      "url": "https://arxiv.org/abs/cs/0610105"
    },
    {
      "label": "Mitchell et al. (2019) — Model Cards for Model Reporting",
      "url": "https://arxiv.org/abs/1810.03993"
    },
    {
      "label": "NIST AI Risk Management Framework (version 1.0, 2023; draft SI RMF 2.0 open for comment until 8 February 2027)",
      "url": "https://www.nist.gov/itl/ai-risk-management-framework"
    },
    {
      "label": "EU AI Act, Article 113, dates of application (consolidated text, European Commission)",
      "url": "https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113"
    }
  ],
  "lessons": [
    {
      "id": "asd-infra-people-3",
      "title": "Automating the pipeline: from cron to a workflow",
      "minutes": 25,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 11, Automating the ML Pipeline",
          "url": "https://mlip-cmu.github.io/book/11-automating-the-pipeline.html"
        },
        {
          "label": "Apache Airflow documentation, Best Practices (idempotent tasks, partitions)",
          "url": "https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html"
        },
        {
          "label": "Metaflow documentation",
          "url": "https://docs.metaflow.org/"
        },
        {
          "label": "Sculley et al. (2015), Hidden Technical Debt in Machine Learning Systems (pipeline jungles)",
          "url": "https://papers.nips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
        },
        {
          "label": "Amazon Builders' Library, Timeouts, retries, and backoff with jitter",
          "url": "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three levels of automation: a script started by a clock (cron), a workflow tool that knows which step needs which, and a system that places containers on machines.</li><li>Dependencies on data instead of on time.</li><li>Retries: what they repair, what they cannot repair, and the arithmetic of both.</li><li>Idempotent steps: the property that makes a retry or a backfill safe.</li><li>What a small team needs, and what it can leave for later.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>From a notebook to a pipeline.</strong> A model that is retrained or scored regularly needs its steps (collect, clean, compute features, train, evaluate, publish) to run without a person who remembers the order. The work is mostly in making the inputs and outputs of each step explicit. Once step B declares that it reads what step A wrote, the steps form a directed acyclic graph (DAG), and a tool can work out what may run, what can run in parallel and what is affected by a failure.</p>\n<p><strong>Three kinds of tool, and a confusing word.</strong></p>\n<table><thead><tr><th>Tool</th><th>Knows</th><th>Does not know</th></tr></thead><tbody><tr><td>cron</td><td>the time</td><td>whether the previous step ran, finished or failed</td></tr><tr><td>workflow tool (Airflow, Metaflow, Luigi and similar)</td><td>the DAG, the logical date of each run, retries, past runs</td><td>usually not which machine is free; it hands the step to something that does</td></tr><tr><td>container orchestrator (Kubernetes)</td><td>machines, containers, restarts, load</td><td>that the features must exist before the model is trained</td></tr></tbody></table>\n<p>Both of the last two are called \"orchestrators\" in current usage: one orders the steps, the other places containers. When a colleague says orchestrator, ask which. A few models on one machine need the second row and not the third.</p>\n<p><strong>Depend on data, not on the clock.</strong> Suppose cron starts the feature job at 01:00 and scoring at 02:00, and one night the event export arrives at 01:40. The feature job reads a partial day, scoring runs on it, every job reports success, and tutors see students flagged as inactive because half of their activity is missing. A failure would have been better, since someone would have noticed. The repair is a condition: the feature step for 3 March starts when the export for 3 March exists <em>and</em> passes a check on row count and latest timestamp.</p>\n<p><strong>What retries buy.</strong> Take a run of 7 steps, each failing with probability 0.05, independently.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong></p><ul><li>No retry: $1-0.95^7=0.302$. About 9 of 30 nightly runs fail.</li><li>One retry, when a second attempt fails independently of the first: a step fails for good with probability $0.05^2=0.0025$, a run with $1-0.9975^7=0.0174$. About one failed night in two months.</li><li>Now suppose 1 of the 5 percentage points is persistent (a missing file, a changed column) and the rest is transient. The transient probability $t$ solves $0.01+0.99\\,t=0.05$, so $t=0.0404$. With one retry a step fails with probability $0.01+0.99\\,t^2=0.0116$ and a run with $1-(1-0.0116)^7=0.079$. With any number of retries it stays above $1-0.99^7=0.068$.</li></ul></div>\n<p>The second line is the one usually quoted. The third shows its assumption at work: with a small persistent part, retries bring 30% down to about 8%, and no further retry gets below 6.8%. So retry a timeout two or three times with a growing, randomized pause, and send a missing file or a changed column to a person at once.</p>\n<p><strong>Idempotent steps.</strong> A step is idempotent if running it twice for the same logical date leaves the same state as running it once. Suppose the scoring step appends rows. It writes 2,000 of 5,000 scores, loses its connection, is retried and appends all 5,000: the table now has 7,000 rows and 2,000 students are counted twice. Three habits prevent this.</p><ul><li>Write to a partition named by the logical date and replace the whole partition, ideally by writing to a temporary place and switching at the end.</li><li>Take the date as a parameter. A step that calls <code>now()</code> or reads \"the latest file\" gives another answer when it is rerun tomorrow. Airflow's own best-practice page gives the same three rules: no plain insert on a rerun, read and write a specific partition, no <code>now()</code> in the computation.</li><li>Give every action outside the database a key. An email to a tutor cannot be overwritten, so record \"sent, flag run 3 March, tutor 12\" and check it before sending. A crash between sending and recording can still cause one duplicate; pass the same key to the mail service if it can discard duplicates.</li></ul>\n<p>With these habits a backfill (running the pipeline for past dates) is the same code called with other dates.</p>\n<p><strong>Publishing is a gate.</strong> The last step should not simply follow the previous one. It publishes if the freshness check, the data checks and the comparison with the present model pass. Otherwise it leaves yesterday's scores in place, marked with their date.</p>\n<p><strong>What it costs.</strong> Workflow tools need a server, upgrades and somebody who understands them. Below about a dozen steps on one machine, a single script that takes a date, checks its inputs, replaces partitions and sends a message on failure has most of the benefit. Move to a tool when you want to see past runs, rerun one step in the middle, or let several people own parts of the graph. Sculley et al. (2015) describe what grows when nobody draws the graph, a \"pipeline jungle\" of scrapes, joins and intermediate files, and note that testing it often takes expensive end-to-end tests.</p>\n<h3>Predict before you read</h3><ol><li>In the calculation above, why does a third attempt help the independent case and barely the persistent one?</li><li>The nightly job is idempotent, but it reads the table of current enrollments. You rerun it for a date three months ago. What is wrong with the result?</li><li>Which of these belongs to the workflow tool and which to the container orchestrator: rerun a failed step; restart a crashed web server; start step B after step A; find a machine with a free GPU?</li></ol>\n<h3>Running case</h3><p>The provider (invented, like all its data) has two pipelines. The nightly one for the at-risk flag has seven steps: export events, check them, compute features, score, check the scores, publish, notify tutors. The second rebuilds the document index of the study assistant when course material changes: collect, split, embed, build a <em>new</em> index, run the test questions on it, switch. Both end with a switch that can be undone. How to monitor them is in <a href=\"#/m/asd-deploy-monitor/learn/7\">Service levels, observability, incidents</a>, and the versions they produce are in <a href=\"#/m/asd-infra-people/learn/3\">Versioning, provenance, feature store</a>.</p>\n<h3>Equity-QR angle</h3><p>The nightly signal build has the same shape, with a harder clock: the open does not wait. That makes the fallback a design decision rather than an afterthought. Decide in advance whether a late vendor file means yesterday's signal, a signal without that input, or no trade, and test each path. Prediction 2 is the familiar trap: an idempotent backfill on today's index membership still has survivorship bias.</p>\n<h3>For the design document</h3><p>Write one table per pipeline: step, input with its check, output partition, what happens on failure. Filled in for the flag (all invented):</p>\n<table><thead><tr><th>Step</th><th>Starts when</th><th>Writes</th><th>On failure</th></tr></thead><tbody><tr><td>check events</td><td>export for date $d$ exists</td><td>pass or fail for $d$</td><td>no retry; message to the data owner</td></tr><tr><td>features</td><td>check passed</td><td>replaces partition $d$</td><td>2 retries, then stop</td></tr><tr><td>publish</td><td>score checks passed</td><td>switches \"current\" to $d$</td><td>keep $d-1$ and show its date</td></tr><tr><td>notify tutors</td><td>published by 07:00</td><td>one record per tutor and date</td><td>no email rather than a second one</td></tr></tbody></table>\n<h3>Leave with</h3><p>Dependencies belong in the graph and not in the clock. Retries repair only transient failures, and only a step that can be run twice may be retried.</p>"
    },
    {
      "id": "asd-infra-people-8",
      "title": "Capacity: load, queues, limits and stale reads",
      "minutes": 30,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 12, Scaling the System (storage, replication, services)",
          "url": "https://mlip-cmu.github.io/book/12-scaling-the-system.html"
        },
        {
          "label": "Dean & Barroso (2013), The Tail at Scale",
          "url": "https://www.barroso.org/publications/TheTailAtScale.pdf"
        },
        {
          "label": "Claude API documentation, Rate limits (token bucket, spend caps; read 27 December 2026)",
          "url": "https://platform.claude.com/docs/en/api/rate-limits"
        },
        {
          "label": "Amazon Builders' Library, Timeouts, retries, and backoff with jitter",
          "url": "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
        },
        {
          "label": "Google SRE Book, Handling Overload (retry budgets)",
          "url": "https://sre.google/sre-book/handling-overload/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What fills up first: a small arithmetic of demand and capacity.</li><li>Little's law, and why waiting explodes before a system is full.</li><li>Replication, stale reads, and the \"I just submitted it\" problem.</li><li>The token bucket: how a provider limits you and how you limit your users.</li><li>The slowest part decides: fan-out and the tail.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>Little's law.</strong> In a system in steady state, the average number of requests inside is the arrival rate times the average time each spends inside:</p>\n$$L=\\lambda W.$$\n<p>It needs no assumption about the distribution of arrivals or service times, only long-run averages that exist. Suppose the study assistant gets 1 question per second at the busiest time of an exam eve and an answer takes 12 seconds to stream. Then $L=1\\cdot12=12$ answers are being written at any moment. That is the number of open connections and workers to plan for, and it is why slow answers cost capacity even when you do not pay for the GPU.</p>\n<p><strong>Waiting near full load.</strong> Say a server handles at most $c$ answers at once and queues the rest. Its utilization is $\\rho=\\lambda S/c$ with $S$ the service time. Twelve slots would exactly cover the average, and the queue would grow without limit, because random arrivals leave some slots idle at times that never come back. The standard model with random (Poisson) arrivals and exponential service times (Erlang C) gives, for $\\lambda=1$ per second and $S=12$ seconds:</p>\n<table><thead><tr><th>slots $c$</th><th>utilization</th><th>P(must wait)</th><th>mean wait</th><th>P(wait over 10 s)</th></tr></thead><tbody><tr><td>13</td><td>92%</td><td>0.70</td><td>8.5 s</td><td>0.31</td></tr><tr><td>14</td><td>86%</td><td>0.48</td><td>2.9 s</td><td>0.09</td></tr><tr><td>15</td><td>80%</td><td>0.32</td><td>1.3 s</td><td>0.03</td></tr><tr><td>18</td><td>67%</td><td>0.08</td><td>0.2 s</td><td>0.0005</td></tr></tbody></table>\n<p>Going from 13 to 15 slots, 15% more, cuts the mean wait by a factor of more than six. For a single server the same model gives a time in the system of $S/(1-\\rho)$: twice $S$ at 50% load, ten times $S$ at 90%. Real arrivals are burstier than Poisson (a tutor says \"ask the assistant now\" to a whole class), so treat the table as the optimistic case. Plan for the peak minute and not for the daily average.</p>\n<p><strong>Which limit binds first?</strong> With a hosted model the scarce thing may be money rather than machines. This is worth ten lines of arithmetic.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong> Limits and prices for Claude Sonnet 5.6 at the entry (\"Start\") tier, read on 27 December 2026: 4,000 requests, 2,000,000 uncached input tokens and 400,000 output tokens per minute; monthly spend cap USD 500; per million tokens USD 2 input, USD 0.10 cached input, USD 10 output. Invented usage: a question sends 3,000 uncached and 2,000 cached input tokens and gets 500 back; 3,000 students ask 20 questions each in the exam month.</p><ul><li>Input limit: $2{,}000{,}000/3{,}000\\approx667$ questions a minute. Output limit: $400{,}000/500=800$. Peak demand is 60 a minute, so the rate limits are far away.</li><li>Cost of a question: $0.0060+0.0002+0.0050=0.0112$ USD.</li><li>The month: $60{,}000\\cdot0.0112=672$ USD. The cap allows $500/0.0112\\approx44{,}600$ questions, so at an even pace the assistant stops on day 23.</li></ul></div>\n<p>The constraint nobody looks at in a latency discussion is the one that would take the assistant down in exam week. The same documentation page says that a request refused for the monthly cap carries no <code>retry-after</code> header, and that retrying fails until access resumes. A client that retries every refusal makes this worse.</p>\n<p><strong>The token bucket.</strong> A bucket holds at most $b$ tokens and refills at rate $r$. Each request takes one token; with an empty bucket it waits or is refused. In any window of length $t$ at most $b+rt$ requests pass, so $r$ limits the average and $b$ the burst. Against constant demand $p\\gt r$, a full bucket lasts $t=b/(p-r)$. (These \"tokens\" are permits, not pieces of text.)</p>\n<div class=\"ex\"><p><strong>Exam eve.</strong> 200 students ask within one minute, $p=200/60$ per second. The gateway has $r=2$ per second and $b=40$, and queues what it cannot pass. The bucket is empty after $40/(3.33-2)=30$ seconds. In the minute $40+2\\cdot60=160$ questions pass and 40 wait; if nobody else arrives, the last student waits 20 seconds. That is worth a message (\"about 20 seconds\") instead of a spinner. With answers of $S=12$ seconds, at most $b+rS=40+24=64$ are in progress at once. A gateway that only passes text through can hold 64 open connections easily, so give it 64 slots, and the bucket is the only queue.</p></div>\n<p>Use two buckets: a shared one, so that a burst reaches the model vendor as a smooth stream, and one per student (say $b=10$, one more every two minutes), so that one script cannot use up everybody's month. The vendor above limits you with a token bucket too. It also applies ramp limits: a sudden jump can be refused while you are below the rate limit.</p>\n<p><strong>Retries multiply.</strong> If five layers of a system each try three times, one request at the top can become $3^5=243$ at the bottom (Amazon's example), at the moment when the bottom is overloaded. Retry in one layer, with a growing random pause and a cap on the share of traffic that is retries.</p>\n<p><strong>Replicas and stale reads.</strong> A copy of the database takes read load off the primary and can take over if it fails. In the usual leader-and-follower design all writes go to the leader and reach the copies a little later. A student submits a mock exam, the results page reads from a copy that is two seconds behind, and the exam is \"gone\". Repair the case and not the whole system: for a minute after a student writes, read that student's data from the leader. The nightly flag can read a copy without harm, provided it checks how far behind the copy is. A replica is also no backup, since a wrong delete is copied too.</p>\n<p><strong>Fan-out and the tail.</strong> If a page needs answers from $n$ services and each is slow with probability $q$, independently, the page is slow with probability $1-(1-q)^n$. Dean and Barroso (2013) use $q=0.01$, $n=100$: 63%. With the five services of a small product it is 4.9%, five times the rate of one service. So watch the 99th percentile of each part and not the mean. Their remedy, sending a second copy of a request that is late and using whichever answer comes first, needs read-only requests; with a language model you may pay for both.</p>\n<h3>Predict before you read</h3><ol><li>Answers become twice as fast. What happens to the number of answers in progress, and to the monthly bill?</li><li>You may increase either $b$ or $r$ by 50% for the exam-eve minute. Which helps the 200 students more?</li><li>Which of these may read a replica that is 30 seconds behind: the practice page after a submission, the weekly report, the check that a student has paid?</li></ol>\n<h3>Running case</h3><p>For a few thousand students, one database with a standby copy and one small gateway in front of the model vendor are enough. Partitioned data, stream processing and automatic scaling across machines matter when one machine is no longer enough, and nothing here comes close. The nightly flag moves out of the evening, and jobs that can wait (drafting practice questions) use the vendor's batch interface, which has its own limits. What the user sees when the assistant is refused belongs to <a href=\"#/m/asd-deploy-monitor/learn/4\">Designing for mistakes</a>; batching inside a self-hosted model server to <a href=\"#/m/asd-inference-arch/learn/4\">Inference service optimization</a>.</p>\n<h3>Equity-QR angle</h3><p>A research cluster obeys the same table: kept at 92% busy it looks efficient on the invoice and is slow for everyone who uses it. The analogy stops at arrivals. Researchers submit after the same meeting and before the same deadline, so their jobs are far from independent, and a queue with priorities (short jobs first, a reserved share for production) does more than extra machines.</p>\n<h3>For the design document</h3><p>Write the peak, the first limit that binds, and what happens there. Filled in (invented demand):</p>\n<table><thead><tr><th>Item</th><th>Value</th></tr></thead><tbody><tr><td>Peak demand</td><td>1 question/s on exam eve; burst of 200 in a minute</td></tr><tr><td>In progress</td><td>12 on average, at most 64; 64 slots</td></tr><tr><td>First limit</td><td>monthly spend cap, day 23 of the exam month; request a higher tier in advance, alert at 50% and 80%</td></tr><tr><td>Buckets</td><td>shared: 2/s, burst 40; per student: one per 2 min, burst 10</td></tr><tr><td>When refused</td><td>show expected wait; after 60 s offer search in the course notes</td></tr><tr><td>Reads after a write</td><td>from the leader for 60 s, per student</td></tr></tbody></table>\n<h3>Leave with</h3><p>Multiply arrival rate by time to get the load, leave a margin because waiting explodes near 100%, and compute every limit, including the monthly bill, before choosing technology.</p>"
    },
    {
      "id": "asd-infra-people-1",
      "title": "Cloud, containers and cost",
      "minutes": 30,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 13, Planning for Operations (virtualization, infrastructure as code, orchestration)",
          "url": "https://mlip-cmu.github.io/book/13-planning-for-operations.html"
        },
        {
          "label": "Claude API documentation, Pricing (read 27 December 2026)",
          "url": "https://platform.claude.com/docs/en/about-claude/pricing"
        },
        {
          "label": "Lambda, GPU cloud pricing (read 27 December 2026)",
          "url": "https://lambda.com/pricing"
        },
        {
          "label": "DMLS repo, chapter 10 summary (infrastructure and tooling)",
          "url": "https://github.com/chiphuyen/dmls-book/blob/main/summary.md"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What you rent: a machine, a place to run a container, or an answer. The more you rent, the less you operate.</li><li>Containers: what an image pins and what it leaves open.</li><li>Rent or own: break-even utilization, and how it moves with the rental price.</li><li>What the study assistant costs per student, and when self-hosting would pay.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>Three levels of renting.</strong> With a virtual machine you get a computer and look after everything on it. With a managed container service you hand over an image and the platform starts, restarts and scales it. With a hosted model or database you send requests and see no machine at all. Each level removes operating work and choices. A small team should start at the highest level that meets its needs for latency, data location and control, and go down only for a stated reason.</p>\n<p><strong>What a container pins.</strong> An image is a file system with the operating system libraries, the language, the packages at exact versions and your code, started by one command. Tests, the nightly job and the server can run the same image, which removes a whole class of \"works on my machine\" and one cause of <a href=\"#/m/asd-deploy-monitor/learn/0\">training-serving skew</a>: a library whose default changed. It does not pin:</p><ul><li>the data, and the random seeds you did not set;</li><li>the hardware and the driver of the host;</li><li>anything called over the network, above all the hosted model;</li><li>itself, if you refer to it by a movable tag such as <code>latest</code>. Refer to it by its digest, a hash of the content.</li></ul>\n<p>Keep keys and passwords out of the image. Anyone who can pull the image can read them, and changing a key should not require a rebuild; hand them over at start from a secret store. Servers, networks and permissions should be described in files under version control as well (\"infrastructure as code\"), so that a lost machine is rebuilt by running a file. Container orchestration (Kubernetes) solves the placing of many containers on many machines. With two services and a nightly job you do not have that problem.</p>\n<p><strong>Rent or own.</strong> Owned hardware costs the same whether it works or not. With $c_{\\text{own}}$ its cost per available hour, $c_{\\text{rent}}$ the rental price per hour used and $u$ the fraction of time you use it, an hour of work costs $c_{\\text{own}}/u$ on your own machine. Owning is cheaper when</p>\n$$u\\gt u^*=\\frac{c_{\\text{own}}}{c_{\\text{rent}}}.$$\n<div class=\"ex\"><p><strong>Hand calculation.</strong> Assume a server with 8 GPUs costs USD 250,000 over 3 years plus USD 40,000 a year for power, space and operation (assumptions, not quotes). That is $250{,}000/3+40{,}000\\approx123{,}300$ USD a year for $8\\cdot8{,}760=70{,}080$ GPU-hours: $c_{\\text{own}}=1.76$ USD.</p><ul><li>Against USD 4.59 per GPU-hour, the list price of one cloud for an 8-GPU H100 instance on 27 December 2026: $u^*=1.76/4.59=38\\%$.</li><li>Against USD 2.50, the price assumed in this module's exercise: $u^*=70\\%$.</li><li>A team that needs 20,000 GPU-hours a year uses 28.5% of the server. Renting at 4.59 costs USD 91,800, owning USD 123,300: rent. Owning wins above $123{,}300/4.59\\approx26{,}900$ hours.</li></ul></div>\n<p>The answer depends on a price that moves: from 2.50 to 4.59 the threshold falls from 70% to 38%. Compute it again when you decide and note the date. The formula also leaves things out on both sides. Owning: the wait for delivery, spare parts, the person who is called at night, hardware that ages, and the peak, when the owned server is full and the work waits. Renting: storage, the fee for moving data out, instances left running over the weekend, and capacity that may not be there when you want it. Commitments for a year and interruptible instances sit in between, and the second kind needs jobs that save their state.</p>\n<p><strong>Cost per student.</strong> For a small product with a hosted model, the useful unit is the student and month.</p>\n<div class=\"ex\"><p><strong>Hand calculation</strong> (usage invented; prices of Claude Sonnet 5.6 read on 27 December 2026: USD 2 input, 0.10 cached input, 10 output per million tokens). One question sends 3,000 new and 2,000 cached input tokens and gets 500 back.</p><ul><li>Per question: $3{,}000\\cdot2+2{,}000\\cdot0.10+500\\cdot10=11{,}200$ millionths, or USD 0.0112. Without the cache: 0.0150.</li><li>Per student with 20 questions a month: USD 0.22. For 3,000 students: USD 672.</li><li>The same usage on the vendor's small model (Claude Haiku 5.5, at 0.10, 0.01 and 0.50): USD 0.00057 a question, about USD 34 a month.</li></ul></div>\n<p>Three things break this estimate. <em>Conversations grow</em>: if each turn adds 600 tokens and the history is resent in full, a 10-turn conversation carries $600\\cdot(0+1+\\dots+9)=27{,}000$ extra input tokens, USD 0.054 uncached, on top of 0.112 for ten separate questions. <em>Usage is skewed</em>: the mean is set by a few heavy users, so log cost per student and look at the largest. <em>The cache has a lifetime</em>: five minutes at this price, and writing to it costs 1.25 times ordinary input. On a quiet night most questions miss it.</p>\n<p>The factor of twenty between the two models is no recommendation. It says how much a test is worth: if the small model passes your evaluation set on easy questions, a router saves most of the bill (see <a href=\"#/m/asd-deploy-monitor/learn/2\">The model inside a system</a>).</p>\n<p><strong>When does self-hosting pay?</strong> One H100 rented around the clock at USD 4.89 an hour (list price of the single-GPU H100 SXM instance, same cloud and day; the PCIe variant was listed at 3.79) costs $4.89\\cdot730\\approx3{,}570$ USD a month, and two, so that one may fail, 7,140. At USD 0.0112 a question that equals about 637,000 questions a month, more than ten times the exam month above. And this assumes that an open model on that machine is good enough and can carry the load, and that operating it is free. For the provider the argument for self-hosting would have to be about where student data may go, not about cost.</p>\n<h3>Predict before you read</h3><ol><li>Rental prices fall by half next year. What happens to a break-even you computed today, and which decision would you regret?</li><li>The assistant's prompt grows by 1,000 uncached tokens to fix a rare error. What does that cost per month in the example, and what else could you try?</li><li>Two images were built from the same file a month apart. Why can they behave differently?</li></ol>\n<h3>Running case</h3><p>The provider rents everything: a managed database, one container service for the web application and gateway, a nightly job from the same image, a hosted model. The at-risk flag costs almost nothing to compute, since scoring 3,000 rows takes seconds; its real cost is tutor time. That is common in small products: look for the expensive resource before optimizing the visible one.</p>\n<h3>Equity-QR angle</h3><p>The research cluster is the same calculation with a better case for owning, because nightly jobs and backtests give a steady base load. Compare cost per <em>finished experiment</em> including the wait, not per core-hour. Licensed vendor data adds a constraint that no price formula shows: it may not be allowed to leave the environment it was licensed for.</p>\n<h3>For the design document</h3><p>Write the hosting choice with its reason, the unit cost with its date, and the event that would reopen the question. Filled in:</p>\n<table><thead><tr><th>Item</th><th>Decision (invented)</th></tr></thead><tbody><tr><td>Hosting</td><td>managed database and containers; no own servers. Reason: nobody is on call</td></tr><tr><td>Image</td><td>one image for tests, nightly job and gateway, referred to by digest; keys from the secret store</td></tr><tr><td>Unit cost</td><td>USD 0.0112 per question, USD 0.22 per student and month (prices of 27 December 2026)</td></tr><tr><td>Budget</td><td>USD 0.50 per student and month; a student above USD 3 is reviewed</td></tr><tr><td>Reopen if</td><td>over 300,000 questions a month, or a contract forbids sending text to the vendor</td></tr></tbody></table>\n<h3>Leave with</h3><p>Compare options per useful unit of work at your real utilization, with dated prices. For a small product, the student-month is the unit and people are usually the larger cost.</p>"
    },
    {
      "id": "asd-infra-people-4",
      "title": "Versioning, provenance and the feature store",
      "minutes": 30,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 24, Versioning, Provenance, and Reproducibility",
          "url": "https://mlip-cmu.github.io/book/24-versioning-provenance-and-reproducibility.html"
        },
        {
          "label": "Hermann & Del Balso (Uber, 2017), Meet Michelangelo",
          "url": "https://www.uber.com/en-US/blog/michelangelo-machine-learning-platform/"
        },
        {
          "label": "Feast documentation, Point-in-time joins",
          "url": "https://docs.feast.dev/getting-started/concepts/point-in-time-joins"
        },
        {
          "label": "MLflow documentation, Model Registry",
          "url": "https://mlflow.org/docs/latest/ml/model-registry/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>One question as the test of the whole lesson: why was this student flagged on 3 March?</li><li>What to version (code, data, model, configuration) and how the versions point at each other.</li><li>As-of joins with two times: when something happened and when you knew it.</li><li>The assistant: model, prompt and index are one release.</li><li>What a feature store and a model registry do, and when tables are enough.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>Three words.</strong> <em>Versioning</em> gives every artifact an identity that never changes its content. <em>Provenance</em> records which artifacts produced which. <em>Reproducibility</em> asks whether the same inputs give the same output again. You need the first two always. The third is not always available, and then the output itself has to be kept.</p>\n<p><strong>The chain.</strong> A prediction points to a model version; the model version points to a code commit, an environment (image digest), a training data snapshot and its settings; the snapshot points to the raw data and the code that built it. Each arrow is a stored identifier, and one missing arrow breaks the chain. Overwriting <code>model.pkl</code> on the server breaks all of them at once.</p>\n<p>How to version data depends on how it changes. For an event log that only grows, an offset or a timestamp is enough. For a small table, copy it each night. For a large table with few changes, keep a history row per change. A table computed by deterministic code need not be stored if its inputs, code and environment are versioned. A trained model is stored as a full copy.</p>\n<p><strong>As-of joins need two times.</strong> A training row, or an explanation, for time $t$ may use only what was <em>known</em> at $t$. Each feature value therefore carries an event time (what it describes) and a created time (when it entered your table). Most descriptions mention only the first.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong> The flag ran on 3 March at 02:00. For one student the feature \"mean score, last 30 days\" has three rows (invented):</p><table><thead><tr><th>Row</th><th>Event time</th><th>Created</th><th>Value</th></tr></thead><tbody><tr><td>A</td><td>28 Feb</td><td>1 March 02:00</td><td>64</td></tr><tr><td>B</td><td>2 March</td><td>3 March 01:30</td><td>41</td></tr><tr><td>C</td><td>2 March</td><td>5 March 09:00</td><td>58 (a late exam was added)</td></tr></tbody></table><p>Let the model be $P(\\text{fail})=1/(1+e^{-z})$ with $z=3.2-0.07\\cdot\\text{score}$, flag above 0.5.</p><ul><li>Event time only: B and C both describe 2 March, and the newer correction wins, 58. Then $z=-0.86$ and the probability is 0.30: not flagged. Today's table says the flag never happened.</li><li>Event time and created time up to 3 March 02:00: row B, 41. Then $z=0.33$ and the probability is 0.58: flagged. This is what the system saw.</li></ul></div>\n<p>The same mistake in training data is a leak: the model learns from corrected values that it will not have at prediction time. A tool does not remove the need to think of this. The documentation of Feast, an open-source feature store, says that its point-in-time join limits only the event time by default, so a value backfilled later can be returned, and offers an option (<code>filter_by_created_timestamp</code>) to limit the created time too. In SQL the rule is two conditions and one ordering:</p>\n<pre>where event_time   &lt;= :t\n  and created_time &lt;= :t\norder by event_time desc, created_time desc\nlimit 1</pre>\n<p>It works only if corrections add rows. An update in place destroys the evidence.</p>\n<p><strong>Log the prediction, not only the way to recompute it.</strong> For each flag, store the run, the student key, the feature values as used, the score, the threshold, the model version and what was shown to the tutor. With 3,000 students a night this is a small table, and it answers the question without any join. The versions remain necessary for the second question: \"and why does the model weigh it like that?\"</p>\n<p><strong>The assistant is several artifacts released as one.</strong> An answer depends on the model identifier, the prompt, the document index (with its embedding model and splitting rule), the retrieval settings, and the tools and filters around them. If each can change alone, four parts with three recent versions each allow $3^4=81$ combinations, and nobody has evaluated 80 of them. Bundle them: a release file names one version of every part, the evaluation set runs on the bundle, and every logged answer carries the release identifier.</p>\n<ul><li><strong>Model identifiers.</strong> Read whether the name you call is a fixed version or an alias that moves to the newest one. Vendors differ, and one vendor can have both kinds. A fixed version will also be retired one day; see <a href=\"#/m/asd-deploy-monitor/learn/10\">Updating models</a>.</li><li><strong>The index.</strong> Never edit it in place. Build a new one, test it, switch, and keep the old one until you are sure. Query and documents must be embedded by the same model, so changing the embedding model means rebuilding the index.</li><li><strong>Replay is approximate.</strong> A hosted model may answer the same request differently. Store the answer and the identifiers of the retrieved passages. At about 22 kB per question (5,500 tokens at four characters), 60,000 questions are 1.3 GB a month: storage is no argument against it, privacy is. These logs contain student text and need a retention limit, treated in <a href=\"#/m/asd-infra-people/learn/8\">Privacy of student data</a>.</li></ul>\n<p><strong>Feature store and model registry.</strong> A feature store is one definition per feature with an owner, a history for training (offline store), a table of latest values for fast lookup (online store) and an as-of join. Uber's description of Michelangelo (2017) is the classic account: shared features with owner and description, Hive tables on one side and Cassandra on the other. For every trained model its registry keeps who trained it and when, the full configuration, references to training and test data, the distribution and importance of each feature, accuracy metrics, and the parameters. Copy that list even if you copy nothing else.</p>\n<p>You need the product when several teams share features, or when requests need fresh values within milliseconds. One nightly model and three analysts need a folder of tested feature functions, one history table with two time columns and one registry table.</p>\n<h3>Predict before you read</h3><ol><li>Your features are correct as of the event time, and offline accuracy is better than live accuracy. How would you test whether created times explain the gap?</li><li>A student asks for deletion. Which parts of the chain contain their data, and what happens to your ability to reproduce the model?</li><li>You improved the prompt and rebuilt the index on the same day, and complaints rise. What would you have needed?</li></ol>\n<h3>Running case</h3><p>A parent asks in May why their child was flagged on 3 March. The support page takes the student and the date and shows: flagged at 0.58 against a threshold of 0.50; mean score 41 as known at 02:00 that night; corrected to 58 on 5 March; model version 7, trained on data up to 31 January. A person can now say something true: the flag was right on what was known, and a late exam changed the picture two days later. How to word such an explanation is the subject of <a href=\"#/m/asd-infra-people/learn/5\">Explanations and human oversight</a>.</p>\n<h3>Equity-QR angle</h3><p>This is point-in-time data under another name: fundamentals with a fiscal period, a report date and later restatements have the same two clocks. The extra lesson here is the last mile. Research databases are often point-in-time, while the record of what the live model saw at the open is a log file that nobody can join. Store the vector of inputs with each production signal, and a disagreement between backtest and live run becomes a table comparison.</p>\n<h3>For the design document</h3><p>Write what each prediction stores, and what a release contains. Filled in (invented):</p>\n<table><thead><tr><th>System</th><th>Stored per output</th><th>Release</th></tr></thead><tbody><tr><td>At-risk flag</td><td>run 2026-03-03, student key, feature values, 0.58, threshold 0.50, <code>flag-7</code></td><td><code>flag-7</code>: commit, image digest, training snapshot to 31 January, settings, test metrics</td></tr><tr><td>Assistant</td><td>time, student key, question, passage ids, answer, <code>asst-14</code></td><td><code>asst-14</code>: model id, prompt 22, index 9 with its embedding model, top 6 passages, filter 3, evaluation result</td></tr></tbody></table><p>Test it before you need it: once a quarter, take a random old flag and answer the question from the records alone, against the clock.</p>\n<h3>Leave with</h3><p>Every output names its release, every release names its parts, and every feature value knows when it became known. Then an old decision is a lookup and not an investigation.</p>"
    },
    {
      "id": "asd-infra-people-5",
      "title": "Process, technical debt and teams",
      "minutes": 28,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 20, Data Science and Software Engineering Process Models",
          "url": "https://mlip-cmu.github.io/book/20-data-science-and-software-engineering-process-models.html"
        },
        {
          "label": "Kästner, ch. 21, Interdisciplinary Teams",
          "url": "https://mlip-cmu.github.io/book/21-interdisciplinary-teams.html"
        },
        {
          "label": "Kästner, ch. 22, Technical Debt",
          "url": "https://mlip-cmu.github.io/book/22-technical-debt.html"
        },
        {
          "label": "Sculley et al. (2015), Hidden Technical Debt in Machine Learning Systems",
          "url": "https://papers.nips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
        },
        {
          "label": "Fowler (2009), Technical Debt Quadrant",
          "url": "https://martinfowler.com/bliki/TechnicalDebtQuadrant.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Why model work and software work need different plans, and how to run them side by side.</li><li>Model first or system first.</li><li>Technical debt as a loan: principal, interest, and the week in which repaying pays.</li><li>The debts that machine learning adds, and what changes when AI writes the code.</li><li>Teams: links, ownership, and people who understand their neighbors.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>Two kinds of work.</strong> Building a results page can be split into tasks and estimated. Raising the recall of the flag from 0.7 to 0.8 cannot: nobody knows whether the data allow it. Most attempts end in nothing, and one gives half of the gain. If both are put on one plan with one deadline, the model part is always \"almost done\". Plan the model work by <em>time and stopping rule</em>: two weeks, compared with a simple baseline; if the gain is below what would change a decision, ship the baseline. The software work goes on meanwhile, against an interface that is agreed early (\"a score between 0 and 1, a reason, a date\") and served by the baseline from the first day.</p>\n<p><strong>Model first or system first.</strong> Starting with the model answers the riskiest question early, and often ends with a model that does not fit: too slow, no usable explanation, features that arrive too late. Starting with the system gives clear requirements, and may promise something no model can do. In between: write one page on the user, the decision, the cost of mistakes and the time limit, then explore the model, then plan the rest. For the at-risk flag the page would have asked first how many students the tutors can call. That number, not accuracy, sets the threshold.</p>\n<p>With a hosted language model the order shifts, because a first prototype takes an afternoon. The risk moves from \"can it be done\" to \"how would we know it is good enough\", so build the evaluation set where the model used to come.</p>\n<p><strong>Debt is a loan.</strong> A shortcut gives you time now and charges you later, each time you work around it. The metaphor is useful because it can be calculated.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong> Retraining by hand takes 0.75 day a week. Automating it takes 6 days, and the automatic version still needs 0.1 day a week. The saving is 0.65 day a week, so automation has paid for itself after $6/0.65\\approx9.2$ weeks. Over a course term of 30 weeks: 22.5 days by hand against $6+3=9$ days. If the flag is a four-week pilot, the manual way costs 3 days and is right.</p></div>\n<p>So taking on debt is reasonable for something that may be thrown away, and unreasonable for something that runs every night. The calculation leaves out the mistakes made by hand, which usually argue for earlier repayment. Martin Fowler sorts debt along two axes: deliberate or inadvertent, prudent or reckless. Deliberate and prudent debt has a note saying what was skipped, what it costs, who owns it and what event triggers repayment. Requirements and design debt is much harder to repay than untidy code: a missing test can be added on any day, while a flag that has already told sponsors who is \"weak\" cannot be taken back.</p>\n<p><strong>What machine learning adds.</strong> Sculley et al. (2015) describe the ones to look for:</p>\n<table><thead><tr><th>Debt</th><th>How it looks here</th><th>First repayment</th></tr></thead><tbody><tr><td>Changing anything changes everything</td><td>one new feature moves the weights of all others, so the threshold no longer flags the same number</td><td>rerun the full evaluation for every change, threshold included</td></tr><tr><td>Undeclared consumers</td><td>marketing reads the risk score from the shared table to choose who gets offers</td><td>access by request; a list of readers per table</td></tr><tr><td>Glue code</td><td>vendor calls spread over twenty files</td><td>one module of your own around the vendor</td></tr><tr><td>Dead experiment branches</td><td>10 on-off switches give $2^{10}=1{,}024$ configurations, a handful of them tested</td><td>an expiry date on each switch</td></tr><tr><td>Configuration</td><td>thresholds and prompts edited by hand in production</td><td>configuration in version control, reviewed like code</td></tr></tbody></table>\n<p>They also remark that a mature system may be at most 5% machine learning code and at least 95% glue code. Read it as an illustration, not a measurement.</p>\n<p><strong>When AI writes the code.</strong> Writing becomes cheap and understanding does not, so the bottleneck moves to review and to the parts nobody can explain. My suggestion, which is a judgment and not a finding from these sources: count code that no team member can explain as debt, even when its tests pass. Three habits keep it small. Ask for small changes. Have a person write or check the test that states the intention. Keep one short note per component that says what it does, what it assumes and how it fails, written so that its owner can defend it. The same tools also lower the principal of old debt, since a cleanup of a few days may now take a few hours, so recalculate old decisions.</p>\n<p><strong>Teams.</strong> Among $n$ people there are $n(n-1)/2$ pairs. Eight people have 28 links. Two teams of four in which one person from each talks to the other have $6+6+1=13$. The price is that whatever crosses the boundary goes through an interface, and interfaces around models are weak: \"returns a probability\" does not say on whom it was tested or how it drifts. Two consequences:</p><ul><li><strong>Cut along what someone can own.</strong> Conway's observation is that a system tends to take the shape of the teams that build it. A \"model team\" that hands files to an \"application team\" gets a seam where skew and misunderstanding live, and nobody owns the result. One owner per <em>decision</em> (the flag, the assistant), from data to effect, avoids it.</li><li><strong>Some qualities have no natural owner.</strong> Fairness, privacy, safety and cost arise from the whole. Unless a name is written next to each, each team assumes it is another's.</li></ul>\n<p>In a team of three nobody can be expert in everything. The usual picture is the T-shaped person: deep in one field, and able to ask good questions in the neighboring ones. The analyst does not need to know data protection law, but should notice when a question belongs to it. And small friendly teams agree too fast. Before a launch, let one person argue against it as an assigned role, and let the most senior speak last.</p>\n<h3>Predict before you read</h3><ol><li>The manual retraining also goes wrong once in ten times, and each error costs two days. When does automation pay now?</li><li>A colleague proposes splitting the assistant into a \"prompt team\" and a \"search team\". Which failures would fall between them?</li><li>Name one debt you took on this year. Was there a note, an owner, a trigger?</li></ol>\n<h3>Running case</h3><p>The provider has two people who build and one who knows the tutors. The flag began as a notebook in a pilot of one course: deliberate debt, with a note \"automate if we keep it after the first exam\". They kept it, and the note became a task. The undeclared consumer was found by accident, when a renamed column broke a marketing report. The report was not repaired; the access was removed, since the students had never been told of that use.</p>\n<h3>Equity-QR angle</h3><p>The handover from researcher to quant developer is this seam in its purest form: a signal is written twice and the two versions differ in a corner case nobody owns. A shared library for features removes most of it. What does not carry over is the freedom to ship a rough version, because in execution and risk an untested branch can lose more in minutes than the shortcut saved.</p>\n<h3>For the design document</h3><p>Add an owner for each decision and each cross-cutting quality, and a debt register. Filled in (invented):</p>\n<table><thead><tr><th>Debt</th><th>Cost now</th><th>Repay when</th><th>Owner</th></tr></thead><tbody><tr><td>Retraining by hand</td><td>0.75 day a week</td><td>flag kept after the first exam (principal: 6 days)</td><td>analyst</td></tr><tr><td>Only 40 test questions for the assistant</td><td>small regressions are invisible</td><td>before the next prompt change; target 200</td><td>engineer</td></tr><tr><td>No list of who reads the score table</td><td>unknown, and that is the problem</td><td>this month</td><td>engineer</td></tr></tbody></table><p>Owners: flag, analyst; assistant, engineer; fairness and student complaints, the tutor lead; monthly bill, engineer.</p>\n<h3>Leave with</h3><p>Give exploration a time limit and a baseline, write debts down with a price and a trigger, and put one name next to every decision the system makes.</p>"
    },
    {
      "id": "asd-infra-people-9",
      "title": "Explanations and human oversight",
      "minutes": 35,
      "links": [
        {
          "label": "Kästner, MLiP, ch. 25 (Explainability)",
          "url": "https://mlip-cmu.github.io/book/25-explainability.html"
        },
        {
          "label": "Kästner, MLiP, ch. 29 (Transparency and Accountability)",
          "url": "https://mlip-cmu.github.io/book/29-transparency-and-accountability.html"
        },
        {
          "label": "Vaccaro, Almaatouq & Malone (2024), When combinations of humans and AI are useful",
          "url": "https://arxiv.org/abs/2405.06087"
        },
        {
          "label": "Bansal et al. (2021), Does the Whole Exceed its Parts?",
          "url": "https://arxiv.org/abs/2006.14779"
        },
        {
          "label": "Rudin (2019), Stop Explaining Black Box Machine Learning Models",
          "url": "https://arxiv.org/abs/1811.10154"
        },
        {
          "label": "Buçinca et al. (2021), To Trust or to Think",
          "url": "https://arxiv.org/abs/2102.09692"
        },
        {
          "label": "Turpin et al. (2023), Language Models Don't Always Say What They Think",
          "url": "https://arxiv.org/abs/2305.04388"
        },
        {
          "label": "GDPR Article 22 (text)",
          "url": "https://gdpr-info.eu/art-22-gdpr/"
        },
        {
          "label": "EU AI Act, Article 14, human oversight (text)",
          "url": "https://artificialintelligenceact.eu/article/14/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Who needs an explanation and what they will do with it: developer, auditor, tutor, student, complaint handler.</li><li>Four forms on one student computed by hand: influences, counterfactuals, an anchor, similar cases.</li><li>How explanations mislead: wrong about the model, or right and persuasive.</li><li>The condition under which a person in the loop beats the model, with proof, and what experiments found.</li><li>Oversight and appeals that work.</li></ul><h3>Key ideas</h3><ul><li><strong>An explanation is a component with a job</strong>, so it has a test. For the tutor: wrong flags get dismissed and right ones do not.</li><li><strong>It explains the score, not the student.</strong> If one login removes the flag, the counterfactual has found a weak proxy.</li><li><strong>Team accuracy</strong> is $T=a\\,s_1+(1-a)(1-s_0)$, with $a$ the accuracy of the model and $s_1,s_0$ the rates of following it when it is right and wrong. $T\\gt a$ exactly when overrides are right more often than wrong: $(1-s_0)/(1-s_1)\\gt a/(1-a)$.</li><li><strong>The better the model, the higher the bar</strong>: a ratio of 4 at 80% accuracy, 19 at 95%.</li><li><strong>More agreement is not better oversight.</strong> If explanations raise both rates equally, accuracy goes up and fewer errors are caught.</li></ul><h3>Predict before you read</h3><ol><li>The model is right 80% of the time and tutors alone 75%. Together they follow it in 85% of the cases where it is right and 80% where it is wrong. How accurate is the team?</li><li>Tutors agree with the flag more often since explanations were added. Name two explanations of that fact, one good and one bad, and the measurement that separates them.</li><li>Which single change of input would remove a student's flag at the lowest cost to her? Would you recommend it?</li></ol><h3>Running case</h3><p>A tutor sees the three inputs behind a flag, with dates, and a line saying what the model does not know. The student reads the same facts in plain words, with a button to correct them and a person who answers within three days. The team measures override rates on 60 past cases with known outcomes.</p><h3>Equity-QR angle</h3><p>A discretionary override of a systematic signal is the same problem: the override adds value only if it is right more often than the signal it replaces, and a stronger signal raises the bar. The difference is feedback. Overrides of trades are scored by the market within weeks, on many names, while a tutor's dismissals are scored once a year and partly hidden by the help itself. So here the reliance rates have to be measured on purpose.</p><h3>Leave with</h3><p>Ask what the reader will do with an explanation, then measure whether they do it better. A person in the loop is a classifier of the model's errors, with a hit rate and a false alarm rate you can estimate.</p>"
    },
    {
      "id": "asd-infra-people-6",
      "title": "Fairness: criteria, conflicts and the whole system",
      "minutes": 35,
      "links": [
        {
          "label": "Kästner, MLiP, ch. 26 (Fairness)",
          "url": "https://mlip-cmu.github.io/book/26-fairness.html"
        },
        {
          "label": "Barocas, Hardt & Narayanan, Fairness and Machine Learning, chapter on classification",
          "url": "https://fairmlbook.org/classification.html"
        },
        {
          "label": "Chouldechova (2017), Fair prediction with disparate impact",
          "url": "https://arxiv.org/abs/1703.00056"
        },
        {
          "label": "Kleinberg, Mullainathan & Raghavan (2016), Inherent Trade-Offs in the Fair Determination of Risk Scores",
          "url": "https://arxiv.org/abs/1609.05807"
        },
        {
          "label": "Hardt, Price & Srebro (2016), Equality of Opportunity in Supervised Learning",
          "url": "https://arxiv.org/abs/1610.02413"
        },
        {
          "label": "Corbett-Davies et al., The Measure and Mismeasure of Fairness",
          "url": "https://arxiv.org/abs/1808.00023"
        },
        {
          "label": "Ofqual (13 Aug 2020), Awarding GCSE, AS & A levels in summer 2020: interim report",
          "url": "https://www.gov.uk/government/publications/awarding-gcse-as-a-levels-in-summer-2020-interim-report"
        },
        {
          "label": "Ofqual (17 Aug 2020), Statement from Roger Taylor, Chair, Ofqual",
          "url": "https://www.gov.uk/government/news/statement-from-roger-taylor-chair-ofqual"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Harms before metrics: who is hurt by which error, and which groups to name in advance.</li><li>The exam grades of 2020 in England: a careful model with the wrong requirement.</li><li>Where differences between groups enter the data, and why dropping the attribute is not enough.</li><li>Independence, separation, sufficiency on one table; the proof that they conflict; error rates under a single threshold.</li><li>Error bars per group, the system around the model, and a worked set of checks for the flag.</li></ul><h3>Key ideas</h3><ul><li><strong>Three questions, not one.</strong> Same share flagged (independence), same error rates (separation), same meaning of a flag (sufficiency).</li><li><strong>The identity</strong> $\\mathrm{FPR}=\\frac{p}{1-p}\\cdot\\frac{1-\\mathrm{PPV}}{\\mathrm{PPV}}\\cdot\\mathrm{TPR}$: with different base rates $p$, equal precision and equal error rates cannot hold together unless no flag is wrong.</li><li><strong>A calibrated score with one cutoff gives unequal error rates.</strong> Equalizing recall by group in the example finds 154 failing students instead of 168, and takes calls from the group in greater need.</li><li><strong>Evidence is thin.</strong> Detecting a recall of 0.60 against 0.75 takes about 150 <em>failing</em> students per group.</li><li><strong>Measure at the end of the chain.</strong> An equal model with office-hours calls reaches 67.5% of failing daytime students and 37.5% of evening students.</li></ul><h3>Predict before you read</h3><ol><li>The same recall and the same false positive rate in two groups, one with 15% failing and one with 35%. In which group is a flag more often right?</li><li>In the 2020 grading case, which one design choice would you change first, and who would object?</li><li>The flag is offered to an employer who pays the fees. Which of your fairness decisions still stand?</li></ol><h3>Running case</h3><p>The flag offers a call from a tutor. The provider asks for calibration within each named group and one threshold set by capacity, and answers for the share of failing students actually reached. Groups with fewer than 20 failing students are reviewed by reading cases.</p><h3>Equity-QR angle</h3><p>The conflict is base-rate arithmetic, the same as hit rate against precision when one signal is applied to sectors with different frequencies of large moves. In a portfolio the errors have one owner and one unit, money. Here a false positive and a false negative fall on different people, so no loss function is given to you, and choosing it is the ethical decision.</p><h3>Leave with</h3><p>\"Fair\" needs an object: which decision, which error, which group. Choose the criterion from what the decision does to the person, report it with its interval, and look for the gap in the whole process.</p>"
    },
    {
      "id": "asd-infra-people-10",
      "title": "Safety and security of the whole system",
      "minutes": 30,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 27, Safety",
          "url": "https://mlip-cmu.github.io/book/27-safety.html"
        },
        {
          "label": "Kästner, ch. 28, Security and Privacy (threat modeling, secure design)",
          "url": "https://mlip-cmu.github.io/book/28-security-and-privacy.html"
        },
        {
          "label": "OWASP Top 10 for LLM Applications 2026 (read 27 December 2026)",
          "url": "https://genai.owasp.org/top-10-for-llm-applications-2026/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Reliability is not safety: a system can do exactly what was specified and still harm.</li><li>From harm backward: hazard, requirement, barrier, evidence.</li><li>Security requirements: who may read, who may change, who may stop the service.</li><li>Threat modeling with a data-flow diagram and six questions.</li><li>Defenses that hold when the model is fooled, and a current checklist for language-model applications.</li></ul>\n<p>This lesson is about protecting your own system. It says what to protect and how to check it, and describes no attack in usable detail.</p>\n<h3>Key ideas</h3>\n<p><strong>Reliability is not safety.</strong> <em>Reliability</em>: a component does what its specification says, most of the time. <em>Safety</em>: the whole system does not cause harm. Neither implies the other.</p><ul><li>Reliable and unsafe: the nightly flag runs 365 nights a year without an error and, as specified, sends \"you are at risk of failing\" to anxious students at 02:15.</li><li>Unreliable and safe: the assistant is wrong in 5% of its answers, but shows the source passage, cannot change a grade, and hands questions about wellbeing to a person.</li></ul>\n<p>So raising accuracy from 95% to 97% is not a safety argument by itself. The remaining mistakes still happen, and what follows them is decided outside the model. A model on its own is neither safe nor unsafe; what it is connected to makes the difference. Harm here includes stress, lost money and unfair treatment, not only injury.</p>\n<p><strong>Work from the harm backward.</strong> Name the harm, then the <em>hazard</em> (the state of the system in which that harm becomes possible), then a requirement that keeps the system out of that state, then the evidence that the requirement holds. The methods for finding hazards are in <a href=\"#/m/asd-deploy-monitor/learn/4\">Designing for mistakes</a>. Two examples:</p>\n<table><thead><tr><th>Harm</th><th>Hazard</th><th>Requirement</th><th>Evidence</th></tr></thead><tbody><tr><td>a student gives up after a flag</td><td>a raw score reaches the student without a person</td><td>only tutors see the score; the message is an offer of help</td><td>test that no student page or email contains it</td></tr><tr><td>a student in distress gets a study tip</td><td>such a message is answered like any question</td><td>show the contact of a person, stop the tutoring answer, alert staff</td><td>a fixed set of test messages, run at every release; misses reviewed with a counselor</td></tr></tbody></table>\n<p><strong>Security adds an opponent.</strong> Chance does not search for your weakest point; a person does. State the requirements in three classes. <em>Confidentiality</em>: a student sees only their own data. <em>Integrity</em>: only a tutor can change a grade, and only a reviewed release can change a prompt. <em>Availability</em>: one user cannot use up the service or the month's budget. In a system with a model each class also covers training data, prompts, indexes and logs. A feedback button that feeds retraining is a way to write to the model.</p>\n<p><strong>Threat modeling.</strong> Draw the data-flow diagram: people, processes, stores and the arrows between them. Then mark the <em>trust boundaries</em>, where data passes from someone you do not control to something you do. For the assistant:</p>\n<pre>student  --question-->  [ gateway --> prompt builder ]  --prompt-->  model vendor\n                              ^               ^\n   === boundary ===           |               |      === boundary ===\n                         student record    index  &lt;--  course files, uploads</pre>\n<p>The question crosses a boundary, and so do uploaded files and the text that comes back from the vendor. For each arrow and store ask the six questions of the STRIDE list:</p>\n<table><thead><tr><th>Question</th><th>At the assistant</th><th>Protection and its check</th></tr></thead><tbody><tr><td>Can someone pretend to be another? (spoofing)</td><td>the student number comes from the request</td><td>take it from the login session; test with two accounts</td></tr><tr><td>Can data be changed? (tampering)</td><td>an uploaded file enters the common index</td><td>uploads stay in the uploader's own space until reviewed</td></tr><tr><td>Can an action be denied later? (repudiation)</td><td>a tutor overrides a flag</td><td>log person, time, old and new value</td></tr><tr><td>Can something leak? (information disclosure)</td><td>full conversations in the error log</td><td>log identifiers; access list; scan the logs for names</td></tr><tr><td>Can it be exhausted? (denial of service)</td><td>a script asks all night</td><td>limits per student, spend alert</td></tr><tr><td>Can someone gain rights? (elevation of privilege)</td><td>the assistant's database account can read every student</td><td>see below</td></tr></tbody></table>\n<p><strong>Assume the model can be fooled.</strong> A language model reads instructions and data in the same channel, so text in a document can influence it. How that works and the layers against it are in <a href=\"#/m/asd-prompt-rag-agents/learn/2\">Defensive prompt engineering</a>. The question here is what follows if every such layer fails.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong> A filter stops 95% of hostile inputs, independently. Of 60 attempts 3 get through on average, and the chance that at least one does is $1-0.95^{60}=95\\%$. Someone who can try often gets through. A better filter changes how long it takes: at 99%, 60 attempts still succeed at least once with probability $1-0.99^{60}=45\\%$. Now the other side: if the assistant's database account can read 3,000 student records, one success exposes up to 3,000; if each request can read only the record of the logged-in student, it exposes one, their own.</p></div>\n<p>The filter lowers a frequency, the permission limits the damage. This is the principle of <em>least privilege</em>: each component gets only the rights its task needs, enforced by ordinary code outside the model. Three rules follow.</p><ul><li>The model proposes, code decides. A tool call is checked against the rights of the <em>user</em>, not those of the assistant.</li><li>Whatever leaves the model is untrusted input: escape it before it is shown as HTML, never paste it into a query or a command, and check links.</li><li>Do not combine, without a person in between, three abilities: reading private data, reading text written by strangers, and sending something out. Remove one of the three.</li></ul>\n<p><strong>A checklist: the OWASP Top 10 for LLM Applications.</strong> The 2026 edition (read 27 December 2026) lists prompt injection; sensitive information disclosure; excessive agency; supply chain; data and model poisoning; unbounded consumption; misinformation; hidden context exposure; vector and embedding weaknesses; improper output handling. Use it after your own diagram, to find what you forgot, and not in its place: a list does not know that your sponsors read a report. Two entries often surprise a small team. <em>Hidden context exposure</em>: assume that the system prompt can become known, so put no secret in it. <em>Vector and embedding weaknesses</em>: a shared index must filter by access rights in the search itself, not by asking the model to be discreet.</p>\n<p><strong>In what order, for a small team.</strong> Most of the protection is ordinary: two-factor login for staff, updates, secrets in a secret store, backups that have been restored once, access lists, one page that says who does what when something happens. Do these before anything specific to AI. Bring in a specialist before you handle payments or health data, or let the assistant act on its own. Asking somebody to try to break the system is useful once the requirements exist, and does not replace them.</p>\n<h3>Predict before you read</h3><ol><li>Give one change that makes the flag more reliable and less safe.</li><li>The assistant may now book tutoring sessions. Which arrows and which rights are new, and which requirement would you test first?</li><li>A student pastes a friend's essay. Which of the three classes of requirement is touched, and does the assistant need to do anything?</li></ol>\n<h3>Running case</h3><p>The provider's first diagram showed two surprises. The nightly job and the assistant used the same database account, so the assistant could write scores. And course files uploaded by teachers went straight into the common index. Both were fixed with ordinary means: a read-only account restricted to the current student, and a review step before indexing. No model was changed.</p>\n<h3>Equity-QR angle</h3><p>Pre-trade limits are least privilege: the model may propose any order, and a separate program with its own limits refuses those that are too large. Keep the same separation when a research agent gets tools. The new element is the reading: news, filings and forum posts are text written by strangers, and an agent that reads them and holds a brokerage or email key has the combination above.</p>\n<h3>For the design document</h3><p>Add the data-flow diagram with its boundaries, at most ten requirements, and a check for each. Filled in (invented):</p>\n<table><thead><tr><th>Requirement</th><th>Enforced by</th><th>Checked by</th></tr></thead><tbody><tr><td>The assistant reads only the logged-in student's record</td><td>a row rule in the database, not the prompt</td><td>automatic test with two accounts at each release</td></tr><tr><td>The assistant cannot change grades or scores</td><td>read-only account</td><td>a write attempt in the test must fail</td></tr><tr><td>No student sees a raw risk score</td><td>the field is absent from the student interface</td><td>test of the interface's response</td></tr><tr><td>One student cannot use more than USD 3 a month</td><td>gateway</td><td>alert; monthly list of the largest users</td></tr><tr><td>The assistant can be switched off in five minutes</td><td>a flag read by the gateway</td><td>practiced once a term</td></tr></tbody></table>\n<h3>Leave with</h3><p>Accuracy lowers how often things go wrong; permissions, barriers and people decide what happens then. Draw the arrows, mark the boundaries, and enforce every rule that matters outside the model.</p>"
    },
    {
      "id": "asd-infra-people-11",
      "title": "Privacy of student data",
      "minutes": 35,
      "links": [
        {
          "label": "Kästner, MLiP, ch. 28 (Security and Privacy), section on data privacy",
          "url": "https://mlip-cmu.github.io/book/28-security-and-privacy.html"
        },
        {
          "label": "Kästner, MLiP, ch. 19 (Testing and Experimenting in Production), telemetry privacy",
          "url": "https://mlip-cmu.github.io/book/19-testing-and-experimenting-in-production.html"
        },
        {
          "label": "Sweeney (2000), Simple Demographics Often Identify People Uniquely",
          "url": "https://dataprivacylab.org/projects/identifiability/paper1.pdf"
        },
        {
          "label": "Golle (2006), Revisiting the Uniqueness of Simple Demographics in the US Population",
          "url": "https://crypto.stanford.edu/~pgolle/papers/census.pdf"
        },
        {
          "label": "Narayanan & Shmatikov (2006), How To Break Anonymity of the Netflix Prize Dataset",
          "url": "https://arxiv.org/abs/cs/0610105"
        },
        {
          "label": "Shokri et al. (2017), Membership Inference Attacks Against Machine Learning Models",
          "url": "https://arxiv.org/abs/1610.05820"
        },
        {
          "label": "GDPR Article 17, right to erasure (text)",
          "url": "https://gdpr-info.eu/art-17-gdpr/"
        },
        {
          "label": "OpenAI, Data controls in the API platform",
          "url": "https://platform.openai.com/docs/guides/your-data"
        },
        {
          "label": "Anthropic, How long do you store my organization's data?",
          "url": "https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Privacy against security: purposes, inferences, children.</li><li>Why a table without names still identifies people: the uniqueness calculation, its weak assumption, behavior logs, leaking averages.</li><li>Minimization and retention as engineering decisions.</li><li>Deletion across nine kinds of copies, and whether a trained model is one of them.</li><li>What goes to a model vendor and what the vendor keeps; a worked inventory and retention table.</li></ul><h3>Key ideas</h3><ul><li><strong>Uniqueness.</strong> $P(\\text{unique})=(1-1/k)^{N-1}\\approx e^{-N/k}$ for $N$ people in $k$ equal cells. For 2,000 students with gender and district: 0.997 with the date of birth, 0.29 with the year, almost 0 with five age bands.</li><li><strong>The average misleads.</strong> With rare groups in the table, look at the smallest cell.</li><li><strong>Pseudonymous is not anonymous.</strong> A few approximate times of activity can single out a student.</li><li><strong>Deletion fails at the forgotten copy.</strong> Nine places at 98% each give 83%. Reduce the places and test with an artificial student.</li><li><strong>The vendor gets the task, not the student.</strong> Read its retention terms yourself, with a date, and switch storing off explicitly.</li></ul><h3>Predict before you read</h3><ol><li>A table of 2,000 students has gender, 20 districts and year of birth. How many rows would you guess are unique?</li><li>List every place where one student's data live in a product with a flag and a chat assistant. Compare with the worked table: which rows did you miss?</li><li>The class average was 64 for 12 students and is 62 after one left. What do you now know?</li></ol><h3>Running case</h3><p>The inventory of the provider has twelve rows, among them the vendor, the review sample and the spreadsheets that are forbidden. Live data are deleted within 3 days and everything, backups included, within 38. The at-risk flag is never sent to the assistant's vendor.</p><h3>Equity-QR angle</h3><p>You know point-in-time data, where nothing is ever overwritten because a backtest must see what was known then. Personal data ask for the opposite: history has to be removable, also from frozen training sets. The two are reconciled by keeping identifiers and queries instead of copies. What does transfer is lineage, since the record that tells you which signal used a restated figure also tells you which tables contain a person.</p><h3>Leave with</h3><p>Privacy is mostly decided by which data exist, how precise they are, and how many places hold them. Write that table before the first line of code, and test deletion as you would test a restore.</p>"
    },
    {
      "id": "asd-infra-people-7",
      "title": "Responsibility, documentation and regulation",
      "minutes": 32,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 23, Responsible Engineering",
          "url": "https://mlip-cmu.github.io/book/23-responsible-engineering.html"
        },
        {
          "label": "Kästner, ch. 29, Transparency and Accountability",
          "url": "https://mlip-cmu.github.io/book/29-transparency-and-accountability.html"
        },
        {
          "label": "Mitchell et al. (2019), Model Cards for Model Reporting",
          "url": "https://arxiv.org/abs/1810.03993"
        },
        {
          "label": "Gebru et al. (2018), Datasheets for Datasets",
          "url": "https://arxiv.org/abs/1803.09010"
        },
        {
          "label": "NIST AI Risk Management Framework",
          "url": "https://www.nist.gov/itl/ai-risk-management-framework"
        },
        {
          "label": "EU AI Act, Annex III (consolidated text, European Commission)",
          "url": "https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3"
        },
        {
          "label": "EU AI Act, Article 6, classification as high-risk",
          "url": "https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-6"
        },
        {
          "label": "EU AI Act, Article 113, dates of application",
          "url": "https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Who answers for a decision that \"the model\" made.</li><li>Transparency: people should know that a model is involved, and what they can do about it.</li><li>The model card, filled in, with honest error bars.</li><li>A framework to organize the work: NIST AI RMF.</li><li>Regulation: what the EU AI Act says about education, and from when.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>Responsibility stays with people.</strong> \"The algorithm decided\" hides a row of human decisions: to build the flag, which outcome to predict, which threshold, who sees the result, not to test it on evening students. Buying a part does not pass the responsibility on. Whoever puts a hosted model into a product answers to the students for the product, whatever the contract with the vendor says about money. Three questions make this practical, and each needs a name, not a department: who may decide to launch, who must act when something goes wrong, and who may switch it off?</p>\n<p>Law is the floor here. Some things are legal and still wrong: showing a sponsor the risk score of a student who was never told that it exists may be covered by the small print, and would end the trust in the service. And principles on a website change nothing until they appear as a step that can stop a launch.</p>\n<p><strong>Transparency in layers.</strong></p><ul><li><em>That</em> a model is used. People who find out later feel deceived, even when the system worked well.</li><li><em>What</em> it uses and what it is for, in two sentences.</li><li><em>How to object</em>: a person who can look at the case, correct the data and change the result. An appeal that reaches nobody with that power is decoration.</li></ul><p>Telling people which inputs matter can invite gaming. If the input is a cause of the outcome (practice done), gaming it is what you want. If it is a weak proxy (number of logins), the better remedy is another feature, not secrecy.</p>\n<p><strong>The model card.</strong> Mitchell et al. (2019) propose a short document per model: details, intended use and uses that are out of scope, factors (groups and conditions) that may change performance, metrics, evaluation data, training data, results broken down by factor, ethical considerations, caveats. A <em>datasheet</em> (Gebru et al., 2018) does the same for a dataset: why and how it was collected, from whom, with what consent, what it should not be used for. Both take an hour while you build and are guesswork two years later.</p>\n<p>The part most often written badly is the breakdown, because small groups give noisy numbers.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong> Of 40 evening students who failed, the flag had caught 32: recall 0.80. Of 140 day students who failed, 119: recall 0.85.</p><ul><li>Standard error for the evening group: $\\sqrt{0.8\\cdot0.2/40}=0.063$. The 95% interval (Wilson) is 0.65 to 0.90; for the day group 0.78 to 0.90.</li><li>Standard error of the difference: $\\sqrt{0.8\\cdot0.2/40+0.85\\cdot0.15/140}=0.070$. The gap of 0.05 is 0.7 standard errors; an approximate 95% interval is $-0.05\\pm0.137$.</li></ul><p>The card should say: \"No difference established. With 40 cases, the evening group could be up to 19 points worse or 9 points better.\" Do not write \"performs equally well for both groups\". That is a claim the data cannot carry.</p></div>\n<p>For a hosted language model you write a card for <em>your system</em>, since you did not train the model: its purpose, the release, your own test results, known failures, and a link to the vendor's documentation.</p>\n<p><strong>A framework.</strong> The NIST AI Risk Management Framework 1.0 (2023) is voluntary and has four functions: <em>govern</em> (who is responsible, which rules), <em>map</em> (context, people affected, what can go wrong), <em>measure</em> (tests and monitoring), <em>manage</em> (decide, act, respond). For a small team it serves as an index: almost every lesson of this module and the previous one belongs to a line of it, and an empty line shows what was forgotten. On 9 December 2026 NIST released a draft update under a new name, the Super Intelligence Risk Management Framework (SI RMF 2.0), open for comment until 8 February 2027. The four functions above are those of version 1.0, so look for the current state before you cite a section.</p>\n<p><strong>Regulation: the EU AI Act.</strong> The dates below come from the consolidated text (as at 27 July 2026) on the European Commission's AI Act site, read on 27 December 2026. They changed in July 2026, when an amending regulation postponed the high-risk obligations; older articles still give 2 August 2026 for them. This is orientation, not legal advice.</p>\n<table><thead><tr><th>What</th><th>Applies from</th><th>Why it may matter here</th></tr></thead><tbody><tr><td>Prohibited practices (Art. 5)</td><td>2 February 2025; some added points 2 December 2026</td><td>among others, inferring emotions in education institutions, except for medical or safety reasons</td></tr><tr><td>AI literacy (Art. 4)</td><td>2 February 2025, reworded in 2026</td><td>measures to support the knowledge of staff who use AI systems</td></tr><tr><td>Transparency (Art. 50)</td><td>2 August 2026</td><td>people must be told that they are talking to an AI system, unless it is obvious</td></tr><tr><td>High-risk systems of Annex III (Chapter III, Sections 1 to 3)</td><td><strong>2 December 2027</strong></td><td>education is on the list, see below</td></tr><tr><td>High-risk systems in products of Annex I</td><td>2 August 2028</td><td>not our case</td></tr></tbody></table>\n<p>Annex III, point 3 names four uses in \"educational and vocational training institutions\": deciding on access or admission; evaluating learning outcomes, also when they steer the learning process; assessing the level of education someone will get; detecting prohibited behavior in tests. Article 6(3) takes a listed system out of the high-risk class if it poses no significant risk, for example because it does a narrow procedural or a preparatory task. But a system that <em>profiles</em> natural persons is always high-risk, and a provider that claims the exception must document its reasoning first. An at-risk flag processes a person's behavior to predict how that person will do, which is why nobody should assume the exception. Whether a private course provider counts as such an institution, and whether a flag that only offers help \"evaluates learning outcomes\", are questions for a lawyer. Bring the facts: who sees the score, what follows from it, whether a person decides.</p>\n<p>If the class is high-risk, the obligations read like this module: risk management, data quality, documentation, logs (kept at least six months by whoever uses the system), human oversight by people with the competence and authority to overrule it, accuracy and security. Article 86 adds a right of affected persons to an explanation of certain decisions. Much of the preparation is good engineering in any case. Data protection law applies today, independently of these dates; see <a href=\"#/m/asd-infra-people/learn/8\">Privacy of student data</a>.</p>\n<h3>Predict before you read</h3><ol><li>Write the \"out of scope\" line for the at-risk flag. Who would be most tempted to use it in that way?</li><li>The flag is changed: instead of informing a tutor, it moves the student to an easier course automatically. Which answers in this lesson change?</li><li>How many failed evening students would you need for a standard error of 0.03 at a recall of 0.80?</li></ol>\n<h3>Running case</h3><p>An employer who pays for 40 students asks the provider for their risk scores. The card has the answer ready: out of scope, students were told that the score is used to offer help, and the owner of the flag decides. The provider offers attendance figures that the students have agreed to share. Without the card, the same request would have reached whoever was free that day, together with a friendly deadline.</p>\n<h3>Equity-QR angle</h3><p>Model risk management in finance has the same tools: an inventory, independent validation, documented limits, change control. Two things differ. Validation asks whether a model is right for its purpose, while here the purpose itself is under review. And the people who bear the errors are not counterparties who chose the risk, but students who may not know about it.</p>\n<h3>For the design document</h3><p>Finish it with one page per model. Filled in for the flag (invented):</p>\n<table><thead><tr><th>Field</th><th>Entry</th></tr></thead><tbody><tr><td>Purpose</td><td>help tutors choose whom to call each week</td></tr><tr><td>Out of scope</td><td>grades, admission, prices, reports to sponsors or parents, any message sent without a person</td></tr><tr><td>Data</td><td>logins, practice, mock exams; two past terms; no health data</td></tr><tr><td>Results</td><td>recall 0.80 (0.65 to 0.90) evening, 0.85 (0.78 to 0.90) day; difference not established</td></tr><tr><td>Known failures</td><td>students who study offline look inactive; first two weeks of a course</td></tr><tr><td>People told</td><td>notice at enrollment and on the profile page; objection to the tutor lead, answered in five working days</td></tr><tr><td>Names</td><td>launch: director; incidents and off switch: engineer; objections: tutor lead</td></tr><tr><td>Legal status</td><td>class under the EU AI Act: open, question sent to counsel; review by 1 June 2027</td></tr><tr><td>Next review</td><td>after each exam, or when purpose or audience changes</td></tr></tbody></table>\n<h3>Leave with</h3><p>Write down, while you build, what the system is for, what it is not for, how well it works and for whom, and who answers. That page serves the user, the successor and the regulator, and dates in regulation are looked up, not remembered.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Retries, with persistent failures",
      "formula": "P(\\text{run fails})=1-(1-s)^k,\\qquad s=\\pi+(1-\\pi)\\,t^{\\,r+1}",
      "note": "$k$ steps, $r$ retries, persistent share $\\pi$, transient failure $t$. Seven steps at 5%: 30% without retry, 1.7% with one if failures are independent. If 1 of the 5 points is persistent: 7.9%, and never below 6.8%."
    },
    {
      "term": "Idempotent step",
      "note": "Running it twice for the same logical date leaves the same state as once. Replace a partition, never append; take the date as a parameter, never now(); give outside actions (emails) a key. Only such a step may be retried or backfilled."
    },
    {
      "term": "Little's law",
      "formula": "L=\\lambda W",
      "note": "Average number inside = arrival rate × average time inside. One question a second with answers of 12 seconds: 12 in progress. No distributional assumption."
    },
    {
      "term": "Waiting near full load",
      "formula": "W=\\frac{S}{1-\\rho}",
      "note": "One server, random arrivals, exponential service. Twice S at 50% load, ten times at 90%. With 12 answers in progress on average, 13 slots give a mean wait of 8.5 s, 15 slots 1.3 s."
    },
    {
      "term": "Token bucket",
      "formula": "\\text{passed in }t\\le b+rt,\\qquad \\text{full bucket lasts }\\frac{b}{p-r}",
      "note": "b = burst, r = refill rate, p > r = demand. Use one shared bucket and one per student."
    },
    {
      "term": "Fan-out",
      "formula": "P(\\text{page slow})=1-(1-q)^n",
      "note": "q = 1% and n = 100: 63% (Dean and Barroso). Five services: 4.9%."
    },
    {
      "term": "Break-even utilization",
      "formula": "u^*=\\frac{c_{\\text{own}}}{c_{\\text{rent}}}",
      "note": "Owning wins above u*. With USD 1.76 per owned GPU-hour (assumption): 38% against the list price of USD 4.59 read on 27 December 2026, 70% against USD 2.50. The threshold moves with the price; note the date."
    },
    {
      "term": "Cost of a question",
      "formula": "c=\\frac{n_{\\text{in}}p_{\\text{in}}+n_{\\text{cached}}p_{\\text{cached}}+n_{\\text{out}}p_{\\text{out}}}{10^6}",
      "note": "3,000 new, 2,000 cached, 500 output tokens at USD 2, 0.10, 10: USD 0.0112, or 0.22 per student with 20 questions a month (prices of 27 December 2026)."
    },
    {
      "term": "As-of join with two times",
      "formula": "\\text{event\\_time}\\le t\\ \\wedge\\ \\text{created\\_time}\\le t",
      "note": "Event time = what the value describes; created time = when you knew it. Latest event first, then latest created. Corrections must add rows. With event time only, later corrections leak in."
    },
    {
      "term": "Release and prediction record",
      "note": "A release names one version of every part: model id, prompt, index with its embedding model, retrieval settings, filters. A prediction stores the release, the inputs as used, the output, the threshold and what was shown."
    },
    {
      "term": "Payback of a technical debt",
      "formula": "t=\\frac{\\text{principal}}{\\text{interest saved per week}}",
      "note": "Six days to automate, 0.65 day saved a week: 9.2 weeks. Reasonable for a pilot, unreasonable for something that runs every night."
    },
    {
      "term": "Person in the loop",
      "formula": "T=a\\,s_1+(1-a)(1-s_0),\\qquad T>a\\iff\\frac{1-s_0}{1-s_1}>\\frac{a}{1-a}",
      "note": "$a$ = accuracy of the model, $s_1,s_0$ = rate of following it when right and when wrong. The bar is 4 at 80% accuracy and 19 at 95%."
    },
    {
      "term": "Overrides with unequal costs",
      "formula": "P(\\text{at risk}\\mid\\text{dismissed})<\\frac{c}{c+C}",
      "note": "c = needless call, C = missed student. With C = 5c a dismissal must be right in more than five of six cases. Accuracy can rise while the cost rises."
    },
    {
      "term": "Three group criteria",
      "formula": "\\hat Y\\perp A;\\qquad \\hat Y\\perp A\\mid Y;\\qquad Y\\perp A\\mid \\hat Y",
      "note": "Independence: same share flagged. Separation: same error rates (equalized odds). Sufficiency: a flag or score means the same in each group (predictive parity, calibration)."
    },
    {
      "term": "Chouldechova identity",
      "formula": "\\text{FPR}=\\frac{p}{1-p}\\cdot\\frac{1-\\text{PPV}}{\\text{PPV}}\\cdot\\text{TPR}",
      "note": "With different base rates p, equal precision and equal error rates cannot hold together unless no flag is wrong. Kleinberg et al. prove the version for scores."
    },
    {
      "term": "Error bar of a group's recall",
      "formula": "\\text{se}=\\sqrt{\\frac{\\hat r(1-\\hat r)}{n_+}}",
      "note": "$n_+$ = failing students in the group. Recall 0.80 on 40 cases: se 0.063, interval 0.65 to 0.90. Telling 0.60 from 0.75 takes about 150 failing students per group."
    },
    {
      "term": "Filter against permission",
      "formula": "P(\\text{some attempt passes})=1-(1-\\varepsilon)^n",
      "note": "A filter that stops 95% lets one of 60 attempts through with probability 95%, one that stops 99% with 45%. The filter lowers a frequency; least privilege limits the damage. The model proposes, code decides."
    },
    {
      "term": "Alone in a table",
      "formula": "P(\\text{unique})=\\Big(1-\\frac1k\\Big)^{N-1}\\approx e^{-N/k}",
      "note": "N people in k equal cells. With unequal cells the rare people are exposed first, so look at the smallest cell. Pseudonymous is not anonymous."
    },
    {
      "term": "Deletion",
      "formula": "0.98^9=0.83",
      "note": "Nine copies, each handled correctly in 98% of requests: one request in six leaves something behind. Finished only when backups expire: live data by day 3 plus 35 days of backups = day 38. Test with an artificial student."
    },
    {
      "term": "EU AI Act for education (text as at 27 July 2026)",
      "note": "Annex III point 3: admission, evaluating learning outcomes, assessing the level of education, detecting forbidden behavior in tests. High-risk obligations apply from 2 December 2027. The exception of Art. 6(3) never covers profiling. Transparency (Art. 50) applies from 2 August 2026. Not legal advice; look dates up."
    }
  ],
  "flashcards": [
    {
      "q": "What goes wrong when dependencies between steps are encoded as cron start times?",
      "a": "A late input does not stop the next step. It runs on a partial day, every job reports success, and tutors see students flagged as inactive because half of their activity is missing. Start a step when its input exists and has passed a check on row count and latest timestamp."
    },
    {
      "q": "Seven steps fail with 5% each. One retry brings 30% down to 1.7%. When is that wrong?",
      "a": "When some failures are persistent (a missing file, a changed column). If 1 of the 5 percentage points is persistent, one retry leaves 7.9% and no number of retries gets below 6.8%. Retry timeouts with a growing random pause; send persistent failures to a person at once."
    },
    {
      "q": "A colleague says \"orchestrator\". What do you ask?",
      "a": "Which one. A workflow tool (Airflow, Metaflow) orders steps: run B after A, retry, backfill. A container orchestrator (Kubernetes) places containers on machines and restarts them. A few models on one machine need the first at most, not the second."
    },
    {
      "q": "Demand is 60 questions a minute and the vendor allows 667. Which limit takes the assistant down in the exam month?",
      "a": "The monthly spend cap. In the worked example 60,000 questions cost USD 672 and the cap of USD 500 is reached on day 23. Compute every limit, including the bill, before choosing technology."
    },
    {
      "q": "Why is a server at 92% utilization slow although it is not full?",
      "a": "Arrivals are random, so some slots stand idle at times that never come back, and queues form at others. In the lesson's example 13 slots give a mean wait of 8.5 seconds and 15 slots 1.3 seconds."
    },
    {
      "q": "A student submits an exam and the results page does not show it. Nothing is broken. Why, and what is the repair?",
      "a": "The page read from a replica that is a little behind the leader. For a minute after a student writes, read that student's data from the leader. A replica is also no backup: a wrong delete is copied too."
    },
    {
      "q": "Name four things a container image does not pin.",
      "a": "The data and unset random seeds; the hardware and driver of the host; anything called over the network, above all a hosted model; and itself, if you refer to it by a movable tag instead of its digest."
    },
    {
      "q": "You computed a break-even of 38% for owning GPUs. Rental prices halve. What now?",
      "a": "The threshold doubles to about 77%, because it is the owned cost per available hour divided by the rental price. A purchase that looked right becomes wrong, and renting can be stopped any month while an owned server cannot. Date every such calculation."
    },
    {
      "q": "When does a small product gain from self-hosting its language model?",
      "a": "Rarely on cost: two rented GPUs around the clock cost about as much as 637,000 questions at USD 0.0112 (prices of 27 December 2026), more than ten times the provider's exam month. The usual argument is where the data may go."
    },
    {
      "q": "Your training join uses only values with event time before the prediction. Why can it still leak?",
      "a": "A value for 2 March may have been corrected on 5 March. With event time only, the correction is used for a prediction of 3 March that could not have known it. Require the created time to be before the prediction as well, and let corrections add rows."
    },
    {
      "q": "What must be stored so that you can say in May why a student was flagged on 3 March?",
      "a": "The run, the feature values as used, the score, the threshold, the model version and what the tutor saw. The model version must lead to the commit, the image digest, the training snapshot and the settings. Then the question is a lookup."
    },
    {
      "q": "What does a feature store give, and when is a folder of functions enough?",
      "a": "One definition per feature with an owner, a history for training, latest values for fast lookup, and an as-of join. You need the product when several teams share features or requests need fresh values in milliseconds. One nightly model needs tested functions and one history table with two time columns."
    },
    {
      "q": "When AI writes the code, what counts as debt?",
      "a": "Code that no team member can explain, even if its tests pass (the lesson's judgment, not a finding). Keep it small with small changes, a test of the intention that a person wrote or checked, and a short note per component: what it does, what it assumes, how it fails."
    },
    {
      "q": "Tutors follow the model in 85% of the cases where it is right and 80% where it is wrong. The model is right in 80%. How accurate is the team?",
      "a": "<p>$0.8\\cdot0.85+0.2\\cdot0.2=0.72$, worse than the model and worse than tutors alone at 0.75. Overrides are right in $0.04$ and wrong in $0.12$ of all cases. To beat the model they must be right more often than wrong.</p>"
    },
    {
      "q": "Agreement with the model rose after explanations were added. Is oversight better?",
      "a": "Not shown. If explanations raise acceptance equally for right and wrong advice, accuracy rises toward the model's and fewer model errors are caught. Report both rates: following when the model is right and when it is wrong."
    },
    {
      "q": "Base rates 0.2 and 0.4, both groups TPR 0.8 and FPR 0.1. What are the precisions, and what follows?",
      "a": "Group 1: 0.16/0.24 = 0.667. Group 2: 0.32/0.38 = 0.842. Equal error rates, but a flag means something different. By Chouldechova's identity no classifier with wrong flags can make both equal when base rates differ."
    },
    {
      "q": "Why did a careful model fail for the English exam grades of 2020?",
      "a": "It aimed at stable results per school and year, while the public judged individual grades. A student's grade was limited by the school's history; accuracy \"within one grade\" counted an A turned into a B as a success; and small entries kept the optimistic teachers' grades, which favored some kinds of schools. It was withdrawn on 17 August, four days after the results."
    },
    {
      "q": "Give a system that is reliable and unsafe, and one that is unreliable and safe.",
      "a": "The flag that runs every night without an error and mails \"you are at risk of failing\" to students at 02:15. The assistant that is wrong in 5% of its answers but shows its source, cannot change a grade, and hands questions about wellbeing to a person. Accuracy lowers how often things go wrong; permissions and people decide what happens then."
    },
    {
      "q": "Which three abilities should an assistant not combine without a person in between?",
      "a": "Reading private data, reading text written by strangers, and sending something out. Remove one of the three. And check every tool call against the rights of the user, not those of the assistant."
    },
    {
      "q": "Why is removing names not anonymization?",
      "a": "The combination of the remaining columns is often unique: for 2,000 students, gender, district and date of birth single out 99.7%, with year of birth 29%. Behavior logs identify even better; a few approximate activity times can be enough (Narayanan and Shmatikov on the Netflix data)."
    },
    {
      "q": "Recall is 0.80 for 40 failing evening students and 0.85 for 140 day students. What does the model card say?",
      "a": "No difference established. The interval for the gap is about −0.05 ± 0.14, so the evening group could be up to 19 points worse or 9 better. \"Performs equally well for both\" is a claim the data cannot carry."
    }
  ],
  "projects": [
    {
      "id": "asd-infra-people-p1",
      "title": "Fairness audit and model card for a synthetic early-warning model",
      "level": "core",
      "hours": "8–12",
      "goal": "AI writes the code; you explain every component and run the experiments. Build a synthetic population of students with two or three groups that differ in base rate of dropping out and in data quality (fewer logged sessions for one group), train an early-warning classifier, and audit it the way a responsible-AI review would: disaggregated metrics with intervals, the impossibility trade-off made visible, threshold policies compared under explicit costs of false positives and false negatives, and a model card.",
      "data": "Synthetic only: simulate students with a latent ability and engagement, groups with different base rates (for example 0.15, 0.25, 0.40) and different numbers of observed sessions. Optionally also run on the public UCI Student Performance dataset to see real messiness. Never use real student or employer data.",
      "steps": [
        "Write the generative model down first (what drives dropout, how features are observed, where group differences enter) and predict which fairness metrics will differ before training anything.",
        "Train a logistic regression and a gradient-boosted model. Report AUC, calibration curves and Brier score per group.",
        "At a single global threshold, compute flag rate, TPR, FPR and PPV per group with bootstrap 95% intervals. Check the Chouldechova identity numerically for each group.",
        "Compare three policies: one global threshold, group thresholds equalising TPR (equal opportunity), group thresholds equalising PPV. For each, report total expected cost under two cost settings: a supportive intervention (FP cost 1, FN cost 5) and a restrictive one (FP cost 5, FN cost 5).",
        "Reduce one group's sample to 200 students and show how wide the intervals become; state how many students with a positive label per group you would need to detect a 0.1 difference in TPR.",
        "Write a two-page model card: intended use, out-of-scope uses, who sees the score, disaggregated metrics with intervals (Wilson for small groups), wording that does not claim equality where the data only fail to show a difference, caveats, the correction path for students, and the names of who launches, who answers objections and who may switch the model off."
      ],
      "deliverables": [
        "A notebook or script with the simulation, models and audit tables, each component explained in your own words.",
        "A comparison table of the three threshold policies under both cost settings.",
        "The model card."
      ],
      "acceptance": [
        "The identity $\\text{FPR}=\\frac{p}{1-p}\\frac{1-\\text{PPV}}{\\text{PPV}}\\text{TPR}$ holds per group to rounding error.",
        "Every subgroup metric has an interval, and differences smaller than the intervals are not claimed as findings.",
        "The recommended policy changes (or explicitly does not change) between the supportive and restrictive cost settings, with the reason stated.",
        "The model card lists at least two out-of-scope uses and names who may and may not see the score."
      ],
      "extensions": [
        "Add label bias: the observed dropout label is missing more often for one group. Show what this does to measured versus true fairness metrics.",
        "Train with a differential-privacy mechanism (or add noise to aggregates) and measure which group loses the most accuracy."
      ]
    },
    {
      "id": "asd-infra-people-p2",
      "title": "A laptop-size ML platform: DAG, feature store with as-of joins, model registry",
      "level": "stretch",
      "hours": "12–18",
      "goal": "AI writes the code; you explain each component and run the failure experiments. Assemble a small platform from open-source parts for the running case: a workflow tool runs a nightly DAG, a feature store serves student features offline (as-of joins for training) and online (latest values for scoring), and a model registry tracks versions with stage transitions. A provider of the size used in the lessons would not need all of this; building it once shows what each part is for. Then inject the classic failures (late upstream data, a non-idempotent step, a leaky join, two code paths for one feature) and show which platform component catches each.",
      "data": "Synthetic event logs for 10,000 simulated students (sessions, attempts, mock exams) generated by a script with fixed seeds. Tools: any of Airflow, Prefect or Metaflow; Feast with local providers; MLflow tracking and registry. All free and local.",
      "steps": [
        "Generate event data with an event time and a created time (2% of values are corrected some days later by an added row) and a dropout label that becomes known 30 days after the prediction date.",
        "Define 6–10 features once in the feature store; materialise them offline and online. Build three training sets: a naive latest-value join, an as-of join on event time only, and an as-of join on event and created time. Compare offline AUC and explain each gap. In Feast the created-time condition is an option that is off by default.",
        "Write the DAG: ingest, validate freshness, compute features, train weekly, evaluate against the registered production model, register and promote only if better, publish scores. Make every step idempotent per logical date.",
        "Failure drills: delay ingest by a day; make one step append instead of overwrite and run a retry; implement one feature twice (SQL and Python) with a subtle difference in window boundaries and measure training-serving skew.",
        "Record for each drill: did the system fail loudly, fail silently, or recover, and which component made the difference."
      ],
      "deliverables": [
        "The running platform with a README explaining each component and why it was chosen.",
        "A drill table: failure, observed behaviour, detecting component, fix.",
        "The AUC comparison of the three joins with an explanation, and one student for whom the three joins give three stories."
      ],
      "acceptance": [
        "The naive join shows an optimistic offline AUC relative to the full as-of join, the event-time-only join is shown to return at least one value that was not yet known, and the write-up explains both mechanisms.",
        "Re-running any DAG step for the same date leaves the outputs byte-identical (checked by hashes).",
        "A late ingest results in a stale-marked publish or a failed run, never in silently published scores built on partial data.",
        "Any served score can be traced to a registered model version and feature definitions, and the question \"why was this student flagged on that date?\" is answered from the records alone in under five minutes."
      ],
      "extensions": [
        "Add a student-deletion request, search every store, snapshot, log and backup for the identifier afterwards, and state the date after which nothing is left.",
        "Estimate monthly cloud cost of the same platform for 200,000 students with explicit unit-price assumptions."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The machinery of classic pipelines has settled: workflow tools, registries and as-of joins are ordinary products, and a small team can rent nearly all of it. The open questions moved to people and power. Experiments show that a person plus a model is on average worse than the better of the two, so human oversight, which the law asks for, has to be designed and measured. Assistants that read untrusted text and hold access rights cannot be made safe by filters, and work has turned to designs that hold when the model is fooled. Regulation has dates: the obligations for high-risk uses in education under the EU AI Act apply from 2 December 2027, after an amendment that entered the text in July 2026, and NIST has a draft successor to its framework out for comment until 8 February 2027.",
    "threads": [
      {
        "title": "When does a person in the loop help?",
        "why": "Vaccaro et al. combine 106 experiments: human-AI teams did on average worse than the better of the two alone, with losses in decisions and gains in creating content. Bansal et al. found that explanations raised acceptance of right and wrong advice alike; Buçinca et al. reduced overreliance by making people think first, at a price in how much they liked it. What a tutor's review step should look like is an experiment still to be run.",
        "refs": [
          {
            "label": "Vaccaro, Almaatouq & Malone (2024) — When combinations of humans and AI are useful: A systematic review and meta-analysis",
            "url": "https://arxiv.org/abs/2405.06087"
          },
          {
            "label": "Bansal et al. (CHI 2021) — Does the Whole Exceed its Parts? The Effect of AI Explanations on Complementary Team Performance",
            "url": "https://arxiv.org/abs/2006.14779"
          },
          {
            "label": "Buçinca, Malaya & Gajos (2021) — To Trust or to Think: Cognitive Forcing Functions Can Reduce Overreliance on AI in AI-assisted Decision-making",
            "url": "https://arxiv.org/abs/2102.09692"
          }
        ]
      },
      {
        "title": "Can a model's own explanation be trusted?",
        "why": "Turpin et al. shifted answers with a hidden bias and the written reasoning did not mention it. Chen et al. repeated the question for reasoning models: they revealed the hint they had used often in fewer than 20% of cases. Such text is useful to spot problems and is no evidence that there are none, which matters for any product that shows it to users as the reason.",
        "refs": [
          {
            "label": "Turpin, Michael, Perez & Bowman (NeurIPS 2023) — Language Models Don't Always Say What They Think: Unfaithful Explanations in Chain-of-Thought Prompting",
            "url": "https://arxiv.org/abs/2305.04388"
          },
          {
            "label": "Chen et al. (2025) — Reasoning Models Don't Always Say What They Think",
            "url": "https://arxiv.org/abs/2505.05410"
          }
        ]
      },
      {
        "title": "Security that holds when the model is fooled",
        "why": "Instructions and data share one channel, so prompt injection is limited by architecture and not solved by detection. Beurer-Kellner et al. collect design patterns that restrict what an agent can do after reading untrusted text. CaMeL separates control from data around the model and solves 77% of the tasks of a benchmark with provable security, against 84% without the defense. OWASP's 2026 list shows what is seen in practice.",
        "refs": [
          {
            "label": "Beurer-Kellner et al. (2025) — Design Patterns for Securing LLM Agents against Prompt Injections",
            "url": "https://arxiv.org/abs/2506.08837"
          },
          {
            "label": "Debenedetti et al. (2025) — Defeating Prompt Injections by Design",
            "url": "https://arxiv.org/abs/2503.18813"
          },
          {
            "label": "OWASP Top 10 for LLM Applications 2026",
            "url": "https://genai.owasp.org/top-10-for-llm-applications-2026/"
          }
        ]
      },
      {
        "title": "Fairness after the impossibility theorems",
        "why": "Since calibration and equal error rates cannot both hold under different base rates, the debate moved to which property fits which decision and whether parity constraints help the groups they target. Corbett-Davies et al. argue for thresholds chosen by consequences; others keep error-rate parity as a minimum where a flag restricts someone. For small providers the harder problem is evidence: groups with forty failing students.",
        "refs": [
          {
            "label": "Kleinberg, Mullainathan & Raghavan (2016) — Inherent Trade-Offs in the Fair Determination of Risk Scores",
            "url": "https://arxiv.org/abs/1609.05807"
          },
          {
            "label": "Chouldechova (2017) — Fair prediction with disparate impact",
            "url": "https://arxiv.org/abs/1703.00056"
          },
          {
            "label": "Corbett-Davies, Gaebler, Nilforoshan, Shroff & Goel — The Measure and Mismeasure of Fairness",
            "url": "https://arxiv.org/abs/1808.00023"
          }
        ]
      },
      {
        "title": "What a trained model remembers about a person",
        "why": "Deletion from tables is an engineering problem; deletion from weights is an open one. Carlini et al. extracted verbatim training passages, some with personal data, from GPT-2, and larger models were more vulnerable. For a product the question is practical: which data may enter fine-tuning at all, and what can honestly be promised to a student who asks for deletion?",
        "refs": [
          {
            "label": "Carlini et al. (2020) — Extracting Training Data from Large Language Models",
            "url": "https://arxiv.org/abs/2012.07805"
          },
          {
            "label": "Narayanan & Shmatikov (2006) — How To Break Anonymity of the Netflix Prize Dataset",
            "url": "https://arxiv.org/abs/cs/0610105"
          }
        ]
      },
      {
        "title": "Rules with dates, and documents that stay true",
        "why": "The consolidated text of the EU AI Act (as at 27 July 2026) lists education in Annex III and lets the high-risk obligations apply from 2 December 2027. Model cards and datasheets, proposals of 2018 and 2019, resemble what such rules ask for. The open problem is keeping them true as models are retrained, which pushes documentation into the release process. NIST's draft update (SI RMF 2.0) may change the common vocabulary.",
        "refs": [
          {
            "label": "EU AI Act, Article 113 — Entry into force and application (European Commission, consolidated text)",
            "url": "https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113"
          },
          {
            "label": "EU AI Act, Annex III — High-risk uses (European Commission, consolidated text)",
            "url": "https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3"
          },
          {
            "label": "NIST — AI Risk Management Framework and draft SI RMF 2.0",
            "url": "https://www.nist.gov/itl/ai-risk-management-framework"
          },
          {
            "label": "Mitchell et al. (2019) — Model Cards for Model Reporting",
            "url": "https://arxiv.org/abs/1810.03993"
          },
          {
            "label": "Gebru et al. (2018) — Datasheets for Datasets",
            "url": "https://arxiv.org/abs/1803.09010"
          }
        ]
      },
      {
        "title": "Rent, own or call a hosted model",
        "why": "Wang and Casado (2021) argued that at large scale the cloud bill weighs on a software company's value; Hansson described a completed move to own hardware in 2023. For ML the threshold is set by utilization and by a rental price that moves: one cloud listed an H100 in an 8-GPU instance at USD 4.59 per hour on 27 December 2026. Hosted models add a third option in which the vendor keeps the hardware busy.",
        "refs": [
          {
            "label": "Wang & Casado (a16z, 2021) — The Cost of Cloud, a Trillion Dollar Paradox",
            "url": "https://a16z.com/the-cost-of-cloud-a-trillion-dollar-paradox/"
          },
          {
            "label": "Hansson (2023) — We have left the cloud",
            "url": "https://world.hey.com/dhh/we-have-left-the-cloud-251760fb"
          },
          {
            "label": "Lambda — GPU cloud pricing (read 27 December 2026)",
            "url": "https://lambda.com/pricing"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should a small team measure fairness for groups with a few dozen failing students, where intervals are wider than the differences of interest: pooling over terms, hierarchical models, or saying that the question cannot be answered yet?",
      "The law asks for human oversight, and experiments find that people often follow a wrong model. Which measurable property would show that an oversight step works?",
      "Is an at-risk flag at a private course provider an evaluation of learning outcomes under Annex III of the EU AI Act, given that profiling removes the exception of Article 6(3)?",
      "What can be promised to a person who asks for deletion when their messages were used for fine-tuning?",
      "How much usefulness does an assistant lose if its architecture guarantees that text from strangers can never trigger an action?"
    ],
    "brainstorm": [
      "Take the last model you shipped and write its out-of-scope line. Who would be most tempted to use it that way, and does anything in your system prevent it?",
      "Estimate the utilization of your research compute over the last quarter. At that utilization, which rental price would make you indifferent?",
      "Pick one signal from three months ago and answer from the records alone why it had that value. Which arrow in the chain was missing?",
      "Collect fifty discretionary overrides of a systematic signal. How often were they right, and how often would they have to be?",
      "For a model whose flags trigger an action on a person, decide which error you would equalize across groups and write one paragraph defending it against the other choice."
    ]
  }
});
