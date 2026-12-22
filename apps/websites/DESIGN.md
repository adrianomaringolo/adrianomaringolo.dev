---
name: Adriano Maringolo / websites
description: A miniature shopping street at blue hour; enamel signboards, striped awnings and saffron lit windows.
colors:
  sky: "oklch(0.27 0.13 275)"
  ground: "oklch(0.19 0.07 272)"
  ground-deep: "oklch(0.155 0.06 272)"
  ground-raised: "oklch(0.25 0.08 272)"
  line: "oklch(0.36 0.08 275)"
  enamel: "oklch(0.17 0.07 275)"
  chalk: "oklch(0.965 0.03 85)"
  chalk-soft: "oklch(0.82 0.05 285)"
  cream: "oklch(0.96 0.035 85)"
  cream-ink: "oklch(0.2 0.06 275)"
  cream-soft: "oklch(0.42 0.06 275)"
  saffron: "oklch(0.83 0.17 80)"
  tomato: "oklch(0.68 0.2 33)"
  mint: "oklch(0.8 0.15 165)"
  pink: "oklch(0.76 0.16 355)"
  cyan: "oklch(0.8 0.12 220)"
  violet: "oklch(0.65 0.18 285)"
typography:
  sign:
    fontFamily: "Bungee, 'Arial Black', ui-sans-serif, sans-serif"
    fontSize: "clamp(1.7rem, 4vw, 3.2rem)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.01em"
  sign-small:
    fontFamily: "Bungee, 'Arial Black', ui-sans-serif, sans-serif"
    fontSize: "clamp(1.05rem, 1.7vw, 1.35rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 3vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  sign: "1.1rem"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "28px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.saffron}"
    textColor: "{colors.enamel}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "14px 24px"
  button-primary-hover:
    backgroundColor: "oklch(0.88 0.17 82)"
  chip-segment:
    backgroundColor: "transparent"
    textColor: "{colors.chalk}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  chip-segment-on:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.enamel}"
  sign-board:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.sign}"
    padding: "28px"
  sign-board-cream:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.cream-ink}"
    rounded: "{rounded.sign}"
    padding: "28px"
  input-field:
    backgroundColor: "{colors.ground-deep}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.lg}"
    padding: "12px 14px"
  info-card:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.xl}"
    padding: "20px"
---

# Design System: Adriano Maringolo / websites

## Overview

**Creative North Star: "The Street at Blue Hour"**

The page is a Brazilian commercial street seen as a tilt-shift miniature, after dusk. Sky and night pavement are deep indigo; everything that speaks sits on a shopfront: enamel signboards with a painted keyline, cream boards, striped scalloped awnings. Large flat fields of shopfront colour (tomato, saffron, mint, pink, cyan, violet) are the only chroma, and saffron is the lit window: it marks what is open or actionable.

Depth comes from the three.js street behind the content (fog, ACES tone mapping, stars, a moon) and from top and bottom defocus bands that make it read as a model. Content never floats over the street as a glass panel; it is always a sign, a board or a solid section. Lettering is split by function: Bungee is painted signage, Figtree is everything read.

**Key Characteristics:**
- Dark indigo ground, no pure black or white; neutrals are tinted toward hue 270-285 (dark) and 85 (cream).
- Saffron is the single action colour; the other shopfront colours identify things (segments, packages), not actions.
- Signs and awnings are the container vocabulary; ordinary cards are plain bordered panels.
- Motion is a gentle expo-out rise; the street is scroll-driven and reduced motion collapses all animation.

## Colors

Indigo night with enamel-paint accents, all defined in OKLCH on `:root` in globals.css and exposed as Tailwind colour utilities.

### Primary
- **Lit-Window Saffron** (`colors.saffron`): primary buttons, focus ring, text selection, scrollbar, caret, sign headings on enamel, active step segments, nav street numbers on hover. The only action colour.

### Secondary
- **Awning Tomato** (`colors.tomato`): first package awning, the blinking availability bulb.
- **Mint Enamel** (`colors.mint`): health segment, success and approved checks.
- **Pink Enamel** (`colors.pink`): retail segment.
- **Cyan Enamel** (`colors.cyan`): portfolio segment.
- **Violet Enamel** (`colors.violet`): startup segment, web-app awning.

