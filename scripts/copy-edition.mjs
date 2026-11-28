import fs from "node:fs";
import path from "node:path";

const edition = process.argv[2];
if (!["demo", "complete"].includes(edition)) throw new Error("Edition must be demo or complete.");

const projectRoot = path.resolve(import.meta.dirname, "..");
const source = path.join(projectRoot, "dist");
const destination = path.join(projectRoot, `dist-${edition}`);

if (!fs.existsSync(source)) throw new Error("The production build is missing.");
fs.rmSync(destination, { recursive: true, force: true });
fs.cpSync(source, destination, { recursive: true });
fs.writeFileSync(path.join(destination, "EDITION"), `${edition}\n`);
console.log(`Packaged ${edition} edition at ${destination}`);
