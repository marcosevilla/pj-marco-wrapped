'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import Starburst from '../Starburst';
import { DAYS_ANIMATIONS } from '@/config/animations';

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

// Get tilt angles from config
const TILT_ANGLES = DAYS_ANIMATIONS['days-subtitle-tilt'].angles;
const IMAGE_TILT_ANGLES = DAYS_ANIMATIONS['days-images-tilt'].angles;

export default function DaysSlide({ isActive = false }: DaysSlideProps) {
  const [tiltIndex, setTiltIndex] = useState(0);
  const pjRef = useRef<HTMLDivElement>(null);
  const marcoRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  // Stop-motion tilt animation
  useEffect(() => {
    if (!isActive) return;

    const { interval: intervalMs } = DAYS_ANIMATIONS['days-images-tilt'];
    const interval = setInterval(() => {
      setTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isActive]);

  // Wiggle animation helper - creates decreasing rotation wiggle with stop-motion style
  const playWiggle = (element: HTMLElement | null) => {
    if (!element) return;
    const wiggleConfig = DAYS_ANIMATIONS['days-text-wiggle'];
    const timeline = gsap.timeline();

    wiggleConfig.rotation.forEach((angle) => {
      timeline.to(element, {
        rotation: angle,
        duration: wiggleConfig.duration,
        ease: 'steps(1)', // Stop-motion/choppy style - instant jump to each frame
      });
    });

    return timeline;
  };

  // Slide-in animations for images and text
  useEffect(() => {
    if (!isActive || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const pjAnim = DAYS_ANIMATIONS['days-pjImage-slideIn'];
    const marcoAnim = DAYS_ANIMATIONS['days-marcoImage-slideIn'];
    const titleAnim = DAYS_ANIMATIONS['days-title-slideIn'];
    const subtitleAnim = DAYS_ANIMATIONS['days-subtitle-slideIn'];

    // Title slides in from left, then wiggles
    gsap.fromTo(titleRef.current,
      titleAnim.from,
      {
        ...titleAnim.to,
        duration: titleAnim.duration,
        ease: titleAnim.ease,
        delay: titleAnim.delay,
        onComplete: () => { playWiggle(titleRef.current); },
      }
    );

    // Subtitle slides in from right, then wiggles
    gsap.fromTo(subtitleRef.current,
      subtitleAnim.from,
      {
        ...subtitleAnim.to,
        duration: subtitleAnim.duration,
        ease: subtitleAnim.ease,
        delay: subtitleAnim.delay,
        onComplete: () => { playWiggle(subtitleRef.current); },
      }
    );

    // PJ slides in from left after delay
    gsap.fromTo(pjRef.current,
      pjAnim.from,
      {
        ...pjAnim.to,
        duration: pjAnim.duration,
        ease: pjAnim.ease,
        delay: pjAnim.delay,
      }
    );

    // Marco slides in from right after delay
    gsap.fromTo(marcoRef.current,
      marcoAnim.from,
      {
        ...marcoAnim.to,
        duration: marcoAnim.duration,
        ease: marcoAnim.ease,
        delay: marcoAnim.delay,
      }
    );
  }, [isActive]);

  // Reset animation when leaving slide
  useEffect(() => {
    if (!isActive) {
      hasAnimatedRef.current = false;
      const pjAnim = DAYS_ANIMATIONS['days-pjImage-slideIn'];
      const marcoAnim = DAYS_ANIMATIONS['days-marcoImage-slideIn'];
      const titleAnim = DAYS_ANIMATIONS['days-title-slideIn'];
      const subtitleAnim = DAYS_ANIMATIONS['days-subtitle-slideIn'];

      // Reset image positions to off-screen
      if (pjRef.current) {
        gsap.set(pjRef.current, pjAnim.from);
      }
      if (marcoRef.current) {
        gsap.set(marcoRef.current, marcoAnim.from);
      }
      // Reset text positions to off-screen
      if (titleRef.current) {
        gsap.set(titleRef.current, { ...titleAnim.from, rotation: 0 });
      }
      if (subtitleRef.current) {
        gsap.set(subtitleRef.current, { ...subtitleAnim.from, rotation: 0 });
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
            color="#FBCC23"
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
            style={{ width: '170px', height: 'auto' }}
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
            style={{ width: '245px', height: 'auto' }}
            priority
          />
        </div>
      </div>

      {/* Text content - vertically centered */}
      <div className="relative z-10 text-center ds-page-padding flex flex-col items-center justify-center">
        {/* 365 days - slides in from left with wiggle */}
        <h1
          ref={titleRef}
          className="ds-text-on-dark-primary"
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '64px',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            lineHeight: '0.83em',
            textAlign: 'center',
            transform: 'translateX(-120%) rotate(-15deg)',
          }}
        >
          365 days
        </h1>

        {/* of adventures, shenanigans, and tomfoolery - slides in from right with wiggle, then tilts */}
        <div
          ref={subtitleRef}
          className="mt-4"
          style={{
            transform: 'translateX(120%) rotate(15deg)',
          }}
        >
          <div
            style={{
              transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)`,
            }}
          >
            <p
              className="ds-text-on-dark-primary"
              style={{
                fontFamily: 'var(--font-vt323)',
                fontSize: '26px',
                fontWeight: 400,
                letterSpacing: '-0.04em',
                lineHeight: '1.25em',
                textAlign: 'center',
                maxWidth: '330px',
              }}
            >
              of adventures, new memories, and shenanigans
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