The 3D scene mirrors these as hex per segment in `scene-state.ts` (mint #38d9a0, saffron #ffbe2e, pink #ff7eb6, violet #9a8cff, cyan #4fd1ff); the CSS tokens are the source for the DOM, the hex set for the canvas.

### Neutral
- **Dusk Sky** (`colors.sky`): the upper street backdrop reference.
- **Night Pavement** (`colors.ground`): body background and info panels. **Deep Pavement** (`colors.ground-deep`): page overscroll, inputs, inset readouts. **Raised Pavement** (`colors.ground-raised`): reserved raised tone.
- **Kerb Line** (`colors.line`): 2px panel borders, dividers, header rule.
- **Enamel Board** (`colors.enamel`): sign backgrounds and text on saffron/mint fills.
- **Chalk** (`colors.chalk`) and **Chalk Soft** (`colors.chalk-soft`): primary and secondary text on dark.
- **Cream**, **Cream Ink**, **Cream Soft** (`colors.cream`, `colors.cream-ink`, `colors.cream-soft`): the light board and its text; cream also stripes the awnings.

### Named Rules
**The Lit Window Rule.** Saffron means open or actionable. Never use it as decoration on something inert.
**The Tinted Neutral Rule.** No neutral is achromatic; dark neutrals lean indigo, light ones lean warm cream.

## Typography

**Display Font:** Bungee (with Arial Black fallback), signboard lettering only
**Body Font:** Figtree (with system-ui fallback)

**Character:** A chunky painted-sign face against a friendly geometric sans. Bungee is uppercase and tight; Figtree carries weight through 700-800 rather than size.

### Hierarchy
- **Sign** (Bungee 400, clamp 1.7-3.2rem, 1.06): section headings, uppercase, balanced, capped near 18ch.
- **Sign Small** (Bungee 400, clamp 1.05-1.35rem, 1): package names and process headline on enamel, in saffron; also the business-name input.
- **Headline** (Figtree 800, clamp 1.6-2.5rem, 1.05, -0.03em): the hero statement on the cream board.
- **Title** (Figtree 800, 1.5rem, -0.02em): step titles.
- **Body** (Figtree 400-600, 15-18px, relaxed): descriptions in chalk-soft or cream-soft, 44-46ch measure.
- **Label** (Figtree 700-800, 14-15px): buttons, chips, form labels, nav; numerals use tabular figures.

### Named Rules
**The Signboard Only Rule.** Bungee appears where something is painted on a sign (headings, the business name, the 3D lot sign), never in running text or buttons.
**The Weight-Not-Size Rule.** Hierarchy inside body copy comes from Figtree weight and colour (chalk vs chalk-soft), not extra sizes.

## Layout

A single column of full-bleed sections inside a `max-w-7xl` container with 16/24/40px gutters at base/sm/lg. The first section is the hero (one viewport tall) and the process section is a 500svh scroll track with a sticky viewport that drives the camera and the four build steps; the fixed street canvas sits at z-0 behind both, and solid sections (z-10, deep indigo) cover it afterwards. Section rhythm is 96px vertical on small screens, 128px on large. Grids go 3-up for packages, 4-up for add-ons, 2-column headline/subline splits. The three package shopfronts are deliberately staggered at md+ (top offsets 0, 56px, 24px), like buildings of different heights. The header is fixed, 64px tall, transparent over the street and turning solid with blur once the street is passed. Nav items carry street numbers (100-500) as small badges.

## Elevation & Depth

Hybrid: signs get one soft ambient drop (`0 22px 40px -22px` dark indigo at 90%) to sit above the street; image frames use a larger soft drop (`0 28px 50px -24px`). Both are low-spread, bottom-weighted and diffuse. Flat panels (info cards, form fields, add-ons) use a 2px kerb-line border instead of shadow. Atmospheric depth lives in the canvas: fog, and two backdrop-blur (7px) tilt-shift bands at the top (22%) and bottom (30%) of the street viewport.

### Shadow Vocabulary
- **Sign lift** (`box-shadow: 0 22px 40px -22px oklch(0.05 0.05 275 / 0.9)`): enamel and cream boards, combined with inset keylines.
- **Frame lift** (`box-shadow: 0 28px 50px -24px oklch(0.04 0.05 275)`): screenshot and photo frames.
- **Keyline** (`inset 0 0 0 3px board, inset 0 0 0 5px cream`): the painted inner border of every sign.

### Named Rules
**The Painted Keyline Rule.** Signs are edged by an inset inner line, never an outer stroke.
**The Soft Shadow Rule.** Shadows are diffuse and offset downward only; no hard offset shadows.

## Shapes

Soft-cornered enamel plates. Signs use 1.1rem; panels and cards 16px; buttons and inputs 12px; chips 8px; small icon tiles 8px; step bars and progress are pills. Package shopfronts compose two signs: a sign with square bottom corners, an awning, then a cream board with square top corners. The awning is a 34px striped band (accent and cream, 34px stripes) with a scalloped lower edge made by a radial mask. Focus ring: 3px saffron, 3px offset. Icons are Lucide line SVGs at 2px stroke.

## Components

### Buttons
- **Shape:** 12px radius, 14px 24px padding in the hero and forms, smaller in the header.
- **Primary:** saffron fill, enamel text, extra-bold Figtree, trailing arrow that nudges 2px on hover.
- **Hover / Focus:** a brighter saffron (`oklch(0.88 0.17 82)`), press scales to 0.97-0.98, 200ms expo-out; saffron focus ring.
- **Secondary:** text link with a 1px underline whose colour shifts from chalk/35% to saffron on hover. Cream-board buttons invert from 10% ink tint to solid ink.

### Chips (segment picker, option toggles)
- **Style:** 2px border chalk/20%, chalk text, 8px radius.
- **State:** selected fills with the segment's enamel colour (or saffron) and enamel text; `aria-pressed` carries state.

### Cards / Containers
- **Enamel sign:** dark board, chalk text, keyline, sign lift; used for hero builder, process panel, package names.
- **Cream sign:** cream board with ink text; hero statement, package bodies.
- **Panel:** `ground` fill, 2px kerb-line border, 16px radius, 20-32px padding; included-services list, add-ons.
- **Matched package:** a 3px saffron outline at 4px offset when it matches the chosen segment.

### Inputs / Fields
- **Style:** deep-pavement fill, 2px chalk/20% border, 12px radius, chalk/35% placeholder.
- **Focus:** border turns saffron; caret saffron (or the segment accent in the hero name field).
- **Business-name field:** set in Bungee, because what is typed becomes the lot sign.

### Navigation
Street-number list: a saffron-numbered badge (chalk/10% fill) before each label, bold 14px, inverting to a saffron badge on hover; hidden below lg, with a language toggle and a saffron CTA always visible. A skip link turns saffron on focus.

### Business Lot Sign (signature)
The visitor's typed name is lettered in Bungee on the 3D lot sign, lit in the chosen segment colour; scroll builds the shop through Conversa, Proposta, Desenvolvimento and No ar, shown in the process panel by a four-segment bar and a step panel with brief, proposal, progress and launch states. The panel step uses a 550ms rise.

## Do's and Don'ts

### Do:
- **Do** put content on a sign, cream board or solid indigo section, never as loose text over the canvas.
- **Do** reserve saffron for actions, focus, selection and lit things.
- **Do** use Bungee only for painted signage; use Figtree 700-800 for everything else.
- **Do** give each new shopfront-like item its own awning colour from the enamel set and a different vertical offset.
- **Do** use `ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`) at 200-900ms, and make any new animation collapse under `prefers-reduced-motion`.
- **Do** show state with border or fill change plus `aria-pressed`/`aria-current`, not colour alone.

### Don't:
- **Don't** use pure black, pure white or an untinted grey.
- **Don't** letter paragraphs or buttons in Bungee.
- **Don't** use glass or blurred panels for content; blur belongs to the tilt-shift bands and the solid header only.
- **Don't** use a hard offset shadow or a thick outer border on signs.
- **Don't** colour inert decoration saffron.
