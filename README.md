# Logo Library Kit

A small, practical logo library for people who keep making reports, audits, vendor maps, stack diagrams, and other documents that look weirdly naked without the little brand marks.

It is exactly what it sounds like: a folder of logo files, a manifest, a contact sheet, and a few scripts to keep it updated easily.

![Logo Library Kit contact sheet](docs/assets/logo-contact-sheet.png)

## The Point

You need the OpenAI mark. Then Slack. Then Microsoft. Then Google Cloud. Then GitHub. Five minutes later, the "quick visual pass" has become a scavenger hunt across brand pages, favicons, and suspiciously crunchy PNGs. This repo fixes that.

Logos live in `logos/`. Metadata lives in `manifest.json`. The contact sheet lets you check the whole library in a browser. The scripts let you search, export, add, and verify assets without turning your project folder into a little landfill.

## What You Get

| Path                              | Purpose                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| `logos/`                          | Local PNG, JPG, SVG, and favicon-style logo files.                                   |
| `manifest.json`                   | Name, slug, domain, local file, source URL, status, notes, aliases, and usage hints. |
| `logo-contact-sheet.html`         | Browser page for scanning the library visually.                                      |
| `scripts/search-logo.mjs`         | Search the manifest by name, slug, aliases, notes, and usage hints.                  |
| `scripts/export-logo-pack.mjs`    | Copy selected logos into a self-contained project folder.                            |
| `scripts/fetch-logo.mjs`          | Add or update a logo from a domain or direct source URL.                             |
| `scripts/verify-logo-library.mjs` | Check that every manifest entry points to a real local file.                         |
| `AGENT_GUIDE.md`                  | Short instructions for AI agents using the library.                                  |
| `AGENTS.md`                       | Repo-local agent rules.                                                              |
| `NOTICE.md`                       | Trademark and non-affiliation note.                                                  |

Current library size: 101 entries.

## Quick Start

Verify the library:

```sh
npm run verify
```

Search for a logo:

```sh
node scripts/search-logo.mjs Claude
```

Export a few logos:

```sh
node scripts/export-logo-pack.mjs \
  --vendors "OpenAI, Anthropic, Cursor, GitHub Copilot, Replit" \
  --target vendor-logos
```

Export from a text file:

```sh
node scripts/export-logo-pack.mjs \
  --input examples/vendor-list.txt \
  --target vendor-logos
```

The export script copies local files and writes a fresh `manifest.json` into the target folder. It also reports missing and uncertain matches, because lying to yourself with automation is still lying.

## Contact Sheet

Run the local server:

```sh
npm run serve
```

Open:

```text
http://127.0.0.1:8765/logo-contact-sheet.html
```

Use the contact sheet when you want to see what is actually in the library: image, slug, source, status, and notes. It is also a quick way to catch the classics, like "that is the parent company, not the product" and "this favicon is technically a logo in the same way a napkin is technically a plate."

## Status Values

| Status              | Meaning                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `fetched`           | Fine for small icon use in reports, maps, and review documents.                                                    |
| `fetched_uncertain` | Usable, but there is some brand, product, domain, region, or parent-company ambiguity. Check before prominent use. |
| `needs_review`      | Do not use in a polished deliverable yet.                                                                          |
| `manual`            | Added from a direct official asset or manually confirmed source.                                                   |

The uncertainty labels are not decorative. They are the point. A lot of logo work is not "find the image." It is "do not accidentally imply the wrong company, product, account, or brand relationship."

## Example HTML

```html
<span class="system-cell">
  <img class="logo-icon" src="vendor-logos/openai.png" alt="OpenAI logo" />
  <strong>OpenAI</strong>
</span>
```

```css
.logo-icon {
  width: 22px;
  height: 22px;
  object-fit: contain;
  border-radius: 4px;
  background: #fff;
  vertical-align: middle;
}
```

That is the glamorous bit. A square image, behaving itself.

## Add A Logo

Fetch from a domain:

```sh
node scripts/fetch-logo.mjs \
  --name "Microsoft" \
  --domain microsoft.com
```

Mark an uncertain parent-brand case:

```sh
node scripts/fetch-logo.mjs \
  --name "GitHub Copilot" \
  --domain github.com \
  --slug github-copilot \
  --status fetched_uncertain \
  --notes "Uses GitHub parent brand for GitHub Copilot; verify product-specific mark before prominent use."
```

Use a direct source URL:

```sh
node scripts/fetch-logo.mjs \
  --name "Apple" \
  --domain apple.com \
  --source "https://www.apple.com/favicon.ico" \
  --status fetched
```

Then verify:

```sh
npm run verify
```

## Quality Rules

- Use official brand assets when the logo will be large, public, or important.
- Favicons are acceptable for small table icons when they are readable and not generic.
- Do not recolor logos.
- Do not stretch logos.
- Keep logos on white or transparent backgrounds when possible.
- Preserve uncertainty in `manifest.json`.
- If the product and parent brand differ, say so. Do not make the manifest do improv.

## Sources

The first batch came from recurring logo cleanup work across software-stack reports. Later batches added common AI coding, app-builder, creative AI, automation, and agent-stack tools.

Source notes:

- `docs/AI_TOOL_EXPANSION_QUEUE.md`

The collection process is intentionally boring:

1. Identify the vendor or tool.
2. Pick the likely canonical domain.
3. Fetch a small logo or favicon.
4. Use a direct vendor asset URL when the favicon source is wrong or ugly.
5. Save the file locally.
6. Record the source and uncertainty.
7. Verify the manifest.

Nobody gets a trophy. The file exists. We move on.

## For AI Agents

If you are an agent, use `AGENT_GUIDE.md` first.

The short version:

- search before fetching,
- export local files instead of hotlinking,
- report uncertain matches,
- preserve source URLs and notes,
- do not upgrade "favicon I found" into "official brand asset" through sheer confidence.

The repo is structured so an agent can do the repetitive parts and leave the judgment calls visible for a human. Which is, allegedly, the whole arrangement.

## Legal Note

This repository is not affiliated with, endorsed by, or sponsored by the companies represented in the logo files.

The code and documentation in this repo are MIT licensed. Third-party logos and trademarks remain the property of their respective owners. The files here are intended for reference, small-icon use, internal review workflows, and practical deliverable assembly. For high-visibility public or commercial use, check the company's official brand guidelines and use official assets.

See `NOTICE.md`.

## Why Bother?

Because small visual systems compound.

Because a clean vendor map reads faster than a pile of text.

Because every hour not spent hunting for the same favicon again can be wasted on a newer, more interesting mistake.
