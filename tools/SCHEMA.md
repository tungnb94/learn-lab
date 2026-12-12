# Content schema (one file per module)

Each module lives in `data/<subject-id>/<module-id>.js` and contains exactly one call:

```js
LAB.module("finance-ml", {
  "id": "fml-labeling",              // unique, kebab-case, prefixed by subject short id
  "order": 2,                        // position inside the subject
  "title": "Labeling: Triple-Barrier and Meta-Labeling",
  "summary": "1–2 sentences: what this module gives you.",
  "sources": [ { "label": "AFML ch. 3", "url": "" } ],   // primary readings; url optional ("" if none)
  "lessons": [
    { "id": "fml-labeling-1", "title": "…", "minutes": 18, "html": "<h3>…</h3><p>…</p>" }
  ],
  "cheatsheet": [
    { "term": "Triple-barrier label", "formula": "y_i = \\operatorname{sign}(r_{t_{i,0},t_{i,1}})", "note": "short note" }
  ],
  "flashcards": [ { "q": "…", "a": "…" } ],
  "quiz": [ { "q": "…", "choices": ["A","B","C","D"], "answer": 2, "why": "explanation" } ],
  "projects": [
    {
      "id": "fml-labeling-p1", "title": "…", "level": "core",        // "core" | "stretch"
      "hours": "6–10",
      "goal": "one paragraph",
      "data": "where to get free data + caveats",
      "steps": ["…"], "deliverables": ["…"], "acceptance": ["…measurable check…"], "extensions": ["…"]
    }
  ],
  "frontier": {
    "asOf": "2026-11",
    "summary": "one paragraph: where the field is now",
    "threads": [ { "title": "…", "why": "2–4 sentences", "refs": [ { "label": "Author (year) — Title", "url": "https://…" } ] } ],
    "openQuestions": ["…"],
    "brainstorm": ["a prompt that helps the learner pick something to dig into"]
  }
}
);
```

## Rules
- **Lessons follow the source's table of contents**, not a fixed count. One lesson = one coherent idea a learner can finish in one sitting (roughly 6–25 min), in prerequisite order. Merge tiny subsections; split a long chapter at its natural section breaks. Don't write "lesson 2"; say "a later lesson" so lessons can be re-split.
- Valid JSON object literal inside the call (double-quoted keys and strings), so it can be checked with `node tools/validate.js`.
- **Math:** KaTeX syntax, inline `$…$`, display `$$…$$`. Inside JS strings every backslash is doubled: `"$\\frac{a}{b}$"`.
  `formula` fields in the cheatsheet are raw TeX without `$` delimiters (still with doubled backslashes).
- **HTML allowed in lesson `html`, flashcard `a`, quiz `why`:** `h3 h4 p ul ol li strong em code pre blockquote table thead tbody tr th td a br div`.
  Code blocks: `<pre><code class="language-python">…</code></pre>` (escape `<`, `>` and `&` inside code as `&lt; &gt; &amp;`).
  Callouts: `<div class="callout">…</div>`, `<div class="callout warn">…</div>`.
- Quiz: exactly 4 choices, `answer` is the 0-based index; vary the correct position.
- No content copied verbatim from books or other sites; write original explanations. Short quotes of formulas/definitions are fine.
- References in `frontier.refs` and `sources` must be real and checked (prefer DOI, arXiv, SSRN, publisher or author pages). If unsure of a URL, use `""` rather than guessing.

> **Update 2026-11-25:** the multiple-choice `quiz` field is retired. Deep questions live in separate extension files (below). Project `level` may also be `"replication"`.

---

# Extension files: deep questions (+ optional extra projects)

`data/<subject-id>/q/<module-id>.js` contains exactly one call:

```js
LAB.extend("fml-cross-validation", {
  "questions": [
    {
      "id": "fml-cv-q1",
      "type": "critique",          // derive | critique | counterexample | predict | design | connect | debate
      "difficulty": 3,             // 1..3 (3 = research-level)
      "prompt": "<p>HTML with KaTeX …</p>",
      "whyItMatters": "1–2 sentences",
      "hints": ["tier 1 (gentle nudge)", "tier 2 (method)", "tier 3 (almost there)"],
      "keyPoints": ["what a strong answer must contain", "…", "…"],   // >= 3, not a full model answer
      "followUps": ["a deeper question to keep going"],
      "source": { "label": "AFML ch. 12, exercise 3 (adapted)", "url": "", "relation": "adapted from" },  // adapted from | motivated by | original
      "sides": [ { "position": "…", "refs": [ { "label": "…", "url": "…" } ] } ]   // ONLY for type "debate" (>= 2 sides)
    }
  ],
  "projects": [ { …same as module projects…, "level": "replication",
                  "paper": { "label": "Author (year) — Title", "url": "https://doi.org/…" } } ]
});
```

Rules: 6–8 questions per module, at least 4 different types, at least one `debate` where a real published debate exists.
`"original"` sources are allowed only for `connect` and `design`. Exercise-based questions cite the book and exercise number and are paraphrased and extended, never copied.

---

# Personal materials (local only, never committed)

`local/materials/<material-id>.js` contains `LAB.material({...})` and is registered in `local/index.js` (`window.LAB_LOCAL = ["materials/<id>.js", …]`).

