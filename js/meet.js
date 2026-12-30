/* Board tab (#/meet): brainstorm sessions, meetings, decisions, follow-up tasks, documents. This code is public; everything written here is private:
   the local helper (tools/ask-server.mjs) serves the title and the document list from local/meet/content.json, and the records stay
   on this device and sync through the helper (/api/meet/state), last writer wins per record. "Tổng hợp" sends the ideas of one
   session to Claude through the helper (mode "board"), only when pressed; its draft enters the records only piece by piece, by tick. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CKEY = "lab-meet-content", SKEY = "lab-meet-state", TABS = [["", "Tổng quan"], ["y-tuong", "Brainstorm"], ["hop", "Cuộc họp"], ["quyet-dinh", "Quyết định"], ["viec", "Việc sau họp"], ["tai-lieu", "Tài liệu"]];
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let C = load(CKEY), S = Object.assign({ r: {} }, load(SKEY) || {}), root = null, tab = "", open = "", edit = "", q = "", status = "", timer = null, busy = false, again = false;
  const setStatus = t => { status = t; const el = $("#mtStatus"); if (el) el.textContent = t; };
  const merge = (a, b) => { const o = { r: Object.assign({}, a.r) }; for (const [k, v] of Object.entries((b && b.r) || {})) if (!o.r[k] || v.t > o.r[k].t) o.r[k] = v; return o; };
  async function api(p, opt) {
    const h = (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" }, headers = Object.assign({}, opt && opt.headers); if (h.key) headers["x-lab-key"] = h.key;
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
    try { const r = await fetch(h.url + p, Object.assign({}, opt, { headers, signal: ctl.signal })); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(tm); }
  }
  async function sync() {
    if (busy) { again = true; return false; }
    busy = true; let news = false;
    do {
      again = false; const before = JSON.stringify(S);
      try { const r = await api("/api/meet/state", { method: "POST", headers: { "content-type": "application/json" }, body: before }); S = merge(S, r.state); if (JSON.stringify(S) !== before) news = true; save(SKEY, S); setStatus("Đã đồng bộ qua helper"); }
      catch (e) { setStatus(e.message === "401" ? "Helper từ chối key: dán lại địa chỉ helper trong Ask Claude › Helper address" : "Đã lưu trên thiết bị này, sẽ đồng bộ khi kết nối được helper"); }
    } while (again);
    busy = false; return news;
  }
  const changed = () => { setStatus(save(SKEY, S) ? "Đã lưu trên thiết bị này" : "Trình duyệt chặn lưu trữ, dữ liệu sẽ mất khi đóng trang"); clearTimeout(timer); timer = setTimeout(sync, 700); };
  const put = (id, o) => { S.r[id] = Object.assign({}, S.r[id], o, { t: Math.max(Date.now(), ((S.r[id] || {}).t || 0) + 1) }); changed(); };
  const newId = n => Date.now().toString(36) + String(n || 0).padStart(3, "0") + Math.random().toString(36).slice(2, 8).padEnd(6, "0");   // ids sort in the order things were added

  /* ---------- records ---------- */
  const pad = n => String(n).padStart(2, "0"), ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()), today = () => ymd(new Date()), vn = s => s ? s.split("-").reverse().join("/") : "";
  const plus = n => { const d = new Date(); return ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
  const list = k => Object.entries(S.r).filter(([, x]) => x.k === k && !x.del).map(([id, x]) => Object.assign({ id }, x));
  const newest = (a, b) => (b.date || "").localeCompare(a.date || "") || b.t - a.t;
  const byDue = (a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.done ? (b.done || "").localeCompare(a.done) : (a.due || "9").localeCompare(b.due || "9"));
  const hit = x => !q || [x.text, x.why, x.title, x.who, x.notes].join(" ").toLowerCase().includes(q.toLowerCase());
  const SRC = { meet: ["hop", "Cuộc họp"], bs: ["y-tuong", "Brainstorm"] };
  const src = x => { const m = x.meet && S.r[x.meet]; return m && !m.del && SRC[m.k] ? `<a href="#/meet/${SRC[m.k][0]}/${x.meet}">${esc(m.title || SRC[m.k][1])} · ${vn(m.date)}</a>` : ""; };
  const people = () => [...new Set(list("act").map(x => x.who).concat(list("meet").flatMap(x => (x.who || "").split(","))).map(x => (x || "").trim()).filter(Boolean))].sort();
  const dl = () => `<datalist id="mtWho">${people().map(p => `<option value="${esc(p)}">`).join("")}</datalist>`;

  /* ---------- pieces ---------- */
  const btns = x => `<span class="mt-b"><button class="btn small" type="button" data-edit="${x.id}">Sửa</button><button class="btn small" type="button" data-del="${x.id}">Xoá</button></span>`;
  function actForm(x, meet) { x = x || {}; return `<form class="mt-form" data-form="act" data-id="${x.id || ""}" data-meet="${x.meet || meet || ""}"><label class="wide">Việc cần làm<input name="text" required maxlength="4000" value="${esc(x.text)}"></label><label>Người phụ trách<input name="who" list="mtWho" value="${esc(x.who)}"></label><label>Hạn<input name="due" type="date" value="${x.due || ""}"></label><span class="mt-b"><button class="btn primary" type="submit">${x.id ? "Lưu" : "Thêm việc"}</button>${x.id ? '<button class="btn" type="button" data-cancel>Huỷ</button>' : ""}</span></form>`; }
  function decForm(x, meet) { x = x || {}; return `<form class="mt-form" data-form="dec" data-id="${x.id || ""}" data-meet="${x.meet || meet || ""}"><label class="wide">Quyết định<input name="text" required maxlength="4000" value="${esc(x.text)}"></label><label class="wide">Lý do và phương án đã loại<textarea name="why" rows="2">${esc(x.why)}</textarea></label><label>Ngày chốt<input name="date" type="date" required value="${x.date || (meet && S.r[meet].date) || today()}"></label><label>Xem lại vào ngày (không bắt buộc)<input name="review" type="date" value="${x.review || ""}"></label><span class="mt-b"><button class="btn primary" type="submit">${x.id ? "Lưu" : "Thêm quyết định"}</button>${x.id ? '<button class="btn" type="button" data-cancel>Huỷ</button>' : ""}</span></form>`; }
  const act = (x, from) => edit === x.id ? `<li>${actForm(x)}</li>` : `<li class="${x.done ? "done" : x.due && x.due < today() ? "late" : ""}"><label><input type="checkbox" data-done="${x.id}"${x.done ? " checked" : ""}><span>${esc(x.text)}</span></label><p class="meta">${[x.who && esc(x.who), x.done ? "xong " + vn(x.done) : x.due ? (x.due < today() ? "<b>quá hạn " : "<b>hạn ") + vn(x.due) + "</b>" : "chưa có hạn", from !== false && src(x)].filter(Boolean).join(" · ")}</p>${btns(x)}</li>`;
  const dec = (x, from) => edit === x.id ? `<li>${decForm(x)}</li>` : `<li class="${x.st === "old" ? "done" : ""}"><div class="mt-t">${esc(x.text)}</div>${x.why ? `<p class="mt-why">${esc(x.why)}</p>` : ""}<p class="meta">${[vn(x.date), x.st === "old" ? "không còn hiệu lực" : x.review ? (x.review <= today() ? "<b>đến hạn xem lại " : "xem lại ") + vn(x.review) + (x.review <= today() ? "</b>" : "") : "", from !== false && src(x)].filter(Boolean).join(" · ")}</p><span class="mt-b"><button class="btn small" type="button" data-old="${x.id}">${x.st === "old" ? "Có hiệu lực lại" : "Hết hiệu lực"}</button>${btns(x)}</span></li>`;
  const ul = (a, f, none) => a.length ? `<ul class="mt-list">${a.map(f).join("")}</ul>` : `<p class="meta">${none}</p>`;
  const meetLi = m => `<li><a class="mt-t" href="#/meet/hop/${m.id}">${esc(m.title || "Chưa có tên")}</a><p class="meta">${[vn(m.date), esc(m.who), list("dec").filter(x => x.meet === m.id).length + " quyết định", list("act").filter(x => x.meet === m.id && !x.done).length + " việc chưa xong"].filter(Boolean).join(" · ")}</p></li>`;
  const search = () => `<input class="mt-q" id="mtQ" type="search" placeholder="Tìm trong mục này" aria-label="Tìm trong mục này" value="${esc(q)}">`;

  /* ---------- brainstorm ---------- */
  let ai = {};   // session id -> { busy, err }
  const ideas = id => list("idea").filter(x => x.meet === id).sort((a, b) => a.id < b.id ? -1 : 1), groups = id => [...new Set(ideas(id).map(x => x.grp || ""))].sort((a, b) => (a ? 1 : 0) - (b ? 1 : 0) || a.localeCompare(b, "vi"));
  const bsLi = m => `<li><a class="mt-t" href="#/meet/y-tuong/${m.id}">${esc(m.title || "Chưa có chủ đề")}</a><p class="meta">${vn(m.date)} · ${ideas(m.id).length} ý${m.sum ? " · đã tổng hợp" : ""}</p></li>`;
  const vBoards = () => `<div class="mt-row"><button class="btn primary" type="button" data-new="bs">Bắt đầu brainstorm</button>${search()}</div><div class="card">${ul(list("bs").filter(b => hit(b) || ideas(b.id).some(hit)).sort(newest), bsLi, q ? "Không có kết quả." : "Chưa có phiên nào. Bấm “Bắt đầu brainstorm”, gõ mỗi ý một dòng.")}</div>`;
  const ideaLi = (x, gs) => edit === x.id ? `<li><form class="mt-form" data-form="idea" data-id="${x.id}" data-meet="${x.meet}"><label class="wide">Ý<textarea name="text" rows="2" required>${esc(x.text)}</textarea></label><label class="wide">Nhóm<input name="grp" list="mtGrp" maxlength="100" value="${esc(x.grp)}"></label><span class="mt-b"><button class="btn primary" type="submit">Lưu</button><button class="btn" type="button" data-cancel>Huỷ</button></span></form></li>`
    : `<li class="mt-idea${x.star ? " mt-on" : ""}" draggable="true" data-idea="${x.id}"><button class="mt-star" type="button" data-star="${x.id}" aria-pressed="${!!x.star}" aria-label="Đánh dấu ý quan trọng">${x.star ? "★" : "☆"}</button><div>${esc(x.text)}</div><details><summary aria-label="Thao tác với ý này">⋯</summary><span class="mt-b"><button class="btn small" type="button" data-to="dec" data-i="${x.id}">Thành quyết định</button><button class="btn small" type="button" data-to="act" data-i="${x.id}">Thành việc</button><button class="btn small" type="button" data-edit="${x.id}">Sửa, đổi nhóm</button><button class="btn small" type="button" data-del="${x.id}">Xoá</button></span></details></li>`;
  const columns = id => groups(id).map(g => `<div class="mt-col" data-grp="${esc(g)}"><h3>${g ? esc(g) : "Chưa có nhóm"}</h3>${ul(ideas(id).filter(x => (x.grp || "") === g).sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0)), x => ideaLi(x), "")}</div>`).join("");
  function draft(id) {
    const st = ai[id] || {}; if (st.busy) return `<div class="card"><p role="status">Claude đang đọc các ý của bạn…</p><button class="btn small" type="button" data-stop="${id}">Dừng</button></div>`;
    let d; try { d = JSON.parse(S.r[id].ai || "null"); } catch (e) { } if (!d) return st.err ? `<div class="card"><p class="mt-err" role="alert">${esc(st.err)}</p></div>` : "";
    const rows = (k, a, f) => a.map((x, i) => `<li><label><input type="checkbox" data-pick="${k}:${i}"${k === "more" ? "" : " checked"}><span>${f(x)}</span></label></li>`).join(""), box = (t, h) => h ? `<h3>${t}</h3><ul class="mt-list">${h}</ul>` : "";
    return `<div class="card mt-ai">${st.err ? `<p class="mt-err" role="alert">${esc(st.err)}</p>` : ""}<h2>Claude đề xuất</h2><p class="meta">Bỏ tích những mục bạn không muốn giữ. Chưa có gì được ghi vào bảng cho tới khi bạn bấm “Đưa vào bảng”.</p>
      ${box("Tóm tắt", d.summary ? rows("sum", [d.summary], esc) : "")}${box("Gom nhóm các ý", d.groups.length ? rows("grp", [d.groups], g => g.map(x => `<b>${esc(x.name)}</b> (${x.ideas.length} ý)`).join(", ")) : "")}
      ${box("Quyết định đề xuất", rows("dec", d.decisions, x => `<b>${esc(x.text)}</b>${x.why ? "<br>" + esc(x.why) : ""}`))}${box("Việc cần làm", rows("act", d.actions, x => `<b>${esc(x.text)}</b>${x.who || x.due ? "<br>" + [esc(x.who), x.due && "hạn " + vn(x.due)].filter(Boolean).join(" · ") : ""}`))}
      ${box("Câu hỏi còn mở", rows("open", d.open, esc))}${box("Ý mới để cân nhắc", rows("more", d.more, esc))}
      <div class="mt-row"><button class="btn primary" type="button" data-apply="${id}">Đưa vào bảng</button><button class="btn" type="button" data-drop="${id}">Bỏ đề xuất này</button></div></div>`;
  }
  function vBoard(id) {
    const m = S.r[id]; if (!m || m.del) return `<div class="card"><p>Không tìm thấy phiên này. <a href="#/meet/y-tuong">Xem tất cả</a>.</p></div>`;
    const I = ideas(id), D = list("dec").filter(x => x.meet === id), A = list("act").filter(x => x.meet === id).sort(byDue);
    return `<p><a href="#/meet/y-tuong">← Tất cả phiên brainstorm</a></p><div class="card"><div class="mt-form" data-m="${id}"><label class="wide">Chủ đề hoặc câu hỏi<input name="title" maxlength="500" value="${esc(m.title)}"></label></div>
        <form class="mt-add" data-form="ideas" data-id="${id}"><label class="wide" for="mtIdea">Thêm ý</label><textarea id="mtIdea" name="text" rows="2" placeholder="Gõ một ý rồi nhấn Enter"></textarea><button class="btn primary" type="submit">Thêm</button></form><p class="meta">Mỗi dòng là một ý, dán nhiều dòng cũng được. Gõ “#Tên nhóm: ý” để xếp luôn vào nhóm. Kéo thả ý giữa các cột để đổi nhóm.</p></div>
      ${I.length ? `<div class="mt-row"><button class="btn primary" type="button" data-ai="${id}"${(ai[id] || {}).busy ? " disabled" : ""}>Tổng hợp bằng Claude</button><button class="btn" type="button" data-more="${id}"${(ai[id] || {}).busy ? " disabled" : ""}>Gợi thêm ý</button><span class="meta">Hai nút này gửi nội dung của phiên này tới Claude bằng tài khoản của bạn.</span></div>` : ""}
      ${draft(id)}<div class="mt-cols">${columns(id)}</div><datalist id="mtGrp">${groups(id).filter(Boolean).map(g => `<option value="${esc(g)}">`).join("")}</datalist>
      ${I.length || m.sum ? `<div class="card"><h2>Tổng hợp</h2><div class="mt-form" data-m="${id}"><label class="wide">Bạn sửa được trực tiếp, trang tự lưu<textarea name="sum" rows="${m.sum ? 10 : 4}">${esc(m.sum)}</textarea></label></div></div>` : ""}
      ${D.length ? `<div class="card"><h2>Quyết định từ phiên này</h2>${ul(D, x => dec(x, false))}</div>` : ""}${A.length ? `<div class="card"><h2>Việc từ phiên này</h2>${ul(A, x => act(x, false))}</div>` : ""}
      <div class="mt-row"><button class="btn" type="button" data-copy="${id}">Sao chép toàn bộ</button><button class="btn" type="button" data-del="${id}">Xoá phiên</button></div>`;
  }
  const str = (v, n) => typeof v === "string" ? v.trim().slice(0, n) : "", arr = v => Array.isArray(v) ? v.slice(0, 40) : [];
  function readDraft(text, I) {   // the reply is untrusted text: only known fields, plain strings, ideas that exist
    const a = text.indexOf("{"), z = text.lastIndexOf("}"); if (a < 0 || z < a) throw new Error("no json"); const j = JSON.parse(text.slice(a, z + 1)), used = new Set();
    const d = { summary: str(j.summary, 6000), groups: arr(j.groups).map(g => ({ name: str(g && g.name, 100), ideas: arr(g && g.ideas).map(n => I[Number(n) - 1]).filter(x => x && !used.has(x.id) && used.add(x.id)).map(x => x.id) })).filter(g => g.name && g.ideas.length),
      decisions: arr(j.decisions).map(x => ({ text: str(x && x.text, 2000), why: str(x && x.why, 4000) })).filter(x => x.text), actions: arr(j.actions).map(x => ({ text: str(x && x.text, 2000), who: str(x && x.who, 200), due: /^\d{4}-\d{2}-\d{2}$/.test((x && x.due) || "") ? x.due : "" })).filter(x => x.text),
      open: arr(j.open).map(x => str(x, 1000)).filter(Boolean), more: arr(j.more).map(x => str(x, 1000)).filter(Boolean) };
    if (!d.summary && !d.groups.length && !d.decisions.length && !d.actions.length && !d.open.length && !d.more.length) throw new Error("empty"); return d;
  }
  async function askAi(id, onlyMore) {
    const m = S.r[id], I = ideas(id), shown = () => tab === "y-tuong" && open === id && location.hash.startsWith("#/meet/y-tuong/"), show = () => { if (shown() && !edit) redraw(); };
    let body = `Today: ${today()}\nTopic: ${m.title || "(none)"}\n\nIdeas:\n` + I.map((x, i) => `${i + 1}. ${x.star ? "[starred] " : ""}${x.grp ? `[group: ${x.grp}] ` : ""}${x.text}`).join("\n") + (m.sum ? `\n\nEarlier summary, edited by the person:\n${m.sum.slice(0, 4000)}` : "") + (onlyMore ? "\n\nGive only new ideas (field more)." : "");
    if (body.length > 23000) { ai[id] = { err: "Phiên này quá dài để gửi một lần (trên khoảng 23.000 ký tự). Bạn tách bớt sang một phiên khác rồi thử lại." }; show(); return; }
    const ctl = new AbortController(); ai[id] = { busy: ctl }; show(); let text = "", err = "";
    try {
      const h = (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" }, r = await fetch(h.url + "/api/ask", { method: "POST", headers: { "content-type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ mode: "board", question: body, key: h.key, context: { item: "Board" } }) });
      if (!r.ok) throw new Error(r.status === 401 ? "Helper từ chối key." : r.status === 429 ? "Helper đang trả lời câu khác, thử lại sau ít phút." : "Helper báo lỗi " + r.status + ".");
      for (const line of (await r.text()).split("\n")) { if (!line.trim()) continue; const o = JSON.parse(line); if (o.type === "text") text += o.text; if (o.type === "error") err = "Claude báo lỗi: " + o.message; }
      if (!err) { let d; try { d = readDraft(text, I); } catch (e) { throw new Error("Claude trả lời không đúng định dạng. Bạn bấm lại lần nữa."); } put(id, { ai: JSON.stringify(d) }); }
    } catch (e) { err = e.name === "AbortError" ? "" : e instanceof TypeError ? "Không kết nối được helper. Các ý của bạn vẫn còn nguyên." : e.message; }
    ai[id] = { err }; show();
  }
  function applyDraft(id) {
    const d = JSON.parse(S.r[id].ai), on = k => [...root.querySelectorAll(`[data-pick^="${k}:"]`)].filter(b => b.checked).map(b => +b.dataset.pick.split(":")[1]), parts = [];
    if (on("sum").length) parts.push(d.summary); const op = on("open").map(i => "- " + d.open[i]); if (op.length) parts.push("Câu hỏi còn mở:\n" + op.join("\n"));
    if (on("grp").length) d.groups.forEach(g => g.ideas.forEach(i => { if (S.r[i] && !S.r[i].del) put(i, { grp: g.name }); }));
    on("dec").forEach(i => put(newId(), { k: "dec", text: d.decisions[i].text, why: d.decisions[i].why, date: today(), meet: id })); on("act").forEach(i => put(newId(), { k: "act", text: d.actions[i].text, who: d.actions[i].who, due: d.actions[i].due, date: today(), meet: id }));
    on("more").forEach((i, n) => put(newId(n), { k: "idea", text: d.more[i], date: today(), meet: id }));
    const old = S.r[id].sum; put(id, Object.assign({ ai: "" }, parts.length ? { sum: (old ? old + "\n\n" + vn(today()) + ":\n" : "") + parts.join("\n\n") } : {})); ai[id] = {};
  }
  function addIdeas(id, text) { text.split(/\n/).map(s => s.replace(/^\s*[-*•]\s+/, "").trim()).filter(Boolean).forEach((s, n) => { const g = s.match(/^#([^:]{1,100}):\s*(.+)$/); put(newId(n), { k: "idea", text: (g ? g[2] : s).slice(0, 4000), grp: g ? g[1].trim() : "", date: today(), meet: id }); }); }
  function redraw() {   // keeps what is being typed in the "add" box
    const a = $("#mtIdea", root), v = a && a.value, f = a && document.activeElement === a, y = scrollY; draw(); const b = $("#mtIdea", root); if (b && a) { b.value = v; if (f) b.focus({ preventScroll: true }); } scrollTo(0, y);
  }

  /* ---------- views ---------- */
  function vHome() {
    const A = list("act").filter(x => !x.done).sort(byDue), late = A.filter(x => x.due && x.due < today()), soon = A.filter(x => x.due && x.due >= today() && x.due <= plus(7)), D = list("dec").filter(x => x.st !== "old"), rev = D.filter(x => x.review && x.review <= plus(7));
    return `<div class="mt-row"><button class="btn primary" type="button" data-new="bs">Bắt đầu brainstorm</button><button class="btn" type="button" data-new="meet">Ghi cuộc họp mới</button>${C.lane ? `<a class="btn" href="${esc(C.lane)}">Việc trong Roadmap</a>` : ""}</div>
      <div class="card"><h2>Quá hạn và trong 7 ngày tới</h2>${ul(late.concat(soon), x => act(x), A.length ? `Không có việc nào đến hạn. Còn ${A.length} việc hạn xa hơn hoặc chưa có hạn.` : "Chưa có việc nào.")}</div>
      ${rev.length ? `<div class="card"><h2>Quyết định cần xem lại</h2>${ul(rev, x => dec(x))}</div>` : ""}
      <div class="mt-2"><div class="card"><h2>Brainstorm gần đây</h2>${ul(list("bs").sort(newest).slice(0, 5), bsLi, "Chưa có phiên nào.")}</div><div class="card"><h2>Quyết định gần đây</h2>${ul(D.sort(newest).slice(0, 5), x => dec(x), "Chưa có quyết định nào.")}</div><div class="card"><h2>Họp gần đây</h2>${ul(list("meet").sort(newest).slice(0, 5), meetLi, "Chưa có cuộc họp nào. ")}</div></div>`;
  }
  function vMeet(id) {
    const m = S.r[id]; if (!m || m.del) return `<div class="card"><p>Không tìm thấy cuộc họp này. <a href="#/meet/hop">Xem tất cả cuộc họp</a>.</p></div>`;
    const D = list("dec").filter(x => x.meet === id).sort((a, b) => a.t - b.t), A = list("act").filter(x => x.meet === id).sort(byDue);
    return `<p><a href="#/meet/hop">← Tất cả cuộc họp</a></p><div class="card"><div class="mt-form" data-m="${id}"><label class="wide">Tên cuộc họp<input name="title" maxlength="300" value="${esc(m.title)}"></label><label>Ngày<input name="date" type="date" value="${m.date || ""}"></label><label>Người tham gia (cách nhau bằng dấu phẩy)<input name="who" value="${esc(m.who)}"></label><label class="wide">Nội dung trao đổi<textarea name="notes" rows="10">${esc(m.notes)}</textarea></label></div></div>
      <div class="card"><h2>Quyết định</h2>${ul(D, x => dec(x, false), "Chưa có.")}${decForm(null, id)}</div><div class="card"><h2>Việc sau họp</h2>${ul(A, x => act(x, false), "Chưa có.")}${actForm(null, id)}</div>
      <div class="mt-row"><button class="btn" type="button" data-copy="${id}">Sao chép biên bản</button><button class="btn" type="button" data-del="${id}">Xoá cuộc họp</button><span class="meta" id="mtMsg" role="status"></span></div>`;
  }
  const vMeets = () => `<div class="mt-row"><button class="btn primary" type="button" data-new="meet">Ghi cuộc họp mới</button>${search()}</div><div class="card">${ul(list("meet").filter(hit).sort(newest), meetLi, q ? "Không có kết quả." : "Chưa có cuộc họp nào.")}</div>`;
  const vDecs = () => { const D = list("dec").filter(hit).sort(newest), a = D.filter(x => x.st !== "old"), o = D.filter(x => x.st === "old"); return `<div class="mt-row">${search()}</div><div class="card"><h2>Đang có hiệu lực</h2>${ul(a, x => dec(x), q ? "Không có kết quả." : "Chưa có quyết định nào.")}</div>${o.length ? `<div class="card"><h2>Không còn hiệu lực</h2>${ul(o, x => dec(x))}</div>` : ""}<div class="card"><h2>Thêm quyết định</h2>${decForm()}</div>`; };
  const vActs = () => { const A = list("act").filter(hit).sort(byDue), o = A.filter(x => !x.done), d = A.filter(x => x.done); return `<div class="mt-row">${search()}</div><div class="card"><h2>Chưa xong</h2>${ul(o, x => act(x), q ? "Không có kết quả." : "Không còn việc nào.")}${actForm()}</div>${d.length ? `<details class="card"${q ? " open" : ""}><summary>Đã xong (${d.length})</summary>${ul(d, x => act(x))}</details>` : ""}`; };
  function vDocs() {
    const g = {}; (C.docs || []).forEach(d => { (g[d.g] = g[d.g] || []).push(d); });
    return `<div class="card"><h2>Link của bạn</h2>${ul(list("doc").sort((a, b) => (a.text || "").localeCompare(b.text || "", "vi")), x => `<li><a class="mt-t" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.text)}</a><span class="mt-b"><button class="btn small" type="button" data-del="${x.id}">Xoá</button></span></li>`, "Thêm link Google Drive, bảng tính hoặc biên bản để mở nhanh.")}<form class="mt-form" data-form="doc"><label>Tên<input name="text" required maxlength="300"></label><label>Link (https://…)<input name="url" type="url" required pattern="https?://.+"></label><span class="mt-b"><button class="btn primary" type="submit">Thêm link</button></span></form></div>
      <div class="card"><h2>File trên máy tính</h2><p class="meta">Trình duyệt không mở thẳng file trên máy được: bấm “Sao chép đường dẫn” rồi dán vào File Explorer.</p>${Object.entries(g).map(([k, a]) => `<h3>${esc(k)}</h3>${ul(a, d => `<li><div class="mt-t">${esc(d.n)}</div><p class="meta">${esc(d.p)}</p><span class="mt-b"><button class="btn small" type="button" data-path="${esc(d.p)}">Sao chép đường dẫn</button></span></li>`)}`).join("")}</div>`;
  }
  function draw() {
    const body = tab === "y-tuong" ? open ? vBoard(open) : vBoards() : tab === "hop" ? open ? vMeet(open) : vMeets() : tab === "quyet-dinh" ? vDecs() : tab === "viec" ? vActs() : tab === "tai-lieu" ? vDocs() : vHome();
    root.innerHTML = `<div class="mt"><header class="mod-h"><h1>${esc(C.title)}</h1>${C.lede ? `<p class="lede">${esc(C.lede)}</p>` : ""}<p class="meta" id="mtStatus" role="status">${esc(status)}</p></header><nav class="tabs" aria-label="Các mục">${TABS.map(([k, l]) => `<a href="#/meet${k ? "/" + k : ""}"${k === tab ? ' class="on" aria-current="page"' : ""}>${l}</a>`).join("")}</nav><section class="mt-v">${body}</section>${dl()}<p class="meta">Mọi thứ ở trang này chỉ nằm trên máy và các thiết bị của bạn, trừ phiên brainstorm mà bạn bấm gửi cho Claude.</p></div>`;
  }
  function minutes(id) {
    const m = S.r[id], D = list("dec").filter(x => x.meet === id).sort((a, b) => a.t - b.t), A = list("act").filter(x => x.meet === id).sort(byDue);
    const I = groups(id).map(g => "\n" + (g || "Các ý") + ":\n" + ideas(id).filter(x => (x.grp || "") === g).map(x => "- " + (x.star ? "★ " : "") + x.text).join("\n")).join("\n");
    return [`${m.title || "Cuộc họp"} (${vn(m.date)})`, m.sum && "\nTổng hợp:\n" + m.sum, I, m.who && "Tham gia: " + m.who, m.notes && "\nNội dung:\n" + m.notes, D.length && "\nQuyết định:\n" + D.map(x => "- " + x.text + (x.why ? " (lý do: " + x.why + ")" : "")).join("\n"), A.length && "\nViệc cần làm:\n" + A.map(x => "- " + x.text + (x.who ? " · " + x.who : "") + (x.due ? " · hạn " + vn(x.due) : "") + (x.done ? " · đã xong" : "")).join("\n")].filter(Boolean).join("\n");
  }
  const copy = (t, b) => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { b.textContent = "Đã sao chép"; }, () => { b.textContent = "Trình duyệt chặn sao chép"; });
  function wire(el) {
    if (el.dataset.meet) return; el.dataset.meet = 1;
    const mine = e => C && root && location.hash.startsWith("#/meet") && e.target.closest(".mt");
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || !mine(e)) return; const d = b.dataset;
      if (d.new) { const id = newId(); put(id, { k: d.new, date: today(), title: "" }); location.hash = "#/meet/" + SRC[d.new][0] + "/" + id; }
      else if (d.star) { put(d.star, { star: S.r[d.star].star ? "" : "1" }); redraw(); }
      else if (d.to) { const x = S.r[d.i], id = newId(); put(id, { k: d.to, text: x.text, date: today(), meet: x.meet }); edit = id; draw(); const f = $(".mt [data-id='" + id + "'] input", root); if (f) f.focus(); }
      else if (d.ai || d.more) askAi(d.ai || d.more, !!d.more);
      else if (d.stop) { const s = ai[d.stop]; if (s && s.busy) s.busy.abort(); }
      else if (d.apply) { applyDraft(d.apply); draw(); }
      else if (d.drop) { put(d.drop, { ai: "" }); draw(); }
      else if (d.edit) { edit = d.edit; draw(); const f = $(".mt [data-id='" + edit + "'] input, .mt [data-id='" + edit + "'] textarea", root); if (f) f.focus(); }
      else if ("cancel" in d) { edit = ""; draw(); }
      else if (d.old) { put(d.old, { st: S.r[d.old].st === "old" ? "" : "old" }); draw(); }
      else if (d.copy) copy(minutes(d.copy), b);
      else if (d.path) copy(d.path, b);
      else if (d.del) {
        const x = S.r[d.del], big = !!SRC[x.k], kids = big ? list("idea").filter(y => y.meet === d.del) : [], n = big ? Object.values(S.r).filter(y => y.meet === d.del && !y.del && y.k !== "idea").length : 0;
        if (!confirm(big ? (x.k === "bs" ? `Xoá phiên này và ${kids.length} ý trong đó?` : "Xoá cuộc họp này và nội dung ghi chép?") + (n ? ` ${n} quyết định và việc của nó vẫn được giữ.` : "") : "Xoá mục này?")) return;
        [d.del, ...kids.map(y => y.id)].forEach(i => { S.r[i] = { k: S.r[i].k, t: Math.max(Date.now(), S.r[i].t + 1), del: true }; }); changed(); if (big) location.hash = "#/meet/" + SRC[x.k][0]; else redraw();
      }
    });
    el.addEventListener("change", e => { if (mine(e) && e.target.dataset.done) { put(e.target.dataset.done, { done: e.target.checked ? today() : "" }); draw(); } });
    el.addEventListener("input", e => {
      if (!mine(e)) return; const m = e.target.closest("[data-m]");
      if (m) put(m.dataset.m, { [e.target.name]: e.target.value });   // a meeting is saved while you type
      if (e.target.id === "mtQ") { q = e.target.value; const at = e.target.selectionStart; draw(); const f = $("#mtQ", root); f.focus(); f.setSelectionRange(at, at); }
    });
    el.addEventListener("keydown", e => { if (mine(e) && e.target.id === "mtIdea" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); } });
    let drag = "";
    el.addEventListener("dragstart", e => { const i = mine(e) && e.target.closest("[data-idea]"); drag = i ? i.dataset.idea : ""; if (i) e.dataTransfer.setData("text/plain", i.innerText); });
    el.addEventListener("dragover", e => { if (drag && e.target.closest(".mt-col")) e.preventDefault(); });
    el.addEventListener("drop", e => { const c = drag && e.target.closest(".mt-col"); if (!c) return; e.preventDefault(); put(drag, { grp: c.dataset.grp }); drag = ""; redraw(); });
    el.addEventListener("submit", e => {
      if (!mine(e)) return; e.preventDefault(); const f = e.target, k = f.dataset.form, v = Object.fromEntries([...new FormData(f)].map(([a, b]) => [a, String(b).trim()])); if (!v.text) return;
      if (k === "ideas") { addIdeas(f.dataset.id, v.text); $("#mtIdea", root).value = ""; redraw(); $("#mtIdea", root).focus(); return; }
      if (k === "doc" && !/^https?:\/\//i.test(v.url)) return;
      const id = f.dataset.id || newId(), extra = f.dataset.meet ? { meet: f.dataset.meet } : {}; if (!f.dataset.id && k === "act") extra.date = today();
      put(id, Object.assign({ k }, v, extra)); edit = ""; draw(); if (!f.dataset.id) { const n = $(`.mt [data-form="${k}"][data-id=""] [name=text]`, root) || $(`.mt [data-form="${k}"] [name=text]`, root); if (n) n.focus(); }
    });
  }
  function noContent(el, why) {
    el.innerHTML = `<header class="mod-h"><h1>Board</h1><p class="lede">Ghi chép ở đây là dữ liệu riêng: nó không nằm trên trang công khai mà nằm trên máy của bạn và được helper gửi tới app.</p></header><div class="card"><h3>Chưa lấy được dữ liệu</h3><p>${esc(why)}</p><ol><li>Trên máy tính: đóng cửa sổ helper rồi chạy lại <code>ask-claude.cmd</code> trong thư mục learn-lab.</li><li>Trên điện thoại: bật Tailscale và dán địa chỉ helper vào Ask Claude › Helper address.</li></ol><p><button class="btn primary" type="button" id="mtRetry">Thử lại</button></p></div>`;
    $("#mtRetry", el).addEventListener("click", () => view(el, tab, open));
  }
  async function view(el, sub, id) {
    tab = TABS.some(t => t[0] === sub) ? sub : ""; open = tab === "hop" || tab === "y-tuong" ? id || "" : ""; root = el; edit = ""; q = ""; wire(el);
    const at = location.hash, here = () => location.hash === at, typing = () => { const f = document.activeElement; return f && f !== el && el.contains(f) && /INPUT|TEXTAREA/.test(f.tagName); };
    if (C) { draw(); if (open && S.r[open] && !S.r[open].title) { const f = $("[data-m] [name=title]", el); if (f) setTimeout(() => f.focus(), 0); } } else el.innerHTML = `<p class="meta">Đang lấy dữ liệu từ helper…</p>`;
    try { const fresh = await api("/api/meet"); if (!C || JSON.stringify(fresh) !== JSON.stringify(C)) { C = fresh; save(CKEY, C); if (here() && !typing()) draw(); } }
    catch (e) { if (!C) { if (here()) noContent(el, e.message === "401" ? "Helper từ chối key." : e.message === "404" ? "Helper đang chạy là bản cũ, hoặc máy này chưa có local/meet/content.json." : "Không kết nối được helper."); return; } }
    if (await sync() && here() && !typing() && !edit) draw();
  }
  window.LAB_MEET = { view };
})();
