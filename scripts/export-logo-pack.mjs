#!/usr/bin/env node

import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const libraryRoot = path.resolve(__dirname, "..");
const manifestPath = path.join(libraryRoot, "manifest.json");
const logosDir = path.join(libraryRoot, "logos");

function usage() {
  console.error(`Usage:
  node scripts/export-logo-pack.mjs --vendors "Apple, Microsoft, GitHub" --target path/to/vendor-logos
  node scripts/export-logo-pack.mjs --slugs apple,microsoft,github --target path/to/vendor-logos
  node scripts/export-logo-pack.mjs --input vendor-list.txt --target path/to/vendor-logos

Options:
  --vendors       Comma-separated vendor display names.
  --slugs         Comma-separated manifest slugs.
  --input         Text file with names or slugs, comma-separated or newline-separated.
  --target        Output folder. Defaults to ./vendor-logos.
  --allow-missing Continue with exit code 0 when requested vendors are missing.`);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function splitList(value) {
  if (!value) return [];
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => !item.startsWith("#"));
}

async function readInputList(inputPath) {
  const raw = await readFile(path.resolve(process.cwd(), inputPath), "utf8");
  return raw
    .split("\n")
    .map((line) => line.replace(/#.*$/, ""))
    .flatMap(splitList)
    .filter(Boolean);
}

function makeLookup(manifest) {
  const lookup = new Map();

  for (const [name, entry] of Object.entries(manifest)) {
    const record = { name, ...entry };
    const keys = new Set([
      name,
      entry.slug,
      normalize(name),
      normalize(entry.slug || ""),
      ...(entry.aliases || []),
      ...(entry.aliases || []).map(normalize)
    ]);

    for (const key of keys) {
      if (!key) continue;
      if (!lookup.has(key)) lookup.set(key, []);
      lookup.get(key).push(record);
    }
  }

  return lookup;
}

function findLogo(lookup, query) {
  const candidates = lookup.get(query) || lookup.get(normalize(query)) || [];
  const unique = new Map(candidates.map((entry) => [entry.slug, entry]));
  return [...unique.values()];
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const targetDir = path.resolve(process.cwd(), args.target || "vendor-logos");
  const requested = [
    ...splitList(args.vendors),
    ...splitList(args.slugs),
    ...(args.input ? await readInputList(args.input) : [])
  ];

  if (!requested.length) {
    usage();
    process.exit(1);
  }

  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const lookup = makeLookup(manifest);
  const missing = [];
  const ambiguous = [];
  const uncertain = [];
  const exported = [];
  const seenSlugs = new Set();

  await mkdir(targetDir, { recursive: true });

  for (const query of requested) {
    const matches = findLogo(lookup, query);

    if (!matches.length) {
      missing.push(query);
      continue;
    }

    if (matches.length > 1) {
      ambiguous.push({ query, matches: matches.map((entry) => entry.name) });
      continue;
    }

    const entry = matches[0];
    if (seenSlugs.has(entry.slug)) continue;

    const sourcePath = path.join(logosDir, entry.file);
    if (!existsSync(sourcePath)) {
      missing.push(`${query} (${entry.file} not found)`);
      continue;
    }

    const outPath = path.join(targetDir, entry.file);
    await copyFile(sourcePath, outPath);
    seenSlugs.add(entry.slug);

    const exportedEntry = {
      requested: query,
      name: entry.name,
      slug: entry.slug,
      domain: entry.domain,
      file: entry.file,
      local_file: entry.file,
      source: entry.source,
      status: entry.status,
      notes: entry.notes || ""
    };

    exported.push(exportedEntry);

    if (entry.status && entry.status.includes("uncertain")) {
      uncertain.push({
        requested: query,
        name: entry.name,
        slug: entry.slug,
        status: entry.status,
        notes: entry.notes || ""
      });
    }
  }

  const outManifest = {
    generated_at: new Date().toISOString(),
    source_library: path.relative(process.cwd(), libraryRoot) || ".",
    logo_count: exported.length,
    entries: exported,
    uncertain,
    missing,
    ambiguous
  };

  await writeFile(path.join(targetDir, "manifest.json"), `${JSON.stringify(outManifest, null, 2)}\n`);

  console.log(`Exported logos: ${exported.length}`);
  console.log(`Target: ${path.relative(process.cwd(), targetDir) || "."}`);
  console.log(`Manifest: ${path.relative(process.cwd(), path.join(targetDir, "manifest.json"))}`);

  if (uncertain.length) {
    console.log(`Uncertain matches: ${uncertain.length}`);
    for (const item of uncertain) {
      console.log(`- ${item.name}: ${item.notes || item.status}`);
    }
  }

  if (ambiguous.length) {
    console.error(`Ambiguous requests: ${ambiguous.length}`);
    for (const item of ambiguous) {
      console.error(`- ${item.query}: ${item.matches.join(", ")}`);
    }
  }

  if (missing.length) {
    console.error(`Missing requests: ${missing.length}`);
    for (const item of missing) console.error(`- ${item}`);
  }

  if ((missing.length || ambiguous.length) && !args["allow-missing"]) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
