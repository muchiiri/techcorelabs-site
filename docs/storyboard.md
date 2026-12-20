# Storyboard

Total story clock: **48.5 s**, mapped to scroll (about 30 vh of scroll per second in the prototype).

**Transitions between chapters:**
- Scenes crossfade 0.7 s around each boundary.
- Headlines enter from x+40 px with an 8 px blur (0.7 s, ease-out) and leave to x−40 px with a blur.
- Cards rise from y+24 px (0.5 s, starting 0.5 s into the chapter).
- Checklist rows tick in 0.2 s apart, starting at 0.9 s.

| # | Chapter | Start (s) | Length (s) | Background | Nav item |
|---|---|---|---|---|---|
| 01 | Overview | 0 | 4.5 | ground #F6F7FA | About |
| 02 | Who we are | 4.5 | 4.5 | ground | About |
| 03 | Consulting | 9.0 | 3.5 | ground | Services |
| 04 | Digital Engineering | 12.5 | 4.5 | ground | Services |
| 05 | Data & Intelligence | 17.0 | 4.5 | ground | Services |
| 06 | AI & Automation | 21.5 | 4.5 | **navy #0F2251 (dark)** | Services |
| 07 | Cloud & Infrastructure | 26.0 | 4.0 | cloud #ECEEF4 | Services |
| 08 | Our approach | 30.0 | 5.0 | ground | Approach |
| 09 | Industries | 35.0 | 4.0 | ground | Industries |
| 10 | Our values | 39.0 | 5.0 | **navy (dark)** | About |
| 11 | Contact | 44.0 | 4.5 | ground | Contact |

## The mark (the hero object)

The mark is made of 4 layers: the outer navy arc, the red arc, the upper sphere (mist ring with red core), and the lower sphere (navy).

**Position and size.** These are given in "visual box" coordinates: a 760×600 box at (620, 130) on desktop, or the same box scaled 0.45 at (24, 300) on mobile. Each move between positions eases in-out over 0.7 s around the chapter boundary.

| Chapter | Centre and size (desktop stage px) | Mobile |
|---|---|---|
| Overview | (1035, 430) · 520 | (195, 430) · 270 |
| Who we are | box (390, 310) · 420 | scaled box |
| Consulting | box (390, 310) · 170 | scaled box |
| Divisions 04–07 | box (705, 45) · 110, a badge in the top-right of the visual | scaled box |
| Approach | box (390, 310) · 330 | scaled box |
| Industries | box (390, 310) · 190 | scaled box |
| Values | (1030, 420) · 470 | (195, 470) · 250 |
| Contact | (720, 205) · 110 | (195, 190) · 76 |

**Layer animation.**
- **Intro (0–1.6 s):**
  - The outer arc rotates in from −140°.
  - The red arc rotates in from +140°.
  - The upper half slides in from (+14%, −12%) and the lower half from (−12%, +12%), closing the slash.
  - A soft red glow peaks once the sphere has closed.
- **Who we are:** the layers separate.
  - Outer arc moves (−5.9%, +4.9%).
  - Red arc moves (−2.9%, 0).
  - Upper half moves (+4.9%, −3.9%).
  - Lower half moves (−1%, +2.9%).
  - Labels pop in next to each layer: red arc = Digital Engineering, upper = AI & Automation, lower = Data & Intelligence, outer = Cloud & Infrastructure.
- **Division chapters:** the layer that stands for the division stays at full opacity and the others dim to 18%.
  - 04 → red arc
  - 05 → lower half
  - 06 → upper half (pulses gently)
  - 07 → outer arc
- **Approach:** over the chapter, the outer arc rotates −90° and the red arc +180°.
- **Values:** the arcs drift slowly in opposite directions.
- **Dark chapters:** crossfade to the `dark-*` layers.

## Per-chapter motion

- **01 Overview:** the intro plays on load; the service chips fade up.
- **02 Who we are:** the layers separate and the 4 labels pop in one after another (0.22 s apart).
- **03 Consulting:** 4 lines draw out from the centre (stroke-dashoffset) to nodes; node labels fade in.
- **04 Digital Engineering:** a browser window rises, then page blocks build one by one (0.14 s apart); tech chips fade in.
- **05 Data:** KPI tiles fade in, bars grow (scaleY, 0.12 s apart), the donut fills to 68% and the line chart draws.
- **06 AI:** the user message pops in, typing dots show (1.3–2.3 s), then the reply appears; flow nodes light up in sequence.
- **07 Cloud:** rack units slide in, status LEDs come on and blink, the shield scales in.
- **08 Approach:** an orange ring draws around 6 numbered nodes. The active stage's title and description update in the card.
- **09 Industries:** 10 industry chips orbit slowly. The highlighted one cycles every 0.34 s, and the card shows its description.
- **10 Values:** the 6 values cycle (0.68 s each) with a 6-segment indicator.
- **11 Contact:** the wordmark rises from below and the contact line fades in.
