import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.join(srcRoot, "..", "..");
const outDir = path.join(srcRoot, "out");
const slot = path.join(repoRoot, "bestdeals");

if (!existsSync(path.join(outDir, "index.html"))) {
  throw new Error("Missing static export. Run npm run build first.");
}

rmSync(slot, { recursive: true, force: true });
mkdirSync(slot, { recursive: true });
cpSync(outDir, slot, { recursive: true });
console.log(`Published static Best Deals export to ${slot}`);
