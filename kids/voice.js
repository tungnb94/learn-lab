// Vietnamese voice for the balance game: item names, number words, phrase building and speechSynthesis.
// The phrase helpers are pure (Node can import this file); speech is only touched when speak() runs in a browser.

export const NAMES = {
  apple: "quả táo", pear: "quả lê", orange: "quả cam", banana: "quả chuối", grapes: "chùm nho",
  strawberry: "quả dâu", pineapple: "quả dứa", watermelon: "quả dưa hấu", carrot: "củ cà rốt", peach: "quả đào",
  cat: "con mèo", dog: "con chó", rabbit: "con thỏ", chicken: "con gà", duck: "con vịt", monkey: "con khỉ",
  frog: "con ếch", turtle: "con rùa", pig: "con lợn", bee: "con ong", bird: "con chim", fish: "con cá",
  mouse: "con chuột", bear: "con gấu", fox: "con cáo", owl: "con cú", panda: "con gấu trúc", penguin: "con chim cánh cụt",
  ball: "quả bóng", gift: "hộp quà", teddy: "con gấu bông", car: "chiếc ô tô", book: "quyển sách", bell: "cái chuông", drum: "cái trống",
  heart: "trái tim", star: "ngôi sao", triangle: "hình tam giác", square: "hình vuông", circle: "hình tròn", pentagon: "hình ngũ giác",
};

const ONES = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"];
/** Number in Vietnamese words (0..99), e.g. 15 -> "mười lăm", 21 -> "hai mươi mốt". */
export function numWord(n) {
  if (n < 0) return "âm " + numWord(-n);
  if (n <= 10) return ONES[n];
  const t = Math.floor(n / 10), u = n % 10;
  const head = t === 1 ? "mười" : ONES[t] + " mươi";
  if (!u) return head;
  const tail = u === 5 ? "lăm" : u === 1 && t > 1 ? "mốt" : u === 4 && t > 1 ? "tư" : ONES[u];
  return head + " " + tail;
}

const isNum = (t) => typeof t === "number";
/** Group of tokens -> [{text, say}] parts, e.g. ["star","star","heart"] -> "2 ngôi sao và 1 trái tim". */
function groupParts(tokens) {
  const order = [], cnt = {};
  let num = 0, hasNum = false;
  for (const t of tokens) {
    if (isNum(t)) { num += t; hasNum = true; continue; }
    if (!(t in cnt)) { order.push(t); cnt[t] = 0; }
    cnt[t]++;
  }
  const parts = order.map((k) => ({ text: cnt[k] + " " + NAMES[k], say: numWord(cnt[k]) + " " + NAMES[k] }));
  if (hasNum) parts.push({ text: String(num), say: numWord(num) });
  return parts;
}
export function groupText(tokens) { return groupParts(tokens).map((p) => p.text).join(" và "); }
export function groupSay(tokens) { return groupParts(tokens).map((p) => p.say).join(" và "); }

