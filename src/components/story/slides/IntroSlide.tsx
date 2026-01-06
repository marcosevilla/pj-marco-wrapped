'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import Starburst from '../Starburst';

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

// Stop-motion tilt angles for floating heads
const TILT_ANGLES = [-3, 2, -2, 3, 0];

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

  // Handle CTA button tap
  const handleStart = () => {
    setHasStarted(true);
    onStartExperience?.();

    // Start the animation sequence
    runEntryAnimations();
  };

  // Entry animation sequence
  const runEntryAnimations = () => {
    // 1. Homies (main PJ+Marco image) slides in from left
    gsap.fromTo(
      homiesRef.current,
      { x: '-150%' },
      {
        x: 0,
        duration: 0.5,
        ease: 'steps(8)',
        onComplete: () => {
          // Start tilt animations after homies lands
          setAnimationsActive(true);
        },
      }
    );

    // 2. Floating heads slide in (staggered by 0.15s)
    gsap.fromTo(
      pjHeadRef.current,
      { x: '-200%' },
      {
        x: 0,
        duration: 0.5,
        ease: 'steps(8)',
        delay: 0.15,
      }
    );

    gsap.fromTo(
      marcoHeadRef.current,
      { x: '200%' },
      {
        x: 0,
        duration: 0.5,
        ease: 'steps(8)',
        delay: 0.15,
      }
    );

    // 3. Text animations (after images land) - PJ+Marco from left
    gsap.fromTo(
      pjMarcoRef.current,
      { x: '-100vw', rotation: -15 },
      {
        x: 0,
        rotation: 0,
        duration: 0.5,
        ease: 'steps(8)',
        delay: 0.65,
        onComplete: () => {
          gsap.set(pjMarcoRef.current, { rotation: -4 });
          setTimeout(() => gsap.set(pjMarcoRef.current, { rotation: 2 }), 80);
          setTimeout(() => gsap.set(pjMarcoRef.current, { rotation: -2 }), 160);
          setTimeout(() => gsap.set(pjMarcoRef.current, { rotation: 0 }), 240);
        },
      }
    );

    // Wrapped from right
    gsap.fromTo(
      wrappedRef.current,
      { x: '100vw', rotation: 15 },
      {
        x: 0,
        rotation: 0,
        duration: 0.5,
        ease: 'steps(8)',
        delay: 0.85,
        onComplete: () => {
          gsap.set(wrappedRef.current, { rotation: 4 });
          setTimeout(() => gsap.set(wrappedRef.current, { rotation: -2 }), 80);
          setTimeout(() => gsap.set(wrappedRef.current, { rotation: 2 }), 160);
          setTimeout(() => gsap.set(wrappedRef.current, { rotation: 0 }), 240);
        },
      }
    );

    // 2025 from bottom
    gsap.fromTo(
      yearImageRef.current,
      { y: '100vh', rotation: 10 },
      {
        y: 0,
        rotation: 0,
        duration: 0.5,
        ease: 'steps(8)',
        delay: 1.05,
        onComplete: () => {
          gsap.set(yearImageRef.current, { rotation: -3 });
          setTimeout(() => gsap.set(yearImageRef.current, { rotation: 2 }), 80);
          setTimeout(() => gsap.set(yearImageRef.current, { rotation: -1 }), 160);
          setTimeout(() => {
            gsap.set(yearImageRef.current, { rotation: 0 });
            // All animations complete - enable swiping
            onAnimationComplete?.();
          }, 240);
        },
      }
    );
  };

  // Homies stop-motion animation (only after started)
  useEffect(() => {
    if (!isActive || !animationsActive) return;

    const interval = setInterval(() => {
      setHomiesFrame((prev) => (prev >= 3 ? 1 : prev + 1));
    }, 400);

    return () => clearInterval(interval);
  }, [isActive, animationsActive]);

  // Floating heads stop-motion tilt animation (only after started)
  useEffect(() => {
    if (!isActive || !animationsActive) return;

    const interval = setInterval(() => {
      setHeadTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
    }, 300);

    return () => clearInterval(interval);
  }, [isActive, animationsActive]);

  return (
    <div
      className="absolute inset-0 overflow-hidden flex flex-col items-center justify-center font-sans"
    >
      {/* CTA Button - shown before start */}
      {!hasStarted && (
        <button
          onClick={handleStart}
          className="absolute z-30 cursor-pointer active:scale-95 transition-transform"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '24px',
            padding: '16px 24px',
            border: 'none',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 600,
              fontSize: '16px',
              letterSpacing: '-0.04em',
              color: '#23231A',
              lineHeight: '1',
            }}
          >
            Take a trip down memory lane
          </span>
        </button>
      )}

      {/* Main title composition - matching Figma Group 30 exactly */}
      <div className="relative z-10" style={{ width: '376px', height: '152px', marginTop: '-120px' }}>
        {/* PJ+Marco text - slides in from left after images */}
        <div
          ref={pjMarcoRef}
          className="absolute"
          style={{
            top: '39px',
            left: '0',
            transform: hasStarted ? undefined : 'translateX(-100vw)',
          }}
        >
          <Image
            src="/images/main-title/PJMarco.png"
            alt="PJ+Marco"
            width={534}
            height={122}
            className="w-auto h-auto"
            style={{ width: '186px', height: 'auto' }}
            priority
          />
        </div>

        {/* Homies - slides in from left first */}
        <div
          ref={homiesRef}
          className="absolute"
          style={{
            top: '0',
            left: '162px',
            zIndex: 1,
            transform: hasStarted ? undefined : 'translateX(-150%)',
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
                  style={{ width: '166px', height: '125px' }}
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
            top: '97px',
            left: '113px',
            zIndex: 10,
            transform: hasStarted ? undefined : 'translateX(100vw)',
          }}
        >
          <Image
            src="/images/main-title/Wrapped.png"
            alt="Wrapped"
            width={770}
            height={192}
            className="w-auto h-auto"
            style={{ width: '263px', height: 'auto' }}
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
            color="#FB9723"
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
          transform: hasStarted ? undefined : 'translateX(-200%)',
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

      {/* 2025 image - slides in from bottom */}
      <div
        ref={yearImageRef}
        className="absolute"
        style={{
          left: '37.7%',
          top: '60%',
          transform: hasStarted ? undefined : 'translateY(100vh)',
        }}
      >
        <div style={{ transform: animationsActive ? `rotate(${TILT_ANGLES[(headTiltIndex + 2) % TILT_ANGLES.length]}deg)` : 'none' }}>
          <Image
            src="/images/main-title/2025-image.png"
            alt="2025"
            width={333}
            height={160}
            className="w-auto h-auto"
            style={{ width: '114px', height: 'auto' }}
            priority
          />
        </div>
      </div>

      {/* Marco floating head - slides in from right */}
      <div
        ref={marcoHeadRef}
        className="absolute"
        style={{
          left: '74.2%',
          top: '58.5%',
          transform: hasStarted ? undefined : 'translateX(200%)',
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
