/**
 * Central Animation Configuration
 *
 * Naming Convention: [location]-[element]-[action]
 *
 * Locations:
 *   intro, days, love, weddings, imessage, travel, gaming,
 *   messaging, movies, superlative, finale, container, shared
 *
 * Actions:
 *   slideIn, slideOut, fadeIn, fadeOut, blurIn, blurOut,
 *   float, sway, bob, tilt, wiggle, bounce, expand, collapse,
 *   flip, shimmer, explode, increment
 */

// ============================================
// EASING FUNCTIONS
// ============================================
export const EASING = {
  // GSAP easings
  stopMotion: 'steps(8)',
  stopMotionShort: 'steps(3)',
  stopMotionMedium: 'steps(5)',
  bounceOut: 'back.out(1.02)',
  bounceOutStrong: 'back.out(1.4)',
  elastic: 'elastic.out(1, 0.5)',
  smooth: 'power2.out',
  smoothIn: 'power2.in',
  smoothInOut: 'power2.inOut',
  linear: 'none',
  sineInOut: 'sine.inOut',

  // CSS easings
  css: {
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    carousel: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  },
} as const;

// ============================================
// DURATION PRESETS (in seconds for GSAP, ms noted)
// ============================================
export const DURATION = {
  instant: 0,
  fast: 0.2,
  normal: 0.4,
  medium: 0.5,
  slow: 0.6,
  slower: 0.8,
  slowest: 1.0,

  // Specific durations
  stopMotionSlide: 0.5,
  stopMotionTilt: 0.3,
  fadeBlur: 0.4,
  flip3d: 0.6,
  counter: 1.5,
  audioFade: 4.0,

  // In milliseconds (for setInterval, setTimeout)
  ms: {
    stopMotionFrame: 300,
    homiesFrame: 400,
    starburstFrame: 167, // ~6fps for 9 frames in 1.5s
    heartSpawn: 600,
    typingDot: 300,
  },
} as const;

// ============================================
// DELAY PRESETS (in seconds)
// ============================================
export const DELAY = {
  none: 0,
  micro: 0.05,
  tiny: 0.1,
  small: 0.15,
  normal: 0.2,
  medium: 0.3,
  large: 0.5,
  larger: 0.65,
  xlarge: 0.85,
  xxlarge: 1.05,

  // Stagger increments
  stagger: {
    fast: 0.08,
    normal: 0.1,
    slow: 0.15,
    verySlow: 0.2,
  },
} as const;

// ============================================
// ANIMATION DEFINITIONS
// ============================================

/**
 * INTRO SLIDE ANIMATIONS
 */
