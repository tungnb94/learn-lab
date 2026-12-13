// App shell for "Cân thăng bằng": world map, levels of 5 rounds, exam mode, parent corner, progress in localStorage.
import { WORLDS, LEVEL, generate, makeExam, gradeExam, starsFor, EXAM_TYPES } from "./logic.js";
import { Board } from "./board.js";
import * as V from "./voice.js";
import { sfx, unlockAudio, confetti, soundOn } from "./fx.js";

const KEY = "kids-balance-v1";
const ROUNDS = 5;
const STICKERS = ["🦄", "🐬", "🦖", "🚀", "🌈", "🍦", "🎈", "🦋", "🐳", "🌟", "🏆", "🎠", "🦁", "🐧", "🍭", "🚂", "🎨", "🐙", "🦜", "🌻", "🍩", "🛸", "🐞", "🎉", "🦒", "🐢", "🍓", "⛵", "🎸", "🐼"];
const fresh = () => ({ levels: {}, stats: {}, exams: [], stickers: [], settings: { voice: true, rate: 0.9, sound: true }, unlockAll: false });
let S = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.levels) { const f = fresh(); return { ...f, ...s, settings: { ...f.settings, ...s.settings } }; } } catch (e) { /* ignore */ }
  return fresh();
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
function applySettings() { V.configure({ on: S.settings.voice, rate: S.settings.rate }); soundOn(S.settings.sound); }
applySettings();
V.initVoice();

const app = document.getElementById("app");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let board = null;
const killBoard = () => { if (board) { board.destroy(); board = null; } };

/* ---------------- unlocking ---------------- */
const ORDER = WORLDS.flatMap((w) => w.levels.map((l) => ({ ...l, world: w.id })));
const stars = (id) => (S.levels[id] && S.levels[id].stars) || 0;
function unlocked(id) {
  if (S.unlockAll) return true;
  const i = ORDER.findIndex((l) => l.id === id);
  for (let j = i - 1; j >= 0; j--) if (!ORDER[j].optional) return stars(ORDER[j].id) >= 2;
  return true;
}
const examUnlocked = () => S.unlockAll || WORLDS[1].levels.every((l) => stars(l.id) >= 2);
const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);

/* ---------------- first tap unlocks sound and voice ---------------- */
addEventListener("pointerdown", () => { unlockAudio(); V.unlockVoice(); }, { capture: true });
document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(".tok, .gcard, .scale, .tray-item, .pool-item, .slot, button")) e.preventDefault(); });

function header(left, mid, right = "") {
  return `<header class="top">${left}<div class="mid">${mid}</div>${right}</header>`;
}
const btn = (cls, label, aria) => `<button type="button" class="icon ${cls}" aria-label="${esc(aria)}">${label}</button>`;

/* ---------------- world map ---------------- */
function showMap() {
  killBoard();
  V.stopSpeech();
  const worlds = WORLDS.map((w) => {
    const open = unlocked(w.levels[0].id);
    return `<section class="world ${open ? "" : "locked"}" style="--wc:${w.color}">
      <h2><span class="wic">${w.icon}</span>${w.id}. ${esc(w.name)}</h2>
      <div class="levels">${w.levels.map((l) => {
        const u = unlocked(l.id), st = stars(l.id);
        return `<button type="button" class="lvl ${u ? "" : "locked"} ${l.optional ? "opt" : ""}" data-l="${l.id}" aria-label="${esc(l.title)}">
          <span class="ic">${u ? l.icon : "🔒"}</span><span class="stars">${starStr(st)}</span><small>${esc(l.title)}</small></button>`;
      }).join("")}</div></section>`;
  }).join("");
  const last = S.exams[S.exams.length - 1];
  app.innerHTML = `<div class="screen map">
    ${header(`<span class="logo" aria-hidden="true">⚖️</span>`, `<h1>Cân thăng bằng</h1>`, btn("spk", "🔊", "Nghe hướng dẫn") + `<button type="button" class="icon gear" aria-label="Góc bố mẹ: giữ 2 giây"><span>⚙️</span><i class="ring"></i></button>`)}
    <div class="worlds">${worlds}
      <section class="world examw ${examUnlocked() ? "" : "locked"}" style="--wc:#F9A825">
        <h2><span class="wic">🏆</span>Luyện thi</h2>
        <div class="levels"><button type="button" class="lvl exam-btn ${examUnlocked() ? "" : "locked"}" aria-label="Luyện thi">
          <span class="ic">${examUnlocked() ? "📝" : "🔒"}</span><span class="stars">${last ? last.score + "/" + last.n : "10 câu"}</span><small>${examUnlocked() ? "Đề 10 câu" : "Mở sau thế giới 2"}</small></button></div>
      </section>
    </div>
    <section class="stickers"><h3>Sticker của con</h3><div class="shelf">${S.stickers.length ? S.stickers.map((s) => `<span>${s}</span>`).join("") : "<small>Được 2 sao ở một màn để nhận sticker!</small>"}</div></section>
  </div>`;
  app.querySelectorAll(".lvl[data-l]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.l;
    if (!unlocked(id)) { sfx.retry(); V.speak("Màn này chưa mở. Con chơi màn trước, được hai sao là mở nhé."); return; }
    sfx.tap(); startLevel(id);
  }));
  app.querySelector(".exam-btn").addEventListener("click", () => {
    if (!examUnlocked()) { sfx.retry(); V.speak("Luyện thi sẽ mở khi con xong thế giới thứ hai."); return; }
    showExamIntro();
  });
  app.querySelector(".spk").addEventListener("click", () => V.speak("Chào con! Chạm vào một màn chơi để bắt đầu. Được hai sao thì màn sau sẽ mở."));
  longPress(app.querySelector(".gear"), showParent);
}
function longPress(el, fn) {
  let t = null;
  const stop = () => { clearTimeout(t); t = null; el.classList.remove("holding"); };
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); el.classList.add("holding"); t = setTimeout(() => { stop(); fn(); }, 2000); });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => el.addEventListener(ev, stop));
  el.addEventListener("click", () => { if (!t) V.speak("Góc này dành cho bố mẹ."); });
}

