import fs from "node:fs";
import path from "node:path";

const SKIP = new Set(["node_modules", ".git", "dist", "coverage"]);
const PATTERNS = [/\bTODO\b/i, /\bFIXME\b/i, /\bHACK\b/i];

export function scan(dir, base = dir) {
  const results = [];
  let items;
  try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch { return results; }
  for (const it of items) {
    if (SKIP.has(it.name)) continue;
    const full = path.join(dir, it.name);
    if (it.isDirectory()) results.push(...scan(full, base));
    else {
      let text;
      try { text = fs.readFileSync(full, "utf8"); } catch { continue; }
      if (text.includes("\u0000")) continue;
      const lines = text.split(/\r?\n/);
      lines.forEach((line, i) => {
        if (PATTERNS.some((p) => p.test(line))) {
          results.push({ file: path.relative(base, full), line: i + 1, text: line.trim() });
        }
      });
    }
  }
  return results;
}

function main(argv) {
  const dir = argv[0] || process.cwd();
  const results = scan(dir);
  if (results.length === 0) { console.log("No TODO/FIXME/HACK found."); return { results }; }
  for (const r of results) console.log(`${r.file}:${r.line}  ${r.text}`);
  console.log(`\n${results.length} item(s).`);
  return { results };
}

export { main };
export default main;