export const INTRO_ANIMATIONS = {
  // Text slide-ins (first)
  'intro-pjmarcoText-slideIn': {
    from: { x: '-100vw', rotation: -15 },
    to: { x: 0, rotation: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: DELAY.none,
  },
  'intro-wrappedText-slideIn': {
    from: { x: '100vw', rotation: 15 },
    to: { x: 0, rotation: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: DELAY.normal,
  },
  'intro-yearImage-slideIn': {
    from: { y: '100vh', rotation: 10 },
    to: { y: 0, rotation: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: DELAY.medium,
  },

  // Image slide-ins (after text)
  'intro-homies-slideIn': {
    from: { x: '-250%' },
    to: { x: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: DELAY.larger,
  },
  'intro-pjHead-slideIn': {
    from: { x: '-200%' },
    to: { x: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: DELAY.xlarge,
  },
  'intro-marcoHead-slideIn': {
    from: { x: '200%' },
    to: { x: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: DELAY.xlarge,
  },

  // Landing wiggle sequence (rotation values) - subtle
  'intro-landing-wiggle': {
    sequence: [-1.5, 1, -0.5, 0],
    frameDelay: 80, // ms between frames
  },

  // Continuous animations
  'intro-homies-stopMotion': {
    frames: 3,
    interval: DURATION.ms.homiesFrame,
  },
  'intro-heads-tilt': {
    angles: [-3, 2, -2, 3, 0],
    interval: DURATION.ms.stopMotionFrame,
  },
} as const;

/**
 * DAYS SLIDE ANIMATIONS
 */
export const DAYS_ANIMATIONS = {
  'days-pjImage-slideIn': {
    from: { x: '-150%' },
    to: { x: 0 },
    duration: DURATION.slow,
    ease: EASING.stopMotion,
    delay: 1.2,
  },
  'days-marcoImage-slideIn': {
    from: { x: '150%' },
    to: { x: 0 },
    duration: DURATION.slow,
    ease: EASING.stopMotion,
    delay: 1.4,
  },
  'days-title-slideIn': {
    from: { x: '-120%', rotation: -15 },
    to: { x: 0, rotation: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: 0.2,
  },
  'days-subtitle-slideIn': {
    from: { x: '120%', rotation: 15 },
    to: { x: 0, rotation: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
    delay: 0.4,
  },
  'days-text-wiggle': {
    rotation: [1.5, -1, 0.5, 0], // 3 subtle shifts then settle
    duration: 0.08, // duration per step
  },
  'days-images-tilt': {
    angles: [-3, 2, -2, 3, 0],
    interval: DURATION.ms.stopMotionFrame,
  },
  'days-subtitle-tilt': {
    angles: [-1.5, 1, -1, 1.5, 0],
    interval: DURATION.ms.stopMotionFrame,
  },
} as const;

/**
 * LOVE SLIDE ANIMATIONS
 */
export const LOVE_ANIMATIONS = {
  'love-heart-float': {
    horizontalSpeed: 14, // seconds to cross screen
    swayAmount: { min: 20, max: 50 },
    swayDuration: { min: 2.5, max: 4 },
    rotationAmount: { min: -8, max: 8 },
  },
  'love-text-tilt': {
    angle: 8,
    duration: 0.4,
    ease: EASING.stopMotionShort,
    pauseDuration: { min: 0.3, max: 0.7 },
  },
  'love-heart-spawn': {
    interval: DURATION.ms.heartSpawn,
    zones: [10, 25, 40, 55, 70, 85], // vertical positions (%)
    sizeRange: { min: 20, max: 60 },
  },
} as const;

/**
 * WEDDINGS SLIDE ANIMATIONS
 */
export const WEDDINGS_ANIMATIONS = {
  'weddings-heart-float': LOVE_ANIMATIONS['love-heart-float'],
  'weddings-text-tilt': LOVE_ANIMATIONS['love-text-tilt'],
  'weddings-heart-spawn': LOVE_ANIMATIONS['love-heart-spawn'],
  'weddings-marquee-scroll': {
    duration: 18,
    ease: EASING.linear,
    repeat: -1,
  },
} as const;

/**
 * IMESSAGE2 SLIDE ANIMATIONS
 */
export const IMESSAGE_ANIMATIONS = {
  'imessage-bubble-blurIn': {
    from: { opacity: 0, filter: 'blur(10px)', y: 20 },
    to: { opacity: 1, filter: 'blur(0px)', y: 0 },
    duration: DURATION.normal,
    ease: EASING.smooth,
    stagger: DELAY.stagger.normal,
  },
  'imessage-bubble-float': {
    yAmount: { min: 3, max: 5 },
    duration: { min: 2.5, max: 3.5 },
    ease: EASING.sineInOut,
    yoyo: true,
    repeat: -1,
  },
  'imessage-ink-shimmer': {
    particleDensity: 40, // pixels² per particle
    particleSize: { min: 0.5, max: 2 },
    opacity: { min: 0.3, max: 0.8 },
    padding: { x: 12, y: 8 },
  },
  'imessage-ink-explode': {
    speed: { min: 4, max: 10 },
    opacityDecay: 0.03,
    bgFadeSpeed: 0.08,
  },
} as const;

/**
 * TRAVEL QUIZ SLIDE ANIMATIONS
 */
export const TRAVEL_ANIMATIONS = {
  'travel-question-fade': {
    duration: 600, // ms (CSS)
  },
  'travel-city-float': {
    durationRange: { min: 4, max: 6 },
    delayRange: { min: 0, max: 2 },
    moveAmount: { x: 8, y: 12, rotate: 3 },
  },
  'travel-city-staggerIn': {
    stagger: 40, // ms
  },
  'travel-sort-slide': {
    duration: 600, // ms (CSS)
  },
} as const;

/**
 * GAMING SLIDE ANIMATIONS
 */
export const GAMING_ANIMATIONS = {
  'gaming-text-fadeIn': {
    duration: 600, // ms (CSS)
  },
  'gaming-character-staggerIn': {
    stagger: 80, // ms
  },
  'gaming-character-float': {
    durationRange: { min: 3, max: 5 },
    delayRange: { min: 0, max: 2 },
    moveAmount: { x: 6, y: 10, rotate: 4 },
  },
  'gaming-card-flip': {
    duration: DURATION.flip3d,
    ease: EASING.css.smooth,
  },
} as const;

/**
 * MESSAGING INTRO SLIDE ANIMATIONS
 */
export const MESSAGING_ANIMATIONS = {
  'messaging-header-fadeIn': {
    duration: DURATION.medium,
    ease: EASING.smooth,
    delay: DELAY.medium,
  },
  'messaging-message-expand': {
    typing: { min: 1800, max: 2800 }, // ms
    pause: { min: 500, max: 900 }, // ms
    senderPause: { min: 600, max: 1200 }, // ms
  },
  'messaging-message-bump': {
    y: 8,
    ease: EASING.elastic,
  },
  'messaging-typing-indicator': {
    dotDelay: DURATION.ms.typingDot,
    yAmount: -4,
  },
  'messaging-stat-slide': {
    duration: DURATION.medium,
    ease: EASING.smooth,
  },
  'messaging-bar-expand': {
    duration: 800, // ms (CSS)
    ease: EASING.css.smooth,
  },
  'messaging-emoji-flip': {
    duration: DURATION.flip3d,
  },
} as const;

/**
 * MOVIES SLIDE ANIMATIONS
 */
export const MOVIES_ANIMATIONS = {
  'movies-counter-fadeUp': {
    from: { opacity: 0, y: 20, filter: 'blur(8px)' },
    to: { opacity: 1, y: 0, filter: 'blur(0px)' },
    duration: DURATION.medium,
    ease: EASING.smooth,
  },
  'movies-text-fadeUp': {
    from: { opacity: 0, y: 15, filter: 'blur(4px)' },
    to: { opacity: 1, y: 0, filter: 'blur(0px)' },
    duration: DURATION.medium,
    ease: EASING.smooth,
  },
  'movies-carousel-position': {
    duration: 400, // ms (CSS)
    ease: EASING.css.carousel,
  },
} as const;

/**
 * SUPERLATIVE SLIDE ANIMATIONS
 */
export const SUPERLATIVE_ANIMATIONS = {
  'superlative-caption-fadeUp': {
    from: { opacity: 0, y: 20, filter: 'blur(8px)' },
    to: { opacity: 1, y: 0, filter: 'blur(0px)' },
    duration: DURATION.medium,
    ease: EASING.smooth,
  },
  'superlative-title-pop': {
    from: { opacity: 0, scale: 0.8 },
    to: { opacity: 1, scale: 1 },
    duration: DURATION.medium,
    ease: EASING.bounceOutStrong,
  },
} as const;

/**
 * FINALE SLIDE ANIMATIONS
 */
export const FINALE_ANIMATIONS = {
  'finale-hearts-float': {
    // Uses CSS animate-float
    delays: [0, 0.5, 1.5], // seconds
  },
  'finale-text-fadeUp': {
    // Uses CSS animate-fade-in-up with stagger classes
    staggerClasses: ['', 'stagger-2', 'stagger-4'],
  },
} as const;

/**
 * CONTAINER ANIMATIONS
 */
export const CONTAINER_ANIMATIONS = {
  'container-slide-snap': {
    duration: DURATION.medium,
    ease: EASING.bounceOut,
  },
  'container-bg-lerp': {
    // Calculated per-frame based on swipe progress
  },
  'container-audio-fadeIn': {
    duration: DURATION.audioFade,
    // Uses ease-out cubic: 1 - Math.pow(1 - progress, 3)
  },
} as const;

/**
 * SHARED COMPONENT ANIMATIONS
 */
export const SHARED_ANIMATIONS = {
  'shared-starburst-sprite': {
    frames: 9,
    defaultDuration: 1500, // ms
    loop: true,
  },
  'shared-counter-increment': {
    defaultDuration: 1500, // ms
    // Uses ease-out cubic
  },
} as const;

// ============================================
// ANIMATION PRESETS (commonly reused patterns)
// ============================================
export const PRESETS = {
  fadeInUp: {
    from: { opacity: 0, y: 20 },
    to: { opacity: 1, y: 0 },
    duration: DURATION.normal,
    ease: EASING.smooth,
  },
  fadeInBlur: {
    from: { opacity: 0, filter: 'blur(10px)' },
    to: { opacity: 1, filter: 'blur(0px)' },
    duration: DURATION.normal,
    ease: EASING.smooth,
  },
  fadeInScale: {
    from: { opacity: 0, scale: 0.9 },
    to: { opacity: 1, scale: 1 },
    duration: DURATION.normal,
    ease: EASING.smooth,
  },
  slideInLeft: {
    from: { x: '-100%' },
    to: { x: 0 },
    duration: DURATION.medium,
    ease: EASING.smooth,
  },
  slideInRight: {
    from: { x: '100%' },
    to: { x: 0 },
    duration: DURATION.medium,
    ease: EASING.smooth,
  },
  stopMotionSlideLeft: {
    from: { x: '-150%' },
    to: { x: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
  },
  stopMotionSlideRight: {
    from: { x: '150%' },
    to: { x: 0 },
    duration: DURATION.stopMotionSlide,
    ease: EASING.stopMotion,
  },
  floatY: {
    y: 5,
    duration: 3,
    ease: EASING.sineInOut,
    yoyo: true,
    repeat: -1,
  },
  tiltLoop: {
    angles: [-3, 2, -2, 3, 0],
    interval: DURATION.ms.stopMotionFrame,
  },
} as const;

// ============================================
// TYPE EXPORTS
// ============================================
export type AnimationName =
  | keyof typeof INTRO_ANIMATIONS
  | keyof typeof DAYS_ANIMATIONS
  | keyof typeof LOVE_ANIMATIONS
  | keyof typeof WEDDINGS_ANIMATIONS
  | keyof typeof IMESSAGE_ANIMATIONS
  | keyof typeof TRAVEL_ANIMATIONS
  | keyof typeof GAMING_ANIMATIONS
  | keyof typeof MESSAGING_ANIMATIONS
  | keyof typeof MOVIES_ANIMATIONS
  | keyof typeof SUPERLATIVE_ANIMATIONS
  | keyof typeof FINALE_ANIMATIONS
  | keyof typeof CONTAINER_ANIMATIONS
  | keyof typeof SHARED_ANIMATIONS;

export type PresetName = keyof typeof PRESETS;
