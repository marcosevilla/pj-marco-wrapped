# PJ and Marco Wrapped 2025

A Spotify Wrapped-inspired digital experience celebrating a year of love, adventures, and inside jokes. A New Year's gift for PJ.

---

## What This Is

An interactive, mobile-first webpage that presents a "year in review" of PJ and Marco's 2025 together. The experience mimics the format of Spotify Wrapped or Instagram Stories — swipeable/tappable slides that build a narrative through stats, memories, photos, and humor.

### Key Decisions
| Decision | Answer |
|----------|--------|
| Total slides | ~20 |
| Finale | Uplifting message + optimism for 2026 + pride in "us" |
| Visual style | Bold, colorful, experimental — Spotify Wrapped meets personal intimacy |
| Color approach | Color palette per section (not per slide) |
| Photo/graphic balance | Graphic-heavy backgrounds with photos overlaid when relevant |
| Typography | Geist (primary), Geist Mono (decorative accents) |
| Interaction model | Instagram Stories style (tap, swipe, hold-to-pause) |
| Share feature | Optional/subtle at the end, if included at all |

### Content Sections (Planned)

**Core Sections:**
- Intro / Title
- Travel / Vacations (with interactive quiz + world map visualization)
- Messaging Wrapped (see `messaging_wrapped_storyboard.txt` for full breakdown)
- Movies & TV (Letterboxd data available)
- Concerts & Events
- Weddings attended
- Us / Relationship milestones
- Finale / Looking ahead to 2026

**Messaging Wrapped Highlights:**
| Metric | Value | Story Hook |
|--------|-------|------------|
| Total messages | 15,930 | "That's basically a novel" |
| Streak | 120 days | "May 31 - Sep 27: You never ran out of things to say" |
| Who texts first | Marco 57% | "Marco's thinking about PJ first thing" |
| Marco's emoji | ❤️ (191x) | "Heart-sender" personality |
| PJ's emoji | 😭 (51x) | "Drama queen energy" |
| May messages | 45 (lowest) | Lowest texting month = biggest adventure (Australia!) |
| Positivity score | 78.4% | "Your vibe check passed" |

**Additional Section Ideas (pick 1-2):**
| Section | Concept | Why It Works |
|---------|---------|--------------|
| "By the Numbers" | Rapid-fire stat montage | Classic Wrapped energy |
| "Your Soundtrack" | Songs that defined the year | Emotional, connects to Spotify |
| "The Mundane Moments" | Celebrating low-key stuff | Subverts expectations, intimate |
| "Plot Twists" | Unexpected things that happened | Narrative tension, humor |
| "The Year in Food" | Restaurants, meals, food phases | Relatable, easy to make funny |
| "Your Rituals" | Recurring routines together | Shows relationship rhythm |
| "The Bloopers" | Fails, embarrassing moments | Humor beats, keeps it light |

**Contextual Elements:**
- Inside jokes & memes (placed throughout where relevant)

### Experience Goals
- **Emotional journey:** Builds from light/fun → meaningful/emotional → optimistic
- **Personal & specific:** Inside jokes > generic stats
- **Delightful interactions:** Scratch-off reveals, animated stats, smooth transitions
- **Surprise delivery:** Presented as a link on New Year's

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js (React) |
| Styling | Tailwind CSS |
| State | Local Storage (for progress tracking) |
| Hosting | Vercel (or similar static host) |
| Assets | Photos, custom Figma graphics |

### Reusable Components from Previous Project
- `ScratchCard.tsx` — scratch-off reveal interaction
- `FlippingCard.tsx` — 3D parallax card with flip animation
- `CategoryCard.tsx` — styled card container
- Mobile-optimized layout patterns

---

## Visual Direction

### Reference Influences
1. **Spotify Wrapped 2023** — Bold type, high contrast, gradient color blocks, glitchy accents
2. **Spotify Top Songs collage** — Maximalist, each panel has different texture, playful chaos
3. **"After Party" aesthetic** — Atmospheric moments, space/glow, script typography for elegance
4. **São Paulo poster style** — Flat color, silhouette illustration, editorial simplicity

### Design Principles
| Element | Direction |
|---------|-----------|
| **Color** | Bold, saturated. Color palette per content section. |
| **Typography** | Geist Sans (headlines, body), Geist Mono (decorative accents). Readable first. |
| **Backgrounds** | Graphic-heavy (gradients, shapes, textures). Photos overlay on top. |
| **Graphics** | Abstract shapes, illustrations, glitchy textures — designed in Figma |
| **Layout** | Type-dominant. Content is king, graphics support it. |
| **Vibe** | Playful but intentional. Experimental but legible. Bold but intimate. |
| **Variety** | Each section has its own color world. Unified by attitude, not sameness. |

