# Learner log — "Cân thăng bằng"

The game records what the child does so the parent can analyse it later. The data is private. It stays on the tablet and is copied only to the parent's own computer.

## Where the data lives

| Place | What | Written by |
|---|---|---|
| Tablet browser, IndexedDB `kids-log`, store `events` (keyPath `id`) | every event, plus a local flag `_s` (0 = not sent, 1 = acknowledged by the helper, 2 = refused by the helper) | `kids/log.js` |
| Tablet browser, localStorage `kids-log-ev` | fallback store if IndexedDB fails (keeps the last 5,000 events) | `kids/log.js` |
| Parent's computer, `%LOCALAPPDATA%\learn-lab-ask\kids\events-YYYY-MM.jsonl` (the same private folder as the helper key and the notes) | one JSON event per line, deduplicated by `id`, split by the month of the event | `tools/ask-server.mjs` |
| A download, `can-thang-bang-<date>.json` | `{app, schema, exported_t, events: [...]}`, from the parent corner's "Xuất dữ liệu (JSON)" button | `kids/log.js` |

Nothing goes into the repository. The site is a public GitHub Pages repo, so the running app writes only to the browser's own storage and to the helper. The helper writes outside the study folder. Do not copy the data into `local/`, `content/` or `data/`.

Other localStorage keys: `kids-log-buf` (a short-lived copy of unsaved events, written when the page is hidden), `kids-log-sync` (last sync time and error), `kids-log-helper` (the helper address the parent entered, including its key) and `kids-log-trimmed` (how many old events were dropped to stay under the cap).

## Privacy rules

- The log never stores names or free text from the child. It records only game identifiers (level ids, item kinds such as `star` or `cat`, numbers), times and settings.
- Device information is coarse: viewport size, pixel ratio, orientation, the userAgent *platform* string (for example "Android"), touch points, whether the app was started from the home screen, and the name of the Vietnamese voice if one was found.
- The tablet sends events only to the helper address the parent sets, or to the Study Lab helper address if that is already set in the same browser. Until one of those is set, the game does not sync on its own, so the child never sees a "local network" permission prompt. The parent can press "Đồng bộ ngay" to sync to the default `http://127.0.0.1:8787`.
- The helper refuses events that do not match the schema. It checks event names, id formats, key names, string length (200 or less), array length (400 or less), nesting depth, the number range and the size of each event (64 KB or less). It also refuses any request that is not from the study site itself on that computer or that does not carry the key.

## Storage and sync behaviour

- Logging only pushes onto an in-memory array. The buffer is written to IndexedDB every 4 s and when the page is hidden or closed, with a synchronous localStorage copy as insurance.
- The cap is 50,000 events on the tablet. When it is passed, the oldest events are deleted, and the parent corner shows a warning with the number deleted and how many of those had never been sent.
- Sync sends unsent events to `POST /api/kids/events` in batches of up to 1,500 events or about 1.5 MB. The helper accepts at most 2 MB and 5,000 events per request. Ids the helper acknowledges are marked as sent. Anything else is retried later: 8 s after start, then every 2 minutes, backing off to 30 minutes after errors, and also when the page is hidden. Duplicate ids are acknowledged but not written again.
- `GET /api/kids/status` returns `{count, last_t, files}`.

## Event schema (v 1)

Every event has these fields:

| field | type | meaning |
|---|---|---|
| `id` | string | random, unique |
| `v` | 1 | schema version |
| `t` | number | ms since epoch (tablet clock) |
| `sid` | string | session id, new for each page load |
| `ev` | string | event type, from the list below |

| `ev` | extra fields |
|---|---|
| `session_start` | `app` (game version), `device {w, h, dpr, orient, platform, touch, standalone}`, `voice {found, name, available, count}`, `settings {voice, rate, sound}`, `unlock_all`, `stars_total`. Stamped with the page start time and written about 1.5 s later, after the voices have loaded. |
| `visibility_hidden`, `visibility_visible`, `session_end` | `on_ms` (time since the page opened), `vis_ms` (time the page was visible). `session_end` is written on `pagehide`, which Android may skip, so use the last `vis_ms` of the session. |
| `problem` | one per round, written when the round ends; fields below |
| `level_end` | `level, world, run, stars, best_before, rounds, first` (rounds right first time), `hints, ms, sticker` |
| `exam_end` | `run, exam_seed, types, score, n, ms, items: [{type, correct, ms, chosen, right}]` |
| `unlock` | `level` (a level id, or `exam`), `via` (`stars` or `unlock_all`) |
| `settings_change` | `key` (`voice`, `rate`, `sound`, `unlock_all`, `reset_progress`), `value` |

