import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scan } from "../src/index.js";

test("scan finds TODO comments", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ts-"));
  fs.writeFileSync(path.join(dir, "a.js"), "// TODO: fix\nconst x=1;\n// FIXME: later\n");
  const r = scan(dir);
  assert.equal(r.length, 2);
  assert.equal(r[0].line, 1);
});

test("scan ignores node_modules", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ts-"));
  fs.mkdirSync(path.join(dir, "node_modules"));
  fs.writeFileSync(path.join(dir, "node_modules", "x.js"), "// TODO: hidden");
  fs.writeFileSync(path.join(dir, "b.js"), "const y=2;");
  const r = scan(dir);
  assert.equal(r.length, 0);
});