/* ---------------- a level: 5 rounds ---------------- */
let run = null;
function startLevel(id) { run = { id, round: 0, first: 0, hints: 0 }; showRound(); }
function showRound() {
  killBoard();
  const lv = LEVEL[run.id];
  const p = generate(run.id, run.round);
  app.innerHTML = `<div class="screen play w${lv.world}">
    ${header(btn("home", "🏠", "Về bản đồ"), `<div class="dots">${Array.from({ length: ROUNDS }, (_, i) => `<i class="${i < run.round ? "done" : i === run.round ? "now" : ""}"></i>`).join("")}</div><div class="ttl">${esc(lv.title)}</div>`, btn("spk", "🔊", "Nghe lại câu hỏi"))}
    <p class="prompt">${esc(p.prompt.text)}</p>
    <div class="board-host"></div></div>`;
  app.querySelector(".home").addEventListener("click", showMap);
  app.querySelector(".spk").addEventListener("click", () => V.speak(p.prompt.say));
  board = new Board(app.querySelector(".board-host"), p, {
    mode: "play",
    onSolved: (r) => {
      const st = S.stats[p.type] || (S.stats[p.type] = { n: 0, first: 0, hints: 0, wrongs: 0 });
      st.n++; st.first += r.firstTry ? 1 : 0; st.hints += r.hints; st.wrongs += r.wrongs;
      run.first += r.firstTry ? 1 : 0; run.hints += r.hints;
      save();
      run.round++;
      if (run.round < ROUNDS) showRound(); else showResult();
    },
  });
  setTimeout(() => board && !board.dead && V.speak(p.prompt.say), 350);
}
function showResult() {
  killBoard();
  const id = run.id, lv = LEVEL[id], n = starsFor(run.first, ROUNDS);
  const rec = S.levels[id] || (S.levels[id] = { stars: 0, plays: 0 });
  const before = rec.stars;
  rec.stars = Math.max(rec.stars, n); rec.plays++;
  let sticker = null;
  if (n >= 2 && !rec.sticker) { const left = STICKERS.filter((s) => !S.stickers.includes(s)); sticker = left[Math.floor(Math.random() * left.length)] || STICKERS[0]; rec.sticker = sticker; S.stickers.push(sticker); }
  save();
  const next = ORDER[ORDER.findIndex((l) => l.id === id) + 1];
  const nextOpen = next && unlocked(next.id);
  app.innerHTML = `<div class="screen result">
    <h2>${esc(lv.title)}</h2>
    <div class="bigstars">${[0, 1, 2].map((i) => `<span class="${i < n ? "on" : ""}" style="--d:${i * 0.35}s">★</span>`).join("")}</div>
    ${sticker ? `<div class="sticker-won"><span>${sticker}</span><small>Sticker mới!</small></div>` : ""}
    <p class="meta">Đúng ngay lần đầu: ${run.first}/${ROUNDS}</p>
    <div class="row">
      <button type="button" class="big again" aria-label="Chơi lại">↺</button>
      ${nextOpen ? `<button type="button" class="big go" aria-label="Màn tiếp">▶</button>` : ""}
      <button type="button" class="big home" aria-label="Về bản đồ">🏠</button>
    </div></div>`;
  sfx.win(); confetti(140);
  const msg = n === 3 ? "Tuyệt vời! Con được ba sao!" : n === 2 ? "Giỏi lắm! Con được hai sao!" : "Con được một sao. Chơi lại để được thêm sao nhé!";
  V.speak(msg + (sticker ? " Con nhận được một sticker mới!" : "") + (next && nextOpen && before < 2 && n >= 2 ? " Màn mới đã mở!" : ""));
  app.querySelector(".again").addEventListener("click", () => startLevel(id));
  app.querySelector(".home").addEventListener("click", showMap);
  const go = app.querySelector(".go"); if (go) go.addEventListener("click", () => startLevel(next.id));
}

