'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { DAYS_ANIMATIONS, EASING } from '@/config/animations';
import Starburst from '../Starburst';

interface GamingIntroSlideProps {
  isActive?: boolean;
}

// Starburst positions (x, y in %, delay in ms, size in px)
const STARBURST_POSITIONS = [
  { x: 8, y: 10, delay: 200, size: 17 },
  { x: 92, y: 8, delay: 600, size: 19 },
  { x: 5, y: 35, delay: 400, size: 15 },
  { x: 95, y: 40, delay: 800, size: 18 },
  { x: 10, y: 65, delay: 100, size: 20 },
  { x: 88, y: 70, delay: 500, size: 16 },
  { x: 15, y: 88, delay: 300, size: 17 },
  { x: 85, y: 85, delay: 700, size: 19 },
  { x: 50, y: 5, delay: 250, size: 15 },
  { x: 3, y: 55, delay: 850, size: 18 },
];

// Flying boomerang configurations
// type: 'straight' = linear path, 'curve' = curved boomerang arc path
// curveDir: 1 = curve upward/left, -1 = curve downward/right
const FLYING_BOOMERANGS: {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  size: number;
  duration: number;
  delay: number;
  rotation: number;
  type: 'straight' | 'curve';
  curveDir?: number;
}[] = [
  // Wave 1 - immediate (0-0.2s delay)
  { id: 1, startX: -20, startY: 15, endX: 50, endY: 15, size: 90, duration: 2.5, delay: 0, rotation: 720, type: 'curve', curveDir: -1 },
  { id: 2, startX: 120, startY: 85, endX: 50, endY: 85, size: 85, duration: 2.3, delay: 0.1, rotation: -720, type: 'curve', curveDir: 1 },

  // Wave 2 - staggered (0.3-0.6s delay)
  { id: 3, startX: -20, startY: 70, endX: 120, endY: 40, size: 75, duration: 2.8, delay: 0.3, rotation: 540, type: 'straight' },
  { id: 4, startX: 120, startY: 30, endX: -20, endY: 60, size: 80, duration: 2.6, delay: 0.4, rotation: -540, type: 'straight' },
  { id: 5, startX: 50, startY: -20, endX: 50, endY: 120, size: 70, duration: 2.4, delay: 0.5, rotation: 630, type: 'curve', curveDir: 1 },

  // Wave 3 - more staggered (0.8-1.2s delay)
  { id: 6, startX: -20, startY: 45, endX: 70, endY: 45, size: 88, duration: 3.0, delay: 0.8, rotation: 900, type: 'curve', curveDir: 1 },
  { id: 7, startX: 120, startY: 55, endX: 30, endY: 55, size: 78, duration: 2.7, delay: 0.9, rotation: -900, type: 'curve', curveDir: -1 },
  { id: 8, startX: 25, startY: 120, endX: 75, endY: -20, size: 72, duration: 2.5, delay: 1.0, rotation: 720, type: 'straight' },

  // Wave 4 - late arrivals (1.3-1.8s delay)
  { id: 9, startX: -20, startY: 25, endX: 120, endY: 75, size: 68, duration: 2.8, delay: 1.3, rotation: 630, type: 'straight' },
  { id: 10, startX: 120, startY: 70, endX: 40, endY: 70, size: 85, duration: 3.2, delay: 1.5, rotation: -810, type: 'curve', curveDir: 1 },
  { id: 11, startX: 80, startY: -20, endX: 20, endY: 120, size: 65, duration: 2.6, delay: 1.6, rotation: 540, type: 'straight' },
  { id: 12, startX: -20, startY: 90, endX: 60, endY: 90, size: 82, duration: 3.0, delay: 1.8, rotation: 720, type: 'curve', curveDir: -1 },
];

// Get tilt angles from config
const TILT_ANGLES = DAYS_ANIMATIONS['days-subtitle-tilt'].angles;

