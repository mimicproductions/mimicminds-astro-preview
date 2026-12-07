# Mimic Minds Astro design preview

A static Astro recreation of the current Mimic Minds website, captured on 7 December 2026. All 202 sitemap-listed URLs are built as real HTML pages. The current Wix design rules, page content, original metadata and structured data are retained. Wix runtime and analytics scripts are excluded from this separate preview. Native JavaScript handles background videos, FAQ controls and mobile navigation.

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

This is a review build, not a production cutover. Layout rules and semantic HTML are retained from the current published site as migration data, rendered through Astro's static route. It is not a clean-room component rewrite or a Wix CMS integration. Media and fonts continue to use the existing asset CDNs. Native previews replace Wix's dynamic runtime; some app-driven features such as search, pagination, filters, sign-in, live chat and third-party forms need separate production integration and acceptance testing. Studio sign-in links keep their original destination. The homepage enquiry form is opened deliberately through its original external link instead of an automatic embedded request.

Before any production migration: refresh all CMS/blog data and this baseline, verify every live URL including redirects and query routes, test forms and app integrations, preserve the production analytics and consent setup, use the same domain and canonical URL policy, confirm actual 404/redirect behavior, regenerate the production sitemap, and remove preview noindex only in the production deployment. Do not deploy this preview configuration to the live domain. Rankings cannot be guaranteed unchanged by a platform migration.

## Analytics-safe review

The reference design was inspected using a fresh isolated Playwright context with service workers blocked and request interception installed before navigation. Non-GET requests, fetch/XHR, pings, unknown hosts and detected tracker URLs were blocked. Network evidence is stored alongside the deliverables. Hosting/CDN logs and server-side analytics can still record source requests.
