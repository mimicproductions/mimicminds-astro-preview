# Mimic Minds Astro design preview

An Astro design preview of Mimic Minds, captured and polished on 7 December 2026. The homepage and shared navigation/footer use native responsive components, while inner pages retain their existing content and design rules. All 202 sitemap-listed URLs are built as real HTML pages. The current Wix design rules, page content, original metadata and structured data are retained. Wix runtime and analytics scripts are excluded from this separate preview. Native JavaScript handles background videos, FAQ controls and mobile navigation.

## Run

```sh
npm ci
npm run dev
npm run build
```

For GitHub Pages: `PREVIEW_BASE=/mimicminds-astro-preview npm run build`.

## Preview SEO protection

Every page has `noindex, nofollow`. Canonical links, Open Graph URLs and structured data continue to point to the production www.mimicminds.com domain. There is no CNAME file and no domain or DNS change. The GitHub Pages workflow deploys only this preview repository.

`src/data/seo-baseline.json` records the production titles, descriptions, canonicals, headings, social tags and JSON-LD. `python3 scripts/check_seo.py` compares these against the actual build (requires BeautifulSoup4 and lxml). Original image alt text and internal URL paths are preserved.

## Scope and production migration

This is a review build, not a production cutover. Layout rules and semantic HTML are retained from the current published site as migration data, rendered through Astro's static route. The homepage is implemented in `src/components/HomePage.astro` with preserved content in `src/data/home.json`. Header and footer templates are shared by all routes. Inner pages retain the captured Wix markup; this is not a Wix CMS integration. Media and fonts continue to use the existing asset CDNs. Native previews replace Wix's dynamic runtime; some app-driven features such as search, filters, sign-in and live chat need separate production integration and acceptance testing. Studio sign-in links keep their original destination. The homepage uses a native branded enquiry form backed by the official Wix Headless Forms state machine. It reads the existing form schema and submits to the original Wix form; required fields, rules, success copy and server-side spam settings remain owned by Wix. A separate secure link to the original form remains available. The original collaborator logos scroll continuously, pause on hover/focus, and respect reduced-motion preferences. The shared header stays fixed while scrolling on the homepage and inner pages.

Before any production migration: refresh all CMS/blog data and this baseline, verify every live URL including redirects and query routes, test forms and app integrations, preserve the production analytics and consent setup, use the same domain and canonical URL policy, confirm actual 404/redirect behavior, regenerate the production sitemap, and remove preview noindex only in the production deployment. Do not deploy this preview configuration to the live domain. Rankings cannot be guaranteed unchanged by a platform migration.

## Analytics-safe review

The reference design was inspected using a fresh isolated Playwright context with service workers blocked and request interception installed before navigation. Non-GET requests, fetch/XHR, pings, unknown hosts and detected tracker URLs were blocked. Network evidence is stored alongside the deliverables. Hosting/CDN logs and server-side analytics can still record source requests.

## Responsive polish

`public/assets/polish.css` controls the homepage grid, section rhythm, type scale, card and media ratios, shared header/footer, focus styles and mobile text corrections. The original teal-to-purple gradients, navy text, white/pale backgrounds, section order, metadata and page URLs are retained. FAQs use native accessible details controls. Shared navigation includes desktop dropdowns, keyboard dismissal and a mobile dialog with scroll locking.

## Shared typography

`public/assets/typography.css` is the authoritative scale for all routes: Arial throughout; body 16px, buttons/navigation 14px, small labels 12px, captions/footer 14px and card titles 20px. Page headings use 56/44/32px and section headings 36/32/28px across desktop/tablet/mobile. Legacy editor elements carry `data-mm-type` visual roles so prose stored in h4/h5 tags and pricing numbers stored in paragraphs still receive the correct size. Existing heading tags, text and metadata are preserved. Pricing cards stack on narrow screens to fit readable text.

The sticky header follows the supplied screenshot: only the centered gradient-border pill is frosted, with transparent space around it and no full-width white bar. The pill stays fixed at a small top offset on every route.

## Enquiry UI

`src/components/EnquiryForm.astro` and `src/scripts/enquiry-form.ts` render the existing form schema through the Wix Forms store in `src/wix/forms/`. The visitor authorization is fetched at runtime from the existing standalone form configuration. No owner credentials or saved bearer tokens are shipped. `enquiry-schema.json` provides the initial SSR fields; the current live schema is read before submission is enabled. Validation and the local success/error contract were tested with all live submission requests blocked or fulfilled locally; no test enquiry was sent.

## Full-page parity repairs

The preview includes static galleries on the blog, project, newsroom and enterprise pages, nine blog listing pages for the 106 captured posts, keyboard-operable pricing tabs, aligned persona action rows, and grouped desktop/mobile navigation. Seven fixed-height content sections were rebuilt with intrinsic grids so text determines their height. About, Contact and newsletter forms use their individual original Wix form IDs. The newsletter consent is required and unchecked by default; Contact retains its subject choices and consent. All form schemas are read live before submission is enabled. Schema snapshots provide initial HTML labels and controls without storing visitor authorization.

QA covers the 202 original routes at mobile and desktop widths, plus pagination, navigation, gallery image visibility, pricing tabs and form validation. This checks the captured content and preview implementation; it is not a claim that every external application integration has been migrated.

## Original-site comparison and journal redesign, 7 December 2026

A fresh, script-free source review covered 203 unique production pages, including the newly published AI Clone article. Native blog and category listings and all 107 individual article pages now use shared editorial components. Original article text, images, tables, internal links, related-post selections and SEO tags are retained. The current production source is the refreshed SEO baseline; the older source baseline is archived outside this repository.

Navigation labels use regular weight, mega-menu redirect glyphs are removed, and pages with FAQs use the homepage numbered accordion treatment. Additional tablet layouts were repaired. The project enquiry card is compact, about 455px tall at desktop width, with balanced copy alignment and a stacked phone layout.

Image checks found malformed nested CDN URLs and two articles whose published records contained `seo-*` placeholders. The original image files were recovered through read-only Media Manager filename searches, with visual checks for duplicate healthcare filenames. No Wix content was changed. Files rejected by Wix's image transformer use their working original URLs. The review's content/media comparison and HTTP asset verification are recorded in the external QA deliverables.

The GitHub Pages build runs the SEO baseline check before uploading the deployment artifact. A missing original route, changed title/canonical/description/structured data/social tags, missing original heading, missing noindex or unexpected executable script fails the deployment.

## Typography follow-up

A computed-style audit now includes every visible text node, including untagged Wix widget text. Remaining IBM Plex Sans, Eurostile and Madefor font rules are overridden by the shared Arial family. Editorial headings and body spacing use the homepage type roles. The remaining 14 legacy accordion templates now use the shared FAQ component. The editorial stylesheet uses a content-hashed query version to refresh existing browser caches.

## Description style contract

`public/assets/content-typography.css` owns description colour, size, line height, weight and spacing across native and legacy templates. See `TYPOGRAPHY.md` for the role definitions and intentional inverse/link/metadata exceptions. Computed-style QA checks actual rendered text nodes, including inline spans and previously untagged widget text, rather than only checking font-family declarations.
