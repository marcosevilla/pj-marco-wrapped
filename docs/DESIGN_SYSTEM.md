# PJ and Marco Wrapped 2025 — Design System

A comprehensive visual design system for the Wrapped experience. This document defines colors, typography, components, and guidelines for creating a cohesive yet varied visual journey.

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
| Primary | Electric Purple | `#8B5CF6` | Background gradient start |
| Secondary | Hot Pink | `#EC4899` | Background gradient end |
| Accent | White | `#FFFFFF` | Typography |
| Pop | Lime | `#84CC16` | Accent shapes |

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
| Primary | Deep Navy | `#1E1B4B` | Background base |
| Secondary | Cinema Red | `#B91C1C` | Accent color |
| Accent | Soft White | `#F5F5F4` | Typography |
| Pop | Popcorn Yellow | `#FDE047` | Highlight elements |

#### 4. Concerts & Events
**Mood:** Electric, loud, high-energy
| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Black | `#0A0A0A` | Background base |
| Secondary | Neon Green | `#22C55E` | Glow effects |
| Accent | White | `#FFFFFF` | Typography |
| Pop | Electric Blue | `#3B82F6` | Secondary accents |

#### 5. Weddings
**Mood:** Romantic, celebratory, elegant
| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Blush Pink | `#FDF2F8` | Background base |
| Secondary | Rose Gold | `#E11D48` | Accent elements |
| Accent | Charcoal | `#1C1917` | Typography |
| Pop | Champagne | `#D4AF37` | Metallic accents |

#### 6. Us / Relationship
**Mood:** Warm, intimate, heartfelt
| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Deep Burgundy | `#7F1D1D` | Background base |
| Secondary | Soft Peach | `#FECACA` | Gradient accent |
| Accent | Cream | `#FFFBEB` | Typography |
| Pop | Gold | `#CA8A04` | Highlight elements |

#### 7. Finale / Looking Ahead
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
| Off Black | Charcoal | `#171717` | Softer dark backgrounds |
| True White | White | `#FFFFFF` | Primary light text |
| Off White | Cream | `#FAFAF9` | Softer light text |
| Mid Gray | Stone | `#78716C` | Secondary text, captions |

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

#### Secondary: Geist Mono
**Font:** Geist Mono
**Weight:** 400 (Regular), 500 (Medium)
**Usage:** Decorative accents, stats, timestamps, technical-feeling moments
**Note:** Use tastefully and sparingly — adds editorial texture

```css
font-family: 'Geist Mono', 'SF Mono', 'Consolas', monospace;
```

