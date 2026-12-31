// Lists the study lab's own files (css, js, data) for the service worker to save at install time,
// so every module is readable offline. Run after adding or removing files:  node tools/make-precache.mjs
// The book under intraday-book/ is not listed (about 50 MB); its pages are saved as they are opened.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = [];
const walk = (d) => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const p = d + "/" + e.name; if (e.isDirectory()) walk(p); else if (/\.(js|css|json|svg)$/.test(e.name)) out.push(p); } };
["css", "js", "data", "kids"].forEach(walk);
// a data file that data/index.js does not name is unfinished work: the site does not load it, so it is not saved either (the feed has an index of its own)
const idx = fs.readFileSync(path.join(ROOT, "data", "index.js"), "utf8"), skipped = out.filter((p) => p.startsWith("data/") && p !== "data/index.js" && !p.startsWith("data/feed/") && !idx.includes(JSON.stringify(p.slice(5))));
if (skipped.length) { console.log("not in data/index.js, left out:", skipped.join(" ")); skipped.forEach((p) => out.splice(out.indexOf(p), 1)); }
out.sort();
fs.writeFileSync(path.join(ROOT, "precache.json"), JSON.stringify(out, null, 0) + "\n");
console.log(`precache.json: ${out.length} files`);
