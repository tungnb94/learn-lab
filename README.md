# Quant Study Lab

A personal, zero-build study site for quantitative finance, ML and systems. Each module runs one loop:

**lesson → cheatsheet → deep questions → prediction lab → teach it back → project → research frontier**

- **Deep Questions**: hard, open-ended questions. Each one has a type: derive, critique, counterexample, predict, design, connect or debate. Each comes with tiered hints, the key points a strong answer covers, follow-ups and a verified source. You rate yourself Missed / Partial / Solid, and the question comes back on a spaced schedule. "Discuss with Claude (Socratic)" and, on debate questions, "Debate it with Claude" send the question to the Ask Claude helper and show the reply in the panel; nothing is copied to the clipboard. The same holds for "Work through it with Claude" on problems and "Ask Claude to find the gaps" in Teach it.
- **Prediction Lab**: you type a number before the simulation is allowed to run. Your errors are recorded so you can see where your intuition is biased.
- **Teach it**: explain the module in about 300 words. A button copies a reviewer prompt that finds the gaps.
- **Misconception log**: when you rate a question Missed or Partial, the site asks where your reasoning went wrong. The entry comes back in review.
- **Idea Lab**: collides two concepts from different modules, then turns the collision into a hypothesis card. The card has a mechanism, the quickest test and a kill criterion, and exports to the research-ledger format.
- **Projects**: core, stretch and replication. Replication projects reproduce a table or figure from a key paper.
- **Frontier**: active research threads with verified references, open questions and brainstorm prompts.
- **Weekly feed** (`#/feed`): the digest from the local feed pipeline (`Olympiad_Research/New_paper_update/feeds/run_weekly.ps1`, Sundays 10:00) is exported to `data/feed/` and pushed automatically. Save, mark read, add notes, jump to related modules, or copy a `/study-material` command for a paper.
- **My Materials**: your own papers and lecture notes get the same treatment through `/study-material` in Claude Code. Materials stay on your computer.
- **Mixed review**: flashcards, deep questions and misconceptions from every module, interleaved.

Progress lives in your browser's localStorage and syncs between your devices through the helper (see *Progress sync*). Use **Progress → Export JSON** for a copy of your own.

## Run locally
Double-click `index.html`. No server or build step is needed: content is loaded with plain `<script>` tags, so `file://` works. KaTeX and the fonts come from a CDN.

## Add your own material (local only)
1. Put the PDF in `local/inbox/`.
2. Open Claude Code in this folder and run `/study-material local/inbox/<file>.pdf`. An arXiv link works too.
3. Reload `index.html` and open **Materials**.

`local/` is in `.gitignore`. Papers and notes may be copyrighted or private, so they never reach the public repo. The published site shows instructions in their place.

## Content layout
```
data/index.js                       manifest of content files
data/<subject>/subject.js           LAB.subject({...})
data/<subject>/<module>.js          LAB.module("<subject>", {...})   lessons, cheatsheet, flashcards, projects, frontier
data/<subject>/q/<module>.js        LAB.extend("<module>", {...})    deep questions (+ replication projects)
js/labs/<subject>.js                prediction labs (window.LABS)
data/feed/                         weekly digests (generated; do not edit by hand)
local/index.js, local/materials/    personal materials (git-ignored)
content/readings/<subject>/         full written lessons (HTML sources); packed by tools/pack-readings.mjs into data/<subject>/r/
tools/cut-sources.py                cuts each lesson's pages out of the source PDFs into local/ (this computer only)
tools/SCHEMA.md                     content schema
tools/validate.js                   node tools/validate.js   → schema + TeX checks
tools/check-links.js                node tools/check-links.js → reference URLs
```

## Adding a subject
1. Write `data/<subject>/subject.js`, listing the module ids.
2. Write each module and its `q/` file following `tools/SCHEMA.md`.
3. Add every file to `data/index.js`.
4. Run `node tools/validate.js` and `node tools/check-links.js`.
5. Optionally add labs in `js/labs/<subject>.js` and include that file in `index.html`.

## Rules for content
- When a strong external course exists, follow its structure and link to it instead of writing lessons (see `tools/SCHEMA.md`). Deep questions, labs, projects, teach-it and frontier are still written for every module.
- Split lessons along the source's table of contents: as many as the logic needs, each one a single idea in prerequisite order.
- Write everything in your own words. Exercise-based questions cite the book and exercise number, and are paraphrased and extended.
- Every reference must be real and verified. When a URL can't be confirmed, leave it empty instead of guessing.
- Projects use public or personally licensed data only, never employer data, code or signals.

## Installable app (PWA)

The site installs as an app from the browser menu (Android/desktop Chrome: *Install app*; iPhone Safari: *Share → Add to Home Screen*).
`sw.js` keeps the study lab readable offline: the lab's own scripts and data are saved at install time from `precache.json`,
and book pages under `intraday-book/` and `stochastic-notes/` are saved as they are opened. After adding or removing files under `css/`, `js/` or `data/`,
run `node tools/make-precache.mjs`. Bump `VERSION` in `sw.js` only to force every device to drop its saved copies.

