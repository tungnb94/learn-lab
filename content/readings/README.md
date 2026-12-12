# Full written lessons ("readings")

One file per lesson: `content/readings/<subject>/<lesson-id>.html`. The site shows it under **Full lesson** in a lesson that
follows an external course, so the learner can study on the page instead of opening the source PDF.
Pack with `node tools/pack-readings.mjs` (writes `data/<subject>/r/<module>.js`).

## Rules for a reading

**Purpose.** A complete, self-contained lesson that covers exactly the source sections listed in the lesson's "Study from"
links, in the same order, so that someone who reads only this page has learned what those sections teach.

**Original wording, same mathematics.** Never copy or closely paraphrase sentences from the source: it is copyrighted and
this site is public. Explain in your own words. What must match the source: the order of topics, the notation, every
definition, every result with its proof or derivation, and every worked example (same problem data, same final formulas).
Formulas and standard definitions are facts and may be stated as they are.

**Structure.**
- First line: one `<p>` naming the source sections covered and the matching slide numbers if known.
- One `<h3>` per source subsection, titled `Topic (§x.y.z)`. Do not skip a subsection. `<h4>` for sub-parts if needed.
- Definitions and results: `<div class="thm"><p><strong>Definition (name).</strong> …</p></div>` / `<strong>Result name.</strong>`.
- Worked examples: `<div class="ex"><p><strong>Title.</strong></p> … </div>`. Show the steps of the derivation, not only the answer.
- Proofs: start with `<em>Proof.</em>` and end with `$\blacksquare$`. Give the full argument at the source's level of rigour.
- Figures of the source cannot be shown: describe in words what the figure shows and what to read off it ("**The picture.** …").
- Last section: `<h3>Summary</h3>` with a short bullet list of what to retain.
- No exercises or questions here (deep questions and problems live in other tabs). No "in this lesson we will".

**Style.** Plain, direct sentences. Define a term before using it. Say why a step is taken. Refer to other lessons as
"an earlier lesson" / "a later lesson", never by number. British or American spelling consistently per subject.

**Markup.** Allowed tags: `h3 h4 p ul ol li strong em code pre blockquote table thead tbody tr th td a br div span sub sup`.
Math is KaTeX: `$…$` inline, `$$…$$` display on its own line (not inside `<p>`). Write backslashes singly (this is plain
HTML, not a JS string). Inside formulas never type `<` or `>`: use `\lt`, `\gt`, `\le`, `\ge`, `\prec`, `\succ`.
In text write `&amp;`, `&lt;`, `&gt;`. `&` inside `aligned`/`array`/`cases` environments is fine.
Optimization problems: `\begin{array}{ll}\text{minimize} & … \\ \text{subject to} & …\end{array}`.

**Check.** `node tools/pack-readings.mjs --check` must pass (tags balanced, every formula compiles).
