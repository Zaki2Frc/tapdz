#!/usr/bin/env node

import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import QRCode from "qrcode";

function readOption(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const configuredBaseUrl = readOption("--base-url") || process.env.TAPDZ_PUBLIC_BASE_URL || process.env.VITE_PUBLIC_BASE_URL;
if (!configuredBaseUrl) {
  throw new Error("Set TAPDZ_PUBLIC_BASE_URL or pass --base-url with the canonical HTTPS site URL.");
}
let parsedBaseUrl;
try {
  parsedBaseUrl = new URL(configuredBaseUrl);
} catch {
  throw new Error(`Invalid base URL: ${configuredBaseUrl}`);
}
if (parsedBaseUrl.protocol !== "https:") {
  throw new Error("The public QR destination must use HTTPS.");
}
const BASE_URL = parsedBaseUrl.toString().replace(/\/+$/, "");
const PROFILE_URL = `${BASE_URL}/p/wiam-mini-manage`;
const OUTPUT_DIR = resolve(process.cwd(), "print-assets");
const WIDTH = 1800;
const HEIGHT = 2400;
const NAVY = "#172534";
const GOLD = "#d4a72c";
const CREAM = "#f4f0e8";
const INK = "#171717";
const MUTED = "#766e64";

function escapeXml(value) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[character]));
}

function text(x, y, content, size, fill, weight = 700, anchor = "start", letterSpacing = 0) {
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="Arial,Helvetica,sans-serif" font-size="${size}px" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${letterSpacing}px">${escapeXml(content)}</text>`;
}

function qrSvg(url, x, y, size) {
  const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
  const moduleCount = qr.modules.size;
  const quietModules = 4;
  const moduleSize = size / (moduleCount + quietModules * 2);
  const start = x + quietModules * moduleSize;
  const rects = [];
  for (let row = 0; row < moduleCount; row += 1) {
    for (let column = 0; column < moduleCount; column += 1) {
      if (qr.modules.data[row * moduleCount + column]) {
        rects.push(`<rect x="${(start + column * moduleSize).toFixed(2)}" y="${(y + quietModules * moduleSize + row * moduleSize).toFixed(2)}" width="${Math.ceil(moduleSize + 0.2)}" height="${Math.ceil(moduleSize + 0.2)}" fill="${NAVY}"/>`);
      }
    }
  }
  return rects.join("");
}

function makePoster(kind) {
  const isBogota = kind === "bogota";
  const title = isBogota ? "BOGOTA" : "TAPDZ";
  const subtitle = isBogota ? "RESTAURANT PROFILE QR" : "DIGITAL PROFILE QR";
  const footer = isBogota ? "SCAN TO CONNECT WITH BOGOTA" : "SCAN TO OPEN BOGOTA ON TAPDZ";
  const logo = isBogota
    ? `<circle cx="230" cy="220" r="86" fill="${GOLD}"/><text x="230" y="255" fill="${NAVY}" font-family="Arial,Helvetica,sans-serif" font-size="104px" font-weight="800" text-anchor="middle">B</text>`
    : `<rect x="144" y="134" width="172" height="172" rx="42" fill="${GOLD}"/><text x="230" y="258" fill="${NAVY}" font-family="Arial,Helvetica,sans-serif" font-size="110px" font-weight="800" text-anchor="middle">⌁</text>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${CREAM}"/>
  <rect x="0" y="0" width="${WIDTH}" height="560" fill="${NAVY}"/>
  <rect x="0" y="548" width="${WIDTH}" height="12" fill="${GOLD}"/>
  ${logo}
  ${text(390, 212, title, 78, "#ffffff", 800, "start", 4)}
  ${text(390, 292, subtitle, 26, GOLD, 800, "start", 4)}
  ${text(390, 372, "ONE SCAN. THE RIGHT NEXT STEP.", 22, "#c8d0d0", 600, "start", 2)}
  <rect x="130" y="660" width="1540" height="1510" rx="34" fill="#fffdf9" stroke="#e1d8ca" stroke-width="4"/>
  ${text(900, 760, "SCAN TO OPEN THE PROFILE", 25, MUTED, 800, "middle", 3)}
  <rect x="285" y="820" width="1230" height="1230" rx="18" fill="#ffffff"/>
  ${qrSvg(PROFILE_URL, 285, 820, 1230)}
  <line x1="430" y1="2120" x2="1370" y2="2120" stroke="${GOLD}" stroke-width="5"/>
  ${text(900, 2190, footer, 25, NAVY, 800, "middle", 3)}
  ${text(900, 2250, PROFILE_URL.replace("https://", ""), 19, MUTED, 500, "middle", 0.5)}
</svg>`;
}

await mkdir(OUTPUT_DIR, { recursive: true });
for (const kind of ["bogota", "tapdz"]) {
  const baseName = kind === "bogota" ? "bogota-profile-qr-branded" : "tapdz-profile-qr-branded";
  const svgPath = resolve(OUTPUT_DIR, `${baseName}.svg`);
  const pngPath = resolve(OUTPUT_DIR, `${baseName}.png`);
  await writeFile(svgPath, makePoster(kind), "utf8");
  execFileSync("/usr/bin/chromium", [
    "--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
    `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${pngPath}`, `file://${svgPath}`,
  ], { stdio: "ignore" });
  console.log(`Created ${pngPath}`);
  console.log(`Created ${svgPath}`);
}
console.log(`Profile URL encoded in both files: ${PROFILE_URL}`);
