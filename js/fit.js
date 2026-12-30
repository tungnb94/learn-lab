/* Training tab (#/fit). This code is public; the plan is private: the local helper (tools/ask-server.mjs) serves it from
   local/fit/content.json, which is never committed. Weights and daily ticks stay on this device and sync through the helper,
   last writer wins per date. Drawings of the exercises: js/fit-figs.js. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CKEY = "lab-fit-content", SKEY = "lab-fit-state";
  const TABS = [["hom-nay", "Hôm nay"], ["tap-luyen", "Lịch tập"], ["dong-tac", "Động tác"], ["thuc-don", "Thực đơn"], ["thuc-pham", "Thực phẩm"], ["theo-doi", "Theo dõi"], ["tong-quan", "Tổng quan"], ["sinh-hoat", "Sinh hoạt"], ["khoa-hoc", "Cơ sở khoa học"]];
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const fig = (k, label) => window.LAB_FIGS ? window.LAB_FIGS.svg(k, label) : "";
  // which drawing goes with each exercise: four steps per exercise, with a band and with a mat only
  const FB = { squat: ["wallsquat", "squat", "squatband", "splitband"], push: ["wallpush", "kneepush", "push", "pushband"], row: ["rowseat", "rowstand", "row1", "rowstand"], hinge: ["bridge", "bridge1", "bridgeband", "bridge1band"], plank: ["kneeplank", "plank", "taps", "planklift"],
    lunge: ["lungewall", "lunge", "lungeband", "split"], pulldown: ["pulldownkneel", "pulldown", "pulldown1", "pulldown"], press: ["pressseat", "press", "pike", "pike"], rdl: ["gmband", "rdlband", "rdlband", "rdl1band"], face: ["pullapart", "facepull", "facepull", "faceext"], deadbug: ["deadbugbent", "deadbug", "deadbugband", "deadbugband"] };
  const FN = { squat: ["wallsquat", "squat", "squat", "squat15"], push: ["wallpush", "kneepush", "push", "push"], lunge: ["lungewall", "lunge", "lunge", "split"], hinge: ["bridge", "bridge1", "bridge", "bridge1"], deadbug: ["deadbugbent", "deadbug", "deadbug", "deadbug"], row: ["towel", "towel", "towel1", "towel"],
    pulldown: ["superman", "supermanpull", "snowangel", "supermanpull"], press: ["pikeshort", "pike", "pike", "pike"], rdl: ["gm", "rdl1wall", "rdl1", "rdl1"], face: ["raiseT", "raiseY", "raiseW", "raiseYTW"] };
  const FQ = { "joint rotation warm up routine": "joints", "cat cow stretch": "catcow", "resistance band pull apart": "pullapart", "partial squat wall assisted": "wallsquat", "glute bridge proper form": "bridge", "wall push up beginner": "wallpush", "arm circles warm up": "armcircle", "standing quad stretch": "quadstretch",
    "seated hamstring stretch": "hamstretch", "figure 4 glute stretch lying": "figure4", "wall chest stretch": "cheststretch", "child's pose stretch": "child", "side plank proper form": "sideplank", "knee side plank beginner": "kneesideplank", "bird dog exercise proper form": "birddog", "kneeling hip flexor stretch": "hipflexor", "side lying thoracic rotation": "openbook" };

  /* ---------- state ---------- */
  const blank = () => ({ w: {}, d: {}, set: { t: 0 } });
  let C = load(CKEY), S = Object.assign(blank(), load(SKEY) || {}), root = null, tab = "hom-nay", week = null, level = 0, menu = "", status = "", timer = null, busy = false, again = false;
  const setStatus = t => { status = t; const el = $("#fitStatus"); if (el) el.textContent = t; };
  function merge(a, b) {
    b = Object.assign(blank(), b || {}); const o = { w: Object.assign({}, a.w), d: Object.assign({}, a.d), set: (b.set.t || 0) > (a.set.t || 0) ? b.set : a.set };
    for (const f of ["w", "d"]) for (const [k, v] of Object.entries(b[f])) if (!o[f][k] || v.t > o[f][k].t) o[f][k] = v;
    return o;
  }
  async function api(p, opt) {
    const h = (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" }, headers = Object.assign({}, opt && opt.headers); if (h.key) headers["x-lab-key"] = h.key;
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
    try { const r = await fetch(h.url + p, Object.assign({}, opt, { headers, signal: ctl.signal })); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(tm); }
  }
  async function sync() {
    if (busy) { again = true; return; }
    busy = true; let news = false;
    do {
      again = false;
      try { const r = await api("/api/fit/state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(S) }), m = merge(S, r.state); if (JSON.stringify(m) !== JSON.stringify(S)) news = true; S = m; save(SKEY, S); setStatus("Đã đồng bộ qua helper"); }
      catch (e) { setStatus(e.message === "401" ? "Helper từ chối key: dán lại địa chỉ helper trong Ask Claude › Helper address" : "Đã lưu trên thiết bị này, sẽ đồng bộ khi kết nối được helper"); }
    } while (again);
    busy = false; return news;
  }
  const changed = () => { setStatus(save(SKEY, S) ? "Đã lưu trên thiết bị này" : "Trình duyệt chặn lưu trữ, dữ liệu sẽ mất khi đóng trang"); clearTimeout(timer); timer = setTimeout(sync, 700); };

  /* ---------- dates, week ---------- */
  const pad = n => String(n).padStart(2, "0"), ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()), day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const vn = s => s.split("-").reverse().join("/"), n1 = x => x.toFixed(1).replace(".", ","), num = x => String(x).replace(".", ",");
  const monday = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7), dow = () => (new Date().getDay() + 6) % 7;
  const weights = () => Object.entries(S.w).filter(([, x]) => x.kg != null).map(([date, x]) => ({ date, kg: x.kg, waist: x.waist })).sort((a, b) => a.date < b.date ? -1 : 1);
  const startDay = () => S.set.start || (weights()[0] || {}).date || ymd(new Date());
  const since = date => Math.round((day(date) - day(startDay())) / 864e5) / 7;
  function nowWeek() { const w = Math.round((monday(new Date()) - monday(day(startDay()))) / (7 * 864e5)) + 1; return w < 1 ? 1 : w <= 20 ? w : 17 + (w - 17) % 4; }   // after week 20: weeks 17 to 20 again
  const walkKey = () => S.set.walk || "mid", equip = () => S.set.equip || "none";
  const setOpt = o => { S.set = Object.assign({}, S.set, o, { t: Date.now() }); changed(); };
  const phaseOf = w => C.PHASES.find(p => w >= p.from && w <= p.to), phaseNo = p => C.PHASES.indexOf(p);

  /* ---------- exercises ---------- */
  const yt = q => q ? `<a class="yt" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}" target="_blank" rel="noopener" aria-label="Xem video hướng dẫn trên YouTube">▶ Video</a>` : "";
  const alt = k => equip() === "none" ? C.NOBAND[k] : null;
  const exName = (k, i) => { const a = alt(k), x = a && (a.all ? a.all[i] : a[i]); return x ? x[0] : C.EXS[k].lv[i]; };
  const exQ = (k, i) => { const a = alt(k), x = a && (a.all ? a.all[i] : a[i]); return x ? x[1] : C.QMAP[k][i]; };
  const exFig = (k, i) => ((equip() === "none" && FN[k]) || FB[k])[i];
  const cue = k => (alt(k) && alt(k).cue) || C.EXS[k].cue, exN = k => (alt(k) && alt(k).n) || C.EXS[k].n;
  const UNI = /1 tay|1 chân|Split|luân phiên/;
  const warm = () => C.WARM.map(r => equip() === "none" && r[2] === "resistance band pull apart" ? ["Xoay cánh tay, mở ngực", "15 lần", "arm circles warm up"] : r);
  const figFor = r => FQ[r[2]] || (/Đi bộ/.test(r[0]) ? "march" : "");
  const moves = rows => `<ul class="fx small-fx">${rows.map(r => `<li>${fig(figFor(r), r[0])}<div><b>${r[0]}</b><span>${r[1]}</span>${yt(r[2])}</div></li>`).join("")}</ul>`;
  function main_(key, w) {
    const p = phaseOf(w), s = C.SESS[key], sets = w === p.deload ? p.sets - 1 : p.sets, groups = p.superset ? s.pairs : s.ex.map(e => [e]); let out = "";
    groups.forEach((g, gi) => g.forEach((k, i) => {
      const e = C.EXS[k], name = exName(k, p.lv), uni = e.uni || UNI.test(name), vol = e.hold ? `${sets} × ${p.hold[w]} giây` : k === "deadbug" ? `${sets} × ${p.core}` : `${sets} × ${p.reps[w]}${uni ? "/bên" : ""}`;
      const rest = p.superset ? (g.length > 1 && i === 0 ? "chuyển ngay sang bài sau" : "nghỉ 60–90 giây") : "nghỉ " + (e.hold || k === "deadbug" || k === "face" ? "45 giây" : p.rest);
      out += `<li>${fig(exFig(k, p.lv), name)}<div>${p.superset && g.length > 1 ? `<span class="pill p-mod">Cặp ${gi + 1}</span>` : ""}<b>${name}</b><span class="vol">${vol}</span><span>${rest}</span><p>${cue(k)}</p>${yt(exQ(k, p.lv))}</div></li>`;
    }));
    const fin = p.finisher ? `<div class="note green"><b>Vòng kết thúc, 6 phút ${C.finNote}:</b> làm 30 giây, nghỉ 30 giây, lặp 6 lần lần lượt các bài: squat nhanh không nhảy, chống đẩy, ${equip() === "none" ? "kéo khăn, leo núi chậm (mountain climber), superman, plank." : "kéo dây ngang, leo núi chậm (mountain climber), kéo dây xuống, plank."}</div>` : "";
    return `<ul class="fx">${out}</ul>${fin}`;
  }
  const strength = (key, w) => `<p class="small">${phaseOf(w).effort} · ${phaseOf(w).tempo}</p><h4 class="sub">1. Khởi động (~7 phút)</h4>${moves(warm())}<h4 class="sub">2. Phần chính (~25–30 phút)</h4>${main_(key, w)}<h4 class="sub">3. Giãn cơ (~5 phút)</h4>${moves(C.COOL)}`;
  function days(w) {
    const p = phaseOf(w), wk = C.WALKS[walkKey()].walk[phaseNo(p)], one = (k, b) => `<div class="one">${fig(k)}<div>${b}</div></div>`;
    return [["Thứ 2", C.SESS.A.t + " · ~40 phút", strength("A", w), 1],
      ["Thứ 3", "Bơi", one("swim", `<p>${C.SWIM[w]}</p><p class="small">Giữ mức hơi mệt nhưng vẫn thở đều. Ưu tiên bể nước ấm. Uống nước sau khi bơi.</p>`)],
      ["Thứ 4", "Đi bộ nhanh + core nhẹ", one("walk", `<p><b>Đi bộ nhanh ${wk}</b>, vẫn nói chuyện được.</p>`) + `<h4 class="sub">Core và giãn cơ, 10 phút</h4>${moves(C.MOB[w])}`],
      ["Thứ 5", C.SESS.B.t + " · ~40 phút", strength("B", w), 1],
      ["Thứ 6", "Đi bộ nhanh", one("walk", `<p><b>Đi bộ nhanh ${wk}.</b> Có thể chia thành 2–3 lần, ví dụ 10 phút sau mỗi bữa ăn.</p>`)],
      ["Thứ 7", "Bơi", one("swim", `<p>${C.SWIM[w]}</p><p class="small">Có thể đổi kiểu bơi so với thứ 3 (ếch, sải) cho đa dạng.</p>`)],
      ["Chủ nhật", "Nghỉ chủ động", `<p>Nghỉ. Đi bộ thong thả cho đủ số bước. Giãn cơ 10 phút nếu thấy cứng người. Chuẩn bị đồ ăn cho tuần mới.</p>`]];
  }
  const phaseInfo = w => { const p = phaseOf(w); return `<div class="menu-head"><h3>Tuần ${w} · ${p.name}</h3>${w === p.deload ? '<span class="pill p-weak">Tuần nhẹ: bớt 1 hiệp</span>' : ""}</div><p>${p.goal}</p><p class="small">Mục tiêu đi bộ: ${C.WALKS[walkKey()].steps[phaseNo(p)]} bước/ngày · Ăn: ${C.eat[w <= 4 ? 0 : 1]}</p>`; };

  /* ---------- tabs ---------- */
  function vToday() {
    const w = nowWeek(), d = days(w)[dow()], t = ymd(new Date()), last = weights().slice(-1)[0], gap = last ? Math.round((day(t) - day(last.date)) / 864e5) : null;
    return `<div class="card">${phaseInfo(w)}<form class="row" id="stForm"><label class="f" for="stDate">Tuần 1 bắt đầu từ ngày<input type="date" id="stDate" value="${startDay()}"></label></form><p class="small">Nếu bạn đã nghỉ một thời gian, đổi ngày này để bắt đầu lại từ tuần phù hợp với sức mình.</p></div>
      ${gap == null || gap >= 7 ? `<div class="note"><b>${gap == null ? "Chưa có số cân nào." : `Lần cân gần nhất là ${vn(last.date)} (${num(last.kg)} kg), ${gap} ngày trước.`}</b> <a href="#/fit/theo-doi">Ghi cân nặng hôm nay</a>.</div>` : ""}
      <div class="card"><h2>Việc hằng ngày</h2><div class="checks" id="checks"></div><p class="small">14 ngày gần nhất. Ô càng đậm, càng hoàn thành nhiều mục.</p><div class="streak" id="streak"></div></div>
      <div class="card${d[3] ? " strength" : ""}"><p class="eyebrow">${d[0]}</p><h2>${d[1]}</h2>${d[2]}</div>`;
  }
  const seg = (id, label, opts, cur) => `<div class="seg" role="group" aria-label="${label}" id="${id}">${opts.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${t}</button>`).join("")}</div>`;
  const equipSeg = () => seg("equipSeg", "Dụng cụ", [["none", "Chỉ có thảm"], ["band", "Có dây kháng lực"]], equip());
  function fillPlan() {
    const w = week, p = phaseOf(w), K = C.WALKS[walkKey()], here = nowWeek();
    $("#equipSeg", root).outerHTML = equipSeg(); $$("#walkSeg button", root).forEach(b => b.setAttribute("aria-pressed", b.dataset.walk === walkKey()));
    $("#walkNote", root).textContent = `Bạn ${K.now}. Số bước tăng dần theo giai đoạn. Tốc độ dự kiến ~${num(K.r1)} kg/tuần ở tuần 1–4, ~${num(K.r2)} kg/tuần sau đó, đạt ${C.goal} kg sau khoảng ${K.weeks} tuần. Đi bộ ít hơn thì giảm chậm hơn, không cần ăn bớt thêm.`;
    $("#weekChips", root).innerHTML = Array.from({ length: 20 }, (_, i) => i + 1).map(i => `<button type="button" data-w="${i}" aria-pressed="${i === w}" class="${phaseOf(i).from === i && i > 1 ? "ph-start" : ""}${i === here ? " here" : ""}"${i === here ? ' title="Tuần hiện tại"' : ""}>${i}</button>`).join("");
    $("#phaseInfo", root).innerHTML = phaseInfo(w);
    $("#weekPlan", root).innerHTML = days(w).map((d, i) => { const on = w === here && i === dow(); return `<details class="dcard${d[3] ? " strength" : ""}"${on || (w !== here && i === 0) ? " open" : ""}><summary><span class="dname">${d[0]}</span><span class="dtitle">${d[1]}</span>${on ? '<span class="pill p-mod">Hôm nay</span>' : ""}</summary><div class="dbody">${d[2]}</div></details>`; }).join("");
    $("#ladder", root).innerHTML = `<thead><tr><th>Bài</th>${C.PHASES.map((x, i) => `<th class="${x === p ? "cur" : ""}">GĐ${i + 1} · tuần ${x.from}–${x.to}</th>`).join("")}</tr></thead><tbody>${Object.keys(C.EXS).map(k => `<tr><td><b>${exN(k)}</b></td>${[0, 1, 2, 3].map(i => `<td class="${C.PHASES[i] === p ? "cur" : ""}">${exName(k, i)}</td>`).join("")}</tr>`).join("")}</tbody>`;
    figs();
  }
  function vMoves() {
    const cur = phaseNo(phaseOf(nowWeek())), seen = {}; [...warm(), ...C.COOL, ...C.MOB[1], ...C.MOB[20]].forEach(r => { seen[figFor(r)] = r; });
    return `<div class="card"><h2>Hình minh họa các động tác</h2><p>Hình chuyển động giữa tư thế đầu và tư thế cuối. Chạm vào hình để dừng hoặc chạy tiếp. Chữ “giữ” là bài giữ yên tư thế. Hình chỉ gợi nhớ động tác, lần đầu tập nên xem thêm video.</p>${equipSeg()}</div>
      ${Object.keys(C.EXS).map(k => `<div class="card"><h3>${exN(k)}</h3><p class="small">${cue(k)}</p><ul class="fx lib">${[0, 1, 2, 3].map(i => `<li class="${i === cur ? "cur" : ""}">${fig(exFig(k, i), exName(k, i))}<div><span class="small">Bậc ${i + 1}${i === cur ? " · bậc hiện tại" : ""}</span><b>${exName(k, i)}</b>${yt(exQ(k, i))}</div></li>`).join("")}</ul></div>`).join("")}
      <div class="card"><h3>Khởi động, core nhẹ và giãn cơ</h3><ul class="fx lib">${Object.entries(seen).filter(([k]) => k).map(([k, r]) => `<li>${fig(k, r[0])}<div><b>${r[0]}</b>${yt(r[2])}</div></li>`).join("")}</ul></div>`;
  }
  function fillMenu() {
    const m = C.MENUS[menu]; let K = 0, P = 0;
    const f = n => Math.round(n).toLocaleString("vi-VN"), html = m.meals.map(([title, items]) => {
      let mk = 0; const rows = items.map(it => { const q = level === 1 || it[2] === null ? it[1] : it[2]; if (q === "") return `<tr><td><s>${it[0]}</s></td><td colspan="3" class="small">Bỏ ở mức 2</td></tr>`; const k = it[level + 2], p = it[level + 4]; mk += k; K += k; P += p; return `<tr><td>${it[0]}</td><td>${q}</td><td class="num">${f(k)}</td><td class="num">${n1(p)}</td></tr>`; }).join("");
      return `<div class="meal"><h4>${title}<span>${f(mk)} kcal</span></h4><div class="tbl"><table><thead><tr><th>Thực phẩm</th><th>Định lượng</th><th class="num">kcal</th><th class="num">Đạm (g)</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    }).join("");
    $("#menuCard", root).innerHTML = `<div class="menu-head"><h3>${m.name} · mức ${level}</h3><span class="menu-total">${f(K)} kcal · ${Math.round(P)} g đạm</span></div>${html}`;
    $("#menuPick", root).innerHTML = Object.keys(C.MENUS).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === menu}">${C.MENUS[k].name}</button>`).join("");
    [1, 2].forEach(i => $("#lv" + i, root).setAttribute("aria-pressed", level === i));
  }
  const vTrack = () => `<div class="card"><h2>Cân nặng</h2><form class="row" id="wForm"><label class="f" for="wDate">Ngày<input type="date" id="wDate" value="${ymd(new Date())}" max="${ymd(new Date())}" required></label><label class="f" for="wKg">Cân nặng (kg)<input type="text" inputmode="decimal" id="wKg" required></label><label class="f" for="wWaist">Vòng eo (cm, không bắt buộc)<input type="text" inputmode="decimal" id="wWaist"></label><button class="btn primary" type="submit">Lưu</button></form><p class="small" id="wMsg" role="status"></p><div class="chart" id="chart"></div><p class="small" id="chartNote"></p><div class="tbl" id="wTable"></div></div>`;
  function fillTrack() {
    const ws = weights(), R = C.WALKS[walkKey()], W = 640, H = 260, l = 40, r = 14, t = 14, b = 30, pos = ws.map(w => Math.max(0, since(w.date))), max = Math.max(20, Math.ceil(pos[pos.length - 1] || 0));
    const lo = Math.min(C.goal - 2, ...ws.map(w => Math.floor(w.kg / 2) * 2)), hi = Math.max(C.start + 2, ...ws.map(w => Math.ceil(w.kg / 2) * 2)), x = w => l + w / max * (W - l - r), y = k => t + (hi - k) / (hi - lo) * (H - t - b), s0 = ws.length ? ws[0].kg : C.start;
    let g = ""; for (let k = lo; k <= hi; k += 2) g += `<line x1="${l}" x2="${W - r}" y1="${y(k)}" y2="${y(k)}" class="grid"/><text x="${l - 6}" y="${y(k) + 4}" text-anchor="end">${k}</text>`;
    const step = max > 40 ? 8 : 4; for (let w = 0; w <= max; w += step) g += `<text x="${x(w)}" y="${H - 10}" text-anchor="middle">T${w}</text>`;
    const plan = Array.from({ length: max + 1 }, (_, w) => [w, Math.max(C.goal, w <= 4 ? s0 - R.r1 * w : s0 - 4 * R.r1 - R.r2 * (w - 4))]);
    g += `<line x1="${l}" x2="${W - r}" y1="${y(C.goal)}" y2="${y(C.goal)}" class="goal"/><text x="${l + 4}" y="${y(C.goal) - 6}" class="goalt">Mục tiêu ${C.goal} kg</text><polyline class="plan" points="${plan.map(p => x(p[0]) + "," + y(p[1])).join(" ")}"/><polyline class="real" points="${ws.map((w, i) => x(pos[i]) + "," + y(w.kg)).join(" ")}"/>${ws.map((w, i) => `<circle cx="${x(pos[i])}" cy="${y(w.kg)}" r="4"><title>${vn(w.date)}: ${num(w.kg)} kg</title></circle>`).join("")}`;
    $("#chart", root).innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ cân nặng theo tuần">${g}</svg>`;
    const last = ws[ws.length - 1], dl = last ? s0 - last.kg : 0, wa = ws.filter(w => w.waist), lw = wa.length ? wa[wa.length - 1].waist : 0;
    $("#chartNote", root).textContent = !last ? "Đường nét đứt là lộ trình dự kiến. Nhập cân nặng đầu tiên để bắt đầu." : `${dl >= 0 ? "Đã giảm" : "Đã tăng"} ${n1(Math.abs(dl))} kg từ lần cân đầu, còn ${n1(Math.max(0, last.kg - C.goal))} kg đến mục tiêu.${lw ? ` Vòng eo ${num(lw)} cm${lw < C.waist ? `, đã dưới ngưỡng ${C.waist} cm.` : `, mục tiêu dưới ${C.waist} cm.`}` : ""} Đường nét đứt là lộ trình dự kiến.`;
    $("#wTable", root).innerHTML = !ws.length ? "" : `<table><thead><tr><th>Ngày</th><th class="num">Cân nặng</th><th class="num">Thay đổi</th><th class="num">Vòng eo</th><th></th></tr></thead><tbody>${ws.map((w, i) => { const d = i ? w.kg - ws[i - 1].kg : null; return `<tr><td>${vn(w.date)}</td><td class="num">${n1(w.kg)} kg</td><td class="num">${d == null ? "–" : (d > 0 ? "+" : "") + n1(d)}</td><td class="num">${w.waist ? num(w.waist) + " cm" : "–"}</td><td class="num"><button class="btn small" type="button" data-del="${w.date}" aria-label="Xoá số cân ngày ${vn(w.date)}">Xoá</button></td></tr>`; }).reverse().join("")}</tbody></table>`;
  }
  function fillChecks() {
    const c = (S.d[ymd(new Date())] || {}).c || {}, now = new Date();
    $("#checks", root).innerHTML = C.CHECKS.map(([k, l]) => `<label><input type="checkbox" data-c="${k}"${c[k] ? " checked" : ""}>${l}</label>`).join("");
    $("#streak", root).innerHTML = Array.from({ length: 14 }, (_, i) => { const s = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13 + i)), n = Object.keys((S.d[s] || {}).c || {}).length; return `<div data-l="${n === 0 ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : 3}" title="${vn(s)}: ${n}/5"></div>`; }).join("");
  }
  const figs = () => { if (window.LAB_FIGS) window.LAB_FIGS.watch(root); };
  function draw() {
    const sec = C.sections[tab], body = tab === "hom-nay" ? vToday() : tab === "dong-tac" ? vMoves() : tab === "theo-doi" ? vTrack() : sec;
    root.innerHTML = `<div class="fit"><header class="mod-h"><h1>${esc(C.title)}</h1><p class="meta" id="fitStatus" role="status">${esc(status)}</p></header><nav class="tabs" aria-label="Các phần">${TABS.map(([k, l]) => `<a href="#/fit/${k}"${k === tab ? ' class="on" aria-current="page"' : ""}>${l}</a>`).join("")}</nav><section class="view">${body}</section><p class="meta">${esc(C.foot)} Nội dung và số liệu trang này chỉ nằm trên máy và các thiết bị của bạn.</p></div>`;
    const on = $(".tabs a.on", root); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
    if (tab === "hom-nay") fillChecks();
    if (tab === "tap-luyen") fillPlan();
    if (tab === "thuc-don") fillMenu();
    if (tab === "theo-doi") fillTrack();
    if (tab === "khoa-hoc") $("#evidence", root).innerHTML = C.EV.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("");
    if (tab === "tong-quan") { $("#ovWeeks", root).textContent = C.WALKS[walkKey()].weeks; if (walkKey() !== "high") $("#msNote", root).textContent = ` Các mốc trên tính cho mức đi bộ nhiều nhất. Với mức đi bộ bạn chọn, các mốc có thể chậm hơn khoảng ${walkKey() === "low" ? 4 : 2} tuần.`; }
    figs();
  }
  function wire(el) {
    if (el.dataset.fit) return; el.dataset.fit = 1;   // the page's main element stays, its content changes
    const mine = () => location.hash.startsWith("#/fit") && C && root;
    el.addEventListener("click", e => {
      if (!mine()) return; const b = e.target.closest("button"); if (!b || !b.closest(".fit")) return;
      if (b.closest("#equipSeg")) { setOpt({ equip: b.dataset.k }); tab === "dong-tac" ? draw() : fillPlan(); }
      else if (b.dataset.walk) { setOpt({ walk: b.dataset.walk }); fillPlan(); }
      else if (b.dataset.w) { week = +b.dataset.w; fillPlan(); }
      else if (b.id === "wkPrev" && week > 1) { week--; fillPlan(); }
      else if (b.id === "wkNext" && week < 20) { week++; fillPlan(); }
      else if (b.closest("#menuPick")) { menu = b.dataset.k; fillMenu(); }
      else if (b.id === "lv1" || b.id === "lv2") { level = +b.id[2]; fillMenu(); }
      else if (b.dataset.del && confirm("Xoá số cân ngày " + vn(b.dataset.del) + "?")) { S.w[b.dataset.del] = { t: Date.now(), kg: null }; changed(); fillTrack(); }
    });
    el.addEventListener("change", e => {
      if (!mine()) return;
      if (e.target.dataset.c) { const t = ymd(new Date()), c = Object.assign({}, (S.d[t] || {}).c); if (e.target.checked) c[e.target.dataset.c] = true; else delete c[e.target.dataset.c]; S.d[t] = { t: Date.now(), c }; changed(); const k = e.target.dataset.c; fillChecks(); const f = $(`[data-c="${k}"]`, root); if (f) f.focus(); }
      if (e.target.id === "stDate" && e.target.value) { setOpt({ start: e.target.value }); week = null; week = nowWeek(); draw(); }
    });
    el.addEventListener("submit", e => {
      if (!mine() || !e.target.closest(".fit")) return; e.preventDefault(); if (e.target.id !== "wForm") return;
      const n = id => parseFloat($(id, root).value.replace(",", ".")), date = $("#wDate", root).value, kg = n("#wKg"), wa = n("#wWaist"), msg = $("#wMsg", root);
      if (!date || !(kg >= 40 && kg <= 150)) { msg.textContent = "Nhập ngày và cân nặng từ 40 đến 150 kg."; return; }
      if ($("#wWaist", root).value.trim() && !(wa >= 50 && wa <= 150)) { msg.textContent = "Vòng eo cần từ 50 đến 150 cm, hoặc để trống."; return; }
      const old = S.w[date] || {}, rec = { t: Date.now(), kg: Math.round(kg * 10) / 10 }; if (wa) rec.waist = Math.round(wa * 2) / 2; else if (old.kg != null && old.waist) rec.waist = old.waist;
      S.w[date] = rec; $("#wKg", root).value = $("#wWaist", root).value = ""; msg.textContent = `Đã ghi ${num(rec.kg)} kg cho ngày ${vn(date)}.`; changed(); fillTrack();
    });
  }
  function noContent(el, why) {
    el.innerHTML = `<header class="mod-h"><h1>Training</h1><p class="lede">Kế hoạch này là dữ liệu riêng: nó không nằm trên trang công khai mà nằm trên máy của bạn và được helper gửi tới app.</p></header><div class="card"><h3>Chưa lấy được kế hoạch</h3><p>${esc(why)}</p><ol><li>Trên máy tính: đóng cửa sổ helper rồi chạy lại <code>ask-claude.cmd</code> trong thư mục learn-lab.</li><li>Trên điện thoại: bật Tailscale và dán địa chỉ helper vào Ask Claude › Helper address.</li><li>Mở lại tab này. Sau lần đầu, nội dung được lưu trên thiết bị để xem cả khi offline.</li></ol><p><button class="btn primary" type="button" id="fitRetry">Thử lại</button></p></div>`;
    $("#fitRetry", el).addEventListener("click", () => view(el, tab));
  }
  const seeded = () => { S = merge(S, C.seed); save(SKEY, S); };   // the weights kept on the older page: time stamp 1, so anything entered later wins
  const ready = () => { if (!level) level = nowWeek() <= 4 ? 1 : 2; if (!menu) menu = Object.keys(C.MENUS)[0]; if (!week) week = nowWeek(); };
  async function view(el, sub) {
    tab = TABS.some(t => t[0] === sub) ? sub : "hom-nay"; root = el; wire(el); week = null;
    const here = () => location.hash === "#/fit" || location.hash === "#/fit/" + (sub || "");
    if (C) { seeded(); ready(); draw(); } else el.innerHTML = `<p class="meta">Đang lấy kế hoạch từ helper…</p>`;
    const typing = () => { const f = document.activeElement; return f && f !== el && el.contains(f) && /INPUT|SELECT/.test(f.tagName); };
    try { const fresh = await api("/api/fit"); if (!C || fresh.version !== C.version) { C = fresh; save(CKEY, C); if (here() && !typing()) { seeded(); ready(); draw(); } } }
    catch (e) { if (!C) { if (here()) noContent(el, e.message === "401" ? "Helper từ chối key." : e.message === "404" ? "Helper đang chạy là bản cũ, hoặc máy này chưa có local/fit/content.json." : "Không kết nối được helper."); return; } }
    if (await sync() && here() && !typing()) draw();
  }
  window.LAB_FIT = { view };
})();
