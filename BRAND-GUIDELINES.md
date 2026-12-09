# Mimic Minds website design system

Source: **Brand guidelines final.pdf**, Website-aligned edition 2026, supplied by the owner on 8 December 2026. The live Mimic Minds website remains the reference for original content, imagery and brand identity.

## Typeface and logo

Use **IBM Plex Sans** for marketing, navigation, forms and editorial content. Regular 400, Medium 500, SemiBold 600 and Bold 700 are self-hosted as variable WOFF2 fonts, with normal/italic and Latin/Latin Extended coverage. Inter is reserved for the existing Studio product interface. The PDF requests 800 for H1; the shipped IBM family has a maximum native weight of 700, so browsers resolve the 800 request to the available bold face. No alternate marketing font is substituted.

Use the approved Mimic Minds logo image, not typed or redrawn lettering. Keep its proportions and clear space. Header artwork follows the measured live-site proportions: approximately 110 × 36px at a 1440px desktop viewport and 122 × 38px at a 390px mobile viewport. Gradient accents frame the logo rather than recolouring it.

## Colours

| Token | Colour | Use |
| --- | --- | --- |
| Midnight navy | `#021228` | Headings, navigation, primary actions |
| White | `#FFFFFF` | Main canvas and cards |
| Cloud | `#F6F8FC` | Alternate sections and soft surfaces |
| UI grey | `#697586` | Descriptions and secondary text |
| Teal | `#15BAAB` | Accent strokes and FAQ numbers |
| Blue | `#5589D7` | Accent and section labels |
| Violet | `#796CF0` | Gradient endpoint |

The accent gradient runs teal, blue, violet. Essential body text uses navy or grey, and dark surfaces use white text. Keep gradients away from long paragraphs.

## Typography

| Role | Desktop | Mobile |
| --- | --- | --- |
| H1 | Fluid with viewport, about 53px at 1440px, requested weight 800 | 40/44 (Enterprise hero 36px) |
| H2 | Fluid with viewport, about 36px at 1440px, weight 700 | 32/38 |
| H3 / card title | Fluid with viewport, about 22px at 1440px, weight 700 | 24/30 |
| Intro | 18/28, weight 400 | 16/24 |
| Body | 16/26, weight 400 | 16/24 |
| Button | 16/20, weight 600 | 16/20 |
| Eyebrow | 12/16, uppercase, weight 700 | 12/16 |

Navigation remains regular weight, as requested by the owner. FAQ questions use 20/28 Medium rather than display-heading sizing. Captions and metadata retain their smaller shared role.

## Layout and components

The owner's 9 December correction makes the live website the reference for outer geometry. Desktop marketing containers use 80% of the viewport, and the header capsule uses 79.77%. The header height, logo and vertical offset scale with the viewport, matching the original at 1440, 1920 and 2560px. Mobile containers use 88.69% of the viewport, with a readable tablet layout. Reading text keeps a narrower measure. The homepage hero and capability introduction follow the original fluid sizing and spacing rather than the previous fixed display sizes.

Use 24px grid gaps, 96px desktop section spacing, 56px mobile section spacing, 16-20px card corners, 12px buttons and a fully rounded header capsule. Cards in the same row stretch to equal heights; text controls their height instead of captured pixel coordinates. Images use real media frames and intrinsic responsive grids. FAQ answers remain available through native accessible details controls.

`public/assets/brand-system.css` loads last and owns these tokens and responsive rules. It is content-versioned alongside the shared layout/prose styles. `src/data/pages/*.json` retains original metadata and copy; `brandLayout` pages use rebuilt static section markup. `public/assets/fonts/OFL.txt` contains the IBM Plex font licence.

## Preservation and testing

Keep original URLs, canonical targets, titles, descriptions, original headings, social metadata, structured data and original media. The GitHub preview remains noindex; production tracking and production DNS are unchanged. Verify source parity and SEO before publication, then inspect mobile, tablet, laptop and wide-desktop layouts.

## Section component correction, 9 December

Enterprise uses an explicit intrinsic layout for its client carousel, benefit cards, feature lists, industry cards, four delivery steps and pricing offer. The About team, location and ecosystem blocks use the same spacing components. Preserve the source heading tags while assigning display roles; a source h3 can be a section title and a source p can be a card title. Roles must win over generic heading-tag rules. Small section labels never inherit body-description sizing. The active navigation link follows the current URL. Client logos scroll continuously and pause on hover/focus, with working previous/next controls and reduced-motion support. Shared CSS and runtime URLs are content-versioned.

## Remaining-page completion pass

All 203 original routes were compared at 1440px and 390px against refreshed original HTML. Production executable scripts and collection requests were blocked. Rendered source geometry was used to recover card columns and heading roles. Overview sections now use intrinsic grids, empty spacers stay out of the visual flow, and adjacent card rows share a consistent gap. Original gradient heading accents, small illustrations, video posters and source URLs are retained. Responsive image candidates supplement the original image sources. Monthly and annual Studio plans share grouped currency, amount and billing-period markup; Careers department controls use accessible native filters. The final parity, SEO, layout and interaction reports are saved separately from the site code.
