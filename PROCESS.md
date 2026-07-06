# Logo Collection Process

Use this when a future project needs company, product, vendor, or tool logos.

## The Short Version

For a review table or lightweight presentation, use small vendor icons.

For a polished brand-heavy page, use official brand assets or manually verified logos.

## Workflow

1. **Start with the source list**
   - Pull vendor names from the client inventory, spreadsheet, or analysis doc.
   - Keep the display name exactly as the client sees it.

2. **Choose a slug**
   - Lowercase.
   - Use hyphens.
   - Keep product/account distinctions if the source list needs them.
   - Example: `apple`, `microsoft`, `github-copilot`, `openai-platform-api`.

3. **Find the domain**
   - Prefer the vendor's canonical product domain.
   - If the product is a sub-brand, use the parent domain and mark uncertainty.
   - If the vendor is regional, note the region risk.

4. **Fetch a small icon**
   - Fast default:

     `https://www.google.com/s2/favicons?domain=DOMAIN&sz=128`

   - Fallbacks:
     - Vendor `/favicon.ico`
     - Vendor `/favicon.png`
     - Apple touch icon from page metadata
     - Official brand/download page
     - Manually saved transparent PNG from official materials

5. **Save the file**
   - Put it in `logos/`.
   - Filename should match the slug.
   - Use `.png` unless the fetched file is actually JPEG.

6. **Update `manifest.json`**
   - Add `slug`, `domain`, `file`, `source`, `status`, and `notes`.
   - Use `fetched_uncertain` when using parent-brand logos, regional guesses, or product-vs-company ambiguity.

7. **Verify**
   - Run:

     `node scripts/verify-logo-library.mjs`

   - Spot-check uncertain logos in a browser or image preview.

8. **Use in deliverables**
   - Copy only the needed logo files into the client deliverable.
   - Include the copied logos locally so the deliverable is self-contained.
   - Do not hotlink logos from Google or vendor sites in a client package.

## Good Enough vs. Official

Use `fetched` or `fetched_uncertain` icons when:

- the logo appears as a small row icon,
- the page is an analysis artifact,
- exact brand compliance is not central to the deliverable.

Use official assets when:

- the logo is large,
- the logo is part of a hero, cover, or sales deck,
- the artifact will circulate outside a limited client-review context,
- a wrong logo would damage trust.
