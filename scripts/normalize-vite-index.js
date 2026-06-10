import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const [outDir, htmlName] = process.argv.slice(2);

if (!outDir || !htmlName) {
  console.error("Usage: node scripts/normalize-vite-index.js <outDir> <htmlName>");
  process.exit(1);
}

const source = join(outDir, htmlName);
const target = join(outDir, "index.html");

if (!existsSync(source)) {
  console.error(`HTML entry not found: ${source}`);
  process.exit(1);
}

copyFileSync(source, target);
