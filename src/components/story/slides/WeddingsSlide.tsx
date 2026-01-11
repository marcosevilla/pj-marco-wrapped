'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { DAYS_ANIMATIONS } from '@/config/animations';

interface WeddingsSlideProps {
  isActive?: boolean;
}

// 7 wedding couple hearts with corresponding images
const WEDDING_HEARTS = [
  { name: 'Kat + Ariel', image: '/images/weddings/wedding-ariel-kat.jpeg' },
  { name: 'Chris + Pre', image: '/images/weddings/wedding-pre-chris.jpeg' },
  { name: 'Nat + Joe', image: '/images/weddings/wedding-nat-joe.jpeg' },
  { name: 'Miles + Erika', image: '/images/weddings/wedding-erika-miles.jpeg' },
  { name: 'Alec + Kevin', image: '/images/weddings/wedding-alec-kevin.jpeg' },
  { name: 'Amber + Julian', image: '/images/weddings/wedding-amber-julian.jpeg' },
  { name: 'Matt + Brittany', image: '/images/weddings/wedding-matt-brittany.jpeg' },
];

// Organic stacking offsets and rotations for each polaroid - spread horizontally
const POLAROID_STACK_STYLES = [
  { x: -90, y: 8, rotation: -8 },
  { x: -60, y: -5, rotation: 5 },
  { x: -30, y: 12, rotation: -4 },
  { x: 0, y: 0, rotation: 3 },
  { x: 30, y: -8, rotation: -6 },
  { x: 60, y: 6, rotation: 7 },
  { x: 90, y: -3, rotation: -5 },
];

const HEART_SIZE = 100;
const PJ_SIZE = { width: 160, height: 210 };
const POLAROID_WIDTH = 320;
const POLAROID_HEIGHT = 390;

// Get tilt angles from config (same as DaysSlide)
const TILT_ANGLES = DAYS_ANIMATIONS['days-subtitle-tilt'].angles;

