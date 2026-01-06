'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import EndScreen from './EndScreen';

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

export default function StoryContainer({ slides }: StoryContainerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showEnd, setShowEnd] = useState(false);
  const [, forceUpdate] = useState(0);
  const [bgColor, setBgColor] = useState(() => slides[0]?.backgroundColor || DEFAULT_BG_COLOR);
  const [swipeLocked, setSwipeLocked] = useState(true); // Start locked until intro animation completes
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasStartedAudioRef = useRef(false);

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

  const AUDIO_START_TIME = 35;
  const AUDIO_FADE_DURATION = 4000; // 4 seconds fade-in for gradual volume

  // Fade in audio volume with easing
  const fadeInAudio = useCallback((audio: HTMLAudioElement) => {
    audio.volume = 0;
    const startTime = Date.now();

    const fadeStep = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / AUDIO_FADE_DURATION, 1);
      // Ease-out cubic for smoother, more gradual fade
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      audio.volume = easedProgress;

      if (progress < 1) {
        requestAnimationFrame(fadeStep);
      }
    };

    requestAnimationFrame(fadeStep);
  }, []);

  // Start audio playback (called on first interaction if autoplay blocked)
  const startAudio = useCallback(() => {
    if (hasStartedAudioRef.current || !audioRef.current) return;

    const audio = audioRef.current;
    audio.currentTime = AUDIO_START_TIME;
    audio.volume = 0;
    audio.play().then(() => {
      hasStartedAudioRef.current = true;
      fadeInAudio(audio);
    }).catch((e) => {
      console.log('Audio play failed:', e);
    });
  }, [fadeInAudio]);

  // Initialize audio on mount
  useEffect(() => {
    // Create audio element
    const audio = new Audio('/EASY TO FALL.mp3');
    audio.volume = 0; // Start silent for fade-in
    audioRef.current = audio;

    // Handle looping - restart at 35 seconds with fade-in
    audio.addEventListener('ended', () => {
      audio.currentTime = AUDIO_START_TIME;
      audio.volume = 0;
      audio.play();
      fadeInAudio(audio);
    });

    // Try to autoplay at 35 seconds
    const attemptPlay = async () => {
      try {
        audio.currentTime = AUDIO_START_TIME;
        audio.volume = 0;
        await audio.play();
        hasStartedAudioRef.current = true;
        fadeInAudio(audio);
        console.log('Audio autoplay succeeded');
      } catch (e) {
        console.log('Audio autoplay blocked, waiting for interaction:', e);
      }
    };

    // Wait for audio to be ready, then try to play
    if (audio.readyState >= 1) {
      attemptPlay();
    } else {
      audio.addEventListener('canplay', attemptPlay, { once: true });
    }

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [fadeInAudio]);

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

  // Navigate to next slide
  const goToNextSlide = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      setShowEnd(true);
    }
  }, [currentSlide, totalSlides]);

  // Navigate to previous slide
  const goToPrevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    }
  }, [currentSlide]);

  // Handle replay
  const handleReplay = useCallback(() => {
    setShowEnd(false);
    setCurrentSlide(0);
  }, []);

  // Animate to a specific offset with snap
  const animateToOffset = useCallback((targetOffset: number, duration: number = 0.5) => {
    if (slidesContainerRef.current) {
      gsap.to(slidesContainerRef.current, {
        y: targetOffset,
        duration,
        ease: 'back.out(1.02)',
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
    } else if (isSwipeUp && !canGoNext && isPastThreshold) {
      // At last slide, swiping up past threshold - show end
      setShowEnd(true);
      return;
    }

    // Animate to target position
    const targetOffset = -targetSlide * screenHeight;
    animateToOffset(targetOffset);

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

  // Sync container position and background color when currentSlide changes
  useEffect(() => {
    if (slidesContainerRef.current && !swipeStateRef.current.isDragging) {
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

      if (showEnd) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (canGoNext) {
          const targetOffset = -(currentSlide + 1) * getViewportHeight();
          animateToOffset(targetOffset);
          setBgColor(getSlideColor(currentSlide + 1));
          setCurrentSlide(prev => prev + 1);
        } else {
          setShowEnd(true);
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
  }, [currentSlide, canGoNext, canGoPrev, showEnd, swipeLocked, animateToOffset, getSlideColor]);

  if (showEnd) {
    return <EndScreen onReplay={handleReplay} />;
  }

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

          // Clone component to inject props
          const slideComponent = React.cloneElement(
            slide.component as React.ReactElement<{
              isActive?: boolean;
              onStartExperience?: () => void;
              onAnimationComplete?: () => void;
            }>,
            {
              isActive,
              // Only pass these callbacks to the intro slide
              ...(isIntroSlide && {
                onStartExperience: startAudio,
                onAnimationComplete: () => setSwipeLocked(false),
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
