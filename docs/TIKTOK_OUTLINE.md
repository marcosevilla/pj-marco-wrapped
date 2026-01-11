# PJ & Marco Wrapped — TikTok Content Outline

A chronological breakdown of how this project was built, organized for creating TikTok content.

---

## Video Format Ideas

- **Build series:** Multi-part series showing each major feature
- **Before/after:** Show problem → solution moments
- **Speed builds:** Condensed coding sessions with voiceover
- **"How I made...":** Deep dives on specific features
- **Behind the scenes:** The why behind design decisions

---

## Part 1: The Concept

### Hook Ideas
- "I built my boyfriend a custom Spotify Wrapped for our relationship"
- "POV: You're a developer and it's almost New Year's"
- "What if Spotify Wrapped but for your relationship?"

### Key Points
- Inspiration: Spotify Wrapped's format but personalized
- Goal: A digital New Year's gift documenting 2025 together
- Challenge: Make it feel as polished as the real thing

### Visuals to Capture
- Spotify Wrapped screenshots for reference
- Initial sketches/notes
- Figma design exploration

---

## Part 2: The Design System

### Hook Ideas
- "First step: stealing Spotify's homework (legally)"
- "The color palette that makes everything feel cohesive"
- "How to make amateur design look professional"

### Key Points
- **Section-based color palettes:** Each content section (travel, movies, weddings) gets its own color world
- **Typography choices:** Geist Sans for headlines, VT323 (8-bit pixel font) for retro accents, Caveat for handwriting
- **Visual principles:** Bold but intimate, readable first, graphics support content

