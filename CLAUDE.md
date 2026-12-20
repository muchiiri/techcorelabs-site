# TechCoreLabs Inc. — scroll-story website

Build the production website for **TechCoreLabs Inc.** (Tech Core Labs), a multidisciplinary technology company covering consulting, digital engineering, data & intelligence, AI & automation, and cloud & infrastructure.

`prototype/index.html` is a working scroll-driven prototype. Serve it locally and scroll through it (for example `npx serve prototype`). **It is the source of truth for story order, copy, timing, motion and layout.** Rebuild it as a proper codebase; do not ship the prototype as-is.

## What's in this folder

| Path | What it is |
|---|---|
| `prototype/` | Working prototype: one HTML file plus logo/symbol assets |
| `content/content.json` | All page copy, chapter by chapter. Render from this. |
| `tokens/tokens.json`, `tokens/tokens.css`, `tokens/tailwind.theme.js` | Colours, type, radii, shadows, motion |
| `assets/logo/` | Every logo variation (see `docs/brand.md`) |
| `assets/symbol-layers/` | The symbol split into 4 aligned 1024×1024 layers, light and dark versions, used for the animated hero mark |
| `assets/favicons/` | favicon.ico, 16–512 px PNGs, apple-touch-icon, maskable icon, site.webmanifest |
| `assets/social/og-image-1200x630.png` | Open Graph / link-preview image |
| `design/desktop/*.jpg`, `design/mobile/*.jpg` | Reference frame for each chapter at rest |
| `docs/storyboard.md` | Chapter timings and what animates in each |
| `docs/components.md` | Nav, footer, cards, chips, floating chat, menu specs |
| `docs/brand.md` | Logo usage, colours, type |

## Stack

- Next.js (App Router) + TypeScript, deployed to Vercel or Netlify
- Tailwind CSS, using `tokens/tailwind.theme.js`
- GSAP + ScrollTrigger (`scrub: true`), driven by one master timeline built from `content.json`
- Lenis for smooth scrolling
- `next/font` for Outfit (display, weight 600) and Inter (body)
- Optional later: React Three Fiber, if the symbol becomes a true 3D object

## Architecture

- One pinned full-viewport stage, and a story clock `t` (0 → 48.5 s) mapped to scroll progress. Chapter start times and durations are in `docs/storyboard.md`.
- Two compositions, not just breakpoints: a desktop stage (1440×810 design space) and a mobile stage (390×844). Each is scaled to fit the viewport. Use the mobile stage when width < 700 px or the aspect ratio is < 0.8.
- **The animated mark** is one `<Mark>` component made of 4 stacked layers (`outer`, `arc`, `upper`, `lower`). All layers rotate around the same origin, at (60.9%, 45.7%) of the 1024 canvas. Each layer crossfades to its `dark-*` version on dark chapters (06 AI & Automation, 10 Values). Its position and size move between chapters via keyframes (see storyboard).
- Hash anchors per chapter: `#overview #who-we-are #consulting #digital-engineering #data-intelligence #ai-automation #cloud-infrastructure #approach #industries #values #contact`.
- On load, the intro (arcs swinging in, sphere halves closing) plays automatically, so the first screen is never blank.

## Content rules

- Copy comes from `content.json`, which was written from the company profile. Don't invent statistics, client names, testimonials or results.
- The data dashboard, the chat exchange and the browser mock-up are illustrations. Keep the "Illustrative dashboard" and "Example" labels.
- Contact: connect@techcorelabs.com · +254 111 440 850 (the website address is no longer listed on the page)

## Must-haves

- Footer: chapter label, 11-segment progress bar, Previous / Next (round arrow buttons on mobile)
- Desktop: floating chat button and back-to-top button, bottom right. Mobile: the chat icon sits in the top bar next to the menu button.
- "Talk to us" panel: email and website with Copy buttons, plus a "Start a project" CTA. Connect a real contact form or WhatsApp in production.
- `prefers-reduced-motion`: jump to rest states, no scrubbing
- Keyboard: Escape closes the menu and chat; visible focus rings (red, 3 px)
- SEO: title, description, Open Graph image, favicons from `assets/favicons/`
- Performance: Lighthouse mobile ≥ 85. Lazy-load anything heavy. Serve images as WebP or AVIF.

## Still to do (not in the prototype)

- ~~A real contact / project-enquiry form posting to email or a CRM~~ Done: `netlify/functions/contact.mts` sends via SMTP (settings in `.env`, see README)
- Analytics (privacy-friendly)
- Optional extra pages: case studies, careers, blog
