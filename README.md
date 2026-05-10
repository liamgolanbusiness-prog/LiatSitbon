# ליאת סיטבון | משרד רואי חשבון

Mobile-first, RTL Hebrew, single-page boutique website for an Israeli accounting firm.

## Stack

Static HTML / CSS / vanilla JS. Zero build step — open `index.html` or serve the folder.

## Features

- Full RTL Hebrew, semantic HTML, `lang="he"`
- Mobile-first responsive (≥360px → desktop)
- Accessibility menu (font size, high contrast, link emphasis, reduced motion, persisted to `localStorage`) — WCAG 2.1 AA / Israeli ת״י 5568
- Floating WhatsApp button + accessibility button
- Animated hero with 3D floating elements, gradient mesh, parallax
- Scroll-driven reveal animations (IntersectionObserver)
- 3D card tilt on services
- Animated counters, FAQ accordion, testimonials carousel
- SEO: meta, Open Graph, Twitter Card, JSON-LD `AccountingService` schema, sitemap.xml, robots.txt
- Honors `prefers-reduced-motion`

## Structure

```
.
├── index.html
├── assets/
│   ├── styles.css
│   ├── script.js
│   ├── favicon.svg
│   └── og-image.svg
├── robots.txt
├── sitemap.xml
└── .gitignore
```

## Customize

Replace these placeholders before going live:

- Phone: `+972500000000` / `050-000-0000` (in `index.html` and `wa.me` links)
- Email: `office@liatsitbon-cpa.co.il`
- Domain: `https://liatsitbon-cpa.co.il/` (canonical, OG, sitemap, JSON-LD)
- Social URLs in footer + JSON-LD `sameAs`
- Address in JSON-LD
- Portrait: replace the SVG placeholder in the About section with a real photo

## Run locally

Just open `index.html` in a browser, or:

```
npx serve .
```

## License

© ליאת סיטבון משרד רואי חשבון — all rights reserved.