```js
LAB.material({
  "id": "mat-…", "title": "…", "authors": "…", "year": 2024,
  "kind": "paper",                       // paper | lecture-notes | chapter | other
  "file": "local/inbox/….pdf", "url": "", "addedOn": "2026-11-25",
  "summary": "…", "contributions": ["…"], "assumptions": ["…"], "limitations": ["…"],
  "readingPlan": ["…"],
  "outline": [ { "id": "s1", "title": "1. Introduction", "gist": "…", "keyIdeas": ["…"], "equations": ["TeX without $"] } ],
  "questions": [ …same schema as deep questions; source.label points into the material, e.g. "Sec. 3.2, eq. (7)"… ],
  "flashcards": [ { "q": "…", "a": "…" } ],
  "connections": [ { "moduleId": "fml-cross-validation", "why": "…" } ],
  "related": [ { "label": "Author (year) — Title", "url": "…", "relation": "builds on" } ],   // builds on | challenges | extends | applies
  "openQuestions": ["…"], "brainstorm": ["…"]
});
```

## Subjects that follow an external course (added 2026-11-26)
When a strong external course exists (e.g. Stanford EE364a, CS285, Karpathy), **do not write lesson prose**. Follow the course's own structure and link out; the site's value is the deep layer around it.
- `subject.js` may set `"course": { "name": "Stanford EE364a", "url": "https://…", "note": "lectures + B&V textbook" }`.
- Lessons follow the course's lecture/chapter order, one lesson per lecture or coherent group:
  `{ "id": "…", "title": "…", "minutes": 80, "links": [ { "label": "EE364a lecture 3 slides", "url": "…" }, { "label": "B&V §3.1–3.2", "url": "" } ], "focus": "<p>HTML, original: what to watch for, 2–3 questions to predict before watching, the one idea to leave with</p>" }`
- Everything else stays mandatory and original: cheatsheet, flashcards, deep questions (q/ file), projects incl. replication, frontier, labs where a simulation teaches something.

## Problem sets: exam-style problems (added 2026-12-06)
Deep Questions are open and research-flavoured. **Problems** are the complement: graduate-exam-style, multi-part, with a definite answer, a full worked solution and a point rubric. Calibration example (from the learner): *"Flatter minima generalise better. Define the low-loss region $L(\theta)\le L(\theta^*)+\epsilon$. (a) Approximate its volume and relate it to the Hessian at $\theta^*$. (b) Explain why a larger volume might mean better generalisation."* (12 points). The implemented version is `cvx-first-order-x1` in `data/convex-opt/q/cvx-first-order.js`. Read it before writing problems.

They go in the module's extension file (`q/<module-id>.js`, key `problems`) or in a material file:
```json
"problems": [ {
  "id": "cvx-duality-x1", "title": "Short name", "points": 12, "difficulty": 2,
  "source": { "label": "B&V exercise 5.13 (adapted)", "url": "", "relation": "adapted from" },
  "stem": "<p>Setup shared by all parts (HTML + KaTeX).</p>",
  "parts": [
    { "label": "a", "points": 6, "prompt": "…", "hints": ["…"],
      "solution": "<p>Complete worked solution: every step, final answer stated.</p>",
      "rubric": [ { "pts": 2, "item": "what earns these points" }, … ] }
  ],
  "takeaway": "one or two sentences: the idea to keep"
} ]
```
Rules:
- 5–7 problems per module, ids `<module-id>-x<n>`. Each 8–15 points, 2–4 parts. Part points = sum of its rubric points; problem points = sum of parts (the validator checks).
- Mix the parts: one *derive/compute* part (closed form, short proof or hand calculation with small numbers), one *explain/interpret* part with a crisp expected answer, and often a *critique/caveat* part (when the result breaks, which assumption fails). Difficulty: mostly ●● (a strong graduate student solves it in 20–40 minutes), at least one ●●●.
- The solution must be correct and complete: verify every computation or closed form numerically (small Python/NumPy check) before writing it. Never leave "left to the reader".
- Sources: textbook exercises (B&V, ESL, Bishop, AFML chapter content), course problem sets, or classic papers; verify exercise numbers, paraphrase, and write your own solution. Use `"motivated by"` when it is inspired rather than adapted.
- Do not duplicate the module's Deep Questions; problems test the core results the lessons cover.

---

# Full written lessons and local original pages (external-course lessons)

A lesson with `links` + `focus` can also carry a **full written lesson**, so the learner studies on the page instead of opening the PDFs.

- Source: `content/readings/<subject>/<lesson-id>.html` (plain HTML + KaTeX; rules in `content/readings/README.md`).
- `node tools/pack-readings.mjs` checks every file and writes `data/<subject>/r/<module>.js`, one `LAB.reading("<lesson-id>", "<html>")` per lesson, and lists the file in `data/index.js`. Do not edit the generated file.
- The text is original (the sources are copyrighted and the site is public) but follows the source section by section: same order, notation, results, proofs and examples.

**Original pages, local only.** `python tools/cut-sources.py tools/excerpts/<module>.json` downloads the source PDFs to `local/sources/`, cuts each lesson's pages at the section headings (found through the PDF outline) and writes images to `local/excerpts/<module>/` plus `local/excerpts/<module>.js`. The lesson then shows an "Original pages" block, but only when the site is opened from this folder: `local/` is git-ignored, so the public site and the installed app never contain the source pages.

Config (`tools/excerpts/<module>.json`): `sources` maps a key to `{ title, url, within? }` (`within` = outline title of the chapter to search in); `lessons` maps a lesson id to a list of `{ source, label, from, to }`, where `from`/`to` are outline titles (`to: null` = to the end of the file).

