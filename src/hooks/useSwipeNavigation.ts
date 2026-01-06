'use client';

import { useRef, useCallback, useEffect } from 'react';
import gsap from 'gsap';

interface UseSwipeNavigationOptions {
  onNext?: () => void;
  onPrev?: () => void;
  canGoNext?: boolean;
  canGoPrev?: boolean;
  threshold?: number; // Minimum distance to trigger navigation (default: 80px)
  maxBlur?: number; // Maximum blur in pixels (default: 8px)
  enabled?: boolean;
}

interface SwipeState {
  startX: number;
  startY: number;
  currentX: number;
  isDragging: boolean;
  direction: 'horizontal' | 'vertical' | null;
  locked: boolean;
}

export function useSwipeNavigation({
  onNext,
  onPrev,
  canGoNext = true,
  canGoPrev = true,
  threshold = 80,
  maxBlur = 8,
  enabled = true,
}: UseSwipeNavigationOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<SwipeState>({
    startX: 0,
    startY: 0,
    currentX: 0,
    isDragging: false,
    direction: null,
    locked: false,
  });

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled) return;

    const touch = e.touches[0];
    stateRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: 0,
      isDragging: true,
      direction: null,
      locked: false,
    };
  }, [enabled]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!enabled || !stateRef.current.isDragging) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - stateRef.current.startX;
    const deltaY = touch.clientY - stateRef.current.startY;

    // Determine direction on first significant movement
    if (!stateRef.current.locked) {
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // Need at least 10px movement to determine direction
      if (absX > 10 || absY > 10) {
        stateRef.current.direction = absX > absY ? 'horizontal' : 'vertical';
        stateRef.current.locked = true;
      }
    }

    // Only handle horizontal swipes
    if (stateRef.current.direction !== 'horizontal') return;

    // Prevent vertical scrolling when swiping horizontally
    e.preventDefault();

    // Apply resistance at edges
    let adjustedDelta = deltaX;
    if ((deltaX > 0 && !canGoPrev) || (deltaX < 0 && !canGoNext)) {
      // Apply rubber band effect at edges (30% of actual movement)
      adjustedDelta = deltaX * 0.3;
    }

    stateRef.current.currentX = adjustedDelta;

    // Apply transform and blur to content
    if (contentRef.current) {
      const progress = Math.min(Math.abs(adjustedDelta) / threshold, 1);
      const blur = progress * maxBlur * 0.5; // Partial blur during drag

      gsap.set(contentRef.current, {
        x: adjustedDelta,
        filter: `blur(${blur}px)`,
      });
    }
  }, [enabled, canGoNext, canGoPrev, threshold, maxBlur]);

  const handleTouchEnd = useCallback(() => {
    if (!enabled || !stateRef.current.isDragging) return;

    const { currentX, direction } = stateRef.current;
    stateRef.current.isDragging = false;

    // Only process horizontal swipes
    if (direction !== 'horizontal') return;

    const shouldNavigate = Math.abs(currentX) > threshold;
    const isSwipeLeft = currentX < 0;
    const isSwipeRight = currentX > 0;

    if (shouldNavigate) {
      if (isSwipeLeft && canGoNext && onNext) {
        // Animate out to the left with blur, then call onNext
        if (contentRef.current) {
          const screenWidth = window.innerWidth;
          gsap.to(contentRef.current, {
            x: -screenWidth,
            filter: `blur(${maxBlur}px)`,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => {
              onNext();
              // Reset position for next slide
              if (contentRef.current) {
                gsap.set(contentRef.current, { x: 0, filter: 'blur(0px)' });
              }
            },
          });
        } else {
          onNext();
        }
      } else if (isSwipeRight && canGoPrev && onPrev) {
        // Animate out to the right with blur, then call onPrev
        if (contentRef.current) {
          const screenWidth = window.innerWidth;
          gsap.to(contentRef.current, {
            x: screenWidth,
            filter: `blur(${maxBlur}px)`,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => {
              onPrev();
              // Reset position for next slide
              if (contentRef.current) {
                gsap.set(contentRef.current, { x: 0, filter: 'blur(0px)' });
              }
            },
          });
        } else {
          onPrev();
        }
      } else {
        // Can't navigate in this direction, snap back
        snapBack();
      }
    } else {
      // Didn't meet threshold, snap back
      snapBack();
    }
  }, [enabled, threshold, canGoNext, canGoPrev, onNext, onPrev, maxBlur]);

  const snapBack = useCallback(() => {
    if (contentRef.current) {
      gsap.to(contentRef.current, {
        x: 0,
        filter: 'blur(0px)',
        duration: 0.3,
        ease: 'power2.out',
      });
    }
  }, []);

  // Attach event listeners
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled) return;

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [enabled, handleTouchStart, handleTouchMove, handleTouchEnd]);

  return {
    containerRef,
    contentRef,
  };
}
