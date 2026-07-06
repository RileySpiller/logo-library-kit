# Agent Guide: Logo Library Kit

Use this when a deliverable needs vendor, company, product, or tool logos.

## What This Is

This is a local logo library for reusable project assets.

It is meant for:

- analysis tables,
- client review pages,
- lightweight decks,
- internal proof artifacts,
- self-contained HTML deliverables.

It is not a guarantee that every logo is an official brand asset.

## Agent Rules

1. Use local files from `logos/`.
2. Do not hotlink Google favicon URLs or vendor logo URLs in deliverables.
3. Preserve uncertainty from `manifest.json`.
4. Treat `fetched_uncertain` as usable for small icons, but call it out in notes.
5. Use official brand assets for large, prominent, or externally circulated logo placements.
6. Do not recolor, stretch, or visually alter logos.

## Fast Path

From the logo library folder:

```sh
node scripts/export-logo-pack.mjs \
  --vendors "Apple, Microsoft, Google Cloud Platform, GitHub, Slack" \
  --target projects/example/assets/vendor-logos
```

The export script will:

- find vendors by display name or slug,
- copy matching local files into the target folder,
- write a local `manifest.json`,
- report missing vendors,
- report uncertain matches.

## Input Options

Use a comma-separated vendor list:

```sh
node scripts/export-logo-pack.mjs \
  --vendors "Apple, Microsoft, GitHub, Slack" \
  --target projects/example/assets/vendor-logos
```

Use manifest slugs:

```sh
node scripts/export-logo-pack.mjs \
  --slugs apple,microsoft,github,slack \
  --target projects/example/assets/vendor-logos
```

Use a text file:

```sh
node scripts/export-logo-pack.mjs \
  --input projects/example/vendor-list.txt \
  --target projects/example/assets/vendor-logos
```

Input files can be comma-separated or newline-separated. Blank lines and lines starting with `#` are ignored.

## Output Contract

The target folder should be self-contained:

```text
vendor-logos/
  apple.png
  microsoft.png
  github.png
  slack.png
  manifest.json
```

Use the copied filename in deliverables:

```html
<img src="vendor-logos/github.png" alt="GitHub logo">
```

## If A Logo Is Missing

Do not invent a source.

Use `scripts/fetch-logo.mjs` to add it, mark uncertainty honestly, then run:

```sh
node scripts/verify-logo-library.mjs
```
