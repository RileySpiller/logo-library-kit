#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");
const manifestPath = path.join(root, "manifest.json");
const logosDir = path.join(root, "logos");

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const missing = [];
const uncertain = [];

for (const [name, entry] of Object.entries(manifest)) {
  if (!entry.file) {
    missing.push(`${name}: missing file value`);
    continue;
  }

  const logoPath = path.join(logosDir, entry.file);
  if (!existsSync(logoPath)) {
    missing.push(`${name}: ${entry.file}`);
  }

  if (entry.status && entry.status.includes("uncertain")) {
    uncertain.push(name);
  }
}

console.log(`Checked ${Object.keys(manifest).length} manifest entries.`);
console.log(`Uncertain entries: ${uncertain.length}`);

if (uncertain.length) {
  for (const name of uncertain) console.log(`- ${name}`);
}

if (missing.length) {
  console.error(`Missing files: ${missing.length}`);
  for (const item of missing) console.error(`- ${item}`);
  process.exit(1);
}

console.log("All manifest files exist.");

