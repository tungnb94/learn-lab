// Packs the full written lessons into the files the site loads.
//
//   node tools/pack-readings.mjs            check and write
//   node tools/pack-readings.mjs --check    check only
//   node tools/pack-readings.mjs <module>…  only these modules (add --check to check them only)
//
// Source: content/readings/<subject>/<lesson-id>.html   plain HTML with KaTeX ($…$ inline, $$…$$ display),
//         no JS-string escaping needed. The module is the lesson id without its trailing "-<n>".
// Output: data/<subject>/r/<module>.js   one LAB.reading("<lesson-id>", "<html>") per lesson,
//         and the file is added to data/index.js if it is not listed yet.
// Checks: allowed tags only, every formula must compile with KaTeX (when KaTeX can be found on this machine).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "content", "readings");
const ALLOWED = new Set("h3 h4 p ul ol li strong em code pre blockquote table thead tbody tr th td a br div span sub sup".split(" "));

let katex = null;
for (const cand of [path.join(ROOT, "node_modules/katex/dist/katex.mjs"), "D:/Personal/intraday-book/node_modules/katex/dist/katex.mjs"]) {
  if (fs.existsSync(cand)) { katex = (await import(pathToFileURL(cand).href)).default; break; }
}
if (!katex) console.log("note: KaTeX not found on this machine, formulas are not compiled (only delimiters are checked)");

const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
let errors = 0, words = 0;
const fail = (f, m) => { errors++; console.log("✗", f, "—", m); };
function check(file, html) {
  const noPre = html.replace(/<pre>[\s\S]*?<\/pre>/g, "");
  const math = [];
  const text = noPre.replace(/\$\$([\s\S]+?)\$\$/g, (a, t) => { math.push([t, true]); return " "; }).replace(/\$([^$\n]+?)\$/g, (a, t) => { math.push([t, false]); return " "; });
  if (text.includes("$")) fail(file, "stray $ outside a formula: …" + text.slice(Math.max(0, text.indexOf("$") - 40), text.indexOf("$") + 40).replace(/\s+/g, " ") + "…");
  for (const m of text.matchAll(/<\/?([a-zA-Z0-9]+)/g)) if (!ALLOWED.has(m[1].toLowerCase())) fail(file, `tag <${m[1]}> is not allowed`);
  if (/<script|onerror=|onclick=|javascript:/i.test(html)) fail(file, "script/handlers not allowed");
  const stack = [];
  for (const m of text.matchAll(/<(\/?)([a-zA-Z0-9]+)[^>]*?(\/?)>/g)) {
    const t = m[2].toLowerCase(); if (t === "br" || m[3]) continue;
    if (!m[1]) stack.push(t); else if (stack.pop() !== t) { fail(file, `unbalanced </${t}> near: ${text.slice(Math.max(0, m.index - 60), m.index + 10).replace(/\s+/g, " ")}`); break; }
  }
  if (stack.length) fail(file, "unclosed tag(s): " + stack.join(", "));
  if (katex) for (const [t, display] of math) {
    const tex = t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    try { katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: "ignore" }); } catch (e) { fail(file, `KaTeX: ${e.message.replace(/\s+/g, " ").slice(0, 160)}  in  ${t.replace(/\s+/g, " ").slice(0, 80)}`); }
  }
  if (!/<h3>/.test(html)) fail(file, "needs at least one <h3> section heading");
  words += text.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return math.length;
}

// <!--fig name--> on a line of its own becomes the drawing content/figs/<subject>/<name>.svg (made by tools/figs/).
const used = new Set();
function figures(file, subject, html) {
  return html.replace(/<!--fig ([\w-]+)-->/g, (a, name) => {
    let t; try { t = fs.readFileSync(path.join(ROOT, "content", "figs", subject, name + ".svg"), "utf8"); } catch (e) { fail(file, "no figure " + name); return ""; }
    if (/<script|<image|<foreignObject|\son\w+=|href=/i.test(t)) fail(file, "figure " + name + " has something other than shapes and text");
    if (used.has(name)) fail(file, "figure " + name + " is used twice (its ids would clash)"); used.add(name);
    const i = t.lastIndexOf("</svg>") + 6, cap = t.slice(i).trim();
    return `<div class="fig">${t.slice(0, i)}${cap ? `<p class="fig-c">${cap}</p>` : ""}</div>`;
  });
}

const byModule = {};
for (const subject of fs.existsSync(SRC) ? fs.readdirSync(SRC).filter((d) => fs.statSync(path.join(SRC, d)).isDirectory()) : []) {
  for (const f of fs.readdirSync(path.join(SRC, subject)).filter((x) => x.endsWith(".html")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
    const id = f.replace(/\.html$/, ""), mod = id.replace(/-\d+$/, "");
    if (only.length && !only.includes(mod)) continue;
    const html = fs.readFileSync(path.join(SRC, subject, f), "utf8").replace(/\r\n/g, "\n").trim();
    const n = check(`${subject}/${f}`, html);
    (byModule[`${subject}/${mod}`] ||= []).push([id, figures(`${subject}/${f}`, subject, html), n]);
  }
}
if (errors) { console.log(`${errors} error(s); nothing written`); process.exit(1); }
if (process.argv.includes("--check")) { console.log(`check only: ${Object.values(byModule).flat().length} lesson file(s) OK, ${words} words; nothing written`); process.exit(0); }

const idxPath = path.join(ROOT, "data", "index.js");
let idx = fs.readFileSync(idxPath, "utf8");
for (const [key, lessons] of Object.entries(byModule)) {
  const [subject, mod] = key.split("/");
  const rel = `${subject}/r/${mod}.js`;
  fs.mkdirSync(path.join(ROOT, "data", subject, "r"), { recursive: true });
  const body = "// Generated by tools/pack-readings.mjs from content/readings/. Edit the .html sources, not this file.\n" +
    lessons.map(([id, html]) => `LAB.reading(${JSON.stringify(id)}, ${JSON.stringify(html)});`).join("\n") + "\n";
  fs.writeFileSync(path.join(ROOT, "data", rel), body);
  if (!idx.includes(`"${rel}"`)) { idx = idx.replace(/\n\];\s*$/, `,\n  "${rel}"\n];\n`); fs.writeFileSync(idxPath, idx); }
  console.log(`${rel}: ${lessons.length} lesson(s), ${lessons.reduce((a, l) => a + l[2], 0)} formulas, ${(body.length / 1024).toFixed(0)} KB`);
}
console.log(`${words} words in ${only.length ? only.join(", ") : "all readings"}`);