/** Build {text, say} from parts: strings as is, {n} number, {g: tokens} group, {k: kind} item name, {rel} relation word. */
export function P(...parts) {
  let text = "", say = "";
  for (const p of parts) {
    if (typeof p === "string") { text += p; say += p.replace(/\d+/g, (m) => numWord(+m)); }
    else if (typeof p === "number" || "n" in p) { const n = typeof p === "number" ? p : p.n; text += n; say += numWord(n); }
    else if ("g" in p) { text += groupText(p.g); say += groupSay(p.g); }
    else if ("k" in p) { text += NAMES[p.k]; say += NAMES[p.k]; }
    else if ("rel" in p) { const r = REL[p.rel]; text += r; say += r; }
  }
  const cap = (x) => (x.charAt(0).toUpperCase() + x.slice(1)).replace(/([.?!] )(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
  return { text: cap(text), say: cap(say.replace(/\s+/g, " ").trim()) };
}
export const REL = { "=": "nặng bằng", ">": "nặng hơn", "<": "nhẹ hơn" };
export const SIDE = { L: "bên trái", R: "bên phải" };

export const PRAISE = ["Giỏi quá!", "Đúng rồi!", "Tuyệt vời!", "Con làm hay lắm!", "Chính xác!", "Siêu quá!"];
export const RETRY = ["Chưa đúng rồi, con thử lại nhé!", "Gần được rồi, mình thử lần nữa nào!", "Không sao đâu, con thử lại nhé!"];
export const AGAIN = "Giờ con làm lại nhé!";

/* ---------------- speech (browser only) ---------------- */
const settings = { on: true, rate: 0.9 };
let voice = null, voicesSeen = [], unlocked = false;
const synth = () => (typeof globalThis !== "undefined" && globalThis.speechSynthesis) || null;

export function configure(s) { Object.assign(settings, s || {}); }
export function voiceInfo() {
  return { name: voice ? voice.name + " (" + voice.lang + ")" : "", hasVi: !!voice, available: !!synth(), count: voicesSeen.length };
}
function pickVoice() {
  const s = synth(); if (!s) return;
  voicesSeen = s.getVoices() || [];
  const vi = voicesSeen.filter((v) => /^vi/i.test(v.lang || ""));
  // prefer a local Vietnamese voice, then any Vietnamese voice (Android voices arrive late, via voiceschanged)
  voice = vi.find((v) => v.localService) || vi[0] || null;
}
export function initVoice() {
  const s = synth(); if (!s) return;
  pickVoice();
  if (s.addEventListener) s.addEventListener("voiceschanged", pickVoice);
  else s.onvoiceschanged = pickVoice;
}
/** Call from the first user gesture: some browsers only allow speech after a tap. */
export function unlockVoice() {
  const s = synth(); if (!s || unlocked) return;
  unlocked = true;
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "vi-VN"; s.speak(u); } catch (e) { /* ignore */ }
  pickVoice();
}
let seq = 0;
/** Speak Vietnamese text; resolves when finished (or after an estimated time if the engine never reports the end). */
export let lastError = "";
const listeners = [];
/** Subscribe to speech problems (e.g. no Vietnamese voice): cb(errorCode). */
export function onSpeechError(cb) { listeners.push(cb); }
function report(code) { lastError = code; for (const cb of listeners) try { cb(code); } catch (e) { /* ignore */ } }
/** Speak Vietnamese text; resolves when finished (or after an estimated time if the engine never reports the end). */
export function speak(text, { interrupt = true } = {}) {
  const s = synth();
  const words = String(text || "").split(/\s+/).length;
  const est = Math.min(9000, 700 + words * 380 / (settings.rate || 1));
  if (!s || !settings.on || !text) {
    if (!s && settings.on && text) report("no-speech-api");
    return new Promise((r) => setTimeout(r, settings.on ? Math.min(est, 1200) : 300));
  }
  const my = ++seq;
  return new Promise((resolve) => {
    let done = false, started = false;
    const fin = () => { if (!done) { done = true; resolve(); } };
    const go = () => {
      if (my !== seq) return fin();
      try {
        if (!voice) pickVoice();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "vi-VN";
        if (voice) u.voice = voice;
        u.rate = settings.rate || 0.9;
        u.pitch = 1.05;
        u.onstart = () => { started = true; lastError = ""; };
        u.onend = fin;
        u.onerror = (e) => { const c = (e && e.error) || "error"; if (c !== "interrupted" && c !== "canceled") report(c); fin(); };
        if (s.paused) s.resume();   // Android Chrome can get stuck paused
        s.speak(u);
        // nothing started within 2.5 s: the engine is silent (often: no Vietnamese voice installed)
        setTimeout(() => { if (!started && !done && my === seq && !s.speaking) report(voice ? "no-start" : "no-vi-voice"); }, 2500);
      } catch (e) { report("exception"); fin(); }
    };
    // Android Chrome drops an utterance queued in the same tick as cancel(): give the engine a moment
    if (interrupt && (s.speaking || s.pending)) { s.cancel(); setTimeout(go, 120); } else go();
    setTimeout(fin, est + 1700);
  });
}
export function stopSpeech() { const s = synth(); seq++; if (s) try { s.cancel(); } catch (e) { /* ignore */ } }
