import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const output = path.join(root, "deliverables");
const excluded = new Set([".git", "node_modules", "dist", "dist-demo", "dist-complete", "deliverables", ".manus-logs", ".pnpm-store"]);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

function copyDirectory(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) copyDirectory(from, to);
    else fs.copyFileSync(from, to);
  }
}

for (const edition of ["Demo", "Complete"]) {
  const destination = path.join(output, `TapDZ-${edition}`);
  copyDirectory(root, destination);
  fs.writeFileSync(path.join(destination, "EDITION"), `${edition.toLowerCase()}\n`);
  fs.mkdirSync(path.join(destination, "edition"), { recursive: true });
  fs.writeFileSync(path.join(destination, "edition", "deployment.env"), [
    `TAPDZ_EDITION=${edition.toLowerCase()}`,
    `VITE_TAPDZ_EDITION=${edition.toLowerCase()}`,
    "NODE_ENV=production",
  ].join("\n") + "\n");
}

console.log(`Created TapDZ-Demo and TapDZ-Complete in ${output}`);