/* ---------------- exam ---------------- */
let exam = null;
function unlockedTypes() { return ORDER.filter((l) => unlocked(l.id) && EXAM_TYPES.includes(l.id)).map((l) => l.id); }
function showExamIntro() {
  killBoard();
  const hist = S.exams.slice(-5).reverse();
  app.innerHTML = `<div class="screen result exam-intro">
    <h2>📝 Luyện thi</h2>
    <p class="meta">10 câu, trộn các dạng con đã học. Không có gợi ý. Làm xong mới chấm điểm.</p>
    ${hist.length ? `<div class="hist">${hist.map((h) => `<span>${new Date(h.t).toLocaleDateString("vi-VN")}: <b>${h.score}/${h.n}</b></span>`).join("")}</div>` : ""}
    <div class="row"><button type="button" class="big go" aria-label="Bắt đầu">▶</button><button type="button" class="big home" aria-label="Về bản đồ">🏠</button></div></div>`;
  V.speak("Luyện thi: mười câu. Con làm hết rồi mới chấm điểm nhé. Bấm nút xanh để bắt đầu.");
  app.querySelector(".go").addEventListener("click", () => { exam = { items: makeExam(unlockedTypes()), answers: [] }; showExamQ(0); });
  app.querySelector(".home").addEventListener("click", showMap);
}
function showExamQ(i) {
  killBoard();
  const it = exam.items[i], n = exam.items.length;
  app.innerHTML = `<div class="screen play exam">
    ${header(btn("home", "🏠", "Về bản đồ"), `<div class="ttl">Câu ${i + 1}/${n}</div>`, btn("spk", "🔊", "Nghe lại câu hỏi"))}
    <p class="prompt">${esc(it.exam.prompt.text)}${it.exam.multi ? ' <b class="multi">Chọn nhiều</b>' : ""}</p>
    <div class="board-host"></div>
    <div class="exam-nav"><button type="button" class="big next" disabled>${i + 1 < n ? "Câu tiếp ▶" : "Nộp bài ✔"}</button></div></div>`;
  const next = app.querySelector(".next");
  app.querySelector(".home").addEventListener("click", showMap);
  const say = () => V.speak(it.exam.prompt.say + (it.exam.multi ? " Có thể có nhiều đáp án đúng." : ""));
  app.querySelector(".spk").addEventListener("click", say);
  board = new Board(app.querySelector(".board-host"), it.p, { mode: "exam", exam: it.exam, onChange: (a) => { exam.answers[i] = a; next.disabled = !a.length; } });
  next.addEventListener("click", () => { sfx.tap(); if (i + 1 < n) showExamQ(i + 1); else showExamEnd(); });
  setTimeout(() => board && !board.dead && say(), 350);
}
function showExamEnd(save1 = true) {
  killBoard();
  const res = exam.items.map((it, i) => gradeExam(it, exam.answers[i]));
  const score = res.filter(Boolean).length, n = res.length;
  if (save1 && !exam.saved) {
    exam.saved = true;
    S.exams.push({ t: Date.now(), score, n, types: exam.items.map((it, i) => [it.p.type, res[i] ? 1 : 0]) });
    S.exams = S.exams.slice(-50);
    save();
  }
  app.innerHTML = `<div class="screen result exam-end">
    <h2>Kết quả: ${score}/${n}</h2>
    <div class="bigstars">${[0, 1, 2].map((k) => `<span class="${k < (score >= 9 ? 3 : score >= 6 ? 2 : 1) ? "on" : ""}" style="--d:${k * 0.35}s">★</span>`).join("")}</div>
    <p class="meta">Chạm vào một câu để xem lời giải.</p>
    <div class="tiles">${res.map((ok, i) => `<button type="button" class="tile ${ok ? "ok" : "no"}" data-i="${i}"><b>${i + 1}</b><span>${ok ? "✔" : "✘"}</span></button>`).join("")}</div>
    <div class="row"><button type="button" class="big again" aria-label="Làm đề mới">↺</button><button type="button" class="big home" aria-label="Về bản đồ">🏠</button></div></div>`;
  if (save1) { sfx.win(); if (score >= 6) confetti(140); V.speak("Con làm đúng " + V.numWord(score) + " trên " + V.numWord(n) + " câu." + (score >= 8 ? " Giỏi quá!" : " Mình xem lại các câu sai nhé.")); }
  app.querySelectorAll(".tile").forEach((b) => b.addEventListener("click", () => showReview(+b.dataset.i)));
  app.querySelector(".again").addEventListener("click", () => { exam = { items: makeExam(unlockedTypes()), answers: [] }; showExamQ(0); });
  app.querySelector(".home").addEventListener("click", showMap);
}
function showReview(i) {
  killBoard();
  const it = exam.items[i];
  const ok = gradeExam(it, exam.answers[i]);
  app.innerHTML = `<div class="screen play exam review">
    ${header(btn("back", "◀", "Quay lại kết quả"), `<div class="ttl">Câu ${i + 1} ${ok ? "✔" : "✘"}</div>`, btn("spk", "🔊", "Nghe lại câu hỏi"))}
    <p class="prompt">${esc(it.exam.prompt.text)}</p>
    <div class="board-host"></div></div>`;
  app.querySelector(".back").addEventListener("click", () => showExamEnd(false));
  app.querySelector(".spk").addEventListener("click", () => V.speak(it.exam.prompt.say));
  board = new Board(app.querySelector(".board-host"), it.p, { mode: "review", exam: it.exam, chosen: exam.answers[i] || [] });
  V.speak(ok ? "Câu này con làm đúng." : "Câu này chưa đúng. Bấm Xem lời giải nhé.");
}

