# TechCoreLabs Inc. — website

Scroll-driven story site for TechCoreLabs Inc. Built with Next.js (App Router, static export), TypeScript, Tailwind CSS, GSAP + ScrollTrigger and Lenis, and deployed on Netlify.

`prototype/index.html` is the reference for story order, copy, timing and layout. This codebase rebuilds it.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in /out
npm run preview    # serve /out locally
npm run typecheck
```

Requires Node 20.9 or later (Netlify uses Node 22, set in `netlify.toml`).

`npm run dev` and `npm run build` first run `npm run assets`. That step converts the PNGs in `assets/` into right-sized WebP files in `public/img/`, and copies the favicons and the Open Graph image into `public/`. These files are generated and git-ignored, so edit the originals in `assets/`.

## Deploying to Netlify

All build settings are in `netlify.toml`: build command `npm run build`, publish directory `out`, Node 22, the contact function, and cache and security headers.

1. Push this folder to a Git repository and choose **Add new site → Import an existing project** in Netlify. You can also deploy from the CLI with `npx netlify deploy --build --prod`.
2. Add the contact form settings under **Site configuration → Environment variables**, with the **Functions** scope: every variable in `.env.example`, with the real values from your local `.env`. You can also import them all at once with `npx netlify env:import .env`. Redeploy afterwards.
3. Attach the domain `techcorelabs.com` (Netlify also adds `www.techcorelabs.com` and redirects it to the main domain). After that, optionally uncomment the redirect in `netlify.toml` so the `*.netlify.app` address sends visitors to the real domain.

`.env` holds the SMTP password and is git-ignored. Never commit it, and never put its values in `netlify.toml`.

### Contact form

"Start a project", from the contact chapter or the "Talk to us" panel, opens an enquiry dialog. The dialog posts to `/api/contact`, a Netlify Function (`netlify/functions/contact.mts`). The function emails the enquiry over SMTP:

- **From:** the `MAIL_FROM` address.
- **To:** `MAIL_TO`.
- **Reply-To:** the visitor's address, so you can reply directly.

The visitor never receives an email from the form, so it can't be used to send mail to other people.

**Spam protection**, all in `netlify/lib/contact.ts`:

| Layer | What it does |
|---|---|
| Same-origin, JSON-only, 16 KB cap | Rejects cross-site posts and oversized payloads |
| Per-IP rate limit | 3 enquiries per 10 minutes and 8 per day from one IP. IPs are stored only as salted hashes, in Netlify Blobs |
| Signed form token | The form fetches a token when it opens. The server refuses tokens younger than 3 s (bot speed), older than 24 h, or not signed with `CONTACT_FORM_SECRET` |
| Honeypot field | A hidden field that bots fill in. Those submissions are reported as sent but silently dropped |
| Content checks | Length limits, a valid email, a known interest, at most 3 links, and no line breaks in name/email/company (blocks header injection) |
| Daily cap | At most `CONTACT_DAILY_LIMIT` emails (default 50) per UTC day, from all visitors combined |

If anything fails (rate limit, SMTP or storage down), the dialog shows a message with the email address instead. Function logs (**Netlify → Logs → Functions → contact**) record each rejection reason, without any personal data.

**Testing locally.** `npm run dev` serves the site only, so the form shows its error state. To run the site and the function together, reading settings from `.env`, use:

```bash
npx netlify dev     # http://localhost:8888
```

Submissions sent this way deliver real email to `MAIL_TO`.

**Changing fields.** Shared limits live in `src/lib/enquiry.ts`. The interest options come from `content.json`. Field names must match between `EnquiryDialog.tsx` and `validate()` in `netlify/lib/contact.ts`.

### Analytics (optional)

To enable privacy-friendly analytics with [Plausible](https://plausible.io), set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN=techcorelabs.com` in Netlify's environment variables and redeploy. If it isn't set, no analytics script is loaded. Netlify's own server-side analytics need no code at all.

## How it works

The page is one pinned, full-viewport **stage** inside a tall scroll track. Scroll progress maps to a **story clock** `t` from 0 to 48.5 s (30 vh of scroll per second), and one **master GSAP timeline** renders the stage at `t`.

