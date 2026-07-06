# Agent Instructions: Logo Library Kit

## Purpose

This repo is a local-first logo asset registry for AI-assisted reports, vendor maps, app-builder comparisons, and client or internal deliverables.

Agents should treat it as a structured asset library, not a random folder of images.

## Use This When

- A project needs local logo files instead of hotlinked images.
- A deliverable needs a small vendor, company, product, or tool logo pack.
- An agent needs to resolve names like `Claude`, `OpenAI`, `Cursor`, or `Slack` into local image files.
- A human wants to visually audit logo coverage and uncertainty.

## Core Rules

1. Use local files from `logos/`.
2. Do not hotlink image URLs in generated deliverables.
3. Read `manifest.json` as an object keyed by display name.
4. Preserve `status` and `notes`; do not hide uncertainty.
5. Prefer `scripts/export-logo-pack.mjs` when preparing assets for another project.
6. Prefer `scripts/search-logo.mjs` when resolving a fuzzy vendor/tool name.
7. Run `node scripts/verify-logo-library.mjs` after adding or changing entries.

## Common Commands

Search:

```sh
node scripts/search-logo.mjs claude
```

Export:

```sh
node scripts/export-logo-pack.mjs \
  --vendors "Claude, Cursor, Slack" \
  --target examples/exported-pack/vendor-logos
```

Verify:

```sh
node scripts/verify-logo-library.mjs
```

Contact sheet:

```sh
python3 -m http.server 8765
```

Then open:

`http://127.0.0.1:8765/logo-contact-sheet.html`

## Manifest Expectations

Each manifest entry should include:

- `slug`
- `domain`
- `file`
- `source`
- `status`
- `notes`

Status values:

- `fetched`
- `fetched_uncertain`
- `needs_review`
- `manual`

Use `fetched_uncertain` when the file may represent a parent brand, product sub-brand, regional site, generic favicon, or otherwise ambiguous identity.

## Public Repo Boundary

This repo may include publicly accessible third-party logo files. Do not imply ownership or official affiliation.

Keep `NOTICE.md` in the public repo.

