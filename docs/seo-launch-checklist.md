# Wix launch requirements

The GitHub Pages preview is a static review build. It is not the Wix production release.

## Implemented in this repository

- Preview builds retain `noindex, nofollow`.
- `SITE_ENV=production npm run build` restores each page's captured live robots values and outputs file-style routes without trailing slashes. A preview base plus production SEO fails the build.
- Generated sitemap, old sitemap endpoint aliases, RSS, favicon, llms.txt, and a branded 404 document.
- Exported all existing Wix redirects to `src/data/wix-redirects.json` (123 rules on 11 December 2026). This file is a backup, not a claim that GitHub Pages implements server redirects.
- Capture the pre-cutover source with `python3 scripts/capture_live_reference.py /absolute/path/to/captured-source`. Current live HTML can be imported with `python3 scripts/sync_migration_content.py /absolute/path/to/captured-source`. This is a pre-cutover import, not a post-launch CMS integration.

## Required on Wix before finalizing migration

Use the existing Mimic Minds parent site (`1d570b1b-ba44-4cdd-bb4b-176a7afb7d75`), retaining its dashboard redirects. Do not recreate existing redirects: Wix can delete a different rule when a new destination equals an existing rule's source.

The current repo still needs the Wix-managed Astro hosting integration and a staging release attached to that parent site. Do not upload the static preview over the live Editor site or run `wix finalize-migration` as a test.

Wix serves `/robots.txt`, `/llms.txt`, and `/sitemap.xml` through its SEO settings and published headless routes. Review those managed responses; the static files here are for preview verification and migration reference, not proof of the Wix-managed responses.

Wire the article renderer to Wix CMS/Blog reads in the Wix build or to an authenticated CMS rebuild workflow before launch. A recurring scrape of the public live domain would read the new frontend after cutover and would not sync the Wix CMS. No such fake sync is enabled here.

## Release acceptance checks

- Compare the staging raw HTML against `src/data/seo-baseline.json`, including current titles, H1s, descriptions, JSON-LD and article anchors.
- Check all exported redirects as actual 301 responses on the connected Wix domain; compare their locations, including external destinations and any existing chains.
- `/about` must return 200 directly. `/about/` must return 301 to `/about`. Verify on Wix; file output alone does not prove a host's routing behavior.
- Confirm newest posts and edits publish through the CMS integration, including category listings, sitemap and RSS.
- Confirm unknown paths return an actual HTTP 404 with the branded document, not a 200 rewrite.
- Check live robots directives, managed sitemap URLs, lightbox exclusions, llms.txt, favicon and RSS.
- Retain site verification and production analytics/cookie-consent settings. Do not enable analytics on local checks.
- After the authorized cutover, submit the sitemap, inspect key URLs in GSC and review crawl errors.

Wix references:
- https://dev.wix.com/docs/go-headless/wix-managed-headless/full-integration-astro/get-started/post-migration-checklist-wix-studio-and-editor-sites-to-headless
- https://dev.wix.com/docs/api-reference/business-management/seo/redirects/skills/manage-url-redirects-on-a-wix-site
