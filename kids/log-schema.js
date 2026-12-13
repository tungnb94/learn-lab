// Learner-log event checks shared by the helper (tools/ask-server.mjs, which refuses anything else) and the tests.
// Pure module: no DOM, no Node APIs. Schema documented in kids/LOGGING.md.
export const MAX_EVENT_BYTES = 64 * 1024;
export const KIDS_EV = new Set(["session_start", "session_end", "visibility_hidden", "visibility_visible", "problem", "level_end", "exam_end", "unlock", "settings_change"]);
const KID_ID = /^[A-Za-z0-9_-]{6,64}$/, KID_KEY = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
// returns the reason a value is not acceptable, or "" if it is fine
export function kidValueBad(v, depth) {
  if (v === null || typeof v === "boolean") return "";
  if (typeof v === "number") return Number.isFinite(v) && Math.abs(v) <= 1e13 ? "" : "number out of range";
  if (typeof v === "string") return v.length <= 200 ? "" : "string too long";
  if (depth >= 7) return "too deep";
  if (Array.isArray(v)) { if (v.length > 400) return "array too long"; for (const x of v) { const b = kidValueBad(x, depth + 1); if (b) return b; } return ""; }
  if (typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
    const ks = Object.keys(v); if (ks.length > 60) return "too many keys";
    for (const k of ks) { if (!KID_KEY.test(k) || k === "__proto__" || k === "constructor" || k === "prototype") return "bad key " + k.slice(0, 20); const b = kidValueBad(v[k], depth + 1); if (b) return b; }
    return "";
  }
  return "bad type";
}
export function cleanKidEvent(e, now = Date.now()) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return { why: "not an object" };
  if (!KID_ID.test(e.id || "")) return { why: "bad id" };
  const bad = (why) => ({ id: e.id, why });
  if (e.v !== 1) return bad("bad schema version");
  if (typeof e.t !== "number" || !(e.t > 1.6e12 && e.t < now + 2 * 864e5)) return bad("bad time");
  if (!KID_ID.test(e.sid || "")) return bad("bad session id");
  if (!KIDS_EV.has(e.ev)) return bad("unknown event");
  const b = kidValueBad(e, 0); if (b) return bad(b);
  if (e.ev === "problem") {
    if (!["play", "exam", "review"].includes(e.mode) || !/^[a-z0-9]{1,20}$/.test(e.type || "") || !Array.isArray(e.acts) || typeof e.ms !== "number" || !["solved", "abandoned", "exam-answered", "reviewed"].includes(e.outcome)) return bad("bad problem");
    if (!e.gen || typeof e.gen.seed !== "number") return bad("problem without generator seed");
  }
  if (e.ev === "settings_change" && !/^[a-z_]{1,30}$/.test(e.key || "")) return bad("bad setting");
  const out = JSON.stringify(e);
  if (out.length > MAX_EVENT_BYTES) return bad("event too large");
  return { ok: out, id: e.id, t: e.t };
}

/** Compact problem summary logged with every round: hidden weights, scales [L, R, rel], the question and the answer. */
export const summarize = (p) => ({ w: p.w, scales: p.scales.map((s) => [s.L, s.R, s.rel]), ...(p.extra ? { extra: p.extra.map((s) => [s.L, s.R, s.rel]) } : {}), q: p.q, ans: p.ans });
