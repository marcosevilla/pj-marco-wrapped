'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface MovieSuperlativeSlideProps {
  isActive?: boolean;
}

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
        background: 'var(--bg-primary)',
      }}
    >
      {/* Caption */}
      <div
        ref={captionRef}
        className="opacity-0 text-center ds-caption ds-text-tertiary uppercase mb-4"
        style={{ letterSpacing: '0.1em' }}
      >
        Your Moviegoer Superlative
      </div>

      {/* Title */}
      <div
        ref={titleRef}
        className="opacity-0 text-center mb-6 ds-stat"
        style={{
          color: 'var(--movies-pop)',
        }}
      >
        The Arthouse Adventurers
      </div>

      {/* Description */}
      <div
        ref={descriptionRef}
        className="opacity-0 text-center ds-body ds-text-secondary"
        style={{ maxWidth: '320px' }}
      >
        A24 by night, Pixar by day. You follow auteurs into the shadows and skip out into the light. Horror doesn&apos;t scare you—boring does.
      </div>
    </div>
  );
}
