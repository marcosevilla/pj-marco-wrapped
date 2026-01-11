'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { LOVE_ANIMATIONS, DAYS_ANIMATIONS } from '@/config/animations';

interface LoveSlideProps {
  isActive?: boolean;
}

interface FloatingHeart {
  id: number;
  x: number; // vertical position (top %)
  size: number;
  startX?: number; // optional starting X offset for pre-spawned hearts
}

// Get tilt angles from config (same as DaysSlide)
const TILT_ANGLES = DAYS_ANIMATIONS['days-subtitle-tilt'].angles;

// Individual floating heart component with animation
function FloatingHeartElement({
  heart,
  onComplete
}: {
  heart: FloatingHeart;
  onComplete: () => void;
}) {
  const heartRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  const startXRef = useRef(heart.startX || 0);

  useEffect(() => {
    if (!heartRef.current) return;

    const element = heartRef.current;
    const floatConfig = LOVE_ANIMATIONS['love-heart-float'];
    const swayAmount = floatConfig.swayAmount.min + Math.random() * (floatConfig.swayAmount.max - floatConfig.swayAmount.min);
    const swayDuration = floatConfig.swayDuration.min + Math.random() * (floatConfig.swayDuration.max - floatConfig.swayDuration.min);
    const rotationAmount = floatConfig.rotationAmount.min + Math.random() * (floatConfig.rotationAmount.max - floatConfig.rotationAmount.min);

    const containerWidth = window.innerWidth;
    const startX = startXRef.current;
    const totalDistance = containerWidth + 100;
    const remainingDistance = totalDistance - startX;

    // Base speed: cross full screen in configured seconds
    const baseSpeed = totalDistance / floatConfig.horizontalSpeed;
    const duration = remainingDistance / baseSpeed;

    // Use fromTo for explicit start/end positions
    const horizontalTween = gsap.fromTo(element,
      { x: startX },
      {
        x: totalDistance,
        duration: duration,
        ease: 'none',
        onComplete: () => onCompleteRef.current(),
      }
    );

    const swayTween = gsap.to(element, {
      y: swayAmount,
      duration: swayDuration,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });

    const rotationTween = gsap.to(element, {
      rotation: rotationAmount,
      duration: swayDuration * 1.3,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });

    return () => {
      horizontalTween.kill();
      swayTween.kill();
      rotationTween.kill();
    };
  }, []); // Empty dependency - only run once on mount

  return (
    <div
      ref={heartRef}
      className="absolute floating-heart"
      style={{
        left: '-60px',
        top: `${heart.x}%`,
        width: `${heart.size}px`,
        height: `${heart.size}px`,
      }}
    >
      <Image
        src="/images/love-slide/heart-small.svg"
        alt=""
        width={47}
        height={47}
        className="w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}

export default function LoveSlide({ isActive = false }: LoveSlideProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [tiltIndex, setTiltIndex] = useState(0);
  const heartIdRef = useRef(0);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  // Wiggle animation helper - same as DaysSlide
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

  // Stop-motion tilt animation for subtitle
  useEffect(() => {
    if (!isActive) return;

    const { interval: intervalMs } = DAYS_ANIMATIONS['days-subtitle-tilt'];
    const interval = setInterval(() => {
      setTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isActive]);

  // Text slide-in animations
  useEffect(() => {
    if (!isActive || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const titleAnim = DAYS_ANIMATIONS['days-title-slideIn'];
    const subtitleAnim = DAYS_ANIMATIONS['days-subtitle-slideIn'];

    // Subtitle "In 2025," slides in from left, then wiggles
    gsap.fromTo(subtitleRef.current,
      titleAnim.from,
      {
        ...titleAnim.to,
        duration: titleAnim.duration,
        ease: titleAnim.ease,
        delay: titleAnim.delay,
        onComplete: () => { playWiggle(subtitleRef.current); },
      }
    );

    // Title "Love was in the air..." slides in from right, then wiggles
    gsap.fromTo(titleRef.current,
      subtitleAnim.from,
      {
        ...subtitleAnim.to,
        duration: subtitleAnim.duration,
        ease: subtitleAnim.ease,
        delay: subtitleAnim.delay,
        onComplete: () => { playWiggle(titleRef.current); },
      }
    );
  }, [isActive]);

  // Reset text animations when leaving slide
  useEffect(() => {
    if (!isActive) {
      hasAnimatedRef.current = false;
      const titleAnim = DAYS_ANIMATIONS['days-title-slideIn'];
      const subtitleAnim = DAYS_ANIMATIONS['days-subtitle-slideIn'];

      if (subtitleRef.current) {
        gsap.set(subtitleRef.current, { ...titleAnim.from, rotation: 0 });
      }
      if (titleRef.current) {
        gsap.set(titleRef.current, { ...subtitleAnim.from, rotation: 0 });
      }
    }
  }, [isActive]);

  // Remove heart after animation completes
  const removeHeart = (id: number) => {
    setHearts(prev => prev.filter(h => h.id !== id));
  };

  // Start heart emission immediately on mount
  useEffect(() => {
    const spawnConfig = LOVE_ANIMATIONS['love-heart-spawn'];
    const { zones, sizeRange, interval } = spawnConfig;

    // Pre-spawn hearts already mid-flight across the screen, spread vertically
    const screenWidth = window.innerWidth;
    const preSpawnConfigs = [
      { xPos: 0.15, yPos: zones[1] },
      { xPos: 0.45, yPos: zones[3] },
      { xPos: 0.75, yPos: zones[0] },
    ];

    const initialHearts: FloatingHeart[] = preSpawnConfigs.map(({ xPos, yPos }) => ({
      id: heartIdRef.current++,
      x: yPos + Math.random() * 10 - 5,
      size: sizeRange.min + Math.random() * (sizeRange.max - sizeRange.min),
      startX: screenWidth * xPos,
    }));

    setHearts(initialHearts);

    // Track vertical zones for even distribution
    let nextZone = 0;

    // Even spawning at consistent intervals (use longer interval for lower density)
    const lowerDensityInterval = interval * 1.8; // ~1080ms instead of 600ms
    const spawnInterval = setInterval(() => {
      const newHeart: FloatingHeart = {
        id: heartIdRef.current++,
        x: zones[nextZone] + Math.random() * 8 - 4,
        size: sizeRange.min + Math.random() * (sizeRange.max - sizeRange.min),
        startX: 0,
      };
      setHearts(prev => [...prev, newHeart]);
      nextZone = (nextZone + 1) % zones.length;
    }, lowerDensityInterval);

    return () => {
      clearInterval(spawnInterval);
    };
  }, []);


  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden flex flex-col items-center font-sans">
      {/* Floating hearts */}
      {hearts.map((heart) => (
        <FloatingHeartElement
          key={heart.id}
          heart={heart}
          onComplete={() => removeHeart(heart.id)}
        />
      ))}

      {/* Text centered */}
      <div
        className="absolute text-center flex flex-col items-center"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        {/* Subtitle "In 2025," - slides in from left with wiggle, then tilts */}
        <div
          ref={subtitleRef}
          style={{
            transform: 'translateX(-120%) rotate(-15deg)',
          }}
        >
          <div
            style={{
              transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)`,
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-vt323)',
                fontSize: '38px',
                fontWeight: 400,
                letterSpacing: '-0.04em',
                lineHeight: '1.25em',
                textAlign: 'center',
                color: '#23231A',
                whiteSpace: 'nowrap',
              }}
            >
              In 2025,
            </p>
          </div>
        </div>

        {/* Title - slides in from right with wiggle */}
        <p
          ref={titleRef}
          className="mt-3"
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '44px',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            lineHeight: '1.125em',
            textAlign: 'center',
            color: '#23231A',
            whiteSpace: 'nowrap',
            transform: 'translateX(120%) rotate(15deg)',
          }}
        >
          love was in the air...
        </p>
      </div>
    </div>
  );
}