## Ask Claude (questions answered by Claude Code on this computer)

The **Ask Claude** button on every page sends your question, with the lesson you have open and any text you selected
(selecting text in a page shows an **Ask Claude about this** button beside it; formulas are sent as LaTeX),
to a small helper on this computer. The helper starts Claude Code in this folder with read-only tools and streams the
answer back into the page.

- Start the helper: double-click `ask-claude.cmd` (or `node tools/ask-server.mjs`) and leave the window open.
- It listens on `127.0.0.1:8787` only. A question is accepted without a key only from the site itself
  (`https://tungnb94.github.io`) on this computer; a page opened from disk, a localhost page, or a request relayed
  from another device (phone over `tailscale serve`) must carry the key printed in the helper window.
  The key is stored outside this folder (`%LOCALAPPDATA%\\learn-lab-ask\\key.txt`); delete that file to get a new one.
- Claude Code runs in restricted mode with only Read, Grep and Glob, confined to this folder, without your settings,
  MCP servers or skills: it cannot run commands, edit files, use the network or read files elsewhere on the disk.
- Conversations are kept **per page** (a lesson, a problem set, a roadmap task, a discussion item) and saved by the
  helper on this computer (`%LOCALAPPDATA%\\learn-lab-ask\\chats`, one file per conversation), so the phone and the computer
  see the same history. **History** in the panel lists the conversations of the page (or of every page) and can delete one;
  **New chat** starts a new one and keeps the old. A conversation whose Claude Code session has expired continues with its
  saved messages given as context.
- The **Model** box in the panel picks the model for the next question (Opus 5.6 by default); it is remembered per device.
  The list is in `MODELS`, in both `js/ask.js` and `tools/ask-server.mjs`. Restart the helper after changing it.
- Only conversations the helper itself started can be continued.
- Without the helper (for example on a phone) the panel offers to copy the question with its context instead.

## Notebook (handwritten and typed notes)

