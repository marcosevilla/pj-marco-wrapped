# PJ and Marco Wrapped 2025 — Design Document

A comprehensive design and implementation reference for the Wrapped experience.

---

## Project Overview

A Spotify Wrapped-inspired digital experience celebrating a year of love, adventures, and inside jokes. A New Year's gift for PJ.

### Key Decisions

| Decision | Answer |
|----------|--------|
| Total slides | ~16 |
| Finale | Uplifting message + optimism for 2026 + pride in "us" |
| Visual style | Bold, colorful, experimental — Spotify Wrapped meets personal intimacy |
| Color approach | Color palette per section (not per slide) |
| Photo/graphic balance | Graphic-heavy backgrounds with photos overlaid when relevant |
| Typography | Geist Sans (primary), VT323 (8-bit decorative accents), Caveat (handwriting) |
| Interaction model | Vertical swipe (iOS-style carousel) |

### Experience Goals

- **Emotional journey:** Builds from light/fun → meaningful/emotional → optimistic
- **Personal & specific:** Inside jokes > generic stats
- **Delightful interactions:** Polaroid carousels, animated stats, smooth transitions

---

## Design Philosophy

### Core Principles

1. **Bold but Intimate** — Borrow Spotify Wrapped's confidence without losing the personal, handmade feeling of a gift
2. **Readable First** — No matter how experimental the graphics, text must always be legible
3. **Variety Within Unity** — Each section has its own color world, but they all feel like part of the same experience
4. **Graphics Support Content** — Visuals enhance the story, never compete with it
5. **Mobile-Native** — Designed for thumb-scrolling on a phone screen

### Visual Tone

- Playful, not childish
- Experimental, not chaotic
- Emotional, not sappy
- Personal, not generic

---

## Color System

### Approach: Section-Based Palettes

Each content section has its own color palette. This creates visual chapters while maintaining energy throughout.

### Section Palettes

#### 1. Intro / Title
**Mood:** Bold entrance, excitement, "here we go"

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Dark Charcoal | `#141414` | Background |
| Secondary | Yellow | `#FBCC23` | Accent, starbursts, button border |
| Accent | Cream | `#EFF1ED` | Typography |

#### 2. Travel / Vacations
**Mood:** Warm, adventurous, sun-soaked

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Sunset Orange | `#F97316` | Background base |
| Secondary | Golden Yellow | `#FACC15` | Gradient accent |
| Accent | Warm White | `#FEF3C7` | Typography |
| Pop | Deep Coral | `#DC2626` | Highlight elements |

#### 3. Movies & TV
**Mood:** Cinematic, cozy, night-in vibes

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Dark Charcoal | `#141414` | Background base |
| Secondary | Yellow | `#FBCC23` | Starbursts, accents |
| Accent | Cream | `#EFF1ED` | Typography |

#### 4. Love / Weddings
**Mood:** Romantic, celebratory, elegant

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Light Cream | `#EFF1ED` | Background base |
| Secondary | Dark Charcoal | `#23231A` | Typography |
| Pop | Red Hearts | Various | Heart decorations |

#### 5. Finale / Looking Ahead
**Mood:** Hopeful, bright, forward-looking

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Sky Blue | `#0EA5E9` | Background gradient start |
| Secondary | Mint Green | `#10B981` | Background gradient end |
| Accent | White | `#FFFFFF` | Typography |
| Pop | Sunshine Yellow | `#FBBF24` | Accent shapes |

### Neutral Colors (Global)

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| True Black | Black | `#000000` | High contrast backgrounds |
| Off Black | Charcoal | `#141414` | Primary dark backgrounds |
| True White | White | `#FFFFFF` | Primary light text |
| Cream | Cream | `#EFF1ED` | Primary text on dark |
| Yellow | Yellow | `#FBCC23` | Accents, starbursts |

---

## Typography

### Font Stack