### Photo Treatment
- Photos are **overlaid** on graphic backgrounds, not the background themselves
- Used for hero moments: vacations, couple shots, special events
- Framed/styled to feel intentional, not just dropped in
- Videos may be included for certain slides

See `DESIGN_SYSTEM.md` for full design system definition.

---

## Testable Milestones

### Milestone 1: Static Story Shell ✅
**Goal:** A working "story" navigation with placeholder slides
**Test:** Can tap/swipe through 5+ placeholder slides on mobile
**Success criteria:** Smooth transitions, progress indicator visible, works on iPhone Safari

### Milestone 2: Single Animated Stat Slide ✅
**Goal:** One fully-designed slide with animated number/text reveal
**Test:** Load the page and watch a stat animate in (e.g., "We watched 47 movies")
**Success criteria:** Animation feels polished, typography is intentional, timing feels right

### Milestone 3: Interactive Reveal Slide ✅
**Goal:** Integrate scratch-off or tap-to-reveal interaction
**Test:** Scratch/tap to reveal hidden content (e.g., "Your most-watched genre was...")
**Success criteria:** Interaction is satisfying, reveal moment feels rewarding
**Note:** Travel quiz with passport stamps and progressive map reveal implemented

### Milestone 4: Photo Integration
**Goal:** Slides that incorporate actual photos over graphic backgrounds
**Test:** View slides with photos that load quickly and display correctly
**Success criteria:** Images are optimized, no layout shift, looks good on mobile

### Milestone 5: Full Flow with Progress Persistence
**Goal:** Complete end-to-end experience with local storage
**Test:** Go through the entire experience, close browser, return and resume
**Success criteria:** Progress saves, can replay from beginning if desired

---

## Design & Development Phases