### `problem`

| field | meaning |
|---|---|
| `mode` | `play`, `exam` or `review` (looking at an exam answer afterwards) |
| `level`, `type`, `world`, `round` | level id, problem type, world 1–4, round index (0–4 in a level; question index in an exam) |
| `d` | difficulty 0–4 (equal to the round index in play) |
| `gen` | `{type, d, seed}`. `generate(type, d, seed)` in `kids/logic.js` rebuilds exactly this problem; `regenerate(gen)` does the same. |
| `exam_gen` | exam and review only: `{exam_seed, types, n, i}`. `regenerate(exam_gen)` rebuilds the question with the same options in the same order. Also `q_index, chosen, correct_opts, n_opts, multi, correct`. |
| `run` | id shared by the rounds of one level attempt, or the questions of one exam |
| `sum` | compact problem summary: `w` (hidden weights), `scales` as `[L, R, rel]`, `extra` (mobile), `q` (the question: kind, left/rightBase/unit/max, options, target, tray, …), `ans` |
| `acts` | the actions, each `{a, dt, …}` with `dt` in ms from the start of the round (400 at most; `acts_cut` counts any extra). `auto: true` marks things the game did on its own. |
| `first_try` | play: solved with no wrong answer and no demo. Exam: the answer was correct. |
| `wrongs`, `hints`, `hint_btn`, `max_rung`, `demo` | wrong answers; help used (button hints plus 1 if the demo ran); 💡 presses; highest hint rung reached (1 shake, 2 highlight, 3 demo); whether the demo ran |
| `ms`, `first_ms` | time on the round; time to the child's first action (`null` if none) |
| `outcome` | `solved`, `abandoned`, `exam-answered` or `reviewed` |

Action kinds (`a`):

| `a` | fields | meaning |
|---|---|---|
| `ans` | `v`, `ok` (`empty` when "Xong" was pressed with nothing chosen) | an answer: number, `L`/`R`, an option index, an index list, an order, or the drag pan |
| `hint` | `rung`, `via` (`auto` after a wrong answer, `button` for 💡) | a hint |
| `demo` | – | the worked solution was shown (auto) |
| `solution` | – | "Xem lời giải" in review |
| `tool` | `tool` (`sub`, `cancel`, `try`, `reset`), for `try` on transitive also `on` | a tool chip was tapped |
| `sub` | `from, to, side, k, ok, err` | a Đổi drop (err: `tilt`, `overlap`, `nokind`, `few`, `num`, `empty`) |
| `cancel` | `scale, k, ok` (`err: "mismatch"`, `k2`) | a Bỏ cặp pair |
| `try` | `o` | Thử: an option was put on the scale (transitive) |
| `drag` | `src` (`scale`, `tray`, `pool`), `from` or `k` | a drag started |
| `drag_cancel` | `why` (`no_target`, `outside`, `pointercancel`) | a drag was dropped on nothing |
| `add`, `remove` | `k` (`full`) | drag type: an item was put on or taken off the right pan |
| `place`, `unplace` | `k, slot` | order type: the podium |
| `toggle` | `o, on` | an option was picked or unpicked (multi-choice in play) |
| `choose` | `o, v` | exam: an option was tapped; `v` is the current choice |
| `speak` | – | 🔊 "nghe lại" |
| `read` | `scale` | a given scale was tapped to hear it |
| `hear_option` | `o` | review: an option was tapped to hear it |

## Analysis

```
python tools/kids-report.py                      # reads %LOCALAPPDATA%\learn-lab-ask\kids\events-*.jsonl
python tools/kids-report.py can-thang-bang-2026-12-13.json
python tools/kids-report.py --csv problems.csv   # one row per problem, for pandas or a spreadsheet
```

The report prints:

- sessions and minutes per day;
- for each problem type and week, the first-try rate, median solve time, hint rate, abandon rate and time to the first action;
- the most common wrong answers, with the offset from the right answer on the number pad;
- tool and help use;
- the abandon rate for each type;
- the levels finished;
- the exam score trend and exam accuracy by type.

It uses only the standard library. If pandas is installed, it also prints a weekly pivot. To look at one problem again, use `node -e 'import("./kids/logic.js").then(L => console.log(L.regenerate(GEN)))'`, where GEN is the `gen` or `exam_gen` from the log.

`tools/test-kids.mjs` checks that every type regenerates exactly from a logged `gen` (and exam items from `exam_gen`). It also checks that the helper's validator (`kids/log-schema.js`) accepts real events and refuses malformed ones.
