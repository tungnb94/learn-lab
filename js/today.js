/* Daily notice ("Hôm nay"): the first time the app opens each day it shows what the roadmap says to study today
   (today's block and its next unfinished tasks, tickable here, each with a link to where it is studied in the app), plus what else is waiting: reviews due, live forecasts
   to call or settle, ideas waiting more than a week. The 🔔 button in the top bar opens it again at any time.
   Reads js/roadmap.js (private roadmap via the helper, cached on the device), js/desk.js, js/inbox.js and the review queue. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SEEN = "lab-today-seen", AUTO = "lab-today-auto";
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const DAYS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const seenToday = () => get(SEEN, "") === ymd(new Date());
  const fmtH = h => (Math.round(h * 10) / 10).toString().replace(".", ",");
  const link = (u, t) => !u ? "" : u.startsWith("#") ? `<a href="${esc(u)}" data-go>${t}</a>` : `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;

  function others() {
    const out = [], n = f => { try { return f() || 0; } catch (e) { return 0; } };
    const due = n(() => window.LAB_DUE && window.LAB_DUE());
    if (due) out.push(`<li><a href="#/review" data-go>Ôn tập: <b>${due}</b> mục đến hạn</a></li>`);
    const d = window.LAB_DESK && window.LAB_DESK.brief ? (() => { try { return window.LAB_DESK.brief(); } catch (e) { return {}; } })() : {};
    if (d.todo) out.push(`<li><a href="#/desk/live" data-go>Macro desk: <b>${d.todo}</b> câu live chờ bạn chốt xác suất</a></li>`);
    if (d.due) out.push(`<li><a href="#/desk/live" data-go>Macro desk: <b>${d.due}</b> câu đã đến hạn, chờ chấm</a></li>`);
    const st = n(() => window.LAB_INBOX && window.LAB_INBOX.stale());
    if (st) out.push(`<li><a href="#/ideas" data-go>Ý tưởng: <b>${st}</b> ý chờ hơn một tuần, nghĩ tiếp hoặc bỏ</a></li>`);
    return out;
  }
  function roadmapHtml(r) {
    if (!r) return `<p class="meta">Đang lấy lộ trình…</p>`;
    if (!r.ok) return `<p class="meta">${esc(r.err)} Lộ trình là dữ liệu riêng, do helper trên máy tính gửi tới. Chạy <code>ask-claude.cmd</code>, hoặc trên điện thoại dán địa chỉ helper trong Ask Claude › Helper address.</p>`;
    const s = r.slot;
    return `<p class="meta">Tuần ${r.week} · ${esc(r.phase)}${s.h ? ` · ${s.h} giờ theo khung` : ""}${r.offline ? " · bản lưu trên thiết bị" : ""}</p>
      ${r.kind && r.kind.k !== "normal" ? `<p class="td-kind ${esc(r.kind.k)}"><b>${r.kind.k === "rest" ? "Tuần nghỉ" : "Tuần nhẹ"}</b> · ${esc(r.kind.t)}</p>` : ""}
      <h3 class="td-slot">${esc(s.t)}</h3>${r.math ? `<p class="td-math"><b>${esc(r.math)}</b></p>` : ""}<p class="meta">${esc(s.x)}</p>
      ${r.started ? "" : `<p class="td-warn">Chưa đặt ngày bắt đầu tuần 0 nên tạm coi tuần này là tuần 0. Đặt ở <a href="#/roadmap/today" data-go>Roadmap</a>.</p>`}
      ${r.tasks.length ? `<ul class="td-tasks">${r.tasks.map(t => `<li class="${t.gate ? "gate" : ""}${t.done ? " done" : ""}"><input type="checkbox" id="td-${esc(t.id)}" data-t="${esc(t.id)}"${t.done ? " checked" : ""}><label for="td-${esc(t.id)}">${esc(t.t)}${t.from ? `<span class="td-from">${esc(t.from)}</span>` : ""}</label>${t.r ? `<div class="td-r">${t.r}</div>` : ""}<span class="td-go">${t.s ? `<a href="${esc(t.s)}" data-go title="Mở phần cần học trong app">Học ▶</a>` : ""}<a href="#/roadmap/do/${esc(t.id)}" data-go title="Bàn làm việc: tài liệu, ghi chép, Claude">Làm ▶</a></span></li>`).join("")}</ul>
        ${r.left > r.tasks.length ? `<p class="meta"><a href="#/roadmap/today" data-go>+ ${r.left - r.tasks.length} việc khác nếu còn thời gian</a></p>` : ""}` : `<p>${esc(r.note)}</p>`}
      ${r.moved ? `<p class="meta"><a href="#/roadmap/today" data-go>${r.moved} việc đã dời sang ngày khác</a></p>` : ""}
      <p class="meta">Giờ đã học tuần này: <b>${fmtH(r.hWeek)}</b> / ${fmtH(r.target || 16)}${r.hToday ? ` · hôm nay ${fmtH(r.hToday)}` : ""}. Ghi giờ ở <a href="#/roadmap/today" data-go>Roadmap › Hôm nay</a>.</p>`;
  }
  let last = null;
  function render() {
    const d = new Date(), o = others();
    $("#tdBody").innerHTML = `<p class="meta">${DAYS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}</p>
      <section><h4>Theo lộ trình</h4>${roadmapHtml(last)}</section>
      ${o.length ? `<section><h4>Đang chờ bạn</h4><ul class="td-list">${o.join("")}</ul></section>` : ""}`;
  }
  async function open() {
    const dlg = $("#tdDlg"); if (!dlg || dlg.open) return;
    set(SEEN, ymd(new Date())); $("#tdBtn").classList.remove("dot");
    $("#tdAuto").checked = get(AUTO, "1") === "1";
    render(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    if (window.LAB_ROADMAP && window.LAB_ROADMAP.today) { last = await window.LAB_ROADMAP.today().catch(e => ({ ok: false, err: String(e.message || e) })); if (dlg.open) render(); }
    else { last = { ok: false, err: "Trang Roadmap chưa tải." }; render(); }
  }
  // Progress arrived from another device while the notice is open: "next lesson" may have moved on.
  document.addEventListener("lab:progress", async () => { const d = $("#tdDlg"); if (d && d.open && last && last.ok) { last = await window.LAB_ROADMAP.today().catch(() => last); if (d.open) render(); } });
  const close = () => { const d = $("#tdDlg"); if (d.close) d.close(); else d.removeAttribute("open"); };

  function boot() {
    const tools = $(".bar .tools");
    if (tools) tools.insertAdjacentHTML("afterbegin", `<button id="tdBtn" class="icon-btn" type="button" aria-label="Hôm nay học gì" title="Hôm nay học gì">🔔</button>`);
    document.body.insertAdjacentHTML("beforeend", `<dialog id="tdDlg" class="ib-dlg td-dlg" aria-label="Hôm nay"><h3>🔔 Hôm nay</h3><div id="tdBody"></div>
      <div class="row"><label class="meta td-auto"><input type="checkbox" id="tdAuto"> Tự hiện lần đầu mở app mỗi ngày</label><button class="btn" type="button" id="tdClose">Đóng</button><a class="btn primary" href="#/roadmap/today" data-go>Bắt đầu</a></div></dialog>`);
    if (!seenToday()) $("#tdBtn").classList.add("dot");
    $("#tdBtn").addEventListener("click", open);
    $("#tdClose").addEventListener("click", close);
    $("#tdAuto").addEventListener("change", e => set(AUTO, e.target.checked ? "1" : "0"));
    $("#tdDlg").addEventListener("click", e => {
      if (e.target.closest("[data-go]")) close();
      else if (e.target === $("#tdDlg")) close();   // click on the backdrop
    });
    $("#tdDlg").addEventListener("change", e => { const t = e.target.dataset && e.target.dataset.t; if (t && window.LAB_ROADMAP && window.LAB_ROADMAP.tick) { window.LAB_ROADMAP.tick(t, e.target.checked); e.target.closest("li").classList.toggle("done", e.target.checked); } });
    // Once the app has loaded its data (first route), show the notice if it has not been seen today.
    document.addEventListener("lab:route", () => { if (get(AUTO, "1") === "1" && !seenToday()) setTimeout(open, 300); }, { once: true });
    // An app left open overnight: show the new day's notice when it comes back to the screen.
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !seenToday()) { $("#tdBtn").classList.add("dot"); if (get(AUTO, "1") === "1") open(); } });
  }
  window.LAB_TODAY = { open };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
