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
out.sort();
fs.writeFileSync(path.join(ROOT, "precache.json"), JSON.stringify(out, null, 0) + "\n");
console.log(`precache.json: ${out.length} files`);
