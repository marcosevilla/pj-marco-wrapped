'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface WeddingsSlideProps {
  isActive?: boolean;
}

interface FloatingHeart {
  id: number;
  x: number;
  size: number;
  startX?: number;
}

// Wedding images data
const WEDDING_IMAGES = [
  { src: '/images/weddings/wedding-ariel-kat.jpeg', width: 113, height: 150 },
  { src: '/images/weddings/wedding-pre-chris.jpeg', width: 119, height: 159 },
  { src: '/images/weddings/wedding-nat-joe.jpeg', width: 122, height: 162 },
  { src: '/images/weddings/wedding-erika-miles.jpeg', width: 117, height: 156 },
  { src: '/images/weddings/wedding-matt-brittany.jpeg', width: 124, height: 165 },
  { src: '/images/weddings/wedding-amber-julian.jpeg', width: 151, height: 113 },
  { src: '/images/weddings/wedding-alec-kevin.jpeg', width: 112, height: 150 },
];

// Couple names
const COUPLE_NAMES = [
  'Kat + Ariel',
  'Chris + Pre',
  'Nat + Joe',
  'Miles + Erika',
  'Matt + Brittney',
  'Amber + Julian',
  'Alec + Kevin',
];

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
    <h2
      ref={textRef}
      style={{
        fontFamily: 'var(--font-geist-sans)',
        fontSize: '40px',
        fontWeight: 500,
        letterSpacing: '-0.04em',
        lineHeight: '1.125em',
        textAlign: 'center',
        color: '#23231A',
        display: 'inline-block',
      }}
    >
      {text}
    </h2>
  );
}

// Floating heart component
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

    const baseSpeed = totalDistance / 14;
    const duration = remainingDistance / baseSpeed;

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
  }, []);

  return (
    <div
      ref={heartRef}
      className="absolute floating-heart"
      style={{
        left: '-60px',
        top: `${heart.x}%`,
        width: `${heart.size}px`,
        height: `${heart.size}px`,
        zIndex: 0,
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

// Infinite marquee component for wedding images
function WeddingMarquee() {
  const marqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!marqueeRef.current) return;

    const marquee = marqueeRef.current;
    const imageSet = marquee.querySelector('.image-set') as HTMLElement;
    if (!imageSet) return;

    // Get the width of one complete set including gap
    const gap = 16; // gap-4 = 16px
    const width = imageSet.offsetWidth + gap;

    // Start from negative width so images come from left, scroll to the right
    gsap.set(marquee, { x: -width });

    // Animate towards the right (increasing x)
    const tween = gsap.to(marquee, {
      x: 0,
      duration: 18,
      ease: 'none',
      repeat: -1,
    });

    return () => {
      tween.kill();
    };
  }, []);

  const renderImageSet = (keyPrefix: string) => (
    <div className="image-set flex items-center gap-4 flex-shrink-0">
      {WEDDING_IMAGES.map((img, index) => (
        <div
          key={`${keyPrefix}-${index}`}
          className="flex-shrink-0 relative"
          style={{
            width: img.width,
            height: img.height,
            border: '2px solid #23231A',
            overflow: 'hidden',
          }}
        >
          <Image
            src={img.src}
            alt=""
            width={img.width * 2}
            height={img.height * 2}
            className="w-full h-full object-cover"
          />
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-screen overflow-hidden" style={{ marginLeft: 'calc(-50vw + 50%)' }}>
      <div
        ref={marqueeRef}
        className="flex items-center gap-4"
      >
        {renderImageSet('set1')}
        {renderImageSet('set2')}
        {renderImageSet('set3')}
      </div>
    </div>
  );
}

export default function WeddingsSlide({ isActive = false }: WeddingsSlideProps) {
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const heartIdRef = useRef(0);

  const removeHeart = (id: number) => {
    setHearts(prev => prev.filter(h => h.id !== id));
  };

  // Start heart emission immediately on mount
  useEffect(() => {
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

    let nextZone = 0;
    const zones = [10, 25, 40, 55, 70, 85];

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
    <div className="absolute inset-0 overflow-hidden flex flex-col items-center font-sans">
      {/* Floating hearts */}
      {hearts.map((heart) => (
        <FloatingHeartElement
          key={heart.id}
          heart={heart}
          onComplete={() => removeHeart(heart.id)}
        />
      ))}

      {/* Header with tilt animation */}
      <div
        className="absolute text-center"
        style={{
          top: '18%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1,
        }}
      >
        <TiltingText text="We attended 7 weddings!" />
      </div>

      {/* Wedding images marquee */}
      <div
        className="absolute w-full"
        style={{
          top: '40%',
          zIndex: 1,
        }}
      >
        <WeddingMarquee />
      </div>

      {/* Couple names numbered list */}
      <ol
        className="absolute"
        style={{
          top: '68%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1,
          listStyleType: 'decimal',
          listStylePosition: 'inside',
          padding: 0,
          margin: 0,
        }}
      >
        {COUPLE_NAMES.map((name, index) => (
          <li
            key={index}
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontSize: '16px',
              fontWeight: 400,
              letterSpacing: '-0.06em',
              lineHeight: '1.5625em',
              textAlign: 'left',
              color: '#23231A',
            }}
          >
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}
