# SEO migration check, 11 December 2026

Status: preview fixes complete; production cutover is not cleared.

| Report item | Result |
| --- | --- |
| Preview noindex | Retained. Explicit production build restores each page's live robots values. Preview base + production SEO is rejected. |
| Missing redirects | Exported all 123 existing Wix rules to JSON and CSV. Wix dashboard redirects apply on the connected domain; preserve the parent site and test after a staging release. GitHub Pages does not implement these server 301s. |
| Sitemap and robots | Added generated sitemap and five legacy sitemap paths, lightbox exclusions and sitemap reference. Wix-managed versions require launch verification. |
| Trailing slashes | Production uses file output with `trailingSlash: never`. Actual 200/301 host behavior is still a Wix staging acceptance check. |
| New content | Added AI Voice Cloning and retained the live streaming concept page. 205 source routes now render. |
| Three stale articles | Re-imported current H1, title, description, social metadata, schema and body from live HTML. All 108 articles refreshed. |
| Homepage alt text | Visible logos already have named alts. The 15 empty alts belong to an aria-hidden, repeated animation strip and remain deliberately decorative. |
| Category links | Restored the published category links in article headers. |
| Site files | Added llms.txt, favicon, generated RSS and sitemap endpoints. |
| Custom 404 | Added a branded 404 document. Actual Wix 404 status is a host acceptance check. |
| In-post anchors | Retained the captured body IDs, including 1,651 previously omitted IDs restored as anchors. |

Validation: all 205 pages pass the source metadata and heading check in preview and production modes. Production sitemap contains 205 canonical URLs. RSS and legacy sitemap XML parse. Production file output contains `about.html`; preview output retains directories for GitHub Pages. No DNS, live redirects, analytics settings or live Wix content were changed.

Remaining launch work: integrate this frontend with Wix-managed Astro hosting and authoritative Wix Blog/CMS publishing, verify live managed SEO files, redirects, clean URLs and 404 behavior on staging, then perform an explicitly authorized cutover. There is no enabled scheduled CMS rebuild yet. A public-domain scrape after launch would scrape the new frontend, not the CMS, so it is not a replacement for that integration.

Performance numbers in the supplied report were not rerun in this pass. No claim of field Core Web Vitals or ranking improvement is made.