#### Accent: Special Moments (Optional)
**Font:** TBD — may replace Geist Mono with a more decorative font later
**Usage:** Sparingly — finale message, special quotes, emotional beats
**Candidates:** Custom lettering, script font, or keep Geist Mono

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
/* Account for notch, home indicator */
padding-top: env(safe-area-inset-top, 20px);
padding-bottom: env(safe-area-inset-bottom, 20px);
padding-left: env(safe-area-inset-left, 16px);
padding-right: env(safe-area-inset-right, 16px);
```

### Content Container
- Max width: 100vw (full bleed)
- Content padding: 24px horizontal
- Vertical centering for most slides

---

## Slide Templates

### Template 1: Big Stat
**Purpose:** Single impressive number with context
**Layout:**
```
┌─────────────────────────┐
│                         │
│         47              │  ← display-xl, animated counter
│      movies             │  ← display-md
│    watched together     │  ← body-lg
│                         │
└─────────────────────────┘
```
**Elements:** Number (animated), label, optional subtitle

---

### Template 2: Photo Hero
**Purpose:** Showcase a specific memory with image
**Layout:**
```
┌─────────────────────────┐
│   [Photo Frame]         │  ← Styled photo container
│                         │
│   Caption text here     │  ← heading or body-lg
│   Location • Date       │  ← caption
└─────────────────────────┘
```
**Elements:** Photo (framed), caption, metadata

---

### Template 3: List / Rankings
**Purpose:** Top 3, favorites, ranked items
**Layout:**
```
┌─────────────────────────┐
│   Your Top Movies       │  ← display-md
│                         │
│   1. Movie Name         │  ← heading + ranking badge
│   2. Movie Name         │
│   3. Movie Name         │
│                         │
└─────────────────────────┘
```
**Elements:** Title, ranked items with numbers/badges

---

### Template 4: Quote / Text Block
**Purpose:** Inside joke, funny quote, message
**Layout:**
```
┌─────────────────────────┐
│                         │
│   "Quote text here      │  ← display-md or heading
│    spanning multiple    │
│    lines if needed"     │
│                         │
│            — Context    │  ← caption, right-aligned
└─────────────────────────┘
```
**Elements:** Quote text, attribution/context

---

### Template 5: Comparison / Split
**Purpose:** Then vs. now, you vs. me, before/after
**Layout:**
```
┌────────────┬────────────┐
│            │            │
│   Left     │   Right    │
│   stat     │   stat     │
│            │            │
└────────────┴────────────┘
```
**Elements:** Two columns with contrasting content

---

### Template 6: Reveal / Interactive
**Purpose:** Scratch-off, tap to reveal
**Layout:**
```
┌─────────────────────────┐
│                         │
│   Your most rewatched   │  ← heading
│   show was...           │
│                         │
│   ┌─────────────────┐   │
│   │ [SCRATCH HERE]  │   │  ← ScratchCard component
│   └─────────────────┘   │
│                         │
└─────────────────────────┘
```
**Elements:** Setup text, interactive reveal area

---

### Template 7: Title Card
**Purpose:** Section openers, chapter breaks
**Layout:**
```
┌─────────────────────────┐
│                         │
│                         │
│      TRAVEL             │  ← display-lg, centered
│      2025               │  ← display-md
│                         │
│                         │
└─────────────────────────┘
```
**Elements:** Section name, year/subtitle, decorative graphics

---

### Template 8: Finale
**Purpose:** Closing message, emotional payoff
**Layout:**
```
┌─────────────────────────┐
│                         │
│   Here's to 2026        │  ← display-lg
│                         │
│   [Heartfelt message    │  ← body-lg
│    spanning multiple    │
│    lines...]            │
│                         │
│   With love, Marco      │  ← script font (optional)
│                         │
└─────────────────────────┘
```
**Elements:** Headline, message body, signature

---

## Graphic Elements

### Background Treatments

#### Gradients
- Use 2-3 color gradients per section palette
- Angle: 135° or 180° for vertical flow
- Can be radial for spotlight effects

```css
/* Example: Intro gradient */
background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%);
```

#### Abstract Shapes
- Organic blobs (SVG or CSS)
- Geometric accents (circles, lines, grids)
- Position in corners or behind content
- Opacity: 20-60% to not compete with text

#### Texture Overlays
- Subtle grain/noise (5-10% opacity)
- Halftone patterns for retro slides
- Glitch effects for playful moments

### Decorative Elements

| Element | Usage | Notes |
|---------|-------|-------|
| Starburst | Celebration, emphasis | Like Spotify Wrapped's spiky shapes |
| Confetti | Achievements, wins | Animated on finale |
| Ribbons/Swooshes | Transitions, flow | 3D rendered or flat |
| Hearts | Romantic moments | Sparingly — don't overdo |
| Emojis | Humor, reactions | Use as graphic elements, not inline |

### Photo Frames

Photos should never just "sit" on the slide. Options:
- **Polaroid style:** White border, slight shadow, tilted
- **Film strip:** Multiple photos in a strip format
- **Floating:** Drop shadow, slight rotation, layered
- **Masked:** Custom shape (circle, blob, rounded rectangle)
- **Glitched:** RGB split, scan lines for edgy moments

---

## Animation Guidelines

### Principles

1. **Purposeful** — Animation should guide attention, not distract
2. **Quick** — Most animations 200-400ms. Don't make users wait.
3. **Eased** — Use ease-out for entrances, ease-in for exits
4. **Sequential** — Stagger elements for narrative flow

### Timing Tokens

| Token | Duration | Easing | Usage |
|-------|----------|--------|-------|
| `fast` | 150ms | ease-out | Micro-interactions |
| `normal` | 300ms | ease-out | Standard transitions |
| `slow` | 500ms | ease-in-out | Dramatic reveals |
| `counter` | 1500ms | ease-out | Number animations |

### Common Animations

#### Slide Transitions
- **Default:** Fade + slight slide up (200ms)
- **Dramatic:** Scale from 0.95 + fade (300ms)

#### Number Counter
- Count from 0 to target over 1.5s
- Use ease-out for satisfying deceleration
- Optional: slight scale pulse on completion

#### Text Reveal
- Fade in + slide up, staggered by line
- 100ms delay between elements

#### Scratch Reveal
- Canvas-based scratch interaction
- Reveal threshold: 60% scratched
- Confetti burst on complete reveal

---

## Progress Indicator

### Design
- Horizontal bar at top of screen (like Instagram Stories)
- Segmented: one segment per slide
- Current segment fills as slide plays/animates
- Completed segments: solid
- Upcoming segments: muted/transparent

### Specs
```
Height: 3px
Gap between segments: 2px
Colors:
  - Completed: white (100% opacity)
  - Current: white (animating fill based on slide duration)
  - Upcoming: white (30% opacity)
