'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface LoveSlideProps {
  isActive?: boolean;
}

interface FloatingHeart {
  id: number;
  x: number; // vertical position (top %)
  size: number;
  startX?: number; // optional starting X offset for pre-spawned hearts
}

// Stop motion tilting text component
function TiltingText({ text }: { text: string }) {
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!textRef.current) return;

    const element = textRef.current;
    const tiltAngle = 8;

    const doTilt = () => {
      const pauseDuration = 0.3 + Math.random() * 0.4;

      gsap.timeline()
        .to(element, {
          rotation: tiltAngle,
          duration: 0.4,
          ease: 'steps(3)',
        })
        .to(element, {
          rotation: -tiltAngle * 0.5,
          duration: 0.35,
          ease: 'steps(3)',
        })
        .to(element, {
          rotation: 0,
          duration: 0.25,
          ease: 'steps(2)',
        })
        .call(() => {
          gsap.delayedCall(pauseDuration, doTilt);
        });
    };

    gsap.delayedCall(0.5, doTilt);

    return () => {
      gsap.killTweensOf(element);
    };
  }, []);

  return (
    <p
      ref={textRef}
      style={{
        fontFamily: 'var(--font-geist-mono)',
        fontSize: '20px',
        fontWeight: 500,
        letterSpacing: '-0.06em',
        lineHeight: '1.25em',
        textAlign: 'center',
        color: '#23231A',
        display: 'inline-block',
      }}
    >
      {text}
    </p>
  );
}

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
    const swayAmount = 20 + Math.random() * 30;
    const swayDuration = 2.5 + Math.random() * 1.5;
    const rotationAmount = -8 + Math.random() * 16;

    const containerWidth = window.innerWidth;
    const startX = startXRef.current;
    const totalDistance = containerWidth + 100;
    const remainingDistance = totalDistance - startX;

    // Base speed: cross full screen in 14 seconds
    const baseSpeed = totalDistance / 14;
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
  const heartIdRef = useRef(0);

  // Remove heart after animation completes
  const removeHeart = (id: number) => {
    setHearts(prev => prev.filter(h => h.id !== id));
  };

  // Start heart emission immediately on mount
  useEffect(() => {
    // Pre-spawn hearts already mid-flight across the screen, spread vertically
    const screenWidth = window.innerWidth;
    const preSpawnConfigs = [
      { xPos: 0.1, yPos: 20 },
      { xPos: 0.25, yPos: 55 },
      { xPos: 0.4, yPos: 35 },
      { xPos: 0.55, yPos: 70 },
      { xPos: 0.7, yPos: 15 },
      { xPos: 0.85, yPos: 50 },
    ];

    const initialHearts: FloatingHeart[] = preSpawnConfigs.map(({ xPos, yPos }) => ({
      id: heartIdRef.current++,
      x: yPos + Math.random() * 10 - 5,
      size: 20 + Math.random() * 40,
      startX: screenWidth * xPos,
    }));

    setHearts(initialHearts);

    // Track vertical zones for even distribution
    let nextZone = 0;
    const zones = [10, 25, 40, 55, 70, 85];

    // Even spawning at consistent intervals
    const spawnInterval = setInterval(() => {
      const newHeart: FloatingHeart = {
        id: heartIdRef.current++,
        x: zones[nextZone] + Math.random() * 8 - 4,
        size: 20 + Math.random() * 40,
        startX: 0,
      };
      setHearts(prev => [...prev, newHeart]);
      nextZone = (nextZone + 1) % zones.length;
    }, 600);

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
        className="absolute text-center"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <TiltingText text="In 2025," />
        <p
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '40px',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            lineHeight: '1.125em',
            textAlign: 'center',
            color: '#23231A',
            marginTop: '18px',
          }}
        >
          Love was in the air...
        </p>
      </div>
    </div>
  );
}
