'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import Starburst from '../Starburst';
import {
  INTRO_ANIMATIONS,
  DURATION,
  EASING,
} from '@/config/animations';

interface IntroSlideProps {
  isActive?: boolean;
  onStartExperience?: () => void;
  onAnimationComplete?: () => void;
}

// Sparse starburst positions across the page
// x, y are percentages, delay in ms, size in pixels (15-20px range)
const STARBURST_POSITIONS = [
  { x: 12, y: 8, delay: 0, size: 17 },
  { x: 85, y: 15, delay: 400, size: 19 },
  { x: 25, y: 35, delay: 800, size: 15 },
  { x: 70, y: 28, delay: 200, size: 18 },
  { x: 8, y: 55, delay: 1000, size: 20 },
  { x: 92, y: 50, delay: 600, size: 16 },
  { x: 45, y: 70, delay: 300, size: 19 },
  { x: 18, y: 85, delay: 900, size: 17 },
  { x: 78, y: 80, delay: 500, size: 15 },
  { x: 55, y: 20, delay: 700, size: 20 },
  { x: 35, y: 90, delay: 1100, size: 16 },
  { x: 88, y: 88, delay: 150, size: 18 },
];

// Homies stop-motion: offsets for each copy (horizontal only, trailing to the right)
const HOMIES_OFFSETS = [
  { x: 0, y: 0 },      // First copy (base - leftmost)
  { x: 12, y: 0 },     // Second copy (offset right)
  { x: 24, y: 0 },     // Third copy (more right - front)
];

// Get tilt angles from config
const TILT_ANGLES = INTRO_ANIMATIONS['intro-heads-tilt'].angles;

// 8-bit pixel corner clip path
const PIXEL_CORNERS = `polygon(
  0 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0,
  calc(100% - 8px) 0, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px,
  100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%,
  8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0 calc(100% - 8px)
)`;