export default function GamingIntroSlide({ isActive = false }: GamingIntroSlideProps) {
  const [tiltIndex, setTiltIndex] = useState(0);
  const [showBoomerangs, setShowBoomerangs] = useState(false);
  const [showSwipeText, setShowSwipeText] = useState(false);
  const [showFlyingBoomerangs, setShowFlyingBoomerangs] = useState(false);

  const foughtTextRef = useRef<HTMLParagraphElement>(null);
  const boomerangsTextRef = useRef<HTMLParagraphElement>(null);
  const flyingBoomerangsRef = useRef<(HTMLDivElement | null)[]>([]);
  const hasAnimatedRef = useRef(false);

  // Wiggle animation helper
  const playWiggle = (element: HTMLElement | null) => {
    if (!element) return;
    const wiggleConfig = DAYS_ANIMATIONS['days-text-wiggle'];
    const timeline = gsap.timeline();

    wiggleConfig.rotation.forEach((angle) => {
      timeline.to(element, {
        rotation: angle,
        duration: wiggleConfig.duration,
        ease: 'steps(1)',
      });
    });

    return timeline;
  };

  // Animate flying boomerangs across the screen
  const animateFlyingBoomerangs = () => {
    flyingBoomerangsRef.current.forEach((el, index) => {
      if (!el) return;
      const config = FLYING_BOOMERANGS[index];

      // Set initial position
      gsap.set(el, {
        left: `${config.startX}%`,
        top: `${config.startY}%`,
        rotation: 0,
        opacity: 1,
      });

      if (config.type === 'curve') {
        // Curved boomerang path - create an arc
        const midX = (config.startX + config.endX) / 2;
        const midY = (config.startY + config.endY) / 2;
        // Curve offset perpendicular to the path
        const curveAmount = 30 * (config.curveDir || 1);

        // Calculate perpendicular offset for the curve
        const dx = config.endX - config.startX;
        const dy = config.endY - config.startY;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const perpX = -dy / len * curveAmount;
        const perpY = dx / len * curveAmount;

        const controlX = midX + perpX;
        const controlY = midY + perpY;

        // Animate with keyframes for curved path
        const tl = gsap.timeline({ delay: config.delay });

        // First half - to control point
        tl.to(el, {
          left: `${controlX}%`,
          top: `${controlY}%`,
          rotation: config.rotation * 0.5,
          duration: config.duration * 0.5,
          ease: 'power1.out',
        });

        // Second half - from control point to end
        tl.to(el, {
          left: `${config.endX}%`,
          top: `${config.endY}%`,
          rotation: config.rotation,
          duration: config.duration * 0.5,
          ease: 'power1.in',
        });
      } else {
        // Straight path
        gsap.to(el, {
          left: `${config.endX}%`,
          top: `${config.endY}%`,
          rotation: config.rotation,
          duration: config.duration,
          delay: config.delay,
          ease: 'power2.inOut',
        });
      }
    });
  };

  // Stop-motion tilt animation for text
  useEffect(() => {
    if (!isActive) return;

    const { interval: intervalMs } = DAYS_ANIMATIONS['days-subtitle-tilt'];
    const interval = setInterval(() => {
      setTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isActive]);

  // Main animation sequence
  useEffect(() => {
    if (!isActive || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    // Animate "In 2025 we fought a lot... :(" sliding in from left
    gsap.fromTo(foughtTextRef.current,
      { x: '-120%', opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.4,
        ease: EASING.stopMotion,
        delay: 0.3,
        onComplete: () => {
          playWiggle(foughtTextRef.current);

          // Linger for 2 seconds, then show boomerangs text
          setTimeout(() => {
            setShowBoomerangs(true);
            setShowFlyingBoomerangs(true);

            // Small delay to ensure React has rendered the element
            setTimeout(() => {
              // Animate "with boomerangs" sliding in from right
              gsap.fromTo(boomerangsTextRef.current,
                { x: '120%', opacity: 0 },
                {
                  x: 0,
                  opacity: 1,
                  duration: 0.4,
                  ease: EASING.stopMotion,
                  onComplete: () => {
                    playWiggle(boomerangsTextRef.current);

                    // Show swipe text after boomerangs animation
                    setTimeout(() => {
                      setShowSwipeText(true);
                    }, 500);
                  },
                }
              );

              // Trigger flying boomerangs simultaneously
              animateFlyingBoomerangs();
            }, 50);
          }, 2000);
        },
      }
    );
  }, [isActive]);

  // Reset when leaving slide
  useEffect(() => {
    if (!isActive && hasAnimatedRef.current) {
      hasAnimatedRef.current = false;
      setShowBoomerangs(false);
      setShowSwipeText(false);
      setShowFlyingBoomerangs(false);

      if (foughtTextRef.current) {
        gsap.set(foughtTextRef.current, { x: '-120%', opacity: 0, rotation: 0 });
      }
      if (boomerangsTextRef.current) {
        gsap.set(boomerangsTextRef.current, { x: '120%', opacity: 0, rotation: 0 });
      }
      // Reset flying boomerangs positions
      flyingBoomerangsRef.current.forEach((el, index) => {
        if (el) {
          const config = FLYING_BOOMERANGS[index];
          gsap.set(el, { left: `${config.startX}%`, top: `${config.startY}%`, rotation: 0 });
        }
      });
    }
  }, [isActive]);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden">
      {/* Flying boomerangs */}
      {showFlyingBoomerangs && FLYING_BOOMERANGS.map((config, index) => (
        <div
          key={config.id}
          ref={(el) => { flyingBoomerangsRef.current[index] = el; }}
          className="absolute"
          style={{
            left: `${config.startX}%`,
            top: `${config.startY}%`,
            width: config.size,
            height: config.size,
            zIndex: 5,
            pointerEvents: 'none',
          }}
        >
          <Image
            src="/images/boomerang-8bit.svg"
            alt=""
            width={config.size}
            height={config.size}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
      ))}

      {/* Scattered starburst animations */}
      {STARBURST_POSITIONS.map((star, index) => (
        <div
          key={index}
          className="absolute"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            transform: 'translate(-50%, -50%)',
            zIndex: 0,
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

      {/* Text container */}
      <div
        className="flex flex-col items-center justify-center px-6"
        style={{ zIndex: 10 }}
      >
        {/* "In 2025 we fought a lot... :(" - 8-bit font with tilt */}
        <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)` }}>
          <p
            ref={foughtTextRef}
            className="text-center ds-text-on-dark"
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '28px',
              fontWeight: 400,
              letterSpacing: '-0.04em',
              lineHeight: '1.25em',
              opacity: 0,
              transform: 'translateX(-120%)',
            }}
          >
            In 2025 we fought a lot... :(
          </p>
        </div>

        {/* "with boomerangs" - big stat font with tilt */}
        {showBoomerangs && (
          <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)`, marginTop: '8px' }}>
            <p
              ref={boomerangsTextRef}
              className="text-center ds-stat"
              style={{
                opacity: 0,
                transform: 'translateX(120%)',
                color: '#EFF1ED',
              }}
            >
              with boomerangs!!!
            </p>
          </div>
        )}
      </div>

      {/* Swipe to continue text */}
      <div
        className="absolute bottom-12 left-0 right-0 flex justify-center"
        style={{
          opacity: showSwipeText ? 1 : 0,
          transform: showSwipeText ? 'translateY(0)' : 'translateY(10px)',
          transition: 'opacity 400ms ease-out, transform 400ms ease-out',
          zIndex: 10,
        }}
      >
        <p
          className="ds-text-on-dark-tertiary animate-bounce"
          style={{
            fontFamily: 'var(--font-vt323)',
            fontSize: '20px',
            fontWeight: 400,
            letterSpacing: '-0.04em',
          }}
        >
          Swipe to continue
        </p>
      </div>
    </div>
  );
}
