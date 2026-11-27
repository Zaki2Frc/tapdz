// Builds dist/public/sw.js: bundles sw/sw.js with Workbox and injects the list of built files.
// Runs after `vite build` (see the "build" script in package.json).
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "dist", "public");

// Files that must not be precached.
const skip = [
  /^sw\.js$/,
  /^\.gitkeep$/,
  /^manus-routes\.json$/,
  /^__manus__\//,
  /^demo\//,
  /^api\//,
  /\.map$/,
  // Font subsets the app never needs (only English, French and Arabic are offered).
  /-(cyrillic|cyrillic-ext|greek|greek-ext|vietnamese|math|symbols)-/,
];

function walk(dir, base = "") {
  return readdirSync(dir).flatMap(name => {
    const relative = base ? `${base}/${name}` : name;
    return statSync(path.join(dir, name)).isDirectory() ? walk(path.join(dir, name), relative) : [relative];
  });
}

const manifest = walk(publicDir)
  .filter(file => !skip.some(pattern => pattern.test(file)))
  .sort()
  .map(file => {
    // Vite hashes everything under /assets/, so the file name already changes with its content.
    const hashed = file.startsWith("assets/");
    const revision = hashed ? null : createHash("md5").update(readFileSync(path.join(publicDir, file))).digest("hex");
    return { url: `/${file}`, revision };
  });

if (!manifest.some(entry => entry.url === "/index.html")) throw new Error("index.html missing from dist/public; run vite build first");

await build({
  entryPoints: [path.join(root, "sw", "sw.js")],
  outfile: path.join(publicDir, "sw.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  platform: "browser",
  define: {
    "self.__WB_MANIFEST": JSON.stringify(manifest),
    "process.env.NODE_ENV": '"production"',
  },
  logLevel: "warning",
});

const size = statSync(path.join(publicDir, "sw.js")).size;
console.log(`sw.js built: ${manifest.length} precached files, ${(size / 1024).toFixed(1)} kB worker`);