export default function IntroSlide({ isActive, onStartExperience, onAnimationComplete }: IntroSlideProps) {
  const [hasStarted, setHasStarted] = useState(false);
  const [homiesFrame, setHomiesFrame] = useState(1); // 1, 2, or 3 copies visible
  const [headTiltIndex, setHeadTiltIndex] = useState(0);
  const [animationsActive, setAnimationsActive] = useState(false);

  const pjMarcoRef = useRef<HTMLDivElement>(null);
  const wrappedRef = useRef<HTMLDivElement>(null);
  const yearImageRef = useRef<HTMLDivElement>(null);
  const pjHeadRef = useRef<HTMLDivElement>(null);
  const marcoHeadRef = useRef<HTMLDivElement>(null);
  const homiesRef = useRef<HTMLDivElement>(null);
  const isFirstPlayRef = useRef(true); // Track if this is the first time playing

  // Handle CTA button tap
  const handleStart = () => {
    setHasStarted(true);
    onStartExperience?.();

    // Start the animation sequence
    runEntryAnimations();
  };

  // Entry animation sequence
  const runEntryAnimations = () => {
    const homiesAnim = INTRO_ANIMATIONS['intro-homies-slideIn'];
    const pjHeadAnim = INTRO_ANIMATIONS['intro-pjHead-slideIn'];
    const marcoHeadAnim = INTRO_ANIMATIONS['intro-marcoHead-slideIn'];
    const pjMarcoTextAnim = INTRO_ANIMATIONS['intro-pjmarcoText-slideIn'];
    const wrappedTextAnim = INTRO_ANIMATIONS['intro-wrappedText-slideIn'];
    const yearImageAnim = INTRO_ANIMATIONS['intro-yearImage-slideIn'];
    const wiggle = INTRO_ANIMATIONS['intro-landing-wiggle'];

    // 1. Homies (main PJ+Marco image) slides in from left
    gsap.fromTo(
      homiesRef.current,
      homiesAnim.from,
      {
        ...homiesAnim.to,
        duration: homiesAnim.duration,
        ease: homiesAnim.ease,
        onComplete: () => {
          // Start tilt animations after homies lands
          setAnimationsActive(true);
        },
      }
    );

    // 2. Floating heads slide in (staggered)
    gsap.fromTo(
      pjHeadRef.current,
      pjHeadAnim.from,
      {
        ...pjHeadAnim.to,
        duration: pjHeadAnim.duration,
        ease: pjHeadAnim.ease,
        delay: pjHeadAnim.delay,
      }
    );

    gsap.fromTo(
      marcoHeadRef.current,
      marcoHeadAnim.from,
      {
        ...marcoHeadAnim.to,
        duration: marcoHeadAnim.duration,
        ease: marcoHeadAnim.ease,
        delay: marcoHeadAnim.delay,
      }
    );

    // 3. Text animations (after images land) - PJ+Marco from left
    gsap.fromTo(
      pjMarcoRef.current,
      pjMarcoTextAnim.from,
      {
        ...pjMarcoTextAnim.to,
        duration: pjMarcoTextAnim.duration,
        ease: pjMarcoTextAnim.ease,
        delay: pjMarcoTextAnim.delay,
        onComplete: () => {
          wiggle.sequence.forEach((rotation, i) => {
            setTimeout(() => gsap.set(pjMarcoRef.current, { rotation }), i * wiggle.frameDelay);
          });
        },
      }
    );

    // Wrapped from right
    gsap.fromTo(
      wrappedRef.current,
      wrappedTextAnim.from,
      {
        ...wrappedTextAnim.to,
        duration: wrappedTextAnim.duration,
        ease: wrappedTextAnim.ease,
        delay: wrappedTextAnim.delay,
        onComplete: () => {
          const wrappedWiggle = [1.5, -1, 0.5, 0]; // Subtle wiggle
          wrappedWiggle.forEach((rotation, i) => {
            setTimeout(() => gsap.set(wrappedRef.current, { rotation }), i * wiggle.frameDelay);
          });
        },
      }
    );

    // 2025 from bottom
    gsap.fromTo(
      yearImageRef.current,
      yearImageAnim.from,
      {
        ...yearImageAnim.to,
        duration: yearImageAnim.duration,
        ease: yearImageAnim.ease,
        delay: yearImageAnim.delay,
        onComplete: () => {
          const yearWiggle = [-1.5, 1, -0.5, 0]; // Subtle wiggle
          yearWiggle.forEach((rotation, i) => {
            setTimeout(() => {
              gsap.set(yearImageRef.current, { rotation });
              // All animations complete - enable swiping
              if (i === yearWiggle.length - 1) {
                onAnimationComplete?.();
              }
            }, i * wiggle.frameDelay);
          });
        },
      }
    );
  };

  // Homies stop-motion animation (only after started)
  useEffect(() => {
    if (!isActive || !animationsActive) return;

    const { frames, interval: intervalMs } = INTRO_ANIMATIONS['intro-homies-stopMotion'];
    const interval = setInterval(() => {
      setHomiesFrame((prev) => (prev >= frames ? 1 : prev + 1));
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isActive, animationsActive]);

  // Floating heads stop-motion tilt animation (only after started)
  useEffect(() => {
    if (!isActive || !animationsActive) return;

    const { interval: intervalMs } = INTRO_ANIMATIONS['intro-heads-tilt'];
    const interval = setInterval(() => {
      setHeadTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isActive, animationsActive]);

  // Reset animations when leaving the slide (but keep hasStarted true)
  useEffect(() => {
    if (!isActive) {
      // Reset animation state but NOT hasStarted (button stays hidden)
      setAnimationsActive(false);
      setHomiesFrame(1);
      setHeadTiltIndex(0);

      // Get animation configs for initial positions
      const homiesAnim = INTRO_ANIMATIONS['intro-homies-slideIn'];
      const pjHeadAnim = INTRO_ANIMATIONS['intro-pjHead-slideIn'];
      const marcoHeadAnim = INTRO_ANIMATIONS['intro-marcoHead-slideIn'];
      const pjMarcoTextAnim = INTRO_ANIMATIONS['intro-pjmarcoText-slideIn'];
      const wrappedTextAnim = INTRO_ANIMATIONS['intro-wrappedText-slideIn'];
      const yearImageAnim = INTRO_ANIMATIONS['intro-yearImage-slideIn'];

      // Reset all elements to their initial off-screen positions
      if (homiesRef.current) {
        gsap.set(homiesRef.current, { ...homiesAnim.from, rotation: 0 });
      }
      if (pjHeadRef.current) {
        gsap.set(pjHeadRef.current, { ...pjHeadAnim.from, rotation: 0 });
      }
      if (marcoHeadRef.current) {
        gsap.set(marcoHeadRef.current, { ...marcoHeadAnim.from, rotation: 0 });
      }
      if (pjMarcoRef.current) {
        gsap.set(pjMarcoRef.current, { ...pjMarcoTextAnim.from, rotation: 0 });
      }
      if (wrappedRef.current) {
        gsap.set(wrappedRef.current, { ...wrappedTextAnim.from, rotation: 0 });
      }
      if (yearImageRef.current) {
        gsap.set(yearImageRef.current, { ...yearImageAnim.from, rotation: 0 });
      }
    }
  }, [isActive]);

  // Auto-play animations when re-entering slide (if button was already clicked)
  useEffect(() => {
    if (isActive && hasStarted) {
      // Skip on first play (button click already triggers animations)
      if (isFirstPlayRef.current) {
        isFirstPlayRef.current = false;
        return;
      }
      // Small delay to ensure reset has completed
      const timer = setTimeout(() => {
        runEntryAnimations();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isActive, hasStarted]);

  return (
    <div
      className="absolute inset-0 overflow-hidden flex flex-col items-center justify-center font-sans"
    >
      {/* CTA Button - shown before start */}
      {!hasStarted && (
        <div className="absolute z-30">
          {/* Outer border using clip-path */}
          <div
            style={{
              padding: '2px',
              backgroundColor: '#FBCC23',
              clipPath: PIXEL_CORNERS,
            }}
          >
            {/* Inner button */}
            <button
              onClick={handleStart}
              className="cursor-pointer active:scale-95 transition-transform"
              style={{
                backgroundColor: '#141414',
                padding: '12px 24px',
                border: 'none',
                clipPath: PIXEL_CORNERS,
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-vt323)',
                  fontWeight: 400,
                  fontSize: '30px',
                  color: '#FBCC23',
                  lineHeight: '1',
                }}
              >
                Let&apos;s rewind
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Main title composition - matching Figma Group 30 exactly */}
      <div className="relative z-10" style={{ width: '400px', height: '180px', marginTop: '-120px' }}>
        {/* PJ+Marco text - slides in from left after images */}
        <div
          ref={pjMarcoRef}
          className="absolute"
          style={{
            top: '-20px',
            left: '0',
            transform: 'translateX(-100vw) rotate(-30deg)',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '56px',
              fontWeight: 400,
              color: '#EFF1ED',
              letterSpacing: '-0.02em',
              lineHeight: 1,
              whiteSpace: 'nowrap',
              display: 'inline-block',
              transform: 'rotate(-30deg)',
            }}
          >
            PJ+Marco
          </span>
        </div>

        {/* Homies - slides in from left first */}
        <div
          ref={homiesRef}
          className="absolute"
          style={{
            top: '0px',
            left: '120px',
            zIndex: 1,
            transform: 'translateX(-250%)',
          }}
        >
          <div className="relative" style={{ width: '216px', height: '125px' }}>
            {HOMIES_OFFSETS.slice(0, animationsActive ? homiesFrame : 1).map((offset, index) => (
              <div
                key={index}
                className="absolute"
                style={{
                  left: offset.x,
                  top: offset.y,
                  zIndex: index + 1,
                }}
              >
                <Image
                  src="/images/main-title/homies-single.png"
                  alt=""
                  width={498}
                  height={375}
                  className="w-auto h-auto"
                  style={{ width: '200px', height: '150px' }}
                  priority
                />
              </div>
            ))}
          </div>
        </div>

        {/* Wrapped text - slides in from right after images */}
        <div
          ref={wrappedRef}
          className="absolute"
          style={{
            top: '110px',
            left: '60px',
            zIndex: 10,
            transform: 'translateX(100vw)',
          }}
        >
          <Image
            src="/images/main-title/Wrapped.png"
            alt="Wrapped"
            width={770}
            height={192}
            className="w-auto h-auto"
            style={{ width: '300px', height: 'auto' }}
            priority
          />
        </div>
      </div>

      {/* Scattered starburst animations - always visible */}
      {STARBURST_POSITIONS.map((star, index) => (
        <div
          key={index}
          className="absolute"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Starburst
            size={star.size}
            duration={1500}
            delay={star.delay}
            loop={true}
            color="#FBCC23"
          />
        </div>
      ))}

      {/* PJ floating head - slides in from left */}
      <div
        ref={pjHeadRef}
        className="absolute"
        style={{
          left: '3.5%',
          top: '56%',
          transform: 'translateX(-200%)',
        }}
      >
        <div style={{ transform: animationsActive ? `rotate(${TILT_ANGLES[headTiltIndex]}deg)` : 'none' }}>
          <Image
            src="/images/main-title/pj-head.png"
            alt="PJ"
            width={395}
            height={392}
            className="w-auto h-auto"
            style={{ width: '131px', height: '130px' }}
            priority
          />
        </div>
      </div>

      {/* 2025 text - slides in from bottom */}
      <div
        ref={yearImageRef}
        className="absolute"
        style={{
          left: '50%',
          top: '60%',
          transform: 'translateX(-50%) translateY(100vh)',
        }}
      >
        <div style={{ transform: animationsActive ? `rotate(${TILT_ANGLES[(headTiltIndex + 2) % TILT_ANGLES.length]}deg)` : 'none' }}>
          <span
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '60px',
              fontWeight: 400,
              color: '#FBCC23',
              letterSpacing: '0.02em',
              lineHeight: 1,
            }}
          >
            2025
          </span>
        </div>
      </div>

      {/* Marco floating head - slides in from right */}
      <div
        ref={marcoHeadRef}
        className="absolute"
        style={{
          left: '74.2%',
          top: '58.5%',
          transform: 'translateX(200%)',
        }}
      >
        <div style={{ transform: animationsActive ? `rotate(${-TILT_ANGLES[headTiltIndex]}deg)` : 'none' }}>
          <Image
            src="/images/main-title/marco-head.png"
            alt="Marco"
            width={219}
            height={255}
            className="w-auto h-auto"
            style={{ width: '73px', height: '85px' }}
            priority
          />
        </div>
      </div>

      {/* Swipe up hint - only show after animations complete */}
      {hasStarted && (
        <div
          className="absolute bottom-12 left-0 right-0 text-center pointer-events-none"
          style={{ zIndex: 20 }}
        >
          <p className="ds-caption ds-text-on-dark-tertiary uppercase animate-bounce">
            Swipe up
          </p>
        </div>
      )}
    </div>
  );
}
