# "Why learn this" boxes

One file per module: `content/why/<module>.json`, `{ "<lesson-id>": { "problem", "use", "leads", "level", "know" } }`.
The site shows the box at the very end of the lesson, after the Summary. The reader has just finished the lesson.
Pack with `node tools/pack-why.mjs` (`--check` only checks; add module ids to check only those).

**Reader.** A working equity quant researcher heading for portfolio management, who also builds AI agents and data systems
for research. Studies for depth, wants to know what each piece is for. Not a beginner, not looking for a first job.

**Fields** (plain text with inline KaTeX `$…$`, `<a href="#/m/…">`, `<strong>`, `<em>`; no other tags; 90-160 words in total)
- `problem`: 2-3 sentences. A concrete situation at work that goes wrong, or a decision that cannot be made, without this
  lesson. The situation itself, not "it is important to understand". For background theory: the result it makes possible.
- `use`: 1-3 sentences. Specific tasks where it is used: a signal, a risk model, an optimiser, a backtest, a data pipeline,
  an agent, a paper to read. Name the task and which piece of the lesson does the work.
- `leads`: 1-2 sentences. 1-3 later lessons or projects that need it, each a link with its real title (shortened is fine),
  taken from the index, and what they take from here. Never "lesson 3"; never a lesson that comes earlier in the same module.
  If nothing on the site builds on it, say so.
- `level`: `thorough`, `idea` or `skim`.
- `know`: 1-2 sentences. What to be able to do or explain without notes, and what can be looked up or skipped.

**Honesty.** This is the point of the box.
- If the topic is background or rarely used directly in equity work, say so plainly and give the real reason to learn it
  (reading papers, one later theorem). Do not invent a use. Not every lesson is `thorough`: aim for the true mix.
- Say what the method does not solve when people tend to overrate it.
- No claims about what "most funds" or named firms do. No invented numbers, results or citations; a number may be used only
  if it is in the lesson. A made-up situation is fine when it is clearly a hypothetical and is mathematically right.
- Every technical statement must be correct on its own.

**No repetition.** The lesson already has an "Equity-QR angle" paragraph: do not restate it. The box is broader: why, where,
what next, how deep.

**Style.** Plain, short, direct sentences, second person. No slogans, no "crucial/powerful/essential", no rhetorical
questions. Vary the openings: 50 boxes that all start "You have…" are tiring. No personal data, no employer, no company names.
