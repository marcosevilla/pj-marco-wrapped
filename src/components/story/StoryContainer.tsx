'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import AudioToggle from './AudioToggle';
import { CONTAINER_ANIMATIONS } from '@/config/animations';

export interface SlideConfig {
  id: string;
  component: React.ReactElement;
  backgroundColor?: string;
}

// Parse hex color to RGB values
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

// Convert RGB values to hex string
function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Linear interpolation between two colors based on progress (0-1)
function lerpColor(colorA: string, colorB: string, progress: number): string {
  const rgbA = hexToRgb(colorA);
  const rgbB = hexToRgb(colorB);
  const t = Math.max(0, Math.min(1, progress)); // Clamp to 0-1
  return rgbToHex(
    rgbA.r + (rgbB.r - rgbA.r) * t,
    rgbA.g + (rgbB.g - rgbA.g) * t,
    rgbA.b + (rgbB.b - rgbA.b) * t
  );
}

interface StoryContainerProps {
  slides: SlideConfig[];
}

// Default background color if slide doesn't specify one
const DEFAULT_BG_COLOR = '#000000';

// Audio track configuration
type AudioTrack = 'easyToFall' | 'iPodTouch' | 'blackpink';

const AUDIO_CONFIG = {
  easyToFall: {
    src: '/EASY TO FALL.mp3',
    startTime: 35,
  },
  iPodTouch: {
    src: '/IPOD TOUCH.mp3',
    startTime: 25,
  },
  blackpink: {
    src: '/BLACKPINK - 뛰어(JUMP) MV.mp3',
    startTime: 42,
  },
} as const;

// Slide IDs that trigger track changes
const IPOD_TOUCH_TRIGGER_SLIDE = 'imessage-2';
// Blackpink removed - iPod Touch now plays through to the end
const TRACK_FADE_DURATION = 400; // Fade duration for both in and out (ms)
const SILENCE_GAP = 100; // Brief silence between tracks in ms

// Helper to wait for audio to be ready
const waitForAudioReady = (audio: HTMLAudioElement): Promise<void> => {
  return new Promise((resolve) => {
    // readyState 3 = HAVE_FUTURE_DATA, 4 = HAVE_ENOUGH_DATA
    if (audio.readyState >= 3) {
      resolve();
      return;
    }
    const onReady = () => {
      audio.removeEventListener('canplaythrough', onReady);
      audio.removeEventListener('loadeddata', onReady);
      resolve();
    };
    audio.addEventListener('canplaythrough', onReady);
    audio.addEventListener('loadeddata', onReady);
    // Also add a timeout fallback in case events don't fire
    setTimeout(() => {
      audio.removeEventListener('canplaythrough', onReady);
      audio.removeEventListener('loadeddata', onReady);
      resolve();
    }, 2000);
  });
};