Every lesson, problem set and question list has a **✎ Notes** button: a sheet of paper beside the content for a pen
(pressure-sensitive), a finger or a mouse, with highlighter, eraser (also the pen's eraser button), undo/redo, several
pages, lined / grid / dot paper, PNG export, and a **Text** tab for typed notes. All notes are listed under **Notes**.

- Saved on the device at once (IndexedDB), so it works offline.
- Shared between your devices through the helper (`ask-claude.cmd`), at the same address and with the same key as
  Ask Claude. The helper keeps one file per page of notes in `%LOCALAPPDATA%\learn-lab-ask\notes\`, outside this folder.
  Copies are merged, so you can write on two devices at once: strokes are only added, erasing is a time-stamped mark,
  typed text keeps the newest version.
- When a pen is first used, fingers switch to scrolling (palm rejection); ☝ turns finger drawing back on.

## Roadmap tab (private content)

`#/roadmap` shows the study roadmap (phases, tasks, gates, weekly log, career notes). The page code
(`js/roadmap.js`) is public, but the roadmap itself is not: it lives in `local/roadmap/` (git-ignored).
Edit `local/roadmap/source.mjs`, then run `node local/roadmap/build.mjs` to refresh `content.json`.
The helper serves it at `/api/roadmap` with the same permission as notes (the site on this computer, or
the helper key), and syncs progress at `/api/roadmap/state` (stored next to the helper key, last writer
wins per task and per week). Each device caches the content after the first load, so it opens offline.

Each task links straight to what to read: the lists are in `local/roadmap/read.mjs` (task → lessons, note or book sections),
checked by the build. A task shows its next lesson that is not ticked yet; proof tasks list the sections per theorem.

## Progress sync

`js/store.js` keeps lessons, cards, answers, predictions and the rest in the browser and syncs them with
`/api/study/state` of the helper (file `study-state.json` next to the helper key, a copy per day for 14 days). Each entry carries
the time it last changed; the newest change wins, a removal included, and prediction lists of two devices are joined. It
syncs when the app opens, 1.5 s after a change, when the app comes back to the screen, and every 2 minutes. Offline changes wait on the
device; the Progress page says whether anything waits. "Reset all progress" clears every synced device.

## Study time

`js/time.js` counts the time the site is visible and in use (it pauses 5 minutes after the last scroll, key or touch; a video in the
task workspace may run 90 minutes), per day, area and device, and draws the year grid on the Progress page. The two books load it
through their `book.js`. It is stored and synced like the rest of the progress (map `time`), and is separate from the hours typed in the Roadmap log.

## "Why learn this" at the end of a lesson

What the lesson is for: the problem, where it is used, where it leads, how well to know it. Sources and rules in `content/why/`,
packed by `node tools/pack-why.mjs` into `data/why.js`. The "In your roadmap" lines come from the private roadmap on the device.
A new lesson needs a box.

## Figures in the lessons

Drawings are made by scripts in `tools/figs/` (one per module, library `figlib.py`), saved in `content/figs/`, and put where a
lesson has `<!--fig name-->` when `tools/pack-readings.mjs` runs. They are computed from the mathematics, never copied from a book.
`python tools/figs/check.py <subject> <prefix> <folder>` renders contact sheets. Rules: `tools/figs/BRIEF.md`.

## Daily notice ("Hôm nay")

The first time the app opens each day (or comes back to the screen on a new day) it shows what the roadmap
says to study today: the week and phase, today's block from the weekly frame, and up to three unfinished
tasks of the current phase for that block, which can be ticked off right there (synced like the Roadmap tab).
Below it: reviews due, live forecasts waiting for a call or past their deadline, and ideas waiting more than a
week. The 🔔 button in the top bar (red dot = not seen today) opens it at any time; a checkbox turns the
automatic popup off. Code: `js/today.js`; it reads `LAB_ROADMAP.today()` (private roadmap via the helper,
cached on the device), `LAB_DESK.brief()`, `LAB_INBOX.stale()` and `LAB_DUE()`.

## Task workspace (do a roadmap task inside the app)

Every roadmap task has a **Làm ▶** link (also in the daily notice) that opens `#/roadmap/do/<id>`, one page where the task is done without leaving the app (`js/work.js`):

- **Material**: PDFs in a built-in reader (pdf.js: outline, page jump, zoom, selectable text, full screen, remembers the page you stopped at), YouTube lectures, chapters of this site, and web pages that allow embedding (the helper checks; others get an open-in-tab button). Materials come from `MAT` in `local/roadmap/source.mjs`, from the task link (arXiv links become PDFs), and from what you add in the workspace: a pasted link, a PDF you upload, or a file under `local/sources`.
- **Where PDFs live**: the helper fetches a web PDF once into `local/cache/docs/` and serves your own files from `local/sources`, `local/uploads` and `local/inbox` (`/api/doc`, key required, public hosts only). Nothing under `local/` is ever published. The browser keeps a copy too, so a PDF opened once reopens without the helper.
- **Study coach**: "Học kèm Claude" opens Ask Claude for this task; it knows the task, the open material and your page, and can read that PDF. Select a passage first to ask about it.
- **Python**: a cell that runs in the browser (Pyodide in a worker: numpy, pandas, scipy, matplotlib, scikit-learn, statsmodels; no torch, GPU or local files). Variables persist between runs; code is saved per task.
- **Timer**: start/stop writes the hours into today's cell of the roadmap log; it keeps running while you move around the app (chip in the top bar) and stops itself after 4 hours.
- **Notebook** and the **done** tick work as elsewhere. Materials you added, page positions, code and minutes sync through the helper (`/api/work/state`, stored next to the key, last writer wins per task).

## Idea inbox (quick capture, private)

Press `i` or the 💡 button in the top bar on any page to write down a passing idea; the page you were on is
recorded with it. Ideas collect in the **Inbox** at the top of the Idea Lab (`#/ideas`), where each one gets
a status (New, Thinking, Will do, Done, Dropped), tags, "how would I do it" and "smallest next step" fields,
a Socratic discussion with Claude (the idea travels in the request; there is no file to read), or a
one-click promotion to a hypothesis card. Ideas waiting more than a week are flagged.
Code: `js/inbox.js`. The ideas themselves are private: stored on the device (`lab-inbox-v1`) and synced
through the helper at `/api/inbox/state` (`inbox-state.json` next to the helper key, last writer wins per
idea, deletions are final). Never in the repo.

## Macro desk (`#/desk`): cases, live forecasts, calibration

The *Macro & capital flows* subject is taught through decisions rather than lessons:

- **Cases** (`content/macro-flows/cases/*.mjs`). Each case is cut at a date T. You read a brief with data up to T,
  what the market was pricing, and a list of what you do *not* know. You then commit an analysis, probabilities and a
  position, after which later layers and finally the outcome and a debrief open (competing hypotheses, signals that
  were there, traps, base rates). Blind cases hide the country and the dates.
- **Live forecasts** (`content/macro-flows/live.mjs`). These are questions about now, each with a deadline and a
  settlement rule. Numeric rules are settled from FRED by `node tools/macro-data/resolve-live.mjs`, which writes
  `data/macro-flows/resolutions.js`; manual rules are settled in the app.
- **Calibration journal**. Brier scores and a calibration chart over everything you have committed.
- **Discuss with Claude (Socratic)**. This uses the Ask Claude helper in a Socratic mode. Claude reads the case file
  (answer key included) but only asks questions, and it reveals nothing you have not unlocked in the app.

Build with `node tools/macro-data/build.mjs`. Public FRED CSVs are cached in `local/macro-data/`, and
`tools/macro-data/fetch.py` downloads them. Vietnam series (VN-Index, HOSE turnover and foreign flows, IMF monthly
data) come from other public sources through `tools/macro-data/fetch-vn.py` and use ids starting `VN_`. The builder refuses any data point that was not published by T, and
refuses a year or a country name in a blind case. To test the tooling, run `node tools/macro-data/test.mjs`. Your
answers and forecasts stay private: they are stored on each device and synced through the helper at
`/api/desk/state` (kept next to the helper key, last writer wins per case or question, and a committed probability is
never un-committed). They are never committed to the repo.