/* ---------------- parent corner ---------------- */
function showParent() {
  killBoard();
  V.stopSpeech();
  const vi = V.voiceInfo();
  const rows = ORDER.map((l) => {
    const st = S.stats[l.id];
    if (!st || !st.n) return `<tr><td>${esc(l.title)}</td><td>${starStr(stars(l.id))}</td><td>–</td><td>–</td><td>–</td></tr>`;
    return `<tr><td>${esc(l.title)}</td><td>${starStr(stars(l.id))}</td><td>${st.n}</td><td>${Math.round((100 * st.first) / st.n)}%</td><td>${(st.hints / st.n).toFixed(1)}</td></tr>`;
  }).join("");
  const needy = ORDER.filter((l) => S.stats[l.id] && S.stats[l.id].n >= 3).map((l) => ({ l, r: (S.stats[l.id].hints + S.stats[l.id].wrongs) / S.stats[l.id].n })).filter((x) => x.r > 0.5).sort((a, b) => b.r - a.r).slice(0, 3);
  const hist = S.exams.slice().reverse().slice(0, 12);
  app.innerHTML = `<div class="screen parent">
    ${header(btn("home", "◀", "Về bản đồ"), "<h1>Góc bố mẹ</h1>")}
    <div class="pgrid">
      <section class="pcard wide"><h3>Theo dạng bài</h3>
        <table><thead><tr><th>Dạng bài</th><th>Sao</th><th>Số lượt</th><th>Đúng ngay lần đầu</th><th>Gợi ý / lượt</th></tr></thead><tbody>${rows}</tbody></table>
        <p class="note">${needy.length ? "Bé hay cần gợi ý ở: <b>" + needy.map((x) => esc(x.l.title)).join(", ") + "</b>." : "Chưa đủ dữ liệu để biết dạng nào bé hay cần gợi ý (cần ít nhất 3 lượt mỗi dạng)."}</p></section>
      <section class="pcard"><h3>Lịch sử luyện thi</h3>${hist.length ? `<ul class="hist">${hist.map((h) => `<li>${new Date(h.t).toLocaleString("vi-VN")}: <b>${h.score}/${h.n}</b></li>`).join("")}</ul>` : "<p class='note'>Chưa có bài thi nào.</p>"}</section>
      <section class="pcard"><h3>Giọng đọc và âm thanh</h3>
        <label class="sw"><input type="checkbox" id="pv" ${S.settings.voice ? "checked" : ""}> Đọc to câu hỏi</label>
        <label class="sw">Tốc độ đọc <input type="range" id="pr" min="0.6" max="1.2" step="0.05" value="${S.settings.rate}"> <output id="pro">${S.settings.rate}</output></label>
        <label class="sw"><input type="checkbox" id="ps" ${S.settings.sound ? "checked" : ""}> Hiệu ứng âm thanh</label>
        <button type="button" class="pbtn" id="ptest">🔊 Nghe thử</button>
        <p class="note">Giọng đang dùng: <b>${vi.hasVi ? esc(vi.name) : "chưa tìm thấy giọng tiếng Việt"}</b>.</p>
        ${vi.hasVi ? "" : `<p class="note warn">Máy tính bảng chưa có giọng tiếng Việt, nên câu hỏi có thể không được đọc. Trên Samsung/Android: <b>Cài đặt → Quản lý chung → Chuyển văn bản thành giọng nói</b> (Text-to-speech) → chọn <b>Dịch vụ lời nói của Google</b> (Google Speech Services) → bấm ⚙ → <b>Cài đặt dữ liệu giọng nói</b> → tải <b>Tiếng Việt</b>. Sau đó mở lại trò chơi.</p>`}
      </section>
      <section class="pcard"><h3>Tiến độ</h3>
        <label class="sw"><input type="checkbox" id="pu" ${S.unlockAll ? "checked" : ""}> Mở khóa tất cả các màn</label>
        <button type="button" class="pbtn danger" id="preset">Đặt lại tiến độ</button>
        <p class="note">Tiến độ chỉ lưu trên máy này, không gửi đi đâu.</p></section>
      <section class="pcard wide"><h3>Cách chơi (cho bố mẹ)</h3>
        <ul class="howto">
          <li><b>Đổi 🔁</b>: kéo một cân nhỏ đang thăng bằng và thả lên một vật trên cân khác; mọi vật loại đó trên đĩa được đổi sang phần bằng nó (ví dụ 1 ngôi sao → 2 trái tim).</li>
          <li><b>Bỏ cặp ✂️</b>: chạm một vật ở đĩa trái rồi một vật giống hệt ở đĩa phải (hoặc hai số) của cùng một cân: cả hai biến mất, cân vẫn thăng bằng.</li>
          <li><b>Thử trên cân ⚖️</b>: khi chọn một số, số đó được đặt lên đĩa "?" và cân nghiêng theo trọng lượng thật; ở dạng bắc cầu, bấm Thử rồi chạm một nhóm để đặt nhóm đó lên cân.</li>
          <li><b>Gợi ý</b>: sai lần 1 cân lắc nhẹ; lần 2 sáng lên cân mẫu hoặc cặp cần bỏ; lần 3 máy làm mẫu từng bước rồi để bé làm lại. Nút 💡 đi thẳng tới nấc gợi ý tiếp theo.</li>
          <li>Mỗi màn 5 lượt. Đúng ngay lần đầu 4–5 lượt: 3 sao; 2–3 lượt: 2 sao. Màn sau mở khi màn trước có ít nhất 2 sao. Luyện thi mở sau thế giới 2.</li>
          <li>Mọi đề do máy sinh ngẫu nhiên và được kiểm tra chặt: đáp án đúng đúng với mọi bộ trọng lượng khớp với các cân, phương án sai thì sai với ít nhất một bộ.</li>
        </ul></section>
    </div></div>`;
  app.querySelector(".home").addEventListener("click", showMap);
  const set = () => { save(); applySettings(); };
  app.querySelector("#pv").addEventListener("change", (e) => { S.settings.voice = e.target.checked; set(); });
  app.querySelector("#pr").addEventListener("input", (e) => { S.settings.rate = +e.target.value; app.querySelector("#pro").textContent = e.target.value; set(); });
  app.querySelector("#ps").addEventListener("change", (e) => { S.settings.sound = e.target.checked; set(); });
  app.querySelector("#ptest").addEventListener("click", () => V.speak("Một ngôi sao nặng bằng hai trái tim. Con giỏi quá!"));
  app.querySelector("#pu").addEventListener("change", (e) => { S.unlockAll = e.target.checked; save(); });
  const rb = app.querySelector("#preset");
  rb.addEventListener("click", () => {
    if (!rb.classList.contains("confirm")) { rb.classList.add("confirm"); rb.textContent = "Bấm lần nữa để xóa hết"; setTimeout(() => { rb.classList.remove("confirm"); rb.textContent = "Đặt lại tiến độ"; }, 4000); return; }
    const settings = S.settings; S = fresh(); S.settings = settings; save(); showParent();
  });
}

// test hook for automated checks (no personal data)
globalThis.__kids = { get state() { return S; }, showMap, startLevel, get board() { return board; }, showParent, showExamIntro };
showMap();
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("../sw.js").catch(() => {}));
