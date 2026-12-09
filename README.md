# Mimic Minds Astro preview

Astro preview of Mimic Minds, with all 203 original production routes, 107 individual articles and eight additional blog archive pages. The production domain, DNS and Wix content remain unchanged.

## Local development

```sh
npm ci
npm run dev
npm run build
npm run check:seo
```

GitHub Pages builds use `PREVIEW_BASE=/mimicminds-astro-preview npm run build`.

## Brand and layout

[BRAND-GUIDELINES.md](BRAND-GUIDELINES.md) records the owner's supplied 2026 guide: IBM Plex Sans, midnight navy, white, cloud, UI grey and a teal-blue-violet accent. [TYPOGRAPHY.md](TYPOGRAPHY.md) describes the shared text contract. The approved logo artwork is retained; it is not recreated as text.

Fonts are self-hosted in `public/assets/fonts/`, with their OFL licence. `typography.css` defines text roles, `content-typography.css` applies prose styles, and the final `brand-system.css` applies brand tokens and responsive layout. These stylesheets and the shared runtime are content-versioned to refresh cached assets.

The owner requested matching the original live-site geometry on 9 December. Desktop marketing containers use 80% of the viewport; the fully rounded header uses 79.77% and scales with the viewport. Mobile containers use 88.69%. Article text keeps a readable measure alongside its contents navigation.

The homepage, journal, categories and articles use native Astro components. Seventy-nine marketing pages use rebuilt intrinsic sections rather than captured pixel coordinates, including the service, solution, industry, use-case, Enterprise, Careers and overview pages. About, Mimic AI Studio and Personas retain their bespoke reference compositions, with intrinsic repairs to cards, features, pricing, icons and responsive sections. Legal pages retain their original content. Shared FAQ controls use native details elements. Header and footer templates are shared across all routes.

## Original content and SEO

`src/data/pages/` preserves original metadata and copy. Rebuilt pages are marked `brandLayout`. Original headings and image references remain available in the static HTML. Blog data is in `src/data/articles/`, `blog-listings.json` and `blog-cards.json`.

Every preview page has `noindex, nofollow`. Canonical URLs, Open Graph URLs and structured data retain their production targets. There is no CNAME file or production sitemap change. The deployment runs `scripts/check_seo.py` against the original baseline before uploading the artifact; missing routes, changed metadata, missing headings, missing noindex and unexpected executable scripts fail the build.

A production migration would need its own refreshed content baseline, redirect/404 checks, analytics and consent preservation, sitemap generation, integration testing and a production-only indexing configuration. This preview is for design review.

## Forms and interactions

The homepage, About, Contact and newsletter use their existing Wix form IDs and schemas through the Forms store in `src/wix/forms/`. Initial schemas provide server-rendered controls. Public visitor authorization and the current schema are fetched at runtime before submission is enabled; no owner token is stored. Studio sign-in and persona chat links retain their existing destinations.

Pricing tabs, FAQs, mobile navigation, sticky headers and image previews use the shared static runtime. Dynamic applications behind external destinations are not recreated by this visual migration.

## Review protection

Automated reviews use isolated browser contexts with service workers blocked and request interception installed before navigation. Analytics, beacons and collection requests are blocked; form tests block real submissions. Read-only public schema/config requests are separately allowlisted for functional checks. Production tracking stays unchanged. Hosting/CDN logs and server-side analytics may still record source requests.
