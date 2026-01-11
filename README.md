# PJ & Marco Wrapped 2025

A personalized "year in review" experience for PJ and Marco, inspired by Spotify Wrapped. Built as a vertical swipe carousel with stop-motion animations and interactive elements.

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Animations**: GSAP (GreenSock Animation Platform)
- **Styling**: Tailwind CSS with custom design system tokens
- **Language**: TypeScript
- **Fonts**: Geist Sans (primary), VT323 (8-bit decorative accents), Caveat (handwriting)

## Features

- **Vertical swipe navigation** - iOS-style carousel with gesture-based navigation, keyboard controls, and trackpad/wheel support
- **Stop-motion animations** - Discrete frame-based animations for a playful, handcrafted feel
- **Video marquee** - Auto-scrolling video carousel with descriptive labels
- **Polaroid carousel** - Stacked photo frames with handwriting labels
- **Floating hearts** - Animated hearts that drift across the screen
- **Background color transitions** - Smooth color interpolation between slides during swipe
- **Responsive design** - Optimized for mobile with iOS Safari viewport handling

## Project Structure

```
src/
├── app/                    # Next.js App Router
├── components/
│   └── story/
│       ├── StoryContainer.tsx    # Main carousel container
│       ├── Starburst.tsx         # Animated starburst component
│       ├── Counter.tsx           # Animated number counter
│       ├── AudioToggle.tsx       # Audio mute/unmute control
│       └── slides/               # Individual slide components
│           ├── IntroSlide.tsx
│           ├── DaysSlide.tsx
│           ├── DaysSlide2.tsx
│           ├── LoveSlide.tsx
│           ├── WeddingsSlide.tsx
│           ├── IMessage2Slide.tsx
│           ├── IMessageBubblesSlide.tsx
│           ├── IMessageBubblesSlide2.tsx
│           ├── IMessageBubblesSlide3.tsx
│           ├── IMessage3Slide.tsx
│           ├── TravelQuizSlide.tsx
│           ├── GamingIntroSlide.tsx
│           ├── GamingSlide.tsx
│           ├── MoviesSlide.tsx
│           ├── MovieSuperlativeSlide.tsx
│           └── FinaleSlide.tsx
├── config/
│   └── animations.ts       # Centralized animation configuration
└── styles/
    └── globals.css         # Global styles and design tokens
```

## Animation System

All animations are configured in `/src/config/animations.ts` using a standardized naming convention:

```
[location]-[element]-[action]
```

**Locations**: `intro`, `days`, `love`, `weddings`, `imessage`, `travel`, `gaming`, `movies`, `container`, `shared`

**Actions**: `slideIn`, `fadeIn`, `blurIn`, `float`, `tilt`, `wiggle`, `explode`, etc.

### Animation Config Exports

- `EASING` - GSAP and CSS easing functions
- `DURATION` - Timing presets (seconds and milliseconds)
- `DELAY` - Delay presets and stagger increments
- `INTRO_ANIMATIONS`, `DAYS_ANIMATIONS`, etc. - Slide-specific animations
- `PRESETS` - Reusable animation patterns

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Slides Overview

1. **IntroSlide** - "Let's rewind" CTA with animated title composition (VT323 text, 8-bit pixel corners)
2. **DaysSlide** - "365 days of adventures, new memories, and shenanigans" with floating images
3. **DaysSlide2** - "A year filled with..." video marquee with 7 videos and labels
4. **LoveSlide** - "In 2025, love was in the air..." with floating hearts
5. **WeddingsSlide** - "We attended 7 weddings!" with stacked polaroid carousel
6. **IMessage Slides** - iMessage conversation bubbles with realistic left/right alignment
7. **TravelQuizSlide** - Interactive travel memory quiz with stamps
8. **GamingSlide** - Character selection game with 8-bit styling
9. **MoviesSlide** - 11-movie poster carousel with swipe navigation
10. **MovieSuperlativeSlide** - "The Arthouse Adventurers" superlative reveal
11. **FinaleSlide** - Closing message with hearts

## Audio

Two-track audio system with:
- **Track 1**: "EASY TO FALL.mp3" - plays from intro through early slides (starts at 35s)
- **Track 2**: "IPOD TOUCH.mp3" - crossfades at 'imessage-2' slide and plays through to the end (starts at 25s)
- Linear fade transitions for perceivable volume changes
- Mobile Safari priming mechanism (synchronous play() calls within user gesture)
- Automatic looping and mute toggle

---

Built with Claude Code
