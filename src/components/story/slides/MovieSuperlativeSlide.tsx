'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import Starburst from '../Starburst';

interface MovieSuperlativeSlideProps {
  isActive?: boolean;
}

// Starburst positions (x, y in %, delay in ms, size in px)
const STARBURST_POSITIONS = [
  { x: 8, y: 10, delay: 200, size: 18 },
  { x: 92, y: 15, delay: 500, size: 16 },
  { x: 5, y: 45, delay: 350, size: 20 },
  { x: 95, y: 50, delay: 700, size: 17 },
  { x: 12, y: 80, delay: 100, size: 19 },
  { x: 88, y: 85, delay: 450, size: 15 },
  { x: 50, y: 5, delay: 600, size: 17 },
  { x: 15, y: 92, delay: 300, size: 16 },
  { x: 85, y: 90, delay: 800, size: 18 },
];

export default function MovieSuperlativeSlide({ isActive = false }: MovieSuperlativeSlideProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (isActive) {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      // Reset elements
      gsap.set(captionRef.current, { opacity: 0, y: 20, filter: 'blur(8px)' });
      gsap.set(titleRef.current, { opacity: 0, scale: 0.9, filter: 'blur(10px)' });
      gsap.set(descriptionRef.current, { opacity: 0, y: 20, filter: 'blur(8px)' });

      const tl = gsap.timeline({ delay: 0.3 });
      timelineRef.current = tl;

      // Animate caption
      tl.to(captionRef.current, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.6,
        ease: 'power2.out',
      });

      // Animate title with pop
      tl.to(titleRef.current, {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.7,
        ease: 'back.out(1.4)',
      }, '-=0.3');

      // Animate description
      tl.to(descriptionRef.current, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.6,
        ease: 'power2.out',
      }, '-=0.3');
    }

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [isActive]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 font-sans overflow-hidden flex flex-col items-center justify-center ds-page-padding"
      style={{
        backgroundColor: '#141414',
      }}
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

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Caption */}
        <div
          ref={captionRef}
          className="opacity-0 text-center uppercase mb-4"
          style={{
            fontFamily: 'var(--font-vt323)',
            fontSize: '20px',
            letterSpacing: '0.1em',
            color: 'rgba(255, 255, 255, 0.6)',
          }}
        >
          Your Moviegoer Superlative
        </div>

        {/* Title */}
        <div
          ref={titleRef}
          className="opacity-0 text-center mb-6"
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '42px',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: '#EFF1ED',
          }}
        >
          The Arthouse Adventurers
        </div>

        {/* Description */}
        <div
          ref={descriptionRef}
          className="opacity-0 text-center"
          style={{
            fontFamily: 'var(--font-vt323)',
            fontSize: '24px',
            lineHeight: '1.4em',
            color: 'rgba(255, 255, 255, 0.8)',
            maxWidth: '320px',
          }}
        >
          A24 by night, Pixar by day. This moviegoing duo follow auteurs into the shadows and skip out into the light. Horror doesn&apos;t scare you. Boring does.
        </div>
      </div>
    </div>
  );
}
