# Shared text styles

Normal descriptions use Arial (Helvetica and sans-serif fallbacks), 16px, weight 400, colour `#536174`, line-height 1.65 (26.4px) and normal letter spacing. This includes card descriptions, article prose, FAQ answers and text emitted by legacy widgets.

| Role | Size | Weight | Line height | Colour |
| --- | --- | --- | --- | --- |
| Description | 16px | 400 | 1.65 | `#536174` |
| Caption / metadata | 14px | 400 | 1.6 | `#536174` |
| Eyebrow | 12px | 600 | 1.5 | Brand accent |
| Form notice / error | 14px | 400 | 1.5 | `#a3303e` |
| Card heading | 20px | 600 | 1.4 | `#071a30` |

Page and section headings use the responsive sizes defined in `typography.css`. Semantic bold and italic text retain their emphasis. Text links use `#007f78`; inverse descriptions on dark surfaces use white. Controls and navigation keep their separate shared role styles.

`content-typography.css` is loaded after the layout styles and owns the description contract. Legacy text uses `data-mm-type="body"` or `data-mm-prose="body"`. White-on-dark text is explicitly marked with `data-mm-tone="inverse"`. Graphic glyphs are icons, not descriptions. Do not add individual paragraph colours, sizes or line heights in page CSS.

The stylesheet URL is content-versioned. Its hash changes when either the layout stylesheet or the shared text stylesheet changes, so visitors receive the current text styles.