### Technical Decisions
- Tailwind CSS for rapid styling
- Custom design tokens in CSS variables
- Mobile-first approach (it's a gift meant to be viewed on phone)

### Visuals to Capture
- Color palette swatches side by side
- Typography scale examples
- Before/after of styled vs unstyled components

---

## Part 3: The Foundation — Story Container

### Hook Ideas
- "Building an Instagram Stories clone from scratch"
- "The swipe navigation that took 3 tries to get right"
- "iOS Safari is my enemy (viewport edition)"

### Key Points
- **Vertical swipe carousel:** Like Instagram Stories but smoother
- **iOS Safari viewport bug:** `window.innerHeight` lies on Safari, had to use `visualViewport`
- **Background color transitions:** Colors blend smoothly as you swipe between slides

### Technical Details
- GSAP for smooth animations
- Touch event handling with velocity detection
- Position-based vs velocity-based navigation thresholds
- Keyboard and trackpad support for desktop

### Visuals to Capture
- Side-by-side: broken viewport vs fixed
- Slow-mo of swipe gesture with color interpolation
- Code snippet of touch handlers

---

## Part 4: The Intro — First Impressions

### Hook Ideas
- "The landing page that sets the whole vibe"
- "Stop-motion animations in CSS/JS"
- "Making a 'tap to start' moment feel magical"

### Key Points
- **CTA button:** "Let's rewind" — VT323 font, 8-bit pixel corners, yellow border
- **Stop-motion aesthetic:** Discrete frame animations (steps easing) for handcrafted feel
- **Text instead of images:** Replaced PNG logos with VT323 text elements for crisp rendering

### Animation Sequence (reversed order — text first!)
1. User taps CTA button
2. "PJ+Marco" text slides in from left (at -30° angle)
3. "Wrapped" text slides in from right
4. "2025" text slides up from bottom (centered, yellow)
5. Main "homies" image slides in from left
6. PJ and Marco floating heads slide in from sides
7. Landing wiggle on each element
8. Swipe navigation unlocks

### The Flash Bug Fix
- Problem: Elements would briefly flash before animating
- Cause: React state changes causing re-renders mid-animation
- Solution: Keep elements permanently off-screen via CSS, let GSAP control everything

### Visuals to Capture
- Full intro animation sequence
- Before/after of the flash bug fix
- Code showing the GSAP timeline

---

## Part 5: The Stats Slides

### Hook Ideas
- "Turning boring numbers into emotional moments"
- "365 days of adventures, shenanigans, and tomfoolery"
- "The simple slides that hit hardest"

### Key Points
- **DaysSlide:** "365 days" with floating images of us
- **DaysSlide2:** "A year filled with..." video marquee with 7 videos
- **Animated counters:** Numbers that count up dramatically
- **Stop-motion tilt:** Subtle rotation animation on text and images

### Technical Details
- Images slide in from opposite sides
- Video marquee with GSAP infinite scroll
- Videos with labels (VT323 font, alternating top/bottom positions)
- Continuous tilt animation using setInterval + discrete angles
- Reset animations when leaving slide (so they replay on return)

### Visuals to Capture
- Counter animation in slow motion
- Video marquee scrolling
- Stop-motion tilt effect isolated
- The satisfying slide-in of images

---

## Part 6: The Love Slides — Floating Hearts

### Hook Ideas
- "Recreating the floating hearts from every romance app ever"
- "The math behind making hearts look natural"
- "Love was literally in the air (and the code)"

### Key Points
- **LoveSlide:** "In 2025, love was in the air..." with reduced heart density
- **WeddingsSlide:** "We attended 7 weddings!" with polaroid carousel and PJ floating away
- **Floating hearts:** Spawn continuously, drift across screen with sway

### Technical Details
- Pre-spawn 3 hearts already mid-flight (immediate visual)
- Randomized: size, vertical position, sway amount, speed
- Hearts removed from DOM after exiting screen (performance)
- WeddingsSlide: Stacked polaroid carousel with Caveat handwriting labels

### Animation Properties
- Horizontal speed: 10-14 seconds to cross screen
- Sway: Sine wave motion (15-50px amplitude)
- Rotation: Gentle tilt during float
- LoveSlide spawn interval: ~1080ms (reduced density)

### Visuals to Capture
- Hearts floating in real-time
- Polaroid carousel interaction
- Code showing the spawn logic

---

## Part 7: The Weddings Slide — Polaroid Carousel

### Hook Ideas
- "Making a stacked polaroid carousel from scratch"
- "The handwriting font that makes it feel personal"
- "7 weddings, 7 memories, one interactive slide"

### Key Points
- **Stacked polaroids:** Horizontally spread with organic offsets and rotations
- **Polaroid template:** SVG with photo area and handwriting label
- **Caveat font:** Google Fonts handwriting for that authentic polaroid look
- **Tap to shuffle:** Click edge of polaroid to bring it to front

### Technical Details
- z-index ordering with state management
- Touch event prevention to disable swipe while viewing
- Backdrop overlay with close button
- Organic offsets: x from -90 to +90, y from -8 to +12, rotation -8 to +7 degrees

### Visuals to Capture
- Polaroid stack spreading out
- Tapping to bring polaroid forward
- The handwriting labels on each frame

---

## Part 8: The iMessage Slide — Conversation Bubbles

### Hook Ideas
- "Making iMessage bubbles feel real in React"
- "The small details that make UI feel native"
- "Blue on right, grey on left — just like the real thing"

### Key Points
- **Realistic conversation layout:** Sent messages (blue) aligned right, received (grey) aligned left
- **Sequential animation:** Bubbles slide up one by one with pauses between
- **Typography:** VT323 pixel font for that retro-modern hybrid feel
- **Starbursts:** Yellow animated starbursts scattered across the background

### Technical Details
1. **Message alignment:** Flexbox with justify-content based on message type
2. **Animation sequence:** GSAP timeline with pauses, previous bubbles shift up
3. **Container width:** Fixed 280px to create proper conversation spacing
4. **Bubble sizing:** 175x65px SVG bubbles with text overlays

### Animation Flow
- Bubble 1 slides up from bottom → pause
- Bubble 2 slides up, Bubble 1 shifts up → pause
- Bubble 3 slides up, Bubbles 1-2 shift up → pause
- Title slides up, all bubbles shift up

### Visuals to Capture
- The alternating left/right pattern
- Bubble slide-in animation
- Starbursts animating in background
- Final composition with title

---

## Part 9: Animation System Centralization

### Hook Ideas
- "I had animations everywhere. Then I did this."
- "One file to rule all animations"
- "Clean code isn't sexy but it saves your sanity"

### Key Points
- **Problem:** Animation values hardcoded across 10+ files
- **Solution:** Central config file with standardized naming
- **Naming convention:** `[location]-[element]-[action]`

### The Config Structure
```
EASING — Timing functions (stopMotion, bounceOut, smooth)
DURATION — Time presets in seconds
DELAY — Delay presets and stagger increments
INTRO_ANIMATIONS, DAYS_ANIMATIONS, etc. — Per-slide configs
PRESETS — Reusable patterns
```

### Benefits Shown
- Change one value, update everywhere
- Self-documenting animation names
- Easy to tweak timing during polish phase

### Visuals to Capture
- Before: scattered hardcoded values
- After: clean imports from config
- Side-by-side code comparison

---

## Part 10: The Audio System

### Hook Ideas
- "How I made the music change based on the mood"
- "Mobile Safari hates audio (but I fixed it)"
- "Two-track audio with perfect fade transitions"

### Key Points
- **Two-track system:** Two songs that crossfade at a key moment
- **Track 1:** "EASY TO FALL.mp3" (starts at 35s) for romantic early slides
- **Track 2:** "IPOD TOUCH.mp3" (starts at 25s) crossfades at 'imessage-2' slide and plays through to the end
- **Linear fades:** Perceivable volume transitions (not ease-out which sounds instant)

### Technical Challenges
1. **Mobile Safari audio blocking**
   - Problem: Safari blocks audio unless play() is called within user gesture
   - Fix: Prime all tracks synchronously on CTA click (no async/await)

2. **Fade transition timing**
   - Problem: Ease-out cubic curves make fades imperceptible
   - Fix: Linear fade for gradual volume change over 2 seconds

3. **Track synchronization**
   - Fade out current track → 0.5s silence → Fade in next track
   - Start times configured per track to hit the best part of each song

### Visuals to Capture
- Audio waveform visualization
- Code showing the priming mechanism
- Before/after of mobile Safari fix

---

## Part 11: The Interactive Slides

### Hook Ideas
- "Making a character selection screen feel like a real game"
- "8-bit button styling that actually works"
- "The stop-motion text animation that ties it all together"

### Key Points
- **GamingSlide:** Two-step character selection (PJ then Marco)
- **8-bit button styling:** Custom pixel corner clip-path for retro feel
- **Slide-out/slide-in animation:** Text slides out, new text slides in with stop-motion easing
- **TravelQuizSlide:** Interactive travel memory quiz with drag-and-drop

### Technical Details
1. **Pixel corners (clip-path)**
   - Complex polygon creating stepped corner effect
   - Reusable constant across multiple slides

2. **Stop-motion text transition**
   - Step 1: GSAP slides out current instruction (`x: '-120%'`)
   - Step 2: On complete, update state and slide in new instruction (`x: '120%' → 0`)
   - Step 3: Wiggle animation plays after landing
   - Uses `steps(8)` easing for choppy, handcrafted feel

3. **State machine for selection**
   - `selectionStep: 'pj' | 'marco'`
   - Continue button behavior changes based on current step

### Visuals to Capture
- The pixel corner button styling
- Text slide-out/slide-in animation in slow motion
- Full character selection flow

---

## Part 12: The Movies Slide

### Hook Ideas
- "A movie poster carousel that feels like flipping through memories"
- "11 movies, 11 memories, one swipeable carousel"
- "The cinematic slide for cinema lovers"

### Key Points
- **11 movie posters:** All displayed normally in a swipeable carousel
- **Dark cinematic styling:** #141414 background with yellow starbursts
- **Horizontal swipe:** Drag or tap to navigate between posters
- **Movie info:** Title and director shown below each poster

### Technical Details
- Drag-based carousel with velocity detection
- Position-based styling (center poster larger, sides smaller/faded)
- Organic rotation angles for natural "splayed" look
- VT323 font for movie info

### Visuals to Capture
- Swiping through the carousel
- The poster scaling/rotation effect
- Starburst animations in background

---

## Part 13: Polish & Bug Fixes

### Hook Ideas
- "The bugs that almost ruined everything"
- "iOS Safari hates developers (proof)"
- "Small fixes that made huge differences"

### Key Fixes
1. **Viewport height on iOS Safari**
   - Problem: Address bar causes height calculation issues
   - Fix: Use `visualViewport.height` instead of `innerHeight`

2. **Animation flash on intro**
   - Problem: Elements briefly visible before animating
   - Fix: CSS keeps elements off-screen, GSAP controls movement

3. **Jumpy images on DaysSlide**
   - Problem: Images snapped to position before animating
   - Fix: Use `gsap.fromTo()` with explicit start positions

4. **Swipe lock during intro**
   - Problem: Users could swipe before animations finished
   - Fix: Lock navigation until `onAnimationComplete` callback

### Visuals to Capture
- Bug reproduction (screen recording)
- Fix in action
- Code diff showing the change

---

## Part 14: The Reveal

### Hook Ideas
- "Giving my boyfriend his gift (his reaction)"
- "6 weeks of secret coding, 2 minutes of scrolling"
- "Was it worth it? (yes)"

### Key Points
- The moment of sharing the link
- His reaction scrolling through
- Favorite slides / moments
- What I'd do differently

### Visuals to Capture
- Screen recording of him going through it
- His genuine reactions
- The finale slide moment

---

## Appendix: Quick Stats for Captions

### Project Stats
- Development time: ~6 weeks (December 2025 - January 2026)
- Lines of code: ~4,000+ (TypeScript/React)
- Number of slides: 16 unique slides
- Animations: 50+ individual animations centralized
- Files: 25+ components

### Tech Stack
- Next.js 16 (React framework)
- GSAP (animation library)
- Tailwind CSS (styling)
- TypeScript (type safety)
- VT323 font (8-bit retro aesthetic)
- Caveat font (handwriting for polaroids)
- Two-track audio system with crossfade transitions
- Custom pixel corner clip-paths for 8-bit button styling

### Data Points (for the experience itself)
- 15,930 texts exchanged in 2025
- 140-day texting streak
- 7 weddings attended
- 8 trips taken together
- 11 movies watched in theaters

---

## Content Calendar Suggestion

| Week | Videos | Focus |
|------|--------|-------|
| 1 | 2-3 | Concept + Design System |
| 2 | 2-3 | Story Container + Intro |
| 3 | 2-3 | Stats + Love/Hearts |
| 4 | 2-3 | Weddings Polaroid + iMessage |
| 5 | 1-2 | Movies + Interactive Slides |
| 6 | 1-2 | Polish + Bug Fixes |
| 7 | 1-2 | The Reveal + Reaction |

---

## Hashtag Ideas

```
#devtok #codingtiktok #webdev #nextjs #react #typescript
#couplegoals #relationshipgoals #spotifywrapped #techlover
#learntocode #frontenddeveloper #uidesign #gsap #animation
#codingproject #boyfriendgift #newyears #2025wrapped
```

---

*Outline created January 2026*
*Updated: Two-track audio (iPod Touch through end), DaysSlide2 video marquee, WeddingsSlide polaroid carousel, MoviesSlide simplified, intro animation reversal*
