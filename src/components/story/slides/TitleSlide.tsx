'use client';

import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';

// Register GSAP plugins
gsap.registerPlugin(TextPlugin);

// Toggle for easy reverting between GSAP and CSS animations
const USE_GSAP_ANIMATIONS = true;

interface TitleSlideProps {
  title: string;
  subtitle?: string;
  year?: string;
  backgroundClass?: string;
  isActive?: boolean;
}

export default function TitleSlide({
  title,
  subtitle,
  year = '2025',
  backgroundClass = 'bg-intro',
  isActive = false,
}: TitleSlideProps) {
  const [animate, setAnimate] = useState(false);

  // Refs for GSAP animations
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const yearRef = useRef<HTMLSpanElement>(null);
  const typewriterYearRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (isActive) {
      if (USE_GSAP_ANIMATIONS) {
        // Kill any existing timeline
        if (timelineRef.current) {
          timelineRef.current.kill();
        }

        // Reset elements to initial state
        gsap.set(titleRef.current, { opacity: 0, y: 40, scale: 1.05 });
        if (subtitleRef.current) {
          gsap.set(subtitleRef.current, { opacity: 0, y: 30 });
        }
        gsap.set(yearRef.current, { opacity: 0, letterSpacing: '0.1em' });
        // Reset typewriter year
        if (typewriterYearRef.current) {
          typewriterYearRef.current.textContent = '';
          gsap.set(typewriterYearRef.current, { opacity: 1 });
        }
        if (cursorRef.current) {
          gsap.set(cursorRef.current, { opacity: 1 });
        }

        // Create animation timeline
        const tl = gsap.timeline({ delay: 0.1 });
        timelineRef.current = tl;

        // Title fades up with scale
        tl.to(titleRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: 'back.out(1.2)',
        }, 0.3)

        // Step 3: Subtitle fades up (overlaps title)
        if (subtitleRef.current) {
          tl.to(subtitleRef.current, {
            opacity: 0.8,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
          }, 0.5);
        }

        // Step 4: Year fades in with letter-spacing expansion
        tl.to(yearRef.current, {
          opacity: 0.6,
          letterSpacing: '0.25em',
          duration: 0.4,
          ease: 'power2.out',
        }, 0.7);

        // Step 5: Typewriter effect for centered year
        if (typewriterYearRef.current) {
          tl.to(typewriterYearRef.current, {
            text: { value: year, delimiter: '' },
            duration: 0.8,
            ease: 'none',
          }, 1.0);
        }

        // Step 6: Blinking cursor, then fade out
        if (cursorRef.current) {
          tl.to(cursorRef.current, {
            opacity: 0,
            duration: 0.4,
            ease: 'power2.inOut',
            repeat: 3,
            yoyo: true,
          }, 1.0);
          tl.to(cursorRef.current, {
            opacity: 0,
            duration: 0.3,
          }, 2.4);
        }

      } else {
        // Fallback to CSS animations
        setAnimate(false);
        const timer = setTimeout(() => setAnimate(true), 50);
        return () => clearTimeout(timer);
      }
    }

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [isActive]);

  // Determine CSS classes based on animation mode
  const useGsap = USE_GSAP_ANIMATIONS;

  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center ds-page-padding font-sans ${backgroundClass}`}>
      {/* Content */}
      <div className="relative z-10 text-center">
        <h1
          ref={titleRef}
          className={`ds-stat ds-text-primary mb-2 ${useGsap ? '' : `opacity-0 ${animate ? 'animate-fade-in-up' : ''}`}`}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            ref={subtitleRef}
            className={`ds-body ds-text-secondary mb-4 ${useGsap ? '' : `opacity-0 ${animate ? 'animate-fade-in-up stagger-2' : ''}`}`}
          >
            {subtitle}
          </p>
        )}
        <span
          ref={yearRef}
          className={`ds-caption ds-text-tertiary tracking-widest uppercase ${useGsap ? '' : `opacity-0 ${animate ? 'animate-fade-in-up stagger-3' : ''}`}`}
        >
          {year}
        </span>

        {/* Typewriter year - centered and prominent */}
        {useGsap && (
          <div className="mt-8 flex items-center justify-center">
            <div
              ref={typewriterYearRef}
              className="ds-stat ds-text-primary font-mono tracking-wider"
            />
            <span
              ref={cursorRef}
              className="ds-stat ds-text-primary font-mono ml-1"
            >
              |
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