export default function StoryContainer({ slides }: StoryContainerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [, forceUpdate] = useState(0);
  const [bgColor, setBgColor] = useState(() => slides[0]?.backgroundColor || DEFAULT_BG_COLOR);
  const [swipeLocked, setSwipeLocked] = useState(true); // Start locked until intro animation completes
  const [isAudioPlaying, setIsAudioPlaying] = useState(false); // Audio state (starts playing after CTA)
  const [showAudioToggle, setShowAudioToggle] = useState(false); // Show toggle after intro
  const [activeTrack, setActiveTrack] = useState<AudioTrack>('easyToFall');

  // Audio refs for all tracks
  const audioRefs = useRef<{ easyToFall: HTMLAudioElement | null; iPodTouch: HTMLAudioElement | null; blackpink: HTMLAudioElement | null }>({
    easyToFall: null,
    iPodTouch: null,
    blackpink: null,
  });
  const hasStartedAudioRef = useRef(false);
  const isCrossfadingRef = useRef(false);
  const tracksPrimedRef = useRef<Set<AudioTrack>>(new Set());

  // Swipe navigation refs and state
  const swipeContainerRef = useRef<HTMLDivElement>(null);
  const slidesContainerRef = useRef<HTMLDivElement>(null);
  const viewportHeightRef = useRef(0);
  const swipeStateRef = useRef({
    startY: 0,
    startTime: 0,
    currentY: 0,
    isDragging: false,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
  });

  const totalSlides = slides.length;
  const canGoNext = currentSlide < totalSlides - 1;
  const canGoPrev = currentSlide > 0;

  // Helper to get background color for a slide index
  const getSlideColor = useCallback((index: number): string => {
    if (index < 0 || index >= slides.length) return DEFAULT_BG_COLOR;
    return slides[index].backgroundColor || DEFAULT_BG_COLOR;
  }, [slides]);

  // Convert seconds to milliseconds for audio fade
  const AUDIO_FADE_DURATION = CONTAINER_ANIMATIONS['container-audio-fadeIn'].duration * 1000;

  // Helper to get the appropriate track for a slide
  const getTrackForSlide = useCallback((slideIndex: number): AudioTrack => {
    const iPodTouchTriggerIndex = slides.findIndex(s => s.id === IPOD_TOUCH_TRIGGER_SLIDE);

    // iPod Touch plays from trigger slide through to the end
    if (iPodTouchTriggerIndex !== -1 && slideIndex >= iPodTouchTriggerIndex) {
      return 'iPodTouch';
    }
    // Default to easyToFall
    return 'easyToFall';
  }, [slides]);

  // Fade audio volume with linear curve (more perceivable gradual change)
  const fadeAudio = useCallback((audio: HTMLAudioElement, targetVolume: number, duration: number, onComplete?: () => void) => {
    const startVolume = audio.volume;
    const startTime = Date.now();

    const fadeStep = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Linear fade for perceivable gradual volume change
      audio.volume = startVolume + (targetVolume - startVolume) * progress;

      if (progress < 1) {
        requestAnimationFrame(fadeStep);
      } else {
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(fadeStep);
  }, []);

  // Transition between two tracks with brief silence
  const transitionTrack = useCallback(async (fromTrack: AudioTrack, toTrack: AudioTrack) => {
    if (isCrossfadingRef.current || fromTrack === toTrack) return;

    const fromAudio = audioRefs.current[fromTrack];
    const toAudio = audioRefs.current[toTrack];

    if (!fromAudio || !toAudio) {
      console.log('Audio refs missing:', { fromAudio: !!fromAudio, toAudio: !!toAudio });
      return;
    }

    console.log(`Transitioning from ${fromTrack} to ${toTrack}`);
    isCrossfadingRef.current = true;

    // Wait for target audio to be ready before starting transition
    console.log(`Waiting for ${toTrack} to be ready, readyState: ${toAudio.readyState}`);
    await waitForAudioReady(toAudio);
    console.log(`${toTrack} is ready, readyState: ${toAudio.readyState}`);

    // Fade out the current track
    fadeAudio(fromAudio, 0, TRACK_FADE_DURATION, () => {
      fromAudio.pause();
      console.log(`Faded out ${fromTrack}, starting silence gap`);

      // Brief silence, then fade in the new track
      setTimeout(async () => {
        const config = AUDIO_CONFIG[toTrack];

        // Ensure audio is paused before setting currentTime
        toAudio.pause();
        toAudio.currentTime = config.startTime;

        // Wait a frame for currentTime to be applied
        await new Promise(resolve => setTimeout(resolve, 50));

        console.log(`Starting ${toTrack} - target: ${config.startTime}s, actual: ${toAudio.currentTime}s`);

        // Start at volume 0 and fade in
        toAudio.volume = 0;

        toAudio.play().then(() => {
          console.log(`${toTrack} playing at ${toAudio.currentTime}s, fading in`);
          // Fade in the new track
          fadeAudio(toAudio, 1, TRACK_FADE_DURATION, () => {
            console.log(`${toTrack} fade-in complete`);
          });
          isCrossfadingRef.current = false;
          setActiveTrack(toTrack);
          setIsAudioPlaying(true);
        }).catch((e) => {
          console.error('Track transition play failed:', e);
          isCrossfadingRef.current = false;
        });
      }, SILENCE_GAP);
    });
  }, [fadeAudio]);

  // Toggle audio playback
  const toggleAudio = useCallback(() => {
    const audio = audioRefs.current[activeTrack];
    if (!audio) return;

    if (isAudioPlaying) {
      // Pause the active track
      audio.pause();
      setIsAudioPlaying(false);
    } else {
      // Determine which track should play based on current slide
      const expectedTrack = getTrackForSlide(currentSlide);
      const targetAudio = audioRefs.current[expectedTrack];

      if (!targetAudio) return;

      // If we're on a different track than expected, switch to the correct one
      if (expectedTrack !== activeTrack) {
        const config = AUDIO_CONFIG[expectedTrack];
        targetAudio.currentTime = config.startTime;
        targetAudio.volume = 1;
        setActiveTrack(expectedTrack);
      }

      targetAudio.play().then(() => {
        setIsAudioPlaying(true);
      }).catch((e) => {
        console.log('Audio play failed:', e);
      });
    }
  }, [isAudioPlaying, activeTrack, currentSlide, getTrackForSlide]);

  // Start audio playback (called when user clicks CTA)
  // IMPORTANT: No async/await before play() calls - mobile Safari requires synchronous user gesture
  const startAudio = useCallback(() => {
    if (hasStartedAudioRef.current) return;

    // Show the audio toggle button
    setShowAudioToggle(true);

    const easyToFallAudio = audioRefs.current.easyToFall;
    const iPodTouchAudio = audioRefs.current.iPodTouch;
    const blackpinkAudio = audioRefs.current.blackpink;

    if (!easyToFallAudio) return;

    // Set up main track
    const config = AUDIO_CONFIG.easyToFall;
    easyToFallAudio.currentTime = config.startTime;
    easyToFallAudio.volume = 0;

    // Set up other tracks for priming
    if (iPodTouchAudio) {
      iPodTouchAudio.volume = 0;
      iPodTouchAudio.currentTime = 0; // Start from beginning for priming
    }
    if (blackpinkAudio) {
      blackpinkAudio.volume = 0;
      blackpinkAudio.currentTime = 0; // Start from beginning for priming
    }

    // CRITICAL: Call all play() synchronously within user gesture
    // Mobile Safari requires this to unlock all audio elements
    const mainPlayPromise = easyToFallAudio.play();
    const iPodTouchPlayPromise = iPodTouchAudio ? iPodTouchAudio.play() : Promise.resolve();
    const blackpinkPlayPromise = blackpinkAudio ? blackpinkAudio.play() : Promise.resolve();

    // Handle main track
    mainPlayPromise.then(() => {
      console.log('Main track started');
      hasStartedAudioRef.current = true;
      setIsAudioPlaying(true);
      setActiveTrack('easyToFall');
      fadeAudio(easyToFallAudio, 1, AUDIO_FADE_DURATION);
    }).catch((e) => {
      console.log('Main audio play failed:', e);
      setIsAudioPlaying(false);
    });

    // Handle iPod Touch priming
    if (iPodTouchAudio) {
      iPodTouchPlayPromise.then(() => {
        console.log('iPod Touch priming started');
        // Pause after a brief moment to complete priming
        setTimeout(() => {
          iPodTouchAudio.pause();
          iPodTouchAudio.currentTime = AUDIO_CONFIG.iPodTouch.startTime;
          tracksPrimedRef.current.add('iPodTouch');
          console.log('iPod Touch track primed successfully');
        }, 100);
      }).catch((e) => {
        console.log('iPod Touch prime failed:', e);
      });
    }

    // Handle blackpink priming
    if (blackpinkAudio) {
      blackpinkPlayPromise.then(() => {
        console.log('Blackpink priming started');
        // Pause after a brief moment to complete priming
        setTimeout(() => {
          blackpinkAudio.pause();
          blackpinkAudio.currentTime = AUDIO_CONFIG.blackpink.startTime;
          tracksPrimedRef.current.add('blackpink');
          console.log('Blackpink track primed successfully');
        }, 100);
      }).catch((e) => {
        console.log('Blackpink prime failed:', e);
      });
    }
  }, [fadeAudio]);

  // Initialize all audio elements on mount
  useEffect(() => {
    // Create all audio elements
    const easyToFallAudio = new Audio(AUDIO_CONFIG.easyToFall.src);
    const iPodTouchAudio = new Audio(AUDIO_CONFIG.iPodTouch.src);
    const blackpinkAudio = new Audio(AUDIO_CONFIG.blackpink.src);

    easyToFallAudio.volume = 0;
    iPodTouchAudio.volume = 0;
    blackpinkAudio.volume = 0;

    // Preload all tracks
    easyToFallAudio.preload = 'auto';
    iPodTouchAudio.preload = 'auto';
    blackpinkAudio.preload = 'auto';

    // Force load the audio files
    easyToFallAudio.load();
    iPodTouchAudio.load();
    blackpinkAudio.load();

    audioRefs.current.easyToFall = easyToFallAudio;
    audioRefs.current.iPodTouch = iPodTouchAudio;
    audioRefs.current.blackpink = blackpinkAudio;

    // Handle looping for all tracks
    easyToFallAudio.addEventListener('ended', () => {
      easyToFallAudio.currentTime = AUDIO_CONFIG.easyToFall.startTime;
      easyToFallAudio.play();
    });

    iPodTouchAudio.addEventListener('ended', () => {
      iPodTouchAudio.currentTime = AUDIO_CONFIG.iPodTouch.startTime;
      iPodTouchAudio.play();
    });

    blackpinkAudio.addEventListener('ended', () => {
      blackpinkAudio.currentTime = AUDIO_CONFIG.blackpink.startTime;
      blackpinkAudio.play();
    });

    return () => {
      easyToFallAudio.pause();
      iPodTouchAudio.pause();
      blackpinkAudio.pause();
      audioRefs.current.easyToFall = null;
      audioRefs.current.iPodTouch = null;
      audioRefs.current.blackpink = null;
    };
  }, []);

  // Handle track changes when slide changes
  useEffect(() => {
    if (!hasStartedAudioRef.current || !isAudioPlaying) return;

    const expectedTrack = getTrackForSlide(currentSlide);

    if (expectedTrack !== activeTrack && !isCrossfadingRef.current) {
      transitionTrack(activeTrack, expectedTrack);
    }
  }, [currentSlide, activeTrack, isAudioPlaying, getTrackForSlide, transitionTrack]);

  // Initialize and update viewport height (with iOS Safari fix)
  useEffect(() => {
    const updateHeight = () => {
      // Use visualViewport for more accurate height on iOS Safari
      const vh = window.visualViewport?.height ?? window.innerHeight;
      viewportHeightRef.current = vh;

      // Also set CSS custom property for dvh fallback
      document.documentElement.style.setProperty('--vh', `${vh * 0.01}px`);

      forceUpdate(n => n + 1);
    };

    updateHeight();

    // Listen to both resize and visualViewport changes
    window.addEventListener('resize', updateHeight);
    window.visualViewport?.addEventListener('resize', updateHeight);

    return () => {
      window.removeEventListener('resize', updateHeight);
      window.visualViewport?.removeEventListener('resize', updateHeight);
    };
  }, []);

  // Get current viewport height (safe for SSR)
  const getViewportHeight = () => {
    if (typeof window === 'undefined') return 0;
    return viewportHeightRef.current || window.innerHeight;
  };

  // Navigation constants
  const VELOCITY_THRESHOLD = 0.5; // pixels per ms
  const POSITION_THRESHOLD = 0.35; // 35% of screen height

  // Animation constants
  const BASE_DURATION = 0.6; // Base animation duration in seconds
  const MIN_DURATION = 0.25; // Minimum duration for fast swipes
  const MAX_DURATION = 0.7; // Maximum duration for slow swipes

  // Track if we're in a programmatic animation (to prevent race conditions)
  const isAnimatingRef = useRef(false);

  // Wheel/trackpad navigation constants and state
  const WHEEL_THRESHOLD = 50; // pixels of accumulated scroll to trigger slide change
  const WHEEL_COOLDOWN = 900; // ms cooldown after slide change (longer to outlast momentum scrolling)
  const WHEEL_RESET_DELAY = 150; // ms of no scrolling to reset accumulated delta

  const wheelStateRef = useRef({
    accumulatedDelta: 0,
    lastWheelTime: 0,
    cooldownActive: false,
  });

  // Navigate to next slide
  const goToNextSlide = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide((prev) => prev + 1);
    }
  }, [currentSlide, totalSlides]);

  // Navigate to previous slide
  const goToPrevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    }
  }, [currentSlide]);

  // Handle replay - reset to first slide
  const handleReplay = useCallback(() => {
    setCurrentSlide(0);
    // Reset position to top
    if (slidesContainerRef.current) {
      gsap.set(slidesContainerRef.current, { y: 0 });
    }
  }, []);

  // Animate to a specific offset with smooth deceleration
  const animateToOffset = useCallback((targetOffset: number, duration: number = BASE_DURATION) => {
    if (slidesContainerRef.current) {
      isAnimatingRef.current = true;
      gsap.to(slidesContainerRef.current, {
        y: targetOffset,
        duration,
        ease: 'power2.out', // Smooth deceleration, no bounce
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      });
    }
  }, []);

  // Vertical swipe navigation handlers (carousel-style)
  const handleSwipeTouchStart = useCallback((e: TouchEvent) => {
    // Don't allow swiping if locked
    if (swipeLocked) return;

    const touch = e.touches[0];
    const now = Date.now();

    // Kill any ongoing animation
    if (slidesContainerRef.current) {
      gsap.killTweensOf(slidesContainerRef.current);
    }

    swipeStateRef.current = {
      startY: touch.clientY,
      startTime: now,
      currentY: 0,
      isDragging: true,
      lastY: touch.clientY,
      lastTime: now,
      velocity: 0,
    };
  }, [swipeLocked]);

  const handleSwipeTouchMove = useCallback((e: TouchEvent) => {
    if (!swipeStateRef.current.isDragging) return;

    const touch = e.touches[0];
    const now = Date.now();
    const deltaY = touch.clientY - swipeStateRef.current.startY;

    // Prevent default scrolling
    e.preventDefault();

    // Calculate velocity
    const timeDelta = now - swipeStateRef.current.lastTime;
    if (timeDelta > 0) {
      const yDelta = touch.clientY - swipeStateRef.current.lastY;
      swipeStateRef.current.velocity = yDelta / timeDelta;
    }

    swipeStateRef.current.currentY = deltaY;
    swipeStateRef.current.lastY = touch.clientY;
    swipeStateRef.current.lastTime = now;

    // Apply resistance at boundaries
    let adjustedDelta = deltaY;
    if (!canGoPrev && deltaY > 0) {
      // At first slide, pulling down - apply resistance
      adjustedDelta = deltaY * 0.3;
    } else if (!canGoNext && deltaY < 0) {
      // At last slide, pulling up - apply resistance
      adjustedDelta = deltaY * 0.3;
    }

    // Move slides container to follow finger
    if (slidesContainerRef.current) {
      const baseOffset = -currentSlide * getViewportHeight();
      gsap.set(slidesContainerRef.current, { y: baseOffset + adjustedDelta });
    }

    // Calculate and apply interpolated background color
    const screenHeight = getViewportHeight();
    const progress = Math.abs(deltaY) / screenHeight;
    const currentColor = getSlideColor(currentSlide);

    if (deltaY < 0 && canGoNext) {
      // Swiping up - transitioning to next slide
      const nextColor = getSlideColor(currentSlide + 1);
      setBgColor(lerpColor(currentColor, nextColor, progress));
    } else if (deltaY > 0 && canGoPrev) {
      // Swiping down - transitioning to previous slide
      const prevColor = getSlideColor(currentSlide - 1);
      setBgColor(lerpColor(currentColor, prevColor, progress));
    }
  }, [currentSlide, canGoNext, canGoPrev, getSlideColor]);

  const handleSwipeTouchEnd = useCallback(() => {
    if (!swipeStateRef.current.isDragging) return;

    const { currentY, velocity } = swipeStateRef.current;
    swipeStateRef.current.isDragging = false;

    const screenHeight = getViewportHeight();
    const displacement = Math.abs(currentY);
    const displacementRatio = displacement / screenHeight;

    // Determine if we should advance based on velocity or position
    const isSwipeUp = currentY < 0;
    const isSwipeDown = currentY > 0;
    const isFastSwipe = Math.abs(velocity) > VELOCITY_THRESHOLD;
    const isPastThreshold = displacementRatio > POSITION_THRESHOLD;

    let targetSlide = currentSlide;

    if (isSwipeUp && (isFastSwipe || isPastThreshold) && canGoNext) {
      targetSlide = currentSlide + 1;
    } else if (isSwipeDown && (isFastSwipe || isPastThreshold) && canGoPrev) {
      targetSlide = currentSlide - 1;
    }

    // Calculate iOS-like velocity-based duration
    // Faster swipe = shorter duration, slower swipe = longer duration
    const absVelocity = Math.abs(velocity);
    let duration: number;

    if (absVelocity > 1.5) {
      // Very fast swipe - quick snap
      duration = MIN_DURATION;
    } else if (absVelocity > VELOCITY_THRESHOLD) {
      // Fast swipe - interpolate between min and base
      const t = (absVelocity - VELOCITY_THRESHOLD) / (1.5 - VELOCITY_THRESHOLD);
      duration = BASE_DURATION - t * (BASE_DURATION - MIN_DURATION);
    } else {
      // Slow swipe or position-based - use remaining distance to calculate
      const remainingDistance = targetSlide !== currentSlide
        ? screenHeight - displacement
        : displacement; // Snapping back
      const distanceRatio = remainingDistance / screenHeight;
      duration = BASE_DURATION * (0.5 + distanceRatio * 0.5);
      duration = Math.min(duration, MAX_DURATION);
    }

    // Animate to target position
    const targetOffset = -targetSlide * screenHeight;
    animateToOffset(targetOffset, duration);

    // Set final background color for target slide
    setBgColor(getSlideColor(targetSlide));

    // Update current slide after animation starts
    if (targetSlide !== currentSlide) {
      setCurrentSlide(targetSlide);
    }
  }, [currentSlide, canGoNext, canGoPrev, animateToOffset, getSlideColor]);

  // Attach swipe event listeners
  useEffect(() => {
    const container = swipeContainerRef.current;
    if (!container) return;

    container.addEventListener('touchstart', handleSwipeTouchStart, { passive: true });
    container.addEventListener('touchmove', handleSwipeTouchMove, { passive: false });
    container.addEventListener('touchend', handleSwipeTouchEnd, { passive: true });
    container.addEventListener('touchcancel', handleSwipeTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleSwipeTouchStart);
      container.removeEventListener('touchmove', handleSwipeTouchMove);
      container.removeEventListener('touchend', handleSwipeTouchEnd);
      container.removeEventListener('touchcancel', handleSwipeTouchEnd);
    };
  }, [handleSwipeTouchStart, handleSwipeTouchMove, handleSwipeTouchEnd]);

  // Wheel/trackpad navigation handler
  const handleWheel = useCallback((e: WheelEvent) => {
    if (swipeLocked) return;

    e.preventDefault(); // Prevent default scroll

    const state = wheelStateRef.current;
    const now = Date.now();

    // If in cooldown, ignore
    if (state.cooldownActive) return;

    // Reset accumulated delta if enough time has passed since last scroll
    if (now - state.lastWheelTime > WHEEL_RESET_DELAY) {
      state.accumulatedDelta = 0;
    }

    state.lastWheelTime = now;
    state.accumulatedDelta += e.deltaY;

    // Check if we've scrolled enough to trigger a slide change
    if (Math.abs(state.accumulatedDelta) > WHEEL_THRESHOLD) {
      const direction = state.accumulatedDelta > 0 ? 1 : -1; // positive = scroll down = next slide

      if (direction > 0 && canGoNext) {
        const targetOffset = -(currentSlide + 1) * getViewportHeight();
        animateToOffset(targetOffset);
        setBgColor(getSlideColor(currentSlide + 1));
        setCurrentSlide(prev => prev + 1);
      } else if (direction < 0 && canGoPrev) {
        const targetOffset = -(currentSlide - 1) * getViewportHeight();
        animateToOffset(targetOffset);
        setBgColor(getSlideColor(currentSlide - 1));
        setCurrentSlide(prev => prev - 1);
      }

      // Reset and start cooldown
      state.accumulatedDelta = 0;
      state.cooldownActive = true;
      setTimeout(() => {
        state.cooldownActive = false;
      }, WHEEL_COOLDOWN);
    }
  }, [swipeLocked, canGoNext, canGoPrev, currentSlide, animateToOffset, getSlideColor]);

  // Attach wheel event listener
  useEffect(() => {
    const container = swipeContainerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [handleWheel]);

  // Sync container position and background color when currentSlide changes
  useEffect(() => {
    // Only force-sync position if we're not already animating or dragging
    // This prevents the race condition where gsap.set() overrides an ongoing animation
    if (slidesContainerRef.current && !swipeStateRef.current.isDragging && !isAnimatingRef.current) {
      const targetOffset = -currentSlide * getViewportHeight();
      gsap.set(slidesContainerRef.current, { y: targetOffset });
    }
    // Always sync background color to current slide
    setBgColor(getSlideColor(currentSlide));
  }, [currentSlide, getSlideColor]);

  // Keyboard navigation (desktop only)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't allow keyboard navigation if locked
      if (swipeLocked) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (canGoNext) {
          const targetOffset = -(currentSlide + 1) * getViewportHeight();
          animateToOffset(targetOffset);
          setBgColor(getSlideColor(currentSlide + 1));
          setCurrentSlide(prev => prev + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        if (canGoPrev) {
          const targetOffset = -(currentSlide - 1) * getViewportHeight();
          animateToOffset(targetOffset);
          setBgColor(getSlideColor(currentSlide - 1));
          setCurrentSlide(prev => prev - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide, canGoNext, canGoPrev, swipeLocked, animateToOffset, getSlideColor]);

  const vh = getViewportHeight();

  // Don't render until we have viewport height
  if (vh === 0) {
    return <div className="w-full h-full bg-black" />;
  }

  return (
    <div
      ref={swipeContainerRef}
      className="relative w-full h-full overflow-hidden select-none"
      style={{ touchAction: 'none' }}
    >
      {/* Audio toggle button - top right corner */}
      <AudioToggle
        isPlaying={isAudioPlaying}
        onToggle={toggleAudio}
        visible={showAudioToggle}
      />

      {/* Interpolated background layer */}
      <div
        className="absolute inset-0 transition-none"
        style={{ backgroundColor: bgColor, zIndex: 0 }}
      />

      {/* Slides container - all slides stacked vertically */}
      <div
        ref={slidesContainerRef}
        className="absolute w-full"
        style={{ height: totalSlides * vh, zIndex: 1 }}
      >
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          const isIntroSlide = slide.id === 'intro';
          const isFinaleSlide = slide.id === 'finale';

          // Clone component to inject props
          const slideComponent = React.cloneElement(
            slide.component as React.ReactElement<{
              isActive?: boolean;
              onStartExperience?: () => void;
              onAnimationComplete?: () => void;
              onReplay?: () => void;
            }>,
            {
              isActive,
              // Only pass these callbacks to the intro slide
              ...(isIntroSlide && {
                onStartExperience: startAudio,
                onAnimationComplete: () => setSwipeLocked(false),
              }),
              // Pass onReplay to the finale slide
              ...(isFinaleSlide && {
                onReplay: handleReplay,
              }),
            }
          );

          return (
            <div
              key={slide.id}
              className="w-full overflow-hidden"
              style={{
                height: vh,
                position: 'absolute',
                top: index * vh,
                left: 0,
                right: 0,
              }}
            >
              {slideComponent}
            </div>
          );
        })}
      </div>
    </div>
  );
}