#### Primary: Geist Sans
**Font:** Geist (Vercel's open-source typeface)
**Weights:** 400 (Regular), 500 (Medium), 600 (Semi Bold), 700 (Bold), 800 (Extra Bold)
**Usage:** Headlines, body text, all primary content

```css
font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
```

#### Secondary: VT323
**Font:** VT323 (Google Fonts)
**Weight:** 400 (Regular)
**Usage:** 8-bit decorative accents, subtitles, CTA buttons, bubble text, retro-styled elements
**Size:** Typically 30px for legibility (26px for smaller contexts)

```css
font-family: 'VT323', monospace;
```

#### Tertiary: Caveat
**Font:** Caveat (Google Fonts)
**Weights:** 400-700
**Usage:** Handwriting-style labels, polaroid captions
**Size:** Typically 32px

```css
font-family: 'Caveat', cursive;
```

### Type Scale (Mobile-First)

| Name | Size | Line Height | Weight | Usage |
|------|------|-------------|--------|-------|
| `display-xl` | 72px | 1.0 | 900 | Hero numbers, big stats |
| `display-lg` | 48px | 1.1 | 800 | Section titles |
| `display-md` | 36px | 1.2 | 800 | Slide headlines |
| `heading` | 24px | 1.3 | 700 | Sub-headlines |
| `body-lg` | 18px | 1.5 | 500 | Primary body text |
| `body` | 16px | 1.5 | 400 | Standard body |
| `caption` | 14px | 1.4 | 500 | Captions, labels |
| `micro` | 12px | 1.3 | 500 | Fine print, progress |

### Typography Guidelines

1. **Headlines are king** — Make them big, bold, and impossible to miss
2. **One idea per slide** — Don't cram multiple messages
3. **Contrast is non-negotiable** — Text must always be readable against background
4. **Numbers deserve drama** — Stats should animate in and feel weighty
5. **Whitespace is your friend** — Let text breathe

---

## Spacing System

### Base Unit: 4px

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Tight spacing, inline elements |
| `space-2` | 8px | Small gaps |
| `space-3` | 12px | Default gap |
| `space-4` | 16px | Component padding |
| `space-6` | 24px | Section spacing |
| `space-8` | 32px | Large gaps |
| `space-12` | 48px | Major section breaks |
| `space-16` | 64px | Hero spacing |

### Safe Areas (Mobile)

```css
padding-top: env(safe-area-inset-top, 20px);
padding-bottom: env(safe-area-inset-bottom, 20px);
padding-left: env(safe-area-inset-left, 16px);
padding-right: env(safe-area-inset-right, 16px);
```

---

## Slide Templates

### Template 1: Big Stat
Single impressive number with context.

```
┌─────────────────────────┐
│                         │
│         47              │  ← display-xl, animated counter
│      movies             │  ← display-md
│    watched together     │  ← body-lg
│                         │
└─────────────────────────┘
```

### Template 2: Photo Hero
Showcase a specific memory with image.

```
┌─────────────────────────┐
│   [Photo Frame]         │  ← Styled photo container
│                         │
│   Caption text here     │  ← heading or body-lg
│   Location • Date       │  ← caption
└─────────────────────────┘
```

### Template 3: Video Marquee
Scrolling videos with labels.

```
┌─────────────────────────┐
│   A year filled with... │  ← heading
│                         │
│   [Video] [Video] [Vid] │  ← auto-scrolling marquee
│   label    label  label │  ← VT323 labels
│                         │
└─────────────────────────┘
```

### Template 4: Polaroid Carousel
Stacked polaroid photos with handwriting labels.

```
┌─────────────────────────┐
│   Title text            │  ← heading
│                         │
│   ┌────┐ ┌────┐ ┌────┐ │  ← stacked polaroids
│   │    │ │    │ │    │ │
│   └────┘ └────┘ └────┘ │
│   Name   Name   Name    │  ← Caveat handwriting
│                         │
└─────────────────────────┘
```

---

## Graphic Elements

### Background Treatments

#### Gradients
- Use 2-3 color gradients per section palette
- Angle: 135° or 180° for vertical flow
- Can be radial for spotlight effects

```css
background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%);
```

#### Abstract Shapes
- Organic blobs (SVG or CSS)
- Geometric accents (circles, lines, grids)
- Position in corners or behind content
- Opacity: 20-60% to not compete with text

### Decorative Elements

| Element | Usage | Notes |
|---------|-------|-------|
| Starburst | Celebration, emphasis | Yellow (#FBCC23), scattered across backgrounds |
| Hearts | Romantic moments | Floating animation, varied sizes |
| Polaroids | Photo memories | SVG template with Caveat handwriting |

### Photo Frames

Photos should never just "sit" on the slide. Options:
- **Polaroid style:** White border, slight shadow, tilted, handwriting label
- **Film strip:** Multiple photos in a strip format
- **Floating:** Drop shadow, slight rotation, layered
- **Masked:** Custom shape (circle, blob, rounded rectangle)

---

## Animation System

All animations are centralized in `/src/config/animations.ts`.

### Naming Convention
```
[location]-[element]-[action]
```

**Locations:** `intro`, `days`, `love`, `weddings`, `imessage`, `travel`, `gaming`, `messaging`, `movies`, `superlative`, `finale`, `container`, `shared`

**Actions:** `slideIn`, `slideOut`, `fadeIn`, `fadeOut`, `blurIn`, `blurOut`, `float`, `sway`, `bob`, `tilt`, `wiggle`, `bounce`, `expand`, `collapse`, `flip`, `shimmer`, `explode`, `increment`

### Timing Presets

| Token | Duration | Usage |
|-------|----------|-------|
| `fast` | 0.2s | Micro-interactions |
| `normal` | 0.4s | Standard transitions |
| `medium` | 0.5s | Stop-motion slides |
| `slow` | 0.6s | Dramatic reveals |
| `counter` | 1.5s | Number animations |

### Easing Functions

| Name | Value | Usage |
|------|-------|-------|
| `stopMotion` | `steps(8)` | Discrete frame animation |
| `bounceOut` | `back.out(1.02)` | Subtle overshoot landing |
| `smooth` | `power2.out` | Standard deceleration |
| `sineInOut` | `sine.inOut` | Gentle oscillation |

---

## Interaction Model

### Navigation (Vertical Swipe)

| Action | Behavior |
|--------|----------|
| **Swipe up** | Advance to next slide |
| **Swipe down** | Go back to previous slide |
| **Arrow keys** | Navigate (desktop) |
| **Trackpad scroll** | Navigate with momentum handling |

### Touch Physics

- Velocity threshold: 0.5px/ms for fast swipe detection
- Position threshold: 35% of screen for slow drag commit
- Boundary resistance: 30% at first/last slides
- Snap animation: `power2.out` easing

### Slide Timing

| Slide Type | Behavior |
|------------|----------|
| Interactive | Manual advance (user controls) |
| Standard | Swipe to advance |

---

## Implemented Components

### IntroSlide
Tap-to-start CTA with animated title composition.

- "Let's rewind" button (VT323 font, 8-bit pixel corners, yellow border)
- **Text elements:** "PJ+Marco" as VT323 text at -30° angle, "2025" as centered VT323 text (60px, yellow)
- **Animation sequence reversed:** Text slides in first, then images
- Floating heads with continuous tilt animation
- Enlarged Homies images (200x150px)
- Starbursts scattered across background
- Swipe locked until animation completes

### DaysSlide
"365 days of adventures, new memories, and shenanigans"

- PJ and Marco images slide in from sides
- Stop-motion tilt on images
- Subtitle text (VT323, 26px) with subtle tilt animation

### DaysSlide2
"A year filled with..." video marquee slide.

- Header: "A year filled with..." (42px, Geist Sans)
- 7 videos in auto-scrolling marquee (260x360px each)
- Video labels in VT323 (cream color) with alternating top/bottom positions
- Labels: "Exploring new art exhibits", "So. Many. Concerts.", "Exploring new cities", etc.
- GSAP infinite scroll animation
- Organic rotations and vertical offsets

### LoveSlide
"In 2025, love was in the air..." with floating hearts.

- Hearts spawn and drift left-to-right with reduced density
- 3 pre-spawned hearts for immediate visual
- VT323 font (38px) for "In 2025," subtitle with tilt animation
- Main text uses lowercase "love"

### WeddingsSlide
"We attended 7 weddings!" with interactive polaroid carousel.

- Title and subtitle with slide-in animations
- 7 heart buttons with couple names (tap to view polaroid)
- **Stacked polaroid carousel:** Horizontally spread polaroids with organic offsets
- Polaroid template SVG with Caveat handwriting font for labels
- Tap polaroid edges to bring to front
- PJ floating away animation in background
- Content vertically centered (top: 26%)

### IMessage Slides (2, Bubbles 1-3, 3)
iMessage-themed conversation bubbles and stats.

- Sequential bubble animations sliding up from bottom
- Blue bubbles (sent) aligned right, grey bubble (received) aligned left
- VT323 font for bubble text
- Yellow starbursts scattered across background
- Invisible ink reveal effects

### MoviesSlide
Movie poster carousel with 11 films.

- Dark background (#141414) with yellow starburst animations
- All posters displayed normally (no hidden/reveal treatment)
- Horizontal drag/swipe carousel
- Movie title and director caption below

### MovieSuperlativeSlide
"Your Moviegoer Superlative: The Arthouse Adventurers"

- Dark background (#141414) with yellow starburst animations
- VT323 font for smaller text
- Staggered blur/fade-in animations

### TravelQuizSlide
Interactive travel memory quiz.

- Question: "This year we needed a vacation from our vacations. Can you remember where we travelled to in 2025?"
- 8-bit button styling with pixel corners
- City selection stamps with drag interaction

### GamingSlide
Character selection game with 8-bit styling.

- 8-bit button styling with pixel corners (PIXEL_CORNERS clip-path)
- Yellow (#FBCC23) color theme for CTAs
- Slide-out/slide-in text animation between PJ and Marco selection
- Stop-motion easing (`steps(8)`)

### StoryContainer
Main carousel container with swipe navigation and two-track audio.

- iOS Safari viewport fix using `visualViewport`
- Velocity-based and position-based navigation
- Background color interpolation during swipe
- Keyboard and trackpad/wheel support
- **Two-track audio system:**
  - Track 1: "EASY TO FALL.mp3" (intro through early slides, starts at 35s)
  - Track 2: "IPOD TOUCH.mp3" (crossfades at 'imessage-2' slide, plays through to end)
  - Linear fade transitions for perceivable volume changes
  - Mobile Safari priming

---

## Messaging Stats Reference

| Metric | Value | Story Hook |
|--------|-------|------------|
| Total messages | 15,930 | "That's basically a novel" |
| Streak | 140 days | Longest texting streak |
| Marco sent | 8,430 (53%) | Who texts more |
| PJ sent | 7,500 (47%) | |
| Marco's emoji | ❤️ (191x) | "Heart-sender" personality |
| PJ's emoji | 😭 (51x) | "Drama queen energy" |

---

## Responsive Considerations

### Target Device
- iPhone 12/13/14/15 (primary)
- Android phones (secondary)
- Tablets/desktop (graceful scaling, not priority)

### Font Scaling
```css
font-size: clamp(36px, 10vw, 72px);
```

### Touch Targets
- Minimum tap target: 44x44px

---

## Accessibility Notes

1. **Color contrast:** Ensure 4.5:1 minimum for body text
2. **Motion:** Respect `prefers-reduced-motion`
3. **Alt text:** All photos should have descriptive alt text

---

*Design document v2.3 — January 2026*
*Updated: Intro slide text replacements, animation sequence reversal, DaysSlide2 video marquee, WeddingsSlide polaroid carousel, MoviesSlide simplified, two-track audio (iPod Touch through end), Caveat handwriting font*
