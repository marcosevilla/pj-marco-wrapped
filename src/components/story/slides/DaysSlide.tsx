'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import Starburst from '../Starburst';

interface DaysSlideProps {
  isActive?: boolean;
}

// Different scatter pattern than intro slide (15-20px range)
const STARBURST_POSITIONS = [
  { x: 24, y: 70, delay: 100, size: 17 },
  { x: 44, y: 9, delay: 500, size: 19 },
  { x: 13, y: 30, delay: 300, size: 15 },
  { x: 26, y: 91, delay: 800, size: 18 },
  { x: 59, y: 2, delay: 200, size: 20 },
  { x: 90, y: 19, delay: 600, size: 16 },
  { x: 89, y: 4, delay: 400, size: 19 },
  { x: 38, y: 19, delay: 900, size: 17 },
  { x: 67, y: 62, delay: 150, size: 15 },
  { x: 89, y: 68, delay: 700, size: 20 },
];

// Stop-motion tilt angles (subtle)
const TILT_ANGLES = [-1.5, 1, -1, 1.5, 0];

// Stronger tilt for images
const IMAGE_TILT_ANGLES = [-3, 2, -2, 3, 0];

export default function DaysSlide({ isActive = false }: DaysSlideProps) {
  const [tiltIndex, setTiltIndex] = useState(0);
  const pjRef = useRef<HTMLDivElement>(null);
  const marcoRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  // Stop-motion tilt animation
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
    }, 300);

    return () => clearInterval(interval);
  }, [isActive]);

  // Slide-in animations for images
  useEffect(() => {
    if (!isActive || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    // PJ slides in from left after delay
    gsap.fromTo(pjRef.current,
      { x: '-150%' },
      {
        x: 0,
        duration: 0.6,
        ease: 'steps(8)',
        delay: 1.2,
      }
    );

    // Marco slides in from right after delay
    gsap.fromTo(marcoRef.current,
      { x: '150%' },
      {
        x: 0,
        duration: 0.6,
        ease: 'steps(8)',
        delay: 1.4,
      }
    );
  }, [isActive]);

  // Reset animation when leaving slide
  useEffect(() => {
    if (!isActive) {
      hasAnimatedRef.current = false;
      // Reset positions to off-screen
      if (pjRef.current) {
        gsap.set(pjRef.current, { x: '-150%' });
      }
      if (marcoRef.current) {
        gsap.set(marcoRef.current, { x: '150%' });
      }
    }
  }, [isActive]);

  return (
    <div
      className="absolute inset-0 overflow-hidden flex flex-col items-center justify-center font-sans"
    >
      {/* Scattered starburst animations */}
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

      {/* PJ image - slides in from left, with tilt */}
      <div
        ref={pjRef}
        className="absolute"
        style={{
          left: '-0.5%',
          top: '57%',
          transform: 'translateX(-150%)',
        }}
      >
        <div style={{ transform: `rotate(${IMAGE_TILT_ANGLES[tiltIndex]}deg)` }}>
          <Image
            src="/images/main-title/pj-2.png"
            alt="PJ"
            width={430}
            height={619}
            className="w-auto h-auto"
            style={{ width: '143px', height: 'auto' }}
            priority
          />
        </div>
      </div>

      {/* Marco image - slides in from right, peeking from edge, with tilt */}
      <div
        ref={marcoRef}
        className="absolute"
        style={{
          right: '-20%',
          top: '21.6%',
          transform: 'translateX(150%)',
        }}
      >
        <div style={{ transform: `rotate(${-IMAGE_TILT_ANGLES[tiltIndex]}deg)` }}>
          <Image
            src="/images/main-title/marco-2.png"
            alt="Marco"
            width={628}
            height={676}
            className="w-auto h-auto"
            style={{ width: '209px', height: 'auto' }}
            priority
          />
        </div>
      </div>

      {/* Text content - vertically centered */}
      <div className="relative z-10 text-center ds-page-padding flex flex-col items-center justify-center">
        {/* 365 days - no tilt */}
        <h1
          className="ds-text-on-dark-primary"
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '64px',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            lineHeight: '0.83em',
            textAlign: 'center',
          }}
        >
          365 days
        </h1>

        {/* of adventures, shenanigans, and tomfoolery - with subtle tilt */}
        <div
          className="mt-4"
          style={{
            transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)`,
          }}
        >
          <p
            className="ds-text-on-dark-primary"
            style={{
              fontFamily: 'var(--font-geist-mono)',
              fontSize: '20px',
              fontWeight: 400,
              letterSpacing: '-0.04em',
              lineHeight: '1.25em',
              textAlign: 'center',
              maxWidth: '330px',
            }}
          >
            of adventures, shenanigans, and tomfoolery
          </p>
        </div>
      </div>
    </div>
  );
}
