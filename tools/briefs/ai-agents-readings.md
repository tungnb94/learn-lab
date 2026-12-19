# Brief: full written lessons ("readings") for subject `ai-agents`

You write the **full lesson** for some lessons of the AI Agents subject. A full lesson is a complete, self-contained
text: someone who reads only this page, without watching the lecture or opening the slides, has learned what the lecture
teaches, at the depth a working quantitative researcher expects.

## Read first
- `content/readings/README.md`: the rules for a reading (structure, markup, KaTeX, the check command). They all apply,
  with the adaptations below.
- One finished example for tone and density: `content/readings/finance-ml/fml-labeling-1.html`.
- `tools/briefs/ai-agents.md`: what the subject is and who the learner is (a working equity quant researcher; skip
  beginner framing).
- For each of your lessons, its entry in `data/ai-agents/<module>.js`: `title`, `links` (the official slides, video and
  assigned readings) and `focus` (what the short lesson already tells the learner to watch for). The full lesson must cover
  everything the `focus` names, and more: it is the main text, the `focus` is the summary.
- The lecture itself: slide text in `local/sources/text/ai-agents/lectureNN.txt` (form feed = new slide) and the slide PDF
  `local/sources/ai-agents/lectureNN.pdf`. Many slides are figures: open the PDF pages with the Read tool (at most 20
  pages per call) wherever the text extraction is thin, so that you know what each figure shows.
- The assigned readings (papers, blog posts) for every claim you take from them. Fetch the arXiv abstract or HTML page or
  the blog post and read the part you rely on.

## Adaptations for a slide-based course
- First `<p>`: name the lecture (course, lecture number, title) and the readings the lesson draws on.
- One `<h3>` per part of the lecture, in lecture order, titled `Topic (slides a–b)`. Do not skip a part of the lecture,
  except pure logistics (deadlines, grading, course staff) and guest biographies.
- Slides give headlines; the lesson must give the content. For every idea: define it, explain the mechanism, say why it
  works and when it fails, and give a small concrete example (a short trace, a tiny numeric case, a prompt or JSON
  fragment in `<pre>`). Where the lecture or a reading has mathematics (for example the attention computation, sampling
  rules, the RAG marginal likelihood, BM25, a retrieval metric, a cost formula), write it out in full with the notation
  defined, derive what can be derived, and work one small numeric example by hand. Verify every number with a short
  Python check before you write it.
- Figures cannot be shown: "**The picture.** …" in words, saying what to read off it.
- Where the short lesson has an "Equity-QR angle", do not repeat it. One or two concrete finance examples inside the
  explanations are welcome where they make a mechanism clearer; use only public data settings.
- Last section `<h3>Summary</h3>`. No exercises, no questions.
- Length: what the lecture needs, typically 3,000–5,000 words. Do not pad; do not summarise where a derivation is due.

## Accuracy rules (the reviewer checks these)
- Do not attribute a claim, number, date or result to a paper, product or person unless you have checked it in the source
  itself during this task. If you cannot check it, either leave it out or state it without the attribution and without the
  number. Never invent benchmark numbers.
- When the slides state a number that you could not confirm in the cited source, say "the lecture reports …".
- The field moves quickly. Where a slide describes the state of products or models at lecture time, present it as such
  ("at the time of the lecture"), and prefer the mechanism over the product name.
- Original wording throughout. Never copy sentences from slides, papers or blogs. Formulas, standard definitions and short
  API or JSON fragments are fine.
- English, American spelling.

## Output and checks
- Write only `content/readings/ai-agents/<lesson-id>.html`, one file per lesson, ids exactly as in the module file.
- Do not edit anything under `data/`, do not run `tools/pack-readings.mjs` without `--check`, do not commit.
- Run `node tools/pack-readings.mjs --check` from the repo root until it reports no `✗` line for your files.
- Keep scratch files (Python checks, downloaded pages, rendered slides) outside the repo, in your own temporary
  directory. Never write under `local/` or anywhere else in `learn-lab` except your lesson files.
- Final report, short: for each lesson the word count, the parts of the lecture it covers, which sources you actually
  read, every claim you could not verify and how you handled it, and anything the reviewer should look at.
