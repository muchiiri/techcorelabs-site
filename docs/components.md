# Components

All values come from `tokens/`. Text is ink #0F2251 unless noted.

## Top navigation
- **Desktop:** 80 px tall, 48 px side padding.
  - Left: horizontal logo, 40 px tall.
  - Centre: links About · Services · Approach · Industries · Contact (Inter 500, 14 px, 75% opacity). The active link is full opacity with a 6 px red dot before it.
  - Right: "Start a project" pill button (navy, 44 px tall).
- **Mobile:** 68 px tall. Logo 32 px tall; chat icon button and menu button (44×44) on the right.
- **On dark chapters:** swap to `tcl-logo-horizontal-white.png` (or `-reversed`), white text, and a white button with navy text.

## Footer / progress
- **Desktop:** 56 px tall with a 1 px top border.
  - Left: chapter label ("04 / DIGITAL ENGINEERING", 12 px, 600, tracked 0.08em).
  - Centre: 11 segments, 32×3 px. Current segment is red, past ones are #7C8D9E, future ones #CBD3DA.
  - Right: "↑ Previous" and "Next ↓" text buttons.
- **Mobile:** the segments span the full width at the top of the footer; round 40 px arrow buttons on the right.
- Previous is disabled on chapter 1, and Next on chapter 11.

## Card
- White, 1 px #E1E6EB border, 16 px radius, card shadow, 20×22 px padding (16×18 on mobile).
- Title row: Inter 700, 15 px, with an optional status tag on the right (12 px, navy on #E6E9F2, pill).
- Rows: an 18 px circle-check icon in navy plus 14 px text, 10 px gap.

## Chip
White, 1 px #DCE3E9 border, 16 px radius, 7×12 px padding, Inter 600 13 px. On dark chapters: #1A2E63 background, #2C4180 border, #E3E6EF text.

## Buttons
- **Primary:** navy background, white text, 48 px tall, pill.
- **Secondary:** white background, 1 px #D5DEE6 border.
- Focus ring: 3 px red outline, 2 px offset.

## Floating controls (desktop)
- **Chat button:** 52 px circle, #1F1F1F background, white speech-bubble-and-lens icon.
- **Back to top:** 44 px white circle, shown after chapter 1, sitting above the chat button.
- Both sit 20 px from the right edge, just above the footer.

## "Talk to us" panel
340 px wide (max 100vw − 40 px), white, 18 px radius, 20 px padding. It contains:
- Title "Talk to us" (Outfit 600, 21 px) and the line "Have a project in mind? Tell us about your business challenge."
- An Email row and a Website row, each with a Copy button.
- A "Start a project" navy CTA.

Close it with × or Escape. On mobile it drops down from the top bar.

## Mobile menu
Full-screen navy overlay listing all 11 chapters ("01  Overview"…) in Outfit 500, 21 px, separated by 1 px #2C4180 lines. Close it with × or Escape.

## Illustrations (inside the visual box)
These are built in HTML/SVG; see the prototype for exact markup.
- **Browser mock-up (Digital Engineering):** browser window with traffic-light dots, the URL "yourbusiness.com", and skeleton blocks in navy, mist and red.
- **Dashboard (Data):** KPI tiles, navy bars, a mist-blue donut, a red line chart. Labelled "Illustrative dashboard".
- **Chat and flow (AI):** a dark chat window with a red user bubble and a #263C78 assistant bubble, plus a 3-node flow. Labelled "Example".
- **Server rack and shield (Cloud):** 4 navy units with green status LEDs, and a navy shield with a lock.
- **Approach ring:** a grey base ring with a red progress ring and 6 numbered nodes.
- **Industries orbit:** a dashed ring with 10 chip labels. The active chip gets a red dot and border.
