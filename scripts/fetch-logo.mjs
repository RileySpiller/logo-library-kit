#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");
const logosDir = path.join(root, "logos");
const manifestPath = path.join(root, "manifest.json");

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

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function extensionFrom(contentType, source) {
  const cleanSource = source.split("?")[0].toLowerCase();
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return ".jpg";
  if (contentType.includes("svg")) return ".svg";
  if (contentType.includes("webp")) return ".webp";
  if (cleanSource.endsWith(".jpg") || cleanSource.endsWith(".jpeg")) return ".jpg";
  if (cleanSource.endsWith(".svg")) return ".svg";
  if (cleanSource.endsWith(".webp")) return ".webp";
  return ".png";
}

async function loadManifest() {
  if (!existsSync(manifestPath)) return {};
  return JSON.parse(await readFile(manifestPath, "utf8"));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.name || !args.domain) {
    console.error("Usage: node fetch-logo.mjs --name \"Vendor\" --domain vendor.com [--slug vendor] [--source URL] [--status fetched_uncertain] [--notes \"...\"] [--force]");
    process.exit(1);
  }

  const name = args.name;
  const domain = args.domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const slug = args.slug || slugify(name);
  const source = args.source || `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
  const status = args.status || "fetched";
  const notes = args.notes || "";

  await mkdir(logosDir, { recursive: true });

  const response = await fetch(source, { redirect: "follow" });
  if (!response.ok) {
    console.error(`Fetch failed: ${response.status} ${response.statusText}`);
    process.exit(1);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.startsWith("image/")) {
    console.error(`Fetch did not return an image. Content-Type: ${contentType || "unknown"}`);
    process.exit(1);
  }

  const ext = extensionFrom(contentType, source);
  const file = `${slug}${ext}`;
  const outPath = path.join(logosDir, file);

  if (existsSync(outPath) && !args.force) {
    console.error(`Logo already exists: ${path.relative(process.cwd(), outPath)}. Use --force to overwrite.`);
    process.exit(1);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(outPath, bytes);

  const manifest = await loadManifest();
  manifest[name] = {
    slug,
    domain,
    file,
    source,
    status,
    notes
  };

  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(`Saved ${file}`);
  console.log(`Updated ${path.relative(process.cwd(), manifestPath)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

