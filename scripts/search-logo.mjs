#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");
const manifestPath = path.join(root, "manifest.json");

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function usage() {
  console.error("Usage: node scripts/search-logo.mjs <name-or-keyword> [--json]");
}

const args = process.argv.slice(2);
const json = args.includes("--json");
const query = args.filter((arg) => arg !== "--json").join(" ").trim();

if (!query) {
  usage();
  process.exit(1);
}

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const normalizedQuery = normalize(query);
const results = Object.entries(manifest)
  .map(([name, entry]) => ({ name, ...entry }))
  .map((entry) => {
    const fields = [
      entry.name,
      entry.slug,
      entry.domain,
      entry.file,
      entry.status,
      entry.notes,
      ...(entry.aliases || []),
      ...(entry.preferred_for || [])
    ];
    const haystack = normalize(fields.join(" "));
    const nameScore = normalize(entry.name) === normalizedQuery ? 100 : 0;
    const slugScore = normalize(entry.slug) === normalizedQuery ? 90 : 0;
    const containsScore = haystack.includes(normalizedQuery) ? 50 : 0;
    return { ...entry, score: Math.max(nameScore, slugScore, containsScore) };
  })
  .filter((entry) => entry.score > 0)
  .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

if (json) {
  console.log(JSON.stringify(results, null, 2));
} else if (!results.length) {
  console.log(`No matches for: ${query}`);
} else {
  for (const entry of results) {
    console.log(`${entry.name} -> logos/${entry.file} [${entry.status}]`);
    if (entry.notes) console.log(`  ${entry.notes}`);
  }
}