```

---

## Interaction Model (Instagram Stories Style)

### Core Behavior
The experience follows Instagram Stories conventions — users already know this pattern intuitively.

### Navigation

| Action | Behavior |
|--------|----------|
| **Tap right side** | Advance to next slide |
| **Tap left side** | Go back to previous slide (or reset current slide if at start) |
| **Swipe left** | Advance to next slide (alternative) |
| **Swipe right** | Go back to previous slide (alternative) |

### Playback Control

| Action | Behavior |
|--------|----------|
| **Press & hold anywhere** | Pause everything: video, animations, progress bar |
| **Release** | Resume from where it paused |

### Auto-Play Behavior
- Slides auto-advance based on content type (see timing below)
- Videos play automatically
- Animations trigger on slide enter
- Progress bar fills to indicate time remaining

### Slide Timing

| Slide Type | Default Duration | Notes |
|------------|------------------|-------|
| Static text/stat | 4-5 seconds | Enough to read, not too long |
| Photo slide | 4 seconds | Quick, keep momentum |
| Video slide | Video duration | Progress bar syncs to video length |
| Interactive (scratch) | Manual advance | User controls when to proceed |
| Finale | Manual advance | Let them sit with it |

### Video & Audio Handling

| Aspect | Behavior |
|--------|----------|
| **Autoplay** | Yes — videos play automatically on slide enter |
| **Audio** | Per-slide setting: some muted, some with audio |
| **Sound gate** | First slide shows "Tap to enable sound" prompt (browser requirement) |
| **Audio indicator** | Show speaker icon (🔊 or 🔇) when slide has audio |
| **Loop** | No — video plays once, then slide can auto-advance or wait |
| **Controls** | No visible controls — use press-to-pause instead |
| **Mute toggle** | Global mute in corner (tap speaker icon) |

### Touch Zones

```
┌─────────────────────────────┐
│  [========Progress Bar====] │
├──────────────┬──────────────┤
│              │              │
│    TAP TO    │    TAP TO    │
│    GO BACK   │   ADVANCE    │
│              │              │
│   (or reset  │              │
│    current)  │              │
│              │              │
├──────────────┴──────────────┤
│   PRESS & HOLD ANYWHERE     │
│        TO PAUSE             │
└─────────────────────────────┘

Left zone: ~40% of screen width
Right zone: ~60% of screen width
```

### Edge Cases

| Scenario | Behavior |
|----------|----------|
| First slide + tap left | Reset current slide animations |
| Last slide + tap right | Show end screen |
| Interactive slide + tap right | Advance even if not completed (user's choice) |
| Video playing + tap right | Skip video, go to next slide |
| Paused + tap left/right | Release pause and navigate |

### End Screen

After the finale slide, the experience ends with:
- "The End" text with heart decorations
- "Replay" button to restart from beginning
- No share button — this is a private gift
- Simple, elegant, not cluttered

---

## Responsive Considerations

### Target Device
- iPhone 12/13/14/15 (primary)
- Android phones (secondary)
- Tablets/desktop (graceful scaling, not priority)

### Viewport
```css
/* Lock to portrait on mobile */
@media (max-width: 768px) and (orientation: landscape) {
  /* Show "rotate device" message */
}
```

### Font Scaling
- Use `clamp()` for fluid typography
- Example: `font-size: clamp(36px, 10vw, 72px);`

### Touch Targets
- Minimum tap target: 44x44px
- Progress bar segments: full height of safe area

---

## Accessibility Notes

1. **Color contrast:** Ensure 4.5:1 minimum for body text, 3:1 for large text
2. **Motion:** Respect `prefers-reduced-motion` for users sensitive to animation
3. **Focus states:** Visible focus indicators for keyboard navigation
4. **Alt text:** All photos should have descriptive alt text (even if he's the only one seeing it)

---

## Implementation Notes (for Development)

### Tailwind Config Extensions
```js
// tailwind.config.js additions
{
  colors: {
    // Add section palettes
  },
  fontFamily: {
    sans: ['Geist', 'system-ui', 'sans-serif'],
    mono: ['Geist Mono', 'SF Mono', 'Consolas', 'monospace'],
  },
  animation: {
    'counter': 'counter 1.5s ease-out',
    'fade-up': 'fadeUp 0.3s ease-out',
    'progress': 'progress linear forwards',
  }
}
```

### Component Structure
```
components/
├── slides/
│   ├── StatSlide.tsx
│   ├── PhotoSlide.tsx
│   ├── ListSlide.tsx
│   ├── QuoteSlide.tsx
│   ├── RevealSlide.tsx
│   ├── TitleSlide.tsx
│   └── FinaleSlide.tsx
├── ui/
│   ├── ProgressBar.tsx
│   ├── Counter.tsx
│   ├── PhotoFrame.tsx
│   └── ScratchCard.tsx (existing)
└── layouts/
    └── StoryContainer.tsx
```

---

## Asset Checklist

### Fonts
- [ ] Geist Sans (via `next/font` or self-hosted from Vercel)
- [ ] Geist Mono (via `next/font` or self-hosted from Vercel)
- [ ] Decorative/script font for finale (optional, TBD)

### Graphics to Create (Figma)
- [ ] Section title graphics
- [ ] Abstract background shapes
- [ ] Photo frame styles
- [ ] Decorative elements (starburst, confetti, etc.)
- [ ] Custom icons if needed

### Photos to Gather
- [ ] Travel highlights
- [ ] Wedding photos
- [ ] Concert/event shots
- [ ] Candid couple moments
- [ ] Any meme-worthy shots

---

*Design system v1.1 — December 2025*
*Updated: Geist fonts, Instagram Stories interaction model, video handling*
