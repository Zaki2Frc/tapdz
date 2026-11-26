#!/usr/bin/env node

import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import QRCode from "qrcode";

const PROFILE_SLUG = "wiam-mini-manage";
const DEFAULT_OUTPUT = resolve(
  process.cwd(),
  "print-assets/bogota-profile-qr.png",
);

function readOption(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const configuredBaseUrl = readOption("--base-url") || process.env.TAPDZ_PUBLIC_BASE_URL || process.env.VITE_PUBLIC_BASE_URL;
if (!configuredBaseUrl) {
  throw new Error("Set TAPDZ_PUBLIC_BASE_URL or pass --base-url with the canonical HTTPS site URL.");
}
const baseUrl = configuredBaseUrl.replace(/\/+$/, "");
const outputPath = resolve(readOption("--output") || DEFAULT_OUTPUT);
const destinationUrl = `${baseUrl}/p/${PROFILE_SLUG}`;

let parsedUrl;
try {
  parsedUrl = new URL(destinationUrl);
} catch {
  throw new Error(`Invalid base URL: ${baseUrl}`);
}

if (parsedUrl.protocol !== "https:") {
  throw new Error("The public QR destination must use HTTPS.");
}

await mkdir(dirname(outputPath), { recursive: true });
await QRCode.toFile(outputPath, destinationUrl, {
  type: "png",
  width: 1600,
  margin: 6,
  errorCorrectionLevel: "H",
  color: {
    dark: "#111111",
    light: "#FFFFFF",
  },
});

console.log(`Encoded URL: ${destinationUrl}`);
console.log(`Output: ${outputPath}`);
console.log("PNG: 1600px square, error correction H, white quiet zone margin 6");
