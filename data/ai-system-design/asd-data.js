LAB.module("ai-system-design", {
  "id": "asd-data",
  "order": 2,
  "title": "Data engineering, training data and feature engineering",
  "summary": "Chapters 3, 4 and 5 of Huyen's Designing Machine Learning Systems (DMLS): where data come from and how they are stored and passed on without losses and duplicates; what a sample can tell about a population; labels as measurements with a definition, a delay and an error; what a rare class changes and what it does not; feature operations; and leakage. The math is made explicit: the error of a self-selected sample, stratified and importance sampling, reservoirs, agreement and noisy labels, probabilities after resampling, the threshold that follows from costs, and what a leak is worth. The lessons use one invented running case, a course provider with an at-risk flag and a study assistant. The problems, questions and some cards keep an older setting, a professional-exam preparation platform (question bank, mock exams, delayed labels, a student feature store) with its own numbers. The equity-QR thread is look-ahead bias, survivorship and point-in-time data. Proofs and simulations are this site's additions to the book.",
  "sources": [
    {
      "label": "DMLS (Huyen 2022) ch.3, Data Engineering Fundamentals",
      "url": ""
    },
    {
      "label": "DMLS ch.4, Training Data",
      "url": ""
    },
    {
      "label": "DMLS ch.5, Feature Engineering",
      "url": ""
    },
    {
      "label": "DMLS book repository and chapter summaries",
      "url": "https://github.com/chiphuyen/dmls-book/blob/main/summary.md"
    },
    {
      "label": "Stanford CS329S (Winter 2022) syllabus: lecture notes and slides on data engineering, training data and feature engineering",
      "url": "https://stanford-cs329s.github.io/syllabus.html"
    },
    {
      "label": "Ratner et al. (VLDB 2017) — Snorkel: Rapid Training Data Creation with Weak Supervision",
      "url": "https://arxiv.org/abs/1711.10160"
    },
    {
      "label": "Kapoor & Narayanan (Patterns 2023) — Leakage and the reproducibility crisis in machine-learning-based science",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10499856/"
    },
    {
      "label": "van den Goorbergh et al. (JAMIA 2022) — The harm of class imbalance corrections for risk prediction models",
      "url": "https://academic.oup.com/jamia/article/29/9/1525/6605096"
    },
    {
      "label": "Feast documentation — Point-in-time joins",
      "url": "https://docs.feast.dev/getting-started/concepts/point-in-time-joins"
    },
    {
      "label": "Carriero et al. (2024) — The harms of class imbalance corrections for machine learning based prediction models",
      "url": "https://arxiv.org/abs/2404.19494"
    }
  ],
  "lessons": [
    {
      "id": "asd-data-1",
      "title": "Data sources, data formats and data models",
      "minutes": 28,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 3: Data Sources; Data Formats; Data Models",
          "url": "https://github.com/chiphuyen/dmls-book"
        },
        {
          "label": "Apache Parquet documentation, Encodings (dictionary, bit packing)",
          "url": "https://parquet.apache.org/docs/file-format/data-pages/encodings/"
        },
        {
          "label": "PostgreSQL documentation, JSON Types (json against jsonb, document design)",
          "url": "https://www.postgresql.org/docs/current/datatype-json.html"
        },
        {
          "label": "DuckDB documentation, File formats and performance",
          "url": "https://duckdb.org/docs/2.0/guides/performance/file_formats.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Four kinds of source, and what goes wrong with each.</li><li>Rows or columns: the same log in two layouts, with sizes and a scan worked out.</li><li>Text or binary, and the types that text files lose.</li><li>Relational tables and documents: where a fact is stored, and how often.</li><li>Who enforces the schema, the writer or each reader, and what language models change.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>Ask of each source who writes it.</strong></p>\n<table><thead><tr><th>Source at the provider</th><th>Written by</th><th>Typical fault</th></tr></thead><tbody><tr><td>Forum posts, questions to the assistant, profile forms</td><td>students</td><td>wrong format, wrong place, personal data where none belongs; check it on entry</td></tr><tr><td>Attempt log, page views, model outputs</td><td>your own software</td><td>well-formed and incomplete: an app version that forgets one event</td></tr><tr><td>Enrollment, payments, course calendar</td><td>staff, through an application</td><td>edited in place, so yesterday's value is gone</td></tr><tr><td>Question sets from a publisher</td><td>another company</td><td>definitions you did not choose, changed without notice</td></tr></tbody></table>\n<p>For each one, write down the key that joins it to a student, a question or a course. Most failed joins are decided here, long before any model.</p>\n<p><strong>Rows or columns.</strong> A file is a sequence of bytes, so a table has to be cut into pieces. A row layout (CSV, JSON lines, most application databases) stores one record after another. A column layout (Parquet, most analytical databases) stores all values of one column together, for a large block of rows at a time. Appending a new answer touches one place in a row file. In a column file it would touch as many places as there are columns, so column files are written in batches. Reading three columns out of ten is the opposite case: the column file skips the rest, while the row file has to be read through.</p>\n<p>There is a second effect. Neighbors in a column resemble each other, and that compresses well. Parquet can replace repeated values by numbers into a small dictionary and pack those numbers into as few bits as they need.</p>\n<div class=\"ex\"><p><strong>Hand calculation: the attempt log.</strong> 3,000 students answer 40 questions a day for 300 days: $3{,}000\\cdot40\\cdot300=36$ million rows. A row has ten columns (event id, time, student, question, course, option chosen, correct, seconds, device, app version). As text it takes about 88 bytes. The job: each student's correct answers in the last 30 days, set against the difficulty of each question, so three columns (student, question, correct) and a tenth of the days.</p>\n<ul><li><strong>CSV, one file.</strong> No way to skip anything: $36\\cdot10^6\\cdot88\\approx3.2$ GB are read.</li><li><strong>Columns, one folder per day.</strong> $3.6$ million rows matter. How many bits does a value need? One of 3,000 students: $\\log_2 3{,}000=11.6$. One of 12,000 questions: $13.6$. Correct or not: $1$. Together $26.2$ bits, or $3.3$ bytes. So $3.6\\cdot10^6\\cdot3.3\\approx12$ MB.</li></ul>\n<p>The ratio is about 270. A factor of 10 comes from the folders and the rest, about 27, from the columns.</p></div>\n<p>We checked the estimate on one million synthetic rows (Parquet with zstd compression, read with pandas). Bytes per row: JSON lines 210, CSV 88, Parquet 26. The three columns took 2.9 bytes together, a little less than estimated because popular questions repeat. Reading them took 0.015 seconds, against 0.7 for the CSV.</p>\n<p>The measurement also showed something that the estimate would have missed. Of the 26 bytes per row, 17 belong to the event id, 32 random hexadecimal characters. Random values cannot be compressed: 16 bytes of chance stay 16 bytes. Keep the id in the raw log, where it removes duplicates, and leave it out of the research table.</p>\n<p>And the honest conclusion for this size: 3 GB fits on any laptop, and nobody needs a cluster. The column file pays because each question is answered in a fraction of a second instead of half a minute, and because of the next point.</p>\n<p><strong>Text files lose the types.</strong> In a CSV everything is a string, and every reader guesses. App version 7.10 is read as the number 7.1 and merges with the version of that name. Course code 0012 becomes 12 and no longer joins. An empty field may mean unknown, not asked, or zero. A Parquet file carries the type of each column, and an empty value is distinct from 0. JSON distinguishes text, numbers and null, repeats every field name in every record (hence 210 bytes), and has no type for a date. It remains the usual language between services, because any program can write it and a new field breaks nobody at once.</p>\n<p><strong>Tables or documents.</strong> The relational model stores each fact once and joins when needed. The document model stores together what is read together. Take a practice question: stem, four or five options, an explanation, a picture, tags.</p>\n<ul><li>As a <em>document</em>, the page needs one read, and a question with five options needs no change of design. If the course title is copied into each of its 300 questions, renaming the course means 300 edits, and one forgotten edit makes the data contradict themselves.</li><li>As <em>tables</em> (question, option, course), the title exists once. Loading a question joins three tables, which at this size nobody notices.</li><li>Questions that cross many documents, such as \"which students failed topic 4 in two courses?\", are natural for tables and awkward for documents.</li></ul>\n<p>You rarely have to choose a product for this. PostgreSQL stores JSON documents in a column (<code>jsonb</code>), checks that they are valid and can index them. Its manual advises keeping such documents small, since an update locks the whole row. A workable rule: columns for everything you join, filter or count; one JSON column for the part whose shape varies.</p>\n<p><strong>The schema exists in any case.</strong> With schema on write, the store rejects a row that does not fit. With schema on read, everything is accepted, and the program that reads it decides what it means. The second is quick to start and suits raw data from others. Its cost is that five scripts contain five versions of \"how to read the field <code>duration</code>\", and that a change of format is discovered by the last of them. A good compromise has two layers: keep the raw delivery unchanged, and let one tested program turn it into typed tables. Everybody reads the tables. If the program was wrong, correct it and run it again, since the raw data are still there. The checks at that gate are the subject of <a href=\"#/m/asd-deploy-monitor/learn/5\">Data quality</a>.</p>\n<p><strong>What language models changed.</strong> The book treats free text as something to store now and structure later. The later step has become cheap: a model reads 5,000 forum posts and returns topic, urgency and course as JSON. Three rules follow from the two layers. Keep the original text. Store the model identifier and prompt version next to each extracted value, because it is a measurement by an instrument that will be replaced. And validate the returned JSON like input from a stranger: a well-formed answer can still name a course that does not exist.</p>\n<h3>Predict before you read</h3><ol><li>The log gets 40 more columns that nobody uses in this job. What happens to the bytes read in each layout?</li><li>The rows are sorted by student instead of time. Which column shrinks, and which grows?</li><li>A tutor opens one student's page and wants the last 50 answers. Why are both layouts poor, and what is good at it?</li></ol>\n<h3>Running case</h3><p>The provider keeps enrollment, courses, questions and the live state of the app in one PostgreSQL database. The attempt log and the assistant's conversations are written there as they happen and copied each night into Parquet files, one folder per day, which are never edited. The at-risk features and all research read the files. The tutor's page reads the database, where an index on student and time finds 50 rows directly. How the copy is made without losses and duplicates is the subject of <a href=\"#/m/asd-data/learn/1\">storage engines, ETL and dataflow</a>.</p>\n<h3>Equity-QR angle</h3><p>A price panel partitioned by date suits cross-sectional work and is poor for loading one ticker over twenty years; the choice of the partition key is the choice of the question you ask most. The lesson carries over directly. What differs is identity: a student keeps one number, while a ticker is reused and changes with mergers, so the identifier needs its own table with validity dates.</p>\n<h3>For the design document</h3><p>One line per source. Filled in (invented):</p>\n<table><thead><tr><th>Source</th><th>Writer and key</th><th>Raw form, kept for</th><th>Typed form</th></tr></thead><tbody><tr><td>Attempts</td><td>app; student, question, event id</td><td>JSON as sent, 13 months</td><td>Parquet by day, nine columns, without event id</td></tr><tr><td>Questions</td><td>teachers; question number</td><td>database row, old versions kept</td><td>table plus one JSON column for options</td></tr><tr><td>Conversations</td><td>student and assistant; conversation, message</td><td>text, 90 days</td><td>topic and course, with model and prompt version</td></tr></tbody></table>\n<h3>Leave with</h3><p>Choose the layout by the most frequent read, estimate its bytes before building anything, store each fact once, and keep the raw delivery so that every later table can be made again.</p>"
    },
    {
      "id": "asd-data-2",
      "title": "Storage engines, ETL, modes of dataflow, batch and stream",
      "minutes": 30,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 3: Data Storage Engines and Processing; Modes of Dataflow; Batch Processing Versus Stream Processing",
          "url": "https://github.com/chiphuyen/dmls-book"
        },
        {
          "label": "Apache Kafka documentation, Design: Message Delivery Semantics",
          "url": "https://kafka.apache.org/41/design/design/"
        },
        {
          "label": "Amazon SQS Developer Guide, At-least-once delivery",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html"
        },
        {
          "label": "PostgreSQL documentation, Transaction Isolation",
          "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
        },
        {
          "label": "PostgreSQL documentation, INSERT (ON CONFLICT)",
          "url": "https://www.postgresql.org/docs/current/sql-insert.html"
        },
        {
          "label": "Richardson, Pattern: Transactional outbox",
          "url": "https://microservices.io/patterns/data/transactional-outbox.html"
        },
        {
          "label": "Akidau et al. (VLDB 2015), The Dataflow Model",
          "url": "https://www.vldb.org/pvldb/vol8/p1792-Akidau.pdf"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Two jobs for a database: change one record safely, or summarize millions.</li><li>ETL and ELT: where the transformation happens and what is kept.</li><li>Three ways to pass data between programs: a database, a service call, an event log.</li><li>At-least-once delivery: where duplicates come from, how many, and the writes that survive them.</li><li>Batch or stream, and the two clocks of every event.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>Transactions.</strong> A transactional database (OLTP) handles many small reads and writes at once. It promises that a group of changes happens completely or not at all, that rules such as \"no enrollment without a student\" hold, that parallel users do not disturb each other, and that a confirmed change survives a crash (atomicity, consistency, isolation, durability). The third promise has degrees, and the default is often weaker than people think.</p>\n<div class=\"ex\"><p><strong>One credit, two answers.</strong> A student has 1 paid question left and clicks twice. Two requests run in parallel: each reads the balance (1), sees that it is positive, and writes 0. Two answers are given for one credit. Each request was a proper transaction. At PostgreSQL's default level, Read Committed, this can happen, because the decision was made on a value read earlier. Put condition and change into one statement:</p><pre>update accounts set credits = credits - 1\nwhere student_id = :s and credits &gt; 0</pre><p>The second request now waits for the first, checks the condition again on the changed row, and updates nothing. If no row was updated, refuse the question.</p></div>\n<p><strong>Analytics.</strong> \"Average practice time per course and week\" reads millions of rows and changes none (OLAP). It wants columns, as computed in <a href=\"#/m/asd-data/learn/0\">data sources, formats and models</a>, and run on the live database at noon it competes with the students. The border between the two kinds of system is getting blurred (Huyen gives several reasons), but for a small team the practical form is simple: one transactional database, a nightly copy in column files, and all research on the copy.</p>\n<p><strong>ETL and ELT.</strong> Extract, transform, load: clean the data, then store the result. Extract, load, transform: store the raw delivery first and derive the tables later. The second lets you correct a transformation later, and it fails when the store fills with files that no one can read. So load raw data unchanged and make the derived tables by code that can be run again. Personal data are the exception. They need a deletion date in the raw layer too.</p>\n<p><strong>Three ways to pass data on.</strong></p>\n<table><thead><tr><th>Way</th><th>Good for</th><th>Price</th></tr></thead><tbody><tr><td>Shared database: A writes, B reads</td><td>nightly jobs, few programs, one team</td><td>B depends on A's table design; heavy reads slow A down</td></tr><tr><td>Service call: B asks A and waits</td><td>an answer needed now (score this student, answer this question)</td><td>if A is down or slow, so is B</td></tr><tr><td>Event log: A appends, consumers read at their own pace</td><td>several consumers of the same events, replay after a mistake</td><td>one more system to run; answers come later; duplicates</td></tr></tbody></table>\n<p>In a log such as Kafka, events stay for a set time, and each consumer keeps its own position. Before installing one, note that a table to which rows are only appended, with an increasing number, does the same for a few consumers.</p>\n<p><strong>Why duplicates are normal.</strong> A program sends an event and gets no confirmation. Either the event was lost, or only the confirmation was. It cannot tell. Not repeating risks a loss, repeating risks a duplicate. A consumer has the same dilemma between doing the work and saving its position. Kafka delivers at least once by default. \"Exactly once\" is available from one Kafka topic to another; a write to a different system needs that system's cooperation. Amazon's standard queue warns of repeats too.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong> The log carries 120,000 practice events a day. The consumer adds up practice minutes per student and saves its position every 500 events.</p><ul><li><strong>A crash.</strong> It has processed 300 events since the last saved position. After the restart it processes them again: 300 events count twice.</li><li><strong>Lost confirmations.</strong> If 0.5% of sends are repeated for this reason, there are 600 duplicates a day.</li><li><strong>They do not spread evenly.</strong> For a student on a train, each confirmation is lost with probability 0.1. The app sends until it is confirmed, so each event arrives $1/(1-0.1)=1.11$ times on average. A student who practiced 55 minutes this week is recorded with 61. The rule \"flag below 60 minutes\" does not see this student.</li></ul></div>\n<p>Averaged over everybody the error is half a percent, and no dashboard shows it. For students with poor connections it is systematic.</p>\n<p><strong>Writes that survive repetition.</strong> An operation is idempotent if doing it twice leaves the same state as doing it once. Compare four designs for the consumer, with three events of 12, 8 and 15 minutes and a crash after the second one was processed but before the position was saved.</p>\n<table><thead><tr><th>Write</th><th>Total after replay</th><th>Comment</th></tr></thead><tbody><tr><td><code>minutes = minutes + e.minutes</code></td><td>$12+8+12+8+15=55$</td><td>wrong</td></tr><tr><td>insert the event with a unique <code>event_id</code>, on conflict do nothing; sum later</td><td>35</td><td>the default choice</td></tr><tr><td>add the minutes and save the position in one transaction of the same database</td><td>35</td><td>repairs the crash, not events that the app sent twice</td></tr><tr><td>recompute the whole day from the log and replace it</td><td>35, if the log itself has no duplicates</td><td>simple for nightly jobs; still count distinct ids</td></tr></tbody></table>\n<p>Three details decide whether it works.</p>\n<ul><li><strong>The id must be created where the event happens,</strong> in the app, before the first attempt to send. An id given on arrival makes each copy look new.</li><li><strong>\"Set to a value\" is idempotent and still depends on order.</strong> Suppose \"status = withdrawn\" was processed, and a late copy of the older \"status = active\" arrives. The student is active again. Store the version or event time with the value and ignore anything older.</li><li><strong>Effects outside the database</strong> need the key as well: an email, a payment, a paid call to a language model. If the database change and the message must happen together, write the message into a table in the same transaction and let a separate process send it (the outbox pattern). That process may also send twice, so the receiver still checks the id.</li></ul>\n<p>Language models add a new case. Run an extraction step twice and you may get two different results, and you pay twice. Store the output under a key made of the input's hash, the model identifier and the prompt version, and look there first. Then a rerun is cheap, and it changes a value only when the input, model or prompt has changed. How a whole nightly step is made repeatable is in <a href=\"#/m/asd-infra-people/learn/0\">Automating the pipeline</a>.</p>\n<p><strong>Batch or stream.</strong> A batch job processes what has accumulated; a stream job processes events as they come. Ask which decision becomes better through freshness. Tutors call once a day, so the flag runs nightly. The wrong answers of the present session matter now, for the choice of the next question, and the app can count them itself. Computing one feature by two programs, batch for training and stream for use, creates a new error: two definitions that slowly differ.</p>\n<p><strong>Two clocks.</strong> Event time is when something happened, processing time when you saw it. A student practices offline on Sunday evening and the phone sends the events on Monday morning. Counted by arrival, Sunday looks idle. Counted by event time, Sunday's total changes after you have used it. Streaming systems handle this with a watermark, an estimate of how far the events are complete (Akidau et al., 2015, stress that it is a heuristic). A nightly job can recompute the last three days each night. Store both times on each row, and build training data from what was known at the time. That rule is worked out in <a href=\"#/m/asd-infra-people/learn/3\">Versioning, provenance and the feature store</a>.</p>\n<h3>Predict before you read</h3><ol><li>You keep event ids for 7 days to recognize duplicates. A phone was switched off for 10 days. What happens?</li><li>Would saving the position before processing be better? What do you lose, and could you notice?</li></ol>\n<h3>Running case</h3><p>The app creates an id for each event and sends it to one small service, which appends it to a table with a unique constraint. At 01:00 a job writes yesterday's folder and rewrites the two before it. Features are computed from the folders. There is no Kafka and no stream processor; a consumer that reads a table by increasing number can later read a log by position.</p>\n<h3>Equity-QR angle</h3><p>An execution report that arrives twice after a reconnect is the same problem, and there the duplicate is a position you do not have. Financial message protocols carry sequence numbers and execution ids for this reason. The habit to bring over is reconciliation: compare your sum with an independent count each day. At the provider, the app can send its own daily total of events, and the job compares.</p>\n<h3>For the design document</h3><p>For each flow: way, key, guarantee, reconciliation. Filled in (invented):</p>\n<table><thead><tr><th>Flow</th><th>Way</th><th>Duplicates</th><th>Check</th></tr></thead><tbody><tr><td>App to attempt table</td><td>service call, repeated until confirmed</td><td>unique <code>event_id</code> from the app</td><td>app's own daily count against rows</td></tr><tr><td>Table to daily files</td><td>nightly job, last 3 days replaced</td><td>whole folder replaced</td><td>row count and distinct ids agree</td></tr><tr><td>Withdrawal to billing</td><td>outbox table, sender process</td><td>billing stores the message id</td><td>weekly list of withdrawn students still billed</td></tr></tbody></table>\n<h3>Leave with</h3><p>Expect every message twice. Give each event an id at its origin, make each write harmless when repeated, and compare totals with an independent source.</p>"
    },
    {
      "id": "asd-data-3",
      "title": "Sampling: from convenience samples to importance and reservoir sampling",
      "minutes": 50,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 4: Sampling (Nonprobability, Simple Random, Stratified, Weighted, Reservoir, Importance Sampling)",
          "url": "https://github.com/chiphuyen/dmls-book"
        },
        {
          "label": "Bradley et al. (2021), Unrepresentative Big Surveys Significantly Overestimate US Vaccine Uptake",
          "url": "https://arxiv.org/abs/2106.05818"
        },
        {
          "label": "Byrd & Lipton (ICML 2019), What is the Effect of Importance Weighting in Deep Learning?",
          "url": "https://arxiv.org/abs/1812.03372"
        },
        {
          "label": "Efraimidis (2015), Weighted Random Sampling over Data Streams",
          "url": "https://arxiv.org/abs/1012.0256"
        },
        {
          "label": "Vitter (1985), Random Sampling with a Reservoir",
          "url": "https://www.cs.umd.edu/~samir/498/vitter.pdf"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three questions about any dataset: population, unit, inclusion probability.</li><li>Nonprobability samples, and an exact formula for the error of any sample.</li><li>Simple random and stratified sampling: how much variance the strata save.</li><li>Weighted sampling against weights in the loss.</li><li>Importance sampling: unbiased, its variance, the best proposal, and three ways it fails.</li><li>Plain and weighted reservoirs, with proofs, and the simpler alternative.</li></ul><h3>Key ideas</h3><ul><li><strong>The unit decides whom a number describes.</strong> A random sample of answers describes active students. A flag is about students.</li><li><strong>Size does not cure selection.</strong> The error is $\\rho\\sqrt{(N-n)/n}\\,\\sigma$, with $\\rho$ the correlation between being in the sample and the value. In the worked example 1,080 volunteers locate the pass rate as well as 17 students drawn at random.</li><li><strong>Weights repair what you recorded.</strong> In the example, weighting by activity removes a third of the error. A small random sample of the missing group removes the rest.</li><li><strong>Strata save the variance between them,</strong> $\\frac1n\\sum_hW_h(\\mu_h-\\mu)^2$, and for small error rates that is little. The better reason to stratify is a reliable number for a small group.</li><li><strong>Oversampling a signal helps up to a point.</strong> Drawing 25% of a check from flagged items cuts the standard error from 0.85 to 0.62 points; drawing 90% raises it to 1.5.</li><li><strong>$n_{\\text{eff}}=(\\sum w)^2/\\sum w^2$ is a rule of thumb</strong> for weights unrelated to the values. In a designed sample it can be wrong in both size and direction.</li><li><strong>A reservoir makes every subset equally likely,</strong> a stronger claim than equal chances for each item. With keys $U^{1/w}$ it draws by weight, and inclusion is then not proportional to the weights.</li></ul><h3>Predict before you read</h3><ol><li>250,000 volunteers or 1,000 people drawn at random with full response: which survey do you trust, and what would the first one need to win?</li><li>Ten features have each moved by half a standard deviation since last year. You reweight last year's students to match. What share of the sample is left in effect?</li><li>A stream of 20 items, and you keep the first ten or the last ten by the toss of a coin. Each item has probability one half. What is wrong with this sample?</li></ol><h3>Running case</h3><p>The provider wants to know what share of its 3,000 students would pass today and has results of a voluntary mock exam. It also wants to know how many of 60,000 purchased practice questions have a wrong key, and a teacher has time for 400. The first problem is a sample nobody designed, the second is one you design.</p><h3>Equity-QR angle</h3><p>Funds that choose to report to a database, and to stop, are the volunteers of the mock exam: the selection depends on the return itself, and no weighting by size or style removes it. The audit idea travels well. If you check vendor data by hand, draw more from the records that two vendors disagree on, store the probabilities, and you get an unbiased error rate for the whole file. One difference: students can be invited at random next month. A fund that never reported cannot.</p><h3>Leave with</h3><p>Write next to every dataset who could have entered, in which unit and with what probability. If the probability is unknown, say so where the number is reported, and buy a small random sample before a larger convenient one.</p>"
    },
    {
      "id": "asd-data-4",
      "title": "Labeling: hand labels, natural labels and what to do without labels",
      "minutes": 65,
      "links": [
        {
          "label": "DMLS ch.4, §Labeling (Hand Labels, Natural Labels, Handling the Lack of Labels)",
          "url": ""
        },
        {
          "label": "Ratner et al. (NeurIPS 2016), Data Programming: Creating Large Training Sets, Quickly",
          "url": "https://arxiv.org/abs/1605.07723"
        },
        {
          "label": "Ratner et al. (VLDB 2017), Snorkel: Rapid Training Data Creation with Weak Supervision",
          "url": "https://arxiv.org/abs/1711.10160"
        },
        {
          "label": "Northcutt, Athalye & Mueller (NeurIPS 2021), Pervasive Label Errors in Test Sets",
          "url": "https://arxiv.org/abs/2103.14749"
        },
        {
          "label": "Lowell, Lipton & Wallace (2019), Practical Obstacles to Deploying Active Learning",
          "url": "https://arxiv.org/abs/1807.04801"
        },
        {
          "label": "Ktena et al. (2019), Addressing Delayed Feedback for Continuous Training",
          "url": "https://arxiv.org/abs/1907.06558"
        },
        {
          "label": "Gilardi, Alizadeh & Kubli (PNAS 2023), ChatGPT Outperforms Crowd-Workers for Text-Annotation Tasks",
          "url": "https://arxiv.org/abs/2303.15056"
        },
        {
          "label": "Baumann et al. (2025), Large Language Model Hacking",
          "url": "https://arxiv.org/abs/2509.08825"
        },
        {
          "label": "Angelopoulos et al. (2023), Prediction-Powered Inference",
          "url": "https://arxiv.org/abs/2301.09633"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>A label as a measurement: definition, delay, error, lineage.</li><li>What agreement between two raters says about accuracy, and what a majority vote buys.</li><li>What wrong labels do to a measured accuracy.</li><li>Natural labels: how to choose the window.</li><li>Weak supervision and active learning, with the conditions under which they fail.</li><li>Labeling by a language model, checked and corrected with a gold sample: a complete design.</li></ul><h3>Key ideas</h3><ul><li><strong>Agreement mixes accuracy with shared mistakes.</strong> Two raters agree with probability $ab+(1-a)(1-b)+2c$, where $c$ is the covariance of being right.</li><li><strong>Votes repair carelessness, not ambiguity.</strong> With a quarter of ambiguous cases, a majority of raters who are right 80% of the time never gets past 87.5%.</li><li><strong>Noisy test labels favor copying.</strong> The measured accuracy is $\\rho+(1-2\\rho)a+2c$. A model trained on the same labelers earns the $2c$.</li><li><strong>The window follows from the decision.</strong> A short one hides later events, a long one leaves the newest rows without a label.</li><li><strong>Accuracy can be estimated from agreements alone,</strong> if the rules are independent. Two near-copies turn the result upside down.</li><li><strong>A random gold sample removes the bias of any labeler:</strong> $\\frac1N\\sum f_i+\\frac1n\\sum_G(y_i-f_i)$. No assumption about the model is needed.</li></ul><h3>Predict before you read</h3><ol><li>Two tutors agree on 80% of messages. What is the highest accuracy each can have if they are equally good and their errors are not negatively related?</li><li>Test labels are wrong in 10% of cases. Can a model with 90% true accuracy score better than one with 92%?</li><li>A language model labels 40,000 messages and is right on 93%. It reports that 15.5% need a tutor. Is the truth close to that?</li></ol><h3>Running case</h3><p>The provider needs two labels. \"Stops studying within 21 days\" comes from the event log by itself, late and slightly wrong. \"This message needs a tutor\" has to be read by someone, and a language model reads 40,000 messages for a few dollars. The design decides how far it is trusted.</p><h3>Equity-QR angle</h3><p>A forward return is a natural label with a known delay and almost no labeling error, so equity work rarely trains the habit of asking how wrong the label is. It returns as soon as text is involved: tone, guidance, topic. There the errors of a language model are systematic across firms and can line up with size or sector, which a regression reads as a signal. The analogy breaks at repair. A tutor can settle what a message meant, while nobody can say afterwards what the \"true\" tone of a call was, so agreement between experts is the ceiling.</p><h3>Leave with</h3><p>Before you train, fill in the label sheet: definition, delay, error, lineage. Keep a random sample labeled by people, and let nothing else judge the model.</p>"
    },
    {
      "id": "asd-data-5",
      "title": "Class imbalance and data augmentation",
      "minutes": 60,
      "links": [
        {
          "label": "DMLS ch.4, §Class Imbalance; §Data Augmentation",
          "url": ""
        },
        {
          "label": "van den Goorbergh et al. (JAMIA 2022), The harm of class imbalance corrections for risk prediction models",
          "url": "https://arxiv.org/abs/2202.09101"
        },
        {
          "label": "Carriero et al. (2024), The harms of class imbalance corrections for machine learning based prediction models",
          "url": "https://arxiv.org/abs/2404.19494"
        },
        {
          "label": "Elor & Averbuch-Elor (2022), To SMOTE, or not to SMOTE?",
          "url": "https://arxiv.org/abs/2201.08528"
        },
        {
          "label": "Buda, Maki & Mazurowski (2018), A systematic study of the class imbalance problem in convolutional neural networks",
          "url": "https://arxiv.org/abs/1710.05381"
        },
        {
          "label": "McDermott et al. (NeurIPS 2024), A Closer Look at AUROC and AUPRC under Class Imbalance",
          "url": "https://arxiv.org/abs/2401.06091"
        },
        {
          "label": "Byrd & Lipton (2019), What is the Effect of Importance Weighting in Deep Learning?",
          "url": "https://arxiv.org/abs/1812.03372"
        },
        {
          "label": "Zhang et al. (ICLR 2018), mixup: Beyond Empirical Risk Minimization",
          "url": "https://arxiv.org/abs/1710.09412"
        },
        {
          "label": "imbalanced-learn, Common pitfalls and recommended practices",
          "url": "https://imbalanced-learn.org/stable/common_pitfalls.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three problems hidden in the word imbalance: few positives, a bad metric, unequal costs.</li><li>Metrics chosen by use; what ROC and precision-recall each weigh.</li><li>What resampling does to a probability, with proof, and the way back.</li><li>The threshold that follows from costs, with proof.</li><li>When resampling helps: published evidence and a trial of our own.</li><li>Augmentation as a claim about what does not matter.</li></ul><h3>Key ideas</h3><ul><li><strong>Resampling shifts every logit by the same constant.</strong> Keeping negatives at the relative rate $\\beta$ gives $\\operatorname{logit}p_s=\\operatorname{logit}p-\\log\\beta$. The order stays and the probabilities rise.</li><li><strong>Balance plus threshold 0.5 is the old model with the threshold at the prevalence.</strong> The jump in recall is a moved cut-off.</li><li><strong>Act if the expected gain exceeds the cost.</strong> A call for 8 that prevents one failure in four, at 200 each, pays from $p=0.16$, and not from $8/208$.</li><li><strong>The evidence is against balancing</strong> for logistic regression and strong tabular models. It helps weak learners and deep networks on images.</li><li><strong>Area under the precision-recall curve is not the measure for rare classes as such.</strong> It weighs the top of the list more, which is right if only the top is used.</li><li><strong>Copies are not data.</strong> Augmentation helps by the invariance it teaches, and hurts when the invariance is false.</li></ul><h3>Predict before you read</h3><ol><li>You balance a data set with 5% positives. Which true probability gets the score 0.5?</li><li>A call costs 8, a failure 200, and a call prevents one failure in four. From which risk on is a call worth making?</li><li>You add four paraphrases to each of 500 messages, and the rows from one message are correlated at 0.9. How many independent rows is that worth?</li></ol><h3>Running case</h3><p>Five percent of the provider's students fail. The flag is trained on all rows without weights, and the threshold comes from the price of a call and its effect. In our simulation this beat every resampled version, and a balanced model with its raw score compared to 0.16 was worse than calling nobody.</p><h3>Equity-QR angle</h3><p>Default, fraud and dividend-cut models have the same structure, and there too the number is multiplied by an amount of money, so an uncorrected balanced sample becomes a pricing error. The threshold rule is the familiar comparison of expected gain with trading cost. The analogy breaks at the effect: a trade earns the predicted return whether or not you predicted it, up to impact, while a call helps only some students, so the effect of acting must be estimated separately and enters the threshold.</p><h3>Leave with</h3><p>Predict probabilities on the data as they are, set the threshold from costs and capacity, and treat resampling as something that has to prove itself against this baseline.</p>"
    },
    {
      "id": "asd-data-6",
      "title": "Feature engineering operations",
      "minutes": 30,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 5: Learned Features Versus Engineered Features; Common Feature Engineering Operations",
          "url": "https://github.com/chiphuyen/dmls-book"
        },
        {
          "label": "Le Morvan et al. (NeurIPS 2021), What's a good imputation to predict with missing values?",
          "url": "https://arxiv.org/abs/2106.00311"
        },
        {
          "label": "Weinberger et al. (ICML 2009), Feature Hashing for Large Scale Multitask Learning",
          "url": "https://arxiv.org/abs/0902.2206"
        },
        {
          "label": "scikit-learn user guide, Feature hashing",
          "url": "https://scikit-learn.org/stable/modules/feature_extraction.html#feature-hashing"
        },
        {
          "label": "scikit-learn user guide, Preprocessing (scaling, infrequent categories, target encoder)",
          "url": "https://scikit-learn.org/stable/modules/preprocessing.html"
        },
        {
          "label": "Gorishniy et al. (NeurIPS 2022), On Embeddings for Numerical Features in Tabular Deep Learning",
          "url": "https://arxiv.org/abs/2203.05556"
        },
        {
          "label": "Claude documentation, Embeddings (models and dimensions of one provider; read 27 December 2026)",
          "url": "https://platform.claude.com/docs/en/build-with-claude/embeddings"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>A feature as a function with fitted numbers.</li><li>Missing values: three mechanisms, and what deletion, filling and an indicator do to the same table.</li><li>Scaling: which models care, and why.</li><li>Categories that keep changing: unknown bucket, target averages, hashing and its collisions.</li><li>Crossing features and embeddings, and what a language model can now do with raw text.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>A feature is a function plus the numbers fitted into it.</strong> The mean used to fill a gap, the standard deviation, the bucket limits, the list of known course codes, the average outcome per category: each was estimated from some rows. Those rows must be training rows, and the numbers belong to the model version, saved and loaded with it. What goes wrong if test rows take part in the fit is the subject of <a href=\"#/m/asd-data/learn/6\">data leakage</a>.</p>\n<p><strong>Why a value is missing.</strong> <em>Completely at random</em>: a server lost one row in a hundred. <em>At random given what you see</em>: the web version did not ask for the study goal, and you know who used the web. <em>Not at random</em>: whether it is missing depends on the missing value itself, even given everything else you recorded. The data cannot tell you whether you are in the second or the third case, because the evidence is the part you do not have. Ask how the field gets filled in.</p>\n<div class=\"ex\"><p><strong>Hand calculation.</strong> The sign-up form asks: \"Do you work full-time?\" In truth 300 of 1,000 students do, and 40% of them fail. Of the other 700, 15% fail. Working students skip the question more often: 50% of them, against 10% of the others. The value influences its own absence.</p>\n<table><thead><tr><th>Recorded</th><th>Students</th><th>Fail</th><th>Rate</th></tr></thead><tbody><tr><td>yes</td><td>150</td><td>60</td><td>40%</td></tr><tr><td>no</td><td>630</td><td>94.5</td><td>15%</td></tr><tr><td>missing</td><td>150 + 70 = 220</td><td>60 + 10.5 = 70.5</td><td>32%</td></tr></tbody></table>\n<ul><li><strong>Delete the rows.</strong> The failure rate drops from 22.5% to $154.5/780=19.8\\%$, the share of working students from 30% to 19%.</li><li><strong>Fill in the most frequent value, \"no\".</strong> The group \"no\" now has $165/850=19.4\\%$ failures instead of 15%. The 220 students with a risk of 32% are told 19%.</li><li><strong>Keep \"missing\" as its own value.</strong> The model learns 32% for them. That is right for the group, although nobody knows who works.</li></ul></div>\n<p>For <em>prediction</em>, the indicator is therefore a good default. Theory supports simple methods here: Le Morvan et al. (2021) show that for almost any way of filling in, a sufficiently flexible model trained afterwards is optimal with enough data, whatever the mechanism. In small samples and with linear models the filling still matters. Many boosted-tree programs accept missing values directly and learn on which side of a split they belong. For <em>estimation</em> (\"how many of our students work?\") none of this helps, and a careful filling model or a follow-up survey is needed.</p>\n<p>The indicator has one weakness. It learns the form, not the student. Make the question mandatory next term, and the group \"missing\" disappears together with its meaning. Also separate three things that look alike in a table: not asked, not answered, and not applicable yet (no quiz so far because the course has not had one). Never write 0 for them.</p>\n<p><strong>Scaling.</strong> It matters for models that add up or compare features: linear models with a penalty, nearest neighbors, neural networks. Take a penalized regression with practice time in hours and a coefficient of 0.3. In minutes the same model has the coefficient 0.005. The penalty on its square falls from 0.09 to 0.000025, a factor of 3,600. So the unit decides how much this feature is shrunk.</p>\n<p>Decision trees do not care. A split asks whether $x\\gt c$, and an increasing transformation changes $c$ but not which training rows go left. Huyen lists boosted trees among the models that suffer from unscaled features; for ordinary tree splits this is not so.</p>\n<ul><li><strong>Standardize</strong> (subtract the mean, divide by the standard deviation) as the default.</li><li><strong>Min-max</strong> depends on two extreme rows. One session of 1,440 minutes, a tab left open overnight, squeezes everyone below 60 minutes into the range 0 to 0.04.</li><li><strong>Logarithm</strong> for times, counts and amounts, where a doubling matters more than a difference.</li><li><strong>Buckets</strong> make a curve easy for a linear model and lose the order within a bucket.</li></ul>\n<p><strong>Categories.</strong> One column of zeros and ones per category works for 40 courses. Two problems appear with more. New values arrive: a code that the model has never seen needs a place, and that place needs training examples. So put rare categories into a bucket \"other\" during training and send new ones there. And small categories are noisy. Replacing a category by its average outcome is compact, but a tutor with two students who both failed gets 100%. Shrink it toward the overall mean: with $n$ students, observed rate $\\hat p$, overall rate $p_0$ and a constant $k$, use $(n\\hat p+kp_0)/(n+k)$. With $p_0=0.225$ and $k=10$ the two failures give $4.25/12=0.35$. The average contains the label, so compute it for each training row without that row's fold.</p>\n<p><strong>Hashing.</strong> A hash function sends any category, even a future one, to one of $m$ columns. Different categories can land in the same column. With $n$ categories spread evenly at random, a given category shares its column with at least one other with probability</p>\n$$1-\\Bigl(1-\\frac1m\\Bigr)^{n-1}\\approx1-e^{-n/m}.$$\n<div class=\"ex\"><p><strong>12,000 question numbers.</strong></p><table><thead><tr><th>Columns $m$</th><th>Questions that share a column</th></tr></thead><tbody><tr><td>$2^{14}=16{,}384$</td><td>52%</td></tr><tr><td>$2^{17}=131{,}072$</td><td>8.7%</td></tr><tr><td>$2^{20}\\approx1.05$ million</td><td>1.1%</td></tr></tbody></table><p>To share rarely you need about a hundred times as many columns as categories. To have <em>no</em> collision at all, even with probability one half, you need about $n^2/(2\\ln2)\\approx10^8$.</p></div>\n<p>What does a collision do? Question A was answered 900 times and is wrong in 20% of cases, question B 100 times and 60%. In one column both get $(180+60)/1{,}000=24\\%$. The frequent category hardly notices, and the rare one is badly wrong. An average test score hides this. Some implementations (scikit-learn's hasher, for example) multiply each category by a random sign, as Weinberger et al. (2009) proposed. That makes the errors cancel on average over many features. It does not separate A from B.</p>\n<p>The decision for the provider: 12,000 questions fit into an ordinary dictionary with an \"other\" entry, and the model stays readable. Hashing pays when the list is huge or unbounded, as with words or web addresses.</p>\n<p><strong>Crossing.</strong> A cross makes one feature from a combination: course and payment plan. A linear model needs it to learn that a plan matters in one course only. Trees and neural networks can find it themselves, given enough rows, and that is the limit for crosses too: 40 courses, 5 plans and 4 countries make 800 cells, and 3,000 students give 3.75 per cell. Cross two features for a reason you can state, and shrink as above.</p>\n<p><strong>Embeddings, and features from text.</strong> An embedding replaces a category or a text by a vector, so that similar things lie close together. It can be learned with the model (a vector per question) or come from a ready model. Numbers can be embedded too; Gorishniy et al. (2022) report clear gains for neural networks on tables.</p>\n<p>Text features used to be word counts. Two better ways exist now:</p>\n<ul><li><strong>A text embedding.</strong> The hosted models on the linked page return 1,024 numbers by default. With 3,000 students that is a wide input for a small table: penalize strongly or reduce it first.</li><li><strong>Named features from a language model.</strong> \"Does the student mention giving up? Ask for an extension?\" Five yes-or-no answers fit a small dataset, and a tutor can check them.</li></ul>\n<p>Start with the second. In both cases the outside model is part of your feature. Vectors from two model versions cannot be mixed, and a new version means computing the past again. For sensitive content, ask first whether you should read the messages at all: <a href=\"#/m/asd-infra-people/learn/8\">Privacy of student data</a>.</p>\n<h3>Predict before you read</h3><ol><li>In the table above, suppose both groups skip the question at the same rate of 22%. What failure rate would the \"missing\" group show?</li><li>You double the number of questions and the number of hash columns. What happens to the collision share?</li><li>A colleague standardizes with the mean of the current week, in training and in use. Which signal is lost, and when is that an advantage?</li></ol>\n<h3>Running case</h3><p>The flag uses a boosted tree on 25 features. Times are left unscaled; missing survey answers stay missing; the tutor enters as a shrunken average computed out of fold; question numbers do not enter at all, only each student's results relative to the difficulty of the question.</p>\n<h3>Equity-QR angle</h3><p>Ranking a signal within each date is a scaling with parameters fitted on that date alone, so it cannot look ahead, and it removes the market-wide level. The at-risk flag usually wants to keep the level: if the whole cohort falls behind before the exam, a rank within the week still flags the same number of students and says nothing about the cohort.</p>\n<h3>For the design document</h3><p>One line per feature with its fitted numbers. Filled in (invented):</p>\n<table><thead><tr><th>Feature</th><th>Missing means</th><th>Transformation</th><th>Fitted on training rows</th></tr></thead><tbody><tr><td>works full-time</td><td>not answered; kept as a value</td><td>three categories</td><td>list of categories</td></tr><tr><td>minutes, last 14 days</td><td>no app installed; indicator</td><td>none (tree)</td><td>nothing</td></tr><tr><td>tutor</td><td>not assigned; \"other\"</td><td>shrunken failure rate, out of fold</td><td>rate per tutor, $p_0$, $k=10$</td></tr><tr><td>mentions giving up</td><td>no message in 30 days; own value</td><td>yes or no by a language model</td><td>model id, prompt 4</td></tr></tbody></table>\n<h3>Leave with</h3><p>Ask why a value is missing before filling it, scale for the model you use, compute collisions before hashing, and store every fitted number with the model.</p>"
    },
    {
      "id": "asd-data-7",
      "title": "Data leakage and engineering good features",
      "minutes": 65,
      "links": [
        {
          "label": "DMLS ch.5, §Data Leakage (Common Causes, Detecting Data Leakage); §Engineering Good Features (Feature Importance, Feature Generalization)",
          "url": ""
        },
        {
          "label": "Kapoor & Narayanan (Patterns 2023), Leakage and the reproducibility crisis in machine-learning-based science",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10499856/"
        },
        {
          "label": "Kapoor & Narayanan, running list of affected fields",
          "url": "https://reproducible.cs.princeton.edu/"
        },
        {
          "label": "Ambroise & McLachlan (PNAS 2002), Selection bias in gene extraction",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC124442/"
        },
        {
          "label": "Rosenblatt et al. (Nature Communications 2024), Data leakage inflates prediction performance in connectome-based machine learning models",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10901797/"
        },
        {
          "label": "Barz & Denzler (2020), Do we train on test data? Purging CIFAR of near-duplicates",
          "url": "https://arxiv.org/abs/1902.00423"
        },
        {
          "label": "Paleka et al. (2025), Pitfalls in Evaluating Language Model Forecasters",
          "url": "https://arxiv.org/abs/2506.00723"
        },
        {
          "label": "He et al. (2025), Chronologically Consistent Large Language Models",
          "url": "https://arxiv.org/abs/2502.21206"
        },
        {
          "label": "Hooker, Mentch & Zhou (2021), Unrestricted Permutation Forces Extrapolation",
          "url": "https://arxiv.org/abs/1905.03151"
        },
        {
          "label": "scikit-learn, Common pitfalls and recommended practices",
          "url": "https://scikit-learn.org/stable/common_pitfalls.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three questions that cover all leaks: is the test set separate, was each value knowable, are the test cases like the future ones?</li><li>Documented cases, with the size of each kind of leak.</li><li>A selection leak on pure noise, by hand and simulated.</li><li>Groups, duplicates and time: which split for which use.</li><li>Leaks that came with language models.</li><li>Tests that find leaks, and what each cannot find.</li><li>Importance and generalization of features; a complete review of eight columns.</li></ul><h3>Key ideas</h3><ul><li><strong>Steps that use the label do the damage.</strong> Choosing 20 of 5,000 random features on all rows gave an AUC of 0.95. Scaling on all rows changed the third decimal.</li><li><strong>Weak signals gain most from leaks,</strong> so the danger is greatest where people look hardest.</li><li><strong>Split by the largest unit that will be new in production,</strong> and by time with a gap as long as the label's window.</li><li><strong>Some values are made by the outcome.</strong> They exist in time and still give the answer away. Only a person who knows the process finds them.</li><li><strong>Shuffle labels in the unit in which they are constant.</strong> Shuffling rows hides a group leak completely.</li><li><strong>Copies hide each other.</strong> With $k$ equal copies, the permutation importance of each is $1/k^2$ of the original in a linear model.</li></ul><h3>Predict before you read</h3><ol><li>You have 120 rows of noise and 5,000 candidate features, keep the best 20 and cross-validate. Which AUC do you expect?</li><li>Each student has 12 rows. Rows are split at random, and you shuffle the labels of the rows as a check. Will the check reveal the group leak?</li><li>A leaked column is present in three versions. What does the importance plot show?</li></ol><h3>Running case</h3><p>The first version of the at-risk flag reports an AUC of 0.93. The review takes eight columns and the split one by one and ends at 0.73, against 0.69 for a single column. Only then can the provider ask whether the model is worth its cost.</p><h3>Equity-QR angle</h3><p>The first two questions are the ones a backtest asks: no parameter fitted on the full sample, no restated number before its restatement. The third is less familiar. A stock is known both in training and in use, so recognizing it is no fault, while most students of the next term have never been seen, and a time split alone overstates the result. In the other direction, a backtest has one history that everybody has already looked at, and no fresh cohort arrives each term to settle the matter.</p><h3>Leave with</h3><p>For every column, complete the sentence \"at the time of the prediction this value was known, because ...\". For every split, say which unit is new in production. Automate the rest.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Error of any sample",
      "formula": "\\bar Y_{\\text{sample}}-\\bar Y=\\rho\\,\\sqrt{\\frac{N-n}{n}}\\;\\sigma",
      "note": "An identity. rho = correlation, over the population, between being in the sample and the value. For a random sample rho shrinks with N; for a self-selected one it need not. In the lesson 1,080 volunteers of 3,000 are worth 17 students drawn at random."
    },
    {
      "term": "Stratified sampling",
      "formula": "V_{\\text{prop}}=V_{\\text{random}}-\\frac1n\\sum_hW_h(\\mu_h-\\mu)^2,\\qquad n_h^{\\text{opt}}\\propto W_h\\sigma_h",
      "note": "W_h = population share of stratum h. The gain is small for yes-or-no outcomes with low rates. The better reason to stratify is a reliable number for a small group. Drawn at different rates, every total needs the W_h."
    },
    {
      "term": "Importance sampling",
      "formula": "\\mathbb E_P[f]=\\mathbb E_Q[wf],\\quad w=\\frac PQ,\\qquad \\operatorname{Var}\\hat\\mu=\\frac1n\\bigl(\\mathbb E_Q[w^2f^2]-\\mu^2\\bigr)",
      "note": "Unbiased if Q(x) > 0 wherever P(x)f(x) is not 0. Smallest variance for Q proportional to P|f|. Oversampling a signal therefore helps up to a point and then hurts."
    },
    {
      "term": "Self-normalized IS estimator",
      "formula": "\\hat\\mu=\\frac{\\sum_i w_i f(x_i)}{\\sum_i w_i},\\quad w_i=\\frac{P(x_i)}{Q(x_i)}",
      "note": "Works when P and Q are known only up to a constant. Bias of order 1/n. Its variance can be lower or higher than that of the plain estimator; it depends on how the weights relate to f."
    },
    {
      "term": "Effective sample size (Kish)",
      "formula": "n_{\\text{eff}}=\\frac{(\\sum_i w_i)^2}{\\sum_i w_i^2}=\\frac{n}{\\mathbb E_Q[w^2]}\\ \\text{(when } \\mathbb E_Q[w]=1)",
      "note": "Number of unweighted draws with the same variance, only if the weights are unrelated to the values. Report it for weights that repair a sample you did not design. In a designed sample it can be wrong in size and direction: 221 by the formula, 597 in fact, in the lesson's audit."
    },
    {
      "term": "Reservoir sampling",
      "formula": "\\Pr[\\text{reservoir}=S]=1\\Big/\\binom nk\\ \\text{ for every subset } S \\text{ of size } k",
      "note": "Draw i from {1..n} for item n; if i is at most k, replace slot i. Every subset is equally likely, which is stronger than Pr[item in reservoir] = k/n for each item. With keys U^(1/w), keeping the k largest, it draws successively by weight; inclusion is then not proportional to w."
    },
    {
      "term": "Agreement and measured accuracy",
      "formula": "P(\\text{agree})=ab+(1-a)(1-b)+2c,\\qquad m=\\rho+(1-2\\rho)\\,a+2c",
      "note": "a, b = chance that each rater is right; c = covariance of being right. Second form: a model tested on labels wrong with rate rho. With c = 0 a perfect model scores 1 - rho. A model that shares the labelers' mistakes earns the 2c."
    },
    {
      "term": "Cohen's kappa",
      "formula": "\\kappa=\\frac{p_o-p_e}{1-p_e}",
      "note": "Annotator agreement corrected for chance. p_e comes from the marginal label rates of the two annotators. 80% agreement on one day and 95% on another can both be kappa 0.47."
    },
    {
      "term": "Accuracies of rules from their agreements",
      "formula": "(2a_1-1)^2=\\frac{M_{12}M_{13}}{M_{23}},\\qquad \\operatorname{logit}\\Pr(y=+1\\mid\\lambda)=\\operatorname{logit}\\pi+\\sum_{j:\\lambda_j\\neq0}\\lambda_j\\log\\frac{a_j}{1-a_j}",
      "note": "M_ij = mean of lambda_i lambda_j. Needs independence given y, the same accuracy on both classes, and rules better than a coin. Two near-copies look nearly perfect, make a good rule look poor, and are counted twice in the vote."
    },
    {
      "term": "Correcting machine labels with a gold sample",
      "formula": "\\hat\\theta=\\frac1N\\sum_{i=1}^Nf_i+\\frac1n\\sum_{i\\in G}(y_i-f_i),\\qquad \\operatorname{Var}\\hat\\theta=\\Bigl(1-\\frac nN\\Bigr)\\frac{S_d^2}{n}",
      "note": "f = model labels for all N, y = human labels on a random sample G of n, S_d^2 = variance of y - f. Unbiased for the share of positives whatever the model does. Beats the gold sample alone if S_d^2 is below the variance of y."
    },
    {
      "term": "Probabilities after resampling",
      "formula": "p_s=\\frac{p}{p+\\beta(1-p)},\\quad p=\\frac{\\beta p_s}{1-p_s+\\beta p_s},\\quad \\operatorname{logit}p_s=\\operatorname{logit}p-\\log\\beta",
      "note": "beta = share of negatives kept divided by share of positives kept (or the ratio of class weights). The population ranking stays, probabilities rise. Correct a logistic model by adding log(beta) to its intercept. Balancing plus threshold 0.5 equals no balancing plus threshold at the prevalence."
    },
    {
      "term": "Cost-optimal threshold",
      "formula": "t^*=\\frac{C_{10}-C_{00}}{(C_{10}-C_{00})+(C_{01}-C_{11})}",
      "note": "C_dy = cost of decision d when the truth is y. The short form c_FP/(c_FP + c_FN) assumes that right decisions are free, so that acting always works. A call for 8 that prevents one failure in four at 200 gives 0.16, not 8/208 = 0.04. On calibrated probabilities."
    },
    {
      "term": "Precision and prevalence",
      "formula": "\\text{precision}=\\frac{\\pi\\,\\text{TPR}}{\\pi\\,\\text{TPR}+(1-\\pi)\\,\\text{FPR}}",
      "note": "TPR 0.8 and FPR 0.1 give 89% at pi = 0.5, 30% at 0.05 and 4% at 0.005, on the same ROC curve. Never compare precision or PR area between groups with different prevalence."
    },
    {
      "term": "Prior (label) shift correction",
      "formula": "p'(y|x)\\propto \\frac{\\pi'_y}{\\pi_y}\\,p(y|x)",
      "note": "Re-weight the posterior by the ratio of new to old class priors and renormalize (Saerens et al. 2002 use EM when the new prior is unknown)."
    },
    {
      "term": "Focal loss",
      "formula": "\\mathrm{FL}(p_t)=-\\alpha_t(1-p_t)^{\\gamma}\\log p_t",
      "note": "Easy cases count less; gamma = 0 is cross-entropy. The minimizer is not the true probability: with gamma = 2 (and equal alpha) a true 0.05 gets the score 0.25. The order stays, so recalibrate before using the number. A weight per class (such as 1/E_n, class-balanced loss) only shifts the logit."
    },
    {
      "term": "Hash collision share",
      "formula": "\\Pr[\\text{collide}]=1-\\left(1-\\tfrac1m\\right)^{n-1}\\approx 1-e^{-n/m}",
      "note": "Share of n categories sharing one of m buckets with at least one other."
    },
    {
      "term": "Censored natural label",
      "formula": "\\Pr[\\text{observed positive}\\mid \\text{age } d<H]=1-(1-h)^{d}<1-(1-h)^{H}",
      "note": "With constant daily hazard h and horizon H, rows younger than H look too negative. Drop them or model the censoring. Choose H by what the decision can still change: a short window hides later events, a long one leaves recent rows without a label."
    },
    {
      "term": "Point-in-time join",
      "formula": "x(t)=\\text{value with } \\max\\{\\tau_{\\text{event}}:\\tau_{\\text{event}}\\le t,\\ \\tau_{\\text{created}}\\le t\\}",
      "note": "For each label timestamp t, take the latest feature value that was knowable at t. \"Created\" is when the system recorded the value. A quiz of week 3 graded in week 6 was not known in week 4."
    }
  ],
  "flashcards": [
    {
      "q": "Why are column-major formats (Parquet) preferred for training data and row-major ones for event ingestion?",
      "a": "Training and analytics read a few columns over many rows. A column layout reads only those columns and compresses similar values together. Ingestion appends whole records, which a row layout does in one contiguous write."
    },
    {
      "q": "Why are duplicate events normal, and which writes survive them?",
      "a": "A sender without a confirmation cannot tell a lost event from a lost confirmation, so it sends again (at-least-once delivery). Safe writes are idempotent: insert with a unique id that was created where the event happened, or replace a whole day. \"minutes = minutes + x\" counts twice. \"Set to a value\" also needs a version or event time."
    },
    {
      "q": "Three modes of dataflow between processes, and the main coupling each creates.",
      "a": "Shared database: the reader depends on the writer's table design and loads its database. Service call (REST or RPC): both sides must be up. Event log: loose coupling and replay, at the cost of one more system, later answers, duplicates and late events. For a few consumers an append-only table does the same job."
    },
    {
      "q": "Event time versus processing time: why does it matter for features?",
      "a": "Features must be defined on when things happened, not when the pipeline saw them. Otherwise late-arriving events give different values in training (backfill) and serving, and the feature cannot be reproduced."
    },
    {
      "q": "State the reservoir sampling update and its invariant.",
      "a": "Keep the first $k$ items. For the $n$-th item, draw $i$ uniformly in $1..n$ and replace slot $i$ if $i\\le k$. After $n$ items every subset of size $k$ is equally likely. Each item then has probability $k/n$, but that alone would not make a good sample: keeping the first or the last half by one coin toss gives it too."
    },
    {
      "q": "What does the effective sample size of an importance-weighted sample measure, and what drives it down?",
      "a": "$n_{\\text{eff}}=(\\sum w)^2/\\sum w^2$ is the number of unweighted draws with the same variance, if the weights are unrelated to the values. Large weights on a few points, meaning poor overlap between Q and P, drive it down. Ten independent features each shifted by half a standard deviation leave 8%. For a designed sample compute the variance itself."
    },
    {
      "q": "What is a natural label, and what is its feedback-loop length?",
      "a": "A label the system observes on its own from outcomes (a click, a withdrawal, a pass). The loop length is the time from prediction to the label becoming final, for example 60 days for <em>withdraws within 60 days</em>."
    },
    {
      "q": "Why does a model-triggered intervention contaminate the at-risk label?",
      "a": "Successful interventions turn would-be positives into negatives, so the next model learns that flagged-looking students do not drop out. The prediction changes the outcome (performative prediction). Log interventions and keep a randomized holdout if possible."
    },
    {
      "q": "What is a labeling function, and what does Snorkel's label model estimate?",
      "a": "A programmatic heuristic that votes for a label or abstains. The label model estimates each function's accuracy (and correlations) from their agreements and disagreements without ground truth, then outputs probabilistic labels."
    },
    {
      "q": "Effect of symmetric label noise with flip rate rho on the Bayes classifier and on probabilities.",
      "a": "The noisy posterior is $(1-2\\rho)\\eta+\\rho$. The 0.5 decision boundary and the ranking are unchanged, and probabilities are pulled toward 0.5. Flip rates that differ by class move the decision too, and flips that depend on the case are learned as facts."
    },
    {
      "q": "Undersampling negatives to 20% leaves AUC unchanged. What does it break, and how do you fix it?",
      "a": "Every probability is inflated by the increasing map $p_s=p/(p+\\beta(1-p))$. Invert the map (for logistic regression, add $\\log\\beta$ to the intercept), then check calibration on data with the true prevalence: for a fitted tree model the correction is only approximate. AUC is unchanged in the population; in a finite sample discarded negatives can cost a little."
    },
    {
      "q": "A language model labels 40,000 messages. What does a random gold sample of 400 labeled by people give you?",
      "a": "An unbiased share of positives whatever the model does: $\\frac1N\\sum f_i+\\frac1n\\sum_G(y_i-f_i)$. In the lesson the raw count says 15.5% where the truth is 12%; the corrected estimate has a standard error of 1.3 points against 1.6 from the gold sample alone. It also gives precision and misses, and stays the test set."
    },
    {
      "q": "Three questions that cover data leakage, and which steps do the most damage?",
      "a": "Is the test set separate from everything that was fitted? Would each value have been known at the prediction? Are the test cases like the future ones (time, group, duplicates)? Steps that use the label are the dangerous ones: choosing 20 of 5,000 random features on all 120 rows gave an AUC of 0.95 from noise, while scaling on all rows changed the third decimal."
    },
    {
      "q": "What does a point-in-time join guarantee?",
      "a": "Each training row gets the feature values that were knowable at that row's timestamp. That needs two times per value: when it became true and when it was recorded. Test it by deleting everything recorded after t and recomputing: the values must be identical."
    },
    {
      "q": "Missing not at random: give a student-data example and the right first move.",
      "a": "Students at risk skip the weekly study-hours survey. Keep \"missing\" as its own value or add an indicator instead of silently filling in the mean, because the missingness carries signal. It learns the form, not the student: if the question becomes mandatory, the signal disappears."
    },
    {
      "q": "Why can feature importance mislead with correlated features?",
      "a": "Copies hide each other: in a linear model, with $k$ equal copies each has $1/k^2$ of the original permutation importance, so a leaked column in three versions looks harmless. Permutation also creates impossible rows. Group related columns and refit without them. Importance shows use, neither cause nor legitimacy."
    },
    {
      "q": "Two equally good raters agree on 80% of yes-or-no cases. What does that say about their accuracy, and what does a majority vote add?",
      "a": "If their errors are independent, each is right in 89% of cases; if they make the same mistakes, less. So agreement gives an upper limit (unless errors are negatively related). A vote repairs carelessness, not ambiguity: with a quarter of ambiguous cases, raters who are right 80% of the time never get past 87.5% together."
    },
    {
      "q": "A shuffled-label check gives an AUC of 0.50 on rows of student-weeks. Is there no leak?",
      "a": "Not shown. If one label belongs to all rows of a student, shuffling rows destroys the group leak you are looking for: 0.50 with shuffled rows, 0.96 with labels permuted between students, in the lesson. Shuffle in the unit in which the label is constant. Columns made by the outcome escape both checks."
    }
  ],
  "projects": [
    {
      "id": "asd-data-p1",
      "title": "Leakage hunt on a public student-outcome dataset",
      "level": "core",
      "hours": "10–14",
      "goal": "Build an at-risk (withdraw or fail) classifier on the Open University Learning Analytics Dataset, first deliberately the wrong way (random row split, full-data scaling, features computed over the whole course) and then correctly (time cut-off within the course, held-out students and a held-out course presentation, point-in-time features, fitted transforms). AI writes the code. You explain each pipeline step, predict the size of each leak before measuring it, and account for the gap between the two AUCs leak by leak.",
      "data": "OULAD (Kuzilek, Hlosta & Zdrahal 2017): anonymized data for seven course modules, with CSV tables linked by ids for students, assessments and virtual-learning-environment click counts. Download from https://research.stem.open.ac.uk/ouanalyze/dataset/. Read the dataset's schema description for the exact table and column names before writing features; the steps below name fields descriptively. It is a real but anonymized public dataset. Do not try to re-identify anyone, and use no employer or personal data.",
      "steps": [
        "Define the prediction point (day 60 of a presentation) and the label (final result Withdrawn or Fail). Write down which tables and columns are knowable on day 60, before looking at any model output.",
        "Leaky pipeline: rows = student-day aggregates, random 80/20 row split, z-score with full-data statistics, include whole-course click totals and the withdrawal date field. Record AUC, PR AUC and the calibration slope.",
        "Correct pipeline: features only from events up to day 60, transforms fitted on training students only, split by student (GroupKFold) and separately by presentation (train on earlier, test on a later one).",
        "Ablate one leak at a time and attribute the AUC gap. Before each ablation, write your predicted change in the notebook. Expect very different sizes: steps that use the label or the outcome matter most, scaling hardly at all.",
        "Run permutation importance and SHAP on the leaky model and check whether they flag the leaky features. Explain the case where they do not, for example several columns that carry the same leak; permute such a group together. Then shuffle the labels once by row and once by student and explain the difference."
      ],
      "deliverables": [
        "A two-page leakage report: a table with one row per leak, giving the mechanism, the predicted effect, the measured effect, and the equity-QR counterpart (look-ahead, survivorship, full-sample normalization).",
        "A feature availability table: every feature, its source table, and the earliest day it is knowable."
      ],
      "acceptance": [
        "The correct pipeline reports metrics on held-out students and on a later presentation, with a confidence interval from a bootstrap over students.",
        "Each ablation states a prediction made before running, and the sum of attributed gaps is reconciled with the total gap (interactions noted).",
        "No feature in the final model uses information after the prediction day (verified by a test that recomputes features with all later events deleted and gets identical values)."
      ],
      "extensions": [
        "Repeat at prediction days 30, 60 and 120 and plot the AUC against lead time. Discuss the trade-off between earlier warning and accuracy for the tutor team.",
        "Undersample the negatives, show that AUC hardly changes and calibration breaks, then repair it with the closed-form correction and check what error remains."
      ]
    },
    {
      "id": "asd-data-p2",
      "title": "Labels without labelers: weak supervision versus LLM labels on QBank-like items",
      "level": "stretch",
      "hours": "12–18",
      "goal": "For a synthetic multiple-choice item bank, produce training labels for <em>item is flawed</em> three ways: a handful of labeling functions combined by Snorkel's label model, an LLM labeler, and a small hand-labeled gold set. Compare label quality, cost and the downstream classifier. AI writes the generators and pipelines; you design the labeling functions, explain the label model's assumptions, and interpret the disagreements.",
      "data": "Synthetic only. Generate 3,000 items with an LLM or templates (finance and accounting-style questions you write yourself, not copied from any provider), inject known flaws into a random 10% (two keyed answers, an explanation that contradicts the key, an implausible distractor), and simulate student response logs with an item response model so that flawed items show odd statistics. The injected flaw is the ground truth.",
      "steps": [
        "Write 6–10 labeling functions from item text and simulated statistics (negative point-biserial, a top-scoring group choosing a distractor, a keyword contradiction between explanation and key).",
        "Fit Snorkel's label model. Compare its accuracy estimates with the true accuracies (known from the injected flaws) and with majority vote.",
        "Label the same items with an LLM, with a fixed prompt and a recorded model version. Measure accuracy, cost per 1,000 items and agreement with the label model.",
        "Train the same downstream classifier on each label source and evaluate on the injected truth. Then add symmetric noise to the gold labels and show how calibration moves while the decisions stay put."
      ],
      "deliverables": [
        "A comparison table: label source, label accuracy, coverage, cost per 1,000 items, downstream F1 and calibration error.",
        "A one-page note on when you would use each source for a real QBank, including privacy (no student text sent to a third-party model without consent) and the need for SME review."
      ],
      "acceptance": [
        "The label model's estimated LF accuracies are compared with the true ones and the largest error is explained (correlated LFs or low coverage).",
        "The LLM labeler is evaluated on items it did not help create, and its prompt and model version are recorded.",
        "The noise experiment numerically matches the prediction $(1-2\\rho)\\eta+\\rho$ on a binned calibration plot."
      ],
      "extensions": [
        "Add active learning: spend a budget of 150 hand labels by uncertainty sampling against random sampling, and show why the evaluation set must stay random.",
        "Estimate the share of flawed items from the LLM labels alone, from 200 random gold labels alone, and with the correction (mean LLM label plus mean gold difference). Compare bias and standard error over repeated draws of the gold sample."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Data work has moved to the center of ML engineering, and foundation models changed what it involves. Labels are now often produced or pre-produced by LLMs, weak supervision has absorbed prompted models as labeling functions, and synthetic data is routine, with an active debate about when training on generated data degrades models. Leakage and label errors are recognized as a reproducibility problem across ML-based science, not only as engineering bugs. On the classical side, the case against reflexive class rebalancing has hardened in clinical prediction, for logistic regression and for flexible models, and feature stores with point-in-time correctness are standard parts of ML platforms. Open: how to audit LLM-made labels at scale, how much synthetic data is safe, and how to keep evaluation honest when labels are performative.",
    "threads": [
      {
        "title": "LLMs as labelers and as labeling functions",
        "why": "Zero-shot LLM annotation beats crowd workers on several text tasks at a small fraction of the cost (Gilardi et al.). Smith et al. treat prompted model outputs as labeling functions and let a label model denoise them, recovering much of the gap to hand-built rules. The open problem is systematic error. Prompted labels fail on the same cases, which breaks the conditional independence that simple label models assume, and Baumann et al. find that about 31% of statistical conclusions drawn from the labels of the best models were wrong. A random sample labeled by people allows an unbiased correction (prediction-powered inference).",
        "refs": [
          {
            "label": "Gilardi, Alizadeh & Kubli (PNAS 2023) — ChatGPT Outperforms Crowd-Workers for Text-Annotation Tasks",
            "url": "https://arxiv.org/abs/2303.15056"
          },
          {
            "label": "Smith, Fries, Hancock & Bach (2022) — Language Models in the Loop: Incorporating Prompting into Weak Supervision",
            "url": "https://arxiv.org/abs/2205.02318"
          },
          {
            "label": "Ratner et al. (VLDB 2017) — Snorkel: Rapid Training Data Creation with Weak Supervision",
            "url": "https://arxiv.org/abs/1711.10160"
          },
          {
            "label": "Baumann et al. (2025) — Large Language Model Hacking: Quantifying the Hidden Risks of Using LLMs for Text Annotation",
            "url": "https://arxiv.org/abs/2509.08825"
          },
          {
            "label": "Angelopoulos et al. (2023) — Prediction-Powered Inference",
            "url": "https://arxiv.org/abs/2301.09633"
          }
        ]
      },
      {
        "title": "Synthetic data and model collapse",
        "why": "Training each generation only on the previous generation's outputs loses the tails of the distribution (Shumailov et al.). Gerstgrasser et al. show that accumulating synthetic data alongside the original real data keeps test error bounded. In practice the answer depends on whether real data is kept, and on how synthetic data is filtered and verified.",
        "refs": [
          {
            "label": "Shumailov et al. (2023) — The Curse of Recursion: Training on Generated Data Makes Models Forget",
            "url": "https://arxiv.org/abs/2305.17493"
          },
          {
            "label": "Gerstgrasser et al. (2024) — Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data",
            "url": "https://arxiv.org/abs/2404.01413"
          },
          {
            "label": "Lee et al. (ACL 2022) — Deduplicating Training Data Makes Language Models Better",
            "url": "https://arxiv.org/abs/2107.06499"
          }
        ]
      },
      {
        "title": "Leakage and label errors as a reproducibility crisis",
        "why": "In their published survey (2023) Kapoor and Narayanan report leakage and related errors affecting 294 papers in 17 fields, and propose model info sheets. The 2022 preprint says 329 papers; the authors' running list has since grown to 648 papers in 30 fields. Northcutt et al. find on average at least 3.3% label errors in the test sets of ten benchmark datasets, enough to reorder model rankings. Both turn data hygiene into a measurable, auditable property instead of a habit.",
        "refs": [
          {
            "label": "Kapoor & Narayanan (Patterns 2023) — Leakage and the reproducibility crisis in machine-learning-based science",
            "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10499856/"
          },
          {
            "label": "Kapoor & Narayanan — Running list of affected fields and papers",
            "url": "https://reproducible.cs.princeton.edu/"
          },
          {
            "label": "Northcutt, Athalye & Mueller (NeurIPS 2021) — Pervasive Label Errors in Test Sets Destabilize Machine Learning Benchmarks",
            "url": "https://arxiv.org/abs/2103.14749"
          },
          {
            "label": "Northcutt, Jiang & Chuang (JAIR 2021) — Confident Learning",
            "url": "https://arxiv.org/abs/1911.00068"
          }
        ]
      },
      {
        "title": "Imbalance corrections against calibration",
        "why": "For risk prediction with logistic models, rebalancing does not improve AUC and badly miscalibrates probabilities (van den Goorbergh et al.); Carriero et al. find the same harm to calibration for flexible models. On tables, balancing does not improve the strong learners tested by Elor and Averbuch-Elor, with CatBoost untouched as the best, but it helps weaker ones and, in their tests, also LightGBM. For CNNs on images, oversampling remains the strongest fix (Buda et al.). The disagreement turns on the model class and on whether probabilities are used.",
        "refs": [
          {
            "label": "van den Goorbergh et al. (JAMIA 2022) — The harm of class imbalance corrections for risk prediction models",
            "url": "https://academic.oup.com/jamia/article/29/9/1525/6605096"
          },
          {
            "label": "Carriero et al. (2024) — The harms of class imbalance corrections for machine learning based prediction models: a simulation study",
            "url": "https://arxiv.org/abs/2404.19494"
          },
          {
            "label": "Elor & Averbuch-Elor (2022) — To SMOTE, or not to SMOTE?",
            "url": "https://arxiv.org/abs/2201.08528"
          },
          {
            "label": "Buda, Maki & Mazurowski (2018) — A systematic study of the class imbalance problem in convolutional neural networks",
            "url": "https://arxiv.org/abs/1710.05381"
          }
        ]
      }
    ],
    "openQuestions": [
      "How do you estimate the error rate of LLM-generated labels when the LLM's errors are correlated with those of the model you train on them, and the gold set is small?",
      "With a performative label (interventions change outcomes), what training target and evaluation design give an unbiased estimate of the model's value without withholding help from students?",
      "How much synthetic data (for example LLM-written practice items or simulated student logs) can be mixed into training before distribution tails are lost, and how would you detect it in an education product?",
      "Is there a practical, automatic test for feature availability time (a leak detector) that works on real feature stores with back-filled corrections?"
    ],
    "brainstorm": [
      "Take one dataset you know well (equity or education) and write its feature availability table. How many features have an availability time that nobody on the team can state?",
      "Simulate a 60-day dropout label with a constant hazard and an intervention that halves the hazard for flagged students. How wrong is the second-generation model?",
      "Compare reservoir sampling by event against reservoir sampling by hashed student id on a skewed activity distribution. Which population does each monitor describe?",
      "Find a published education or finance ML paper with a random split on panel data and estimate how much of its reported performance could be group leakage. Would the model meet the same units again in use? Then it is no leak."
    ]
  }
});
