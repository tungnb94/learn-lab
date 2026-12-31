# Brief: subject "gpu" (GPUs and CUDA)

Reader: a working equity quant researcher, fluent in Python and numpy, reads C, has done CPU caches and SIMD. Wants to understand mechanisms, not to hand-code: AI writes the kernels; the reader explains each part,
predicts the number, measures it, and explains the gap. Maths: short complete proofs and small hand calculations.
Language: English, plain and direct, British spelling. No filler.

**What to write:** the row of your lesson in the outline (never mention any local path in published files). (P) = complete proof with every assumption named,
(C) = hand calculation, (L) = lab. FULL = `focus` overview plus a reading file of 3,000-5,500 words. SHORT = the lesson is the `focus`, 900-1,600 words with one worked calculation or decision, no reading file.

**Rules that apply in full:** `content/readings/README.md` (full lessons), `tools/SCHEMA.md` (module file, questions, problems), `content/why/README.md` (end box), `tools/figs/BRIEF.md` (figures).
Models for depth, tone and format: `content/readings/rl-theory/rlt-pg-2.html`, `data/rl-theory/rlt-pg.js`, `data/rl-theory/q/rlt-pg.js`.

## Look it up, do not remember it
This field is full of numbers that are half right. Open the source for EVERY mechanism, limit, latency, size and API name, now, and cite section titles: CUDA Programming Guide (current version, https://docs.nvidia.com/cuda/cuda-programming-guide/),
the CUDA C++ best-practices material, Nsight Compute docs, CuPy docs, PyTorch docs, Triton docs, the papers. If the docs do not give a number (for instance memory latency in cycles), say it is an assumption or
measure it. Compute capability of the reader's card: 8.6; do not carry over statements about other generations without saying so. If a source cannot be opened, say so in the report and do not cite details.
PMPP (Programming Massively Parallel Processors) is paid and was not opened: name chapter titles only as optional reading.
Boehm's article, lecture slides and papers are copyrighted: own words, own code, own figures; no copied kernels. Write every kernel yourself, explain it, and keep it under about 40 lines.
Never spoof a browser; leave sites that refuse automated access. Never use Roitman (arXiv 2606.24937).

## The machine and the labs
RTX 3060 12 GB (cc 8.6, 28 SMs, 3584 cores, about 12.7 TFLOP/s FP32, 360 GB/s, PCIe 4 x16), Windows 11, no Visual Studio, no WSL. Python with CuPy, torch 2.11 (cu128), numba and numpy: `<labs folder>/.venv/Scripts/python`.
Kernels run through `cupy.RawModule` (grid given in BLOCKS, not threads; pass scalars as `np.int32(...)` and so on). Install nothing.
Every lab in a lesson: question, prediction from the model of the machine, short code the reader can run, our measured result, explanation of the gap. Run it yourself before writing it. State the card, sizes, repeats and
how it was timed (synchronise, warm up, best or median of n). Every measured number in the text comes from your run, labelled as measured on this card; run it twice on different occasions and give a range if it moves.
GPU sharing: several writers work at once and timings must not overlap. Wrap every GPU run: `until mkdir <labs folder>/.lock 2>/dev/null; do sleep 2; done; <run>; rmdir <labs folder>/.lock` (give the run `timeout 60` so the lock is always
released; release only a lock you took; if one is older than 5 minutes, say so in the report rather than removing it). Keep GPU memory under 10 GB, each run under a minute. Desktop programs may use the card: check `nvidia-smi` first.
In published text the environment is "CuPy with the CUDA toolkit wheels (`cupy-cuda12x[ctk]`)", with the pip command, not our path.

## Do not re-teach, link
Existing on the site: roofline as a definition, KV cache, quantisation, batching, serving (AI System Design, module `asd-inference-arch`, being rewritten now: link the module `#/m/asd-inference-arch`, not a lesson number); PBO, CSCV and deflated
Sharpe (`#/m/fml-backtest-overfitting/learn/<n>`, check the order in `data/`); Monte Carlo and SDE theory in the stochastic notes. Refer to other modules of this subject as "an earlier module" / "a later module" with the module's name.
Use quant examples wherever they fit: a panel of T dates × N stocks, rolling statistics, many backtests, Monte Carlo.

## Files (only your own module)
- `content/readings/gpu/<lesson-id>.html` (FULL), lesson ids `<module>-<n>`, for example `gpu-machine-1`
- `data/gpu/<module>.js` with complete lessons, cheatsheet and flashcards (12-18 each), 2-3 projects, frontier (3-5 recent papers or tools, opened and dated); `data/gpu/q/<module>.js` with 6-8 deep open questions and 5-7 multi-part scored
  problems with worked solutions. No multiple choice. Problems do not repeat a proof or example of the lesson. Run project acceptance criteria before writing them.
- `content/why/<module>.json` in the format of the existing ones
- figures 1-3 per FULL lesson: `tools/figs/<lesson-id with _>.py`, drawings in `content/figs/gpu/`
Not `data/index.js`, `subject.js`, labs, git, packing (except `node tools/pack-readings.mjs --check`), servers or sub-agents. Commands under a minute. Scratch files outside the repo.
Checks: `node --check` on both data files, formulas compile in KaTeX, rubric points add up, every number recomputed by a script.

## Report (under 500 words)
Files; labs run with predicted against measured; what could not be verified or opened; places where a source is wrong or outdated; what the reviewer should look at first.

## Lab scripts are kept
Copy the final script of every lab, runnable and with its expected output in a comment, to `<labs folder>/<module>/`. When a kernel is described but too long for the lesson, say in the lesson what it does
and give the part that carries the idea. The finished module `gpu-cuda` is the model for level and format.