| Piece | Where |
|---|---|
| Chapter timings, mark keyframes, backgrounds, mobile breakpoint | `src/story/config.ts` (from `docs/storyboard.md`) |
| Master timeline (entrances/exits) + per-frame effects (mark layers, cycling cards, orbit, LEDs) | `src/story/timeline.ts` |
| Scroll engine: Lenis, ScrollTrigger (`scrub: true`), intro handover, reduced motion | `src/story/engine.ts` |
| Page shell, overlays, actions | `src/components/Story.tsx` |
| The 11 chapters | `src/components/stage/scenes/*` |
| Nav, footer, animated `<Mark>`, search, theme toggle | `src/components/stage/*` |
| Light/dark theme and the ink transition | `src/lib/theme.ts`, theme colours in `src/app/globals.css` |
| Site search index | `src/lib/search.ts` |
| Talk-to-us panel, mobile menu, enquiry dialog, floating buttons | `src/components/overlays/*` |
| Contact form email function and anti-spam rules | `netlify/functions/contact.mts`, `netlify/lib/contact.ts` |
| All copy | `content/content.json` (typed in `src/content/index.ts`) |
| Brand tokens | `tokens/` → `tailwind.config.js` and `src/app/globals.css` |

**Two compositions, one DOM.** The desktop stage (1440×810) and the mobile stage (390×844) share the same scene markup. A Tailwind `mob:` variant switches the composition when the width is under 700 px or the aspect ratio is under 0.8. Base classes describe desktop and `mob:` overrides them. A small inline script in `<head>` scales the stage to fit before first paint.

**Animation hooks.** Scenes mark animated elements with `data-a="…"`, and the timeline finds them by those names. That keeps markup and styling independent of the choreography.

**The intro.** The intro runs as CSS keyframes from first paint (`globals.css`), so the first screen animates even before JavaScript loads. The engine is loaded with a dynamic import after hydration. It reads how far the CSS intro has got, renders that same frame, and takes over.

**Light and dark themes.** The theme is a `dark` class on `<html>`, set before first paint from the visitor's saved choice. The light theme is the default; dark mode is only used after a visitor switches to it.
- **Colours:** light-chapter colours are CSS variables (`--c-*` in `globals.css`), used through `ui-*` Tailwind colours such as `bg-ui-surface` and `text-ui-ink`. Use these, not hex values, so new UI follows the theme. The two navy chapters (AI & Automation, Values) look the same in both themes.
- **The ink switch:** the toggle uses the View Transitions API. The new theme is revealed through an ink-blot mask that grows from the button. Browsers without View Transitions, and visitors with reduced motion, switch instantly.
- **Theme images:** in the dark theme, the mark uses its `dark-*` layers on every chapter, and the closing wordmark uses its reversed version.

**Search.** The magnifier in the top bar rolls along the bar and unrolls a red line, then the search field slides out. It searches everything in `content.json` (chapters, services, tech, stages, industries, values, contact details) and jumps to the matching chapter.
- **Shortcuts:** `/` or Ctrl/⌘+K open it.
- **Keyboard:** arrow keys move through the results, Enter goes to one, Escape closes.

**Reduced motion.** With `prefers-reduced-motion`, there's no smooth scrolling or scrubbing. Each chapter jumps to its rest state, and the cycling chapters (approach, industries, values) step through their items as you scroll.

**Accessibility.**
- Hidden chapters are `visibility: hidden`, so screen readers and the Tab key only reach the current one.
- The cycling cards have a screen-reader list of all their items.
- Escape closes the menu, the search, the "Talk to us" panel and the enquiry dialog.
- The search is an ARIA combobox with a listbox of results. The theme toggle is a toggle button (`aria-pressed`).
- Focus rings are red, 3 px.

### Editing content

Edit `content/content.json`. Chapter copy is under `chapters`; nav labels, the "Talk to us" panel, search, theme toggle and form labels are under `site`. Contact details (email, phone) are under `contact`. Don't invent statistics, clients or results. The dashboard, chat and browser mock-up are illustrations and keep their "Illustrative dashboard" / "Example" labels.

To change timing, edit `TIMINGS` and `MARK_KEYS` in `src/story/config.ts`. Chapter-relative tween times live in `src/story/timeline.ts`.

## Performance notes

- Static HTML is served from a CDN. Images are WebP, and the dark mark layers load only once the page is idle.
- Fonts are self-hosted with `next/font`.
- The GSAP/Lenis engine loads after hydration and builds the timeline in short time slices.
- Per-frame style writes skip unchanged values, and the mark layers are composited.
- Check the live site with [PageSpeed Insights](https://pagespeed.web.dev/) after each deploy (target: mobile ≥ 85).