export default function WeddingsSlide({ isActive = false }: WeddingsSlideProps) {
  const [tiltIndex, setTiltIndex] = useState(0);
  const [showCarousel, setShowCarousel] = useState(false);
  const [polaroidOrder, setPolaroidOrder] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const pjRef = useRef<HTMLDivElement>(null);
  const heartRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animationsRef = useRef<gsap.core.Tween[]>([]);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Bring a polaroid to the front
  const bringToFront = useCallback((index: number) => {
    setPolaroidOrder((prev) => {
      const newOrder = prev.filter((i) => i !== index);
      return [...newOrder, index];
    });
  }, []);

  // Open carousel starting with clicked heart's polaroid on top
  const openCarousel = useCallback((heartIndex: number) => {
    // Set the clicked polaroid to be on top
    setPolaroidOrder((prev) => {
      const newOrder = prev.filter((i) => i !== heartIndex);
      return [...newOrder, heartIndex];
    });
    setShowCarousel(true);
  }, []);

  // Prevent touch events from propagating to swipe container
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.stopPropagation();
  }, []);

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
  }, [isActive]);

  // Reset text animations when leaving slide
  useEffect(() => {
    if (!isActive) {
      hasAnimatedRef.current = false;
      const titleAnim = DAYS_ANIMATIONS['days-title-slideIn'];
      const subtitleAnim = DAYS_ANIMATIONS['days-subtitle-slideIn'];

      if (titleRef.current) {
        gsap.set(titleRef.current, { ...titleAnim.from, rotation: 0 });
      }
      if (subtitleRef.current) {
        gsap.set(subtitleRef.current, { ...subtitleAnim.from, rotation: 0 });
      }
    }
  }, [isActive]);

  // PJ floating animation + heart wobble
  useEffect(() => {
    if (!isActive) {
      animationsRef.current.forEach((anim) => anim.kill());
      animationsRef.current = [];
      return;
    }

    // PJ floating animation - balloon floating across screen (left to right)
    if (pjRef.current) {
      // Create a timeline for the balloon float animation
      const balloonTimeline = gsap.timeline({ repeat: -1 });

      // Float from left (off-screen) to right (off-screen), drifting up
      balloonTimeline.fromTo(pjRef.current,
        { x: -250, y: 80, rotation: 5 },
        {
          x: 450,
          y: -120,
          rotation: -10,
          duration: 8,
          ease: 'none',
        }
      );

      animationsRef.current.push(balloonTimeline as unknown as gsap.core.Tween);

      // Add gentle bobbing motion on top of the drift
      const bobAnim = gsap.to(pjRef.current, {
        y: '+=12',
        duration: 1.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      animationsRef.current.push(bobAnim);

      // Subtle rotation wobble
      const wobbleAnim = gsap.to(pjRef.current, {
        rotation: '+=6',
        duration: 1.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      animationsRef.current.push(wobbleAnim);
    }

    // Subtle wobble for each heart
    heartRefs.current.forEach((element) => {
      if (!element) return;

      // Gentle rotation wobble
      const rotateAnim = gsap.to(element, {
        rotation: 'random(-5, 5)',
        duration: 'random(1.5, 2.5)',
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      animationsRef.current.push(rotateAnim);

      // Subtle vertical bob
      const bobAnim = gsap.to(element, {
        y: 'random(-4, 4)',
        duration: 'random(1.8, 2.8)',
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      animationsRef.current.push(bobAnim);
    });

    return () => {
      animationsRef.current.forEach((anim) => anim.kill());
      animationsRef.current = [];
    };
  }, [isActive]);

  // Split hearts into two rows: 3 on top, 4 on bottom
  const topRowHearts = WEDDING_HEARTS.slice(0, 3);
  const bottomRowHearts = WEDDING_HEARTS.slice(3, 7);

  return (
    <div className="absolute inset-0 overflow-hidden flex flex-col items-center font-sans">
      {/* PJ floating in background */}
      <div
        ref={pjRef}
        className="absolute"
        style={{
          width: PJ_SIZE.width,
          height: PJ_SIZE.height,
          right: '8%',
          top: '65%',
          zIndex: 1,
        }}
      >
        <Image
          src="/images/weddings/pj-floating-away.png"
          alt="PJ floating away"
          width={PJ_SIZE.width}
          height={PJ_SIZE.height}
          className="w-full h-full object-contain"
          priority
        />
      </div>

      {/* Text content - positioned toward middle */}
      <div
        className="absolute text-center flex flex-col items-center"
        style={{
          top: '26%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
        }}
      >
        {/* Title - slides in from left with wiggle */}
        <h2
          ref={titleRef}
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '36px',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            lineHeight: '1.125em',
            textAlign: 'center',
            color: '#23231A',
            whiteSpace: 'nowrap',
            transform: 'translateX(-120%) rotate(-15deg)',
          }}
        >
          We attended <span style={{ fontWeight: 700 }}>7</span> weddings!
        </h2>

        {/* Subtitle - slides in from right with wiggle, then tilts */}
        <div
          ref={subtitleRef}
          className="mt-3"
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
              style={{
                fontFamily: 'var(--font-vt323)',
                fontSize: '30px',
                fontWeight: 400,
                letterSpacing: '-0.04em',
                lineHeight: '1.25em',
                textAlign: 'center',
                color: '#23231A',
              }}
            >
              R.I.P. to our livers
            </p>
          </div>
        </div>

        {/* Hearts grid - 3 on top, 4 on bottom */}
        <div
          className="flex flex-col items-center mt-8"
          style={{ gap: '16px', zIndex: 5 }}
        >
          {/* Top row - 3 hearts */}
          <div className="flex items-center justify-center" style={{ gap: '12px' }}>
            {topRowHearts.map((heart, index) => (
              <div
                key={index}
                ref={(el) => { heartRefs.current[index] = el; }}
                className="relative flex items-center justify-center cursor-pointer"
                style={{
                  width: HEART_SIZE,
                  height: HEART_SIZE,
                }}
                onClick={() => openCarousel(index)}
              >
                <Image
                  src="/images/heart-single.png"
                  alt=""
                  width={HEART_SIZE}
                  height={HEART_SIZE}
                  className="absolute inset-0 w-full h-full object-contain"
                  priority
                />
                <span
                  className="relative z-10 text-center px-2"
                  style={{
                    fontFamily: 'var(--font-vt323)',
                    fontSize: '24px',
                    fontWeight: 500,
                    letterSpacing: '-0.02em',
                    lineHeight: '1.1em',
                    color: '#FFFFFF',
                    textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                    maxWidth: HEART_SIZE - 20,
                  }}
                >
                  {heart.name}
                </span>
              </div>
            ))}
          </div>

          {/* Bottom row - 4 hearts */}
          <div className="flex items-center justify-center" style={{ gap: '12px' }}>
            {bottomRowHearts.map((heart, index) => (
              <div
                key={index + 3}
                ref={(el) => { heartRefs.current[index + 3] = el; }}
                className="relative flex items-center justify-center cursor-pointer"
                style={{
                  width: HEART_SIZE,
                  height: HEART_SIZE,
                }}
                onClick={() => openCarousel(index + 3)}
              >
                <Image
                  src="/images/heart-single.png"
                  alt=""
                  width={HEART_SIZE}
                  height={HEART_SIZE}
                  className="absolute inset-0 w-full h-full object-contain"
                  priority
                />
                <span
                  className="relative z-10 text-center px-2"
                  style={{
                    fontFamily: 'var(--font-vt323)',
                    fontSize: '24px',
                    fontWeight: 500,
                    letterSpacing: '-0.02em',
                    lineHeight: '1.1em',
                    color: '#FFFFFF',
                    textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                    maxWidth: HEART_SIZE - 20,
                  }}
                >
                  {heart.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stacked Polaroid Carousel */}
      {showCarousel && (
        <div
          ref={overlayRef}
          className="absolute inset-0 flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            zIndex: 100,
            touchAction: 'none',
          }}
          onClick={() => setShowCarousel(false)}
          onTouchMove={handleTouchMove}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            className="absolute top-4 right-4 flex items-center justify-center"
            style={{
              width: 44,
              height: 44,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              border: 'none',
              cursor: 'pointer',
              zIndex: 200,
            }}
            onClick={(e) => {
              e.stopPropagation();
              setShowCarousel(false);
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-geist-sans)',
                fontSize: '24px',
                color: '#FFFFFF',
                lineHeight: 1,
              }}
            >
              ✕
            </span>
          </button>

          {/* Stacked Polaroids Container */}
          <div
            className="relative"
            style={{
              width: POLAROID_WIDTH,
              height: POLAROID_HEIGHT,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Render polaroids in z-order */}
            {polaroidOrder.map((weddingIndex, stackPosition) => {
              const wedding = WEDDING_HEARTS[weddingIndex];
              const stackStyle = POLAROID_STACK_STYLES[weddingIndex];
              const isOnTop = stackPosition === polaroidOrder.length - 1;

              return (
                <div
                  key={weddingIndex}
                  className="absolute cursor-pointer"
                  style={{
                    width: POLAROID_WIDTH,
                    height: POLAROID_HEIGHT,
                    transform: `translate(${stackStyle.x}px, ${stackStyle.y}px) rotate(${stackStyle.rotation}deg)`,
                    zIndex: stackPosition + 1,
                    transition: 'z-index 0s, transform 0.3s ease-out',
                    filter: isOnTop ? 'none' : 'brightness(0.95)',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isOnTop) {
                      bringToFront(weddingIndex);
                    }
                  }}
                >
                  {/* Polaroid frame background */}
                  <Image
                    src="/images/polaroid-template.svg"
                    alt=""
                    width={597}
                    height={727}
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    style={{
                      objectFit: 'contain',
                    }}
                    priority
                  />

                  {/* Wedding photo - positioned inside the polaroid white area */}
                  <div
                    className="absolute overflow-hidden pointer-events-none"
                    style={{
                      top: '5.5%',
                      left: '6.5%',
                      width: '87%',
                      height: '71%',
                    }}
                  >
                    <Image
                      src={wedding.image}
                      alt={wedding.name}
                      width={800}
                      height={600}
                      className="w-full h-full"
                      style={{
                        objectFit: 'cover',
                      }}
                      priority
                    />
                  </div>

                  {/* Couple name label - handwriting style on polaroid bottom */}
                  <div
                    className="absolute left-0 right-0 text-center pointer-events-none"
                    style={{
                      bottom: '6%',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-caveat)',
                        fontSize: '32px',
                        fontWeight: 600,
                        color: '#2C2C2C',
                        letterSpacing: '0.02em',
                      }}
                    >
                      {wedding.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hint text */}
          <p
            className="absolute bottom-8 left-0 right-0 text-center"
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '18px',
              color: 'rgba(255, 255, 255, 0.6)',
              zIndex: 150,
            }}
          >
            Tap a polaroid edge to bring it forward
          </p>
        </div>
      )}
    </div>
  );
}
