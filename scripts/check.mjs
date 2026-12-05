// Dependency-free "build" for this static site: validates it is deployable.
// Checks: unit tests, branding rules, coordinates, local asset/module references, JS syntax.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fail = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (["node_modules", ".git"].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(root);
const rel = (f) => path.relative(root, f);
const site = files.filter((f) => /\.(html|css|js)$/.test(f) && !f.includes(`${path.sep}vendor${path.sep}`) && !f.includes(`${path.sep}scripts${path.sep}`));

// 1. legacy / template names must not appear in the site itself
for (const f of site) {
  const s = fs.readFileSync(f, "utf8");
  for (const bad of ["الأمير", "Al Batoul", "fulgor", "Fulgor", "alumix", "Alumix"]) if (s.includes(bad)) fail.push(`${rel(f)} contains "${bad}"`);
}
// 2. exact coordinates / maps URL
const siteJs = fs.readFileSync(path.join(root, "js/config/site.js"), "utf8");
if (!siteJs.includes("30.1094970703125") || !siteJs.includes("31.30357551574707")) fail.push("exact coordinates missing in js/config/site.js");
for (const page of ["index.html", "quote.html", "about.html"]) {
  const s = fs.readFileSync(path.join(root, page), "utf8");
  if (!s.includes("https://www.google.com/maps?q=30.1094970703125,31.30357551574707&amp;z=17&amp;hl=en")) fail.push(`${page}: Google Maps URL missing`);
}
// 3. local references resolve
for (const f of files.filter((x) => x.endsWith(".html"))) {
  const s = fs.readFileSync(f, "utf8");
  for (const m of s.matchAll(/(?:src|href)="((?!https?:|mailto:|tel:|#|data:)[^"#?]+)/g)) {
    if (!fs.existsSync(path.join(path.dirname(f), m[1]))) fail.push(`${rel(f)} -> missing ${m[1]}`);
  }
}
for (const f of files.filter((x) => x.endsWith(".css"))) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/url\(([^)]+)\)/g)) {
    const u = m[1].replace(/["']/g, "");
    if (!u.startsWith("data:") && !fs.existsSync(path.join(path.dirname(f), u))) fail.push(`${rel(f)} url() missing ${u}`);
  }
}
const jsFiles = files.filter((x) => x.endsWith(".js") && x.includes(`${path.sep}js${path.sep}`) && !x.includes("vendor"));
for (const f of jsFiles) {
  const s = fs.readFileSync(f, "utf8");
  for (const m of s.matchAll(/(?:from|import\()\s*["'](\.[^"']+)["']/g)) if (!fs.existsSync(path.resolve(path.dirname(f), m[1]))) fail.push(`${rel(f)} imports missing ${m[1]}`);
  try { execSync(`node --input-type=module --check < "${f}"`, { stdio: "pipe", shell: true }); } catch (e) { fail.push(`syntax error in ${rel(f)}\n${e.stderr}`); }
}
// 4. every catalog product has an illustration
const catalog = fs.readFileSync(path.join(root, "js/config/catalog.js"), "utf8");
for (const m of catalog.matchAll(/art: '([a-z]+)'/g)) if (!fs.existsSync(path.join(root, `img/p-${m[1]}.svg`))) fail.push(`missing img/p-${m[1]}.svg`);
// 5. tests
try { execSync("node --test tests/*.test.mjs", { cwd: root, stdio: "inherit" }); } catch { fail.push("unit tests failed"); }

if (fail.length) { console.error("\nCHECK FAILED:\n- " + fail.join("\n- ")); process.exit(1); }
console.log("\nCHECK OK");