### Phase 1: Content & Data Gathering
- [ ] Mine Apple Photos for 2025 memories (by date, location, people)
- [ ] Check Google Calendar for events, trips, dates
- [ ] Pull Letterboxd data for movies & shows watched
- [ ] Search text messages for inside jokes and memorable moments
- [ ] Create master list of potential "slides" and categorize them
- [ ] Draft rough narrative arc (what order? what's the climax?)

### Phase 2: Storytelling & Sequencing
- [x] Decide on total number of slides (~20)
- [ ] Write copy for each slide (headlines, stats, captions)
- [ ] Plan which slides need photos vs. graphics vs. text-only
- [ ] Identify 3-5 "hero moments" (biggest emotional beats)
- [x] Decide on opening hook and closing moment (optimistic finale)

### Phase 3: Visual Design
- [x] Define visual direction and principles
- [x] Create design system (see `DESIGN_SYSTEM.md`)
- [ ] Design slide templates in Figma
- [ ] Create custom graphics and illustrations
- [ ] Design progress indicator and navigation UI

### Phase 4: Development
- [ ] Set up story navigation shell (swipe/tap)
- [ ] Build reusable slide components for each template type
- [ ] Implement animations (number counters, text reveals, transitions)
- [ ] Integrate scratch-off and other interactive elements
- [ ] Add photo/video handling and optimization
- [ ] Implement local storage for progress

### Phase 5: Polish & Deploy
- [ ] Test on actual iPhone (Safari)
- [ ] Optimize performance (lazy loading, image compression)
- [ ] Add finishing touches (sound? haptics? easter eggs?)
- [ ] Deploy to memorable URL
- [ ] Prepare delivery moment for New Year's

---

## Data Sources to Explore

| Source | What to Look For |
|--------|------------------|
| Apple Photos | Trips, events, "Years" view for 2025, People albums |
| Google Calendar | Date nights, trips, events, time spent together |
| Nursegrid (PJ's schedule) | Days off together, work patterns |
| Letterboxd | Movies & shows watched, ratings, genres |
| Spotify | Shared listening, playlists made together |
| Google Maps Timeline | Places visited, road trips |
| Text messages | Inside jokes, memorable conversations |
| Bank/card statements | Restaurants, concerts, experiences |

---

## Open Questions

- [x] How many slides total? → ~20
- [x] What's the emotional arc? → Light/fun → meaningful → optimistic finale
- [x] What's the "big finale" moment? → Pride, optimism for 2026, uplifting
- [ ] Any interactive elements beyond scratch-off?
- [ ] Custom domain or simple Vercel URL?
- [ ] Include share button? (leaning subtle/optional)

---

## Implemented Features

### Travel Quiz (`TravelQuizSlide.tsx`)
Interactive quiz asking "Our 2025 world tour. Where'd we go again?" with quiz and results phases.

**Quiz Phase:**
- Grid of destination options as buttons (stamp styling available via `USE_STAMP_STYLE` toggle)
- Mix of correct answers (8 trips) and tricky wrong answers
- Currently using standard button styling (`USE_STAMP_STYLE = false`)

**Results Phase:**
- Sorted view showing correct/incorrect selections
- Correct selections highlighted, wrong answers crossed out
- Score display: "X out of 8 trips"
- Continue button advances to next slide

**Note:** Map phase was removed for streamlined experience.

**2025 Trips Covered:**
1. February - Las Vegas
2. March - Puerto Vallarta, Mexico
3. March - Napa Wine Country
4. April - New York City
5. May - Sydney + Melbourne, Australia
6. May - Kauai + Oahu, Hawaii
7. July - Maui, Hawaii
8. August - San Diego

### iMessage Intro (`iMessageIntroSlide.tsx`)
Simulated iMessage conversation that serves as the entry point to the experience, shown before the SoundGate.

**Conversation Script (10 messages):**
```
You: good morning mamaii ❤️
PJ: good morning 🥰
You: ok so i finally finished ur christmas present
PJ: wait what 😭
PJ: it's january
You: i know i know
You: i had to crunch the numbers lalaii it took time okie
PJ: crunch the numbers???
PJ: marco what did u make me 😭😭😭
You: you'll see 🙂
```

**Visual Design:**
- White background with iOS-style message bubbles
- Grey bubbles (You/Marco) = left-aligned
- Blue bubbles (#007AFF, PJ) = right-aligned
- Tighter spacing (2px) for consecutive messages from same sender
- Wider spacing (10px) when sender changes
- Max-width of 260px on bubbles

**Animations (GSAP-powered):**
- iOS-style typing indicator with bouncing dots
- Messages "emit" from typing indicator position
- Bubble starts narrow (56px) and expands to content width
- Blur-to-sharp fade-in effect (`blur(10px)` → `blur(0px)`)
- Text fades in as bubble expands
- Existing messages shift up with elastic bounce when new message arrives

**Timing (slowed for realism):**
- Initial delay: 1000ms
- Typing duration: 1800-2800ms (randomized)
- Pause between messages: 500-900ms
- Extra pause on sender switch: 600-1200ms

**CTA Button:**
- "Let's take a journey" with gradient background (Gradient-1.png)
- Appears after final message
- Advances to SoundGate on click

### Messaging Intro Slide (`MessagingIntroSlide.tsx`)
Simplified intro slide for messaging section with animated counter.

**Visual Elements:**
- Background: Gradient-5.png
- Large count-up number (7rem, 700 weight, white)
- Subtitle: "We love to yap. This year we exchanged 15,930 texts."

**GSAP Animations:**
- Initial number slides in from right with blur (`x: 100` → `x: 0`, `blur(10px)` → `blur(0px)`)
- Subtitle pops in with `back.out(1.7)` bounce
- Counter component handles count-up animation (1200ms duration)

**Note:** Future enhancement planned for horizontal carousel with additional messaging stats.

### Gaming Slide (`GamingSlide.tsx`)
Interactive character selection game with Marco's reveal feature.

**Animation Phases:**
1. `intro` - Title and subtitle appear
2. `forPJ` - "Pick a character for PJ" with character grid
3. `forMarco` - "Pick a character for yourself" with character grid
4. `reveal` - Both selections shown together
5. `marcoReveal` - Marco's flip card reveal feature

**Marco's Flip Cards (new):**
- After PJ's selections are shown, two flip cards appear below
- "Tap to reveal Marco's selections" header
- 3D flip animation using `rotateY(180deg)` with CSS `preserve-3d`
- Front face: Question mark circle
- Back face: Character selection (sushi for PJ, eggplant for Marco)
- 0.6s flip duration with cubic-bezier easing
- "Swipe up to continue" appears after both cards flipped (fixed at bottom)
- PJ's selections animate up (`translateY(-40px)`) when Marco's circles appear

**Character Options:**
- 140px circles with hover/selected states
- Available: avocado, cherry, eggplant, lemon, peach, pizza, sushi, taco

### Story Container (`StoryContainer.tsx`)
Main story navigation container with swipe gestures.

**iOS Safari Viewport Fix:**
- Uses `window.visualViewport.height` for accurate mobile viewport
- CSS custom property `--vh` updated on resize
- Listens to both `resize` and `visualViewport.resize` events
- CSS `@supports (height: 100dvh)` for modern browser support

**Swipe Animation (iOS-style):**
- 0.5s duration with `back.out(1.02)` easing for subtle overshoot
- Velocity-based navigation (threshold: 0.5px/ms)
- Position-based navigation (threshold: 35% of screen)
- Boundary resistance at first/last slides

### Title Slide Animations (`TitleSlide.tsx`)
GSAP-powered entrance animations for title slides.

**Animation Sequence:**
- Orbs scale in from 0 with drift effect
- Title fades up with `back.out(1.2)` bounce
- Subtitle fades up (overlapping title timing)
- Year fades in with letter-spacing expansion (0.1em → 0.25em)
- Typewriter effect for "2025" using GSAP TextPlugin
- Continuous breathing animation on orbs

**Toggle:** `USE_GSAP_ANIMATIONS` for easy revert to CSS animations

### Movie Posters (`/public/images/movies/`)
High-quality theatrical posters for 11 films watched in 2025.

**Films (all theatrical releases):**
| Film | Genre | Notes |
|------|-------|-------|
| Wicked: For Good | Musical/Fantasy | Sequel |
| Marty Supreme | Drama | Josh O'Connor boxing film |
| Mickey 17 | Sci-Fi | Bong Joon-ho |
| Bugonia | Sci-Fi Comedy | Emma Stone, Yorgos Lanthimos |
| Bring Her Back | Thriller | From Longlegs director |
| Companion | Horror/Thriller | Sophie Thatcher AI thriller |
| Materialists | Drama/Romance | Sofia Coppola, Dakota Johnson |
| Nosferatu | Horror | Robert Eggers remake |
| Weapons | Thriller | Zendaya ensemble |
| Zootopia 2 | Animation | Disney sequel |
| Howl's Moving Castle | Animation | Studio Ghibli classic |

**Files:**
- Main posters: `[film-name].jpg` (232KB - 682KB)
- Alternative versions: `materialists-v2/v3/v4.jpg`, `bring-her-back-v2/v3/v4.jpg`

**Genre Breakdown:**
- Horror/Thriller: 4 films (Nosferatu, Weapons, Bring Her Back, Companion)
- Sci-Fi: 2 films (Mickey 17, Bugonia)
- Drama: 2 films (Marty Supreme, Materialists)
- Animation: 2 films (Zootopia 2, Howl's Moving Castle)
- Musical: 1 film (Wicked: For Good)

---

## Animation Libraries

**Installed:**
- `gsap` - Core animation library
- `gsap/TextPlugin` - Typewriter text effects
- `@gsap/react` - React integration hooks

**Available plugins (included with gsap):**
- ScrollTrigger, Flip, Draggable, Observer

---

## File Structure

```
pj-marco-wrapped/
├── src/                       # Next.js app source
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   └── components/
│       ├── story/
│       │   ├── StoryContainer.tsx
│       │   └── slides/
│       │       ├── iMessageIntroSlide.tsx  # iMessage conversation intro
│       │       ├── TitleSlide.tsx          # GSAP-animated title slides
│       │       ├── TravelQuizSlide.tsx     # Travel quiz (button style)
│       │       ├── GamingSlide.tsx         # Character selection + Marco reveal
│       │       ├── MessagingIntroSlide.tsx # Messaging stats intro
│       │       └── [other slide components]
│       ├── ScratchCard.tsx
│       ├── FlippingCard.tsx
│       └── [other components]
├── public/
│   └── images/
│       ├── backgrounds/       # Slide backgrounds (Passport.png, etc.)
│       ├── movies/            # 2025 theatrical movie posters
│       ├── characters/        # Gaming slide character options
│       └── World_map_(blue_dots).svg
├── docs/
│   ├── README.md              # This file
│   ├── DESIGN_SYSTEM.md       # Visual design system definition
│   └── messaging_wrapped_storyboard.txt  # Full messaging metrics & slide ideas
├── research/                  # Research data and analysis
├── reference images/          # Visual reference screenshots
└── package.json
```

---

*Created with love, December 2025*
*Last updated: Jan 3, 2026 — Added GamingSlide flip cards, iOS Safari viewport fix, iOS-style swipe animations, simplified MessagingIntroSlide, movie poster collection*
