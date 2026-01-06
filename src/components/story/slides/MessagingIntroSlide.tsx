'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import Counter from '../Counter';

interface MessagingIntroSlideProps {
  isActive?: boolean;
}

export default function MessagingIntroSlide({ isActive = false }: MessagingIntroSlideProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const stat1Ref = useRef<HTMLDivElement>(null);
  const stat2Ref = useRef<HTMLDivElement>(null);
  const stat3Ref = useRef<HTMLDivElement>(null);
  const stat4Ref = useRef<HTMLDivElement>(null);
  const arrowsRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const [currentStat, setCurrentStat] = useState(0);
  const [showCounter, setShowCounter] = useState(false);
  const [showBars, setShowBars] = useState(false);
  const [marcoEmojiFlipped, setMarcoEmojiFlipped] = useState(false);
  const [pjEmojiFlipped, setPjEmojiFlipped] = useState(false);

  const totalStats = 4;

  // Get ref for a stat by index
  const getStatRef = useCallback((index: number) => {
    if (index === 0) return stat1Ref;
    if (index === 1) return stat2Ref;
    if (index === 2) return stat3Ref;
    if (index === 3) return stat4Ref;
    return stat1Ref;
  }, []);

  // Navigate to next stat
  const goToNext = useCallback(() => {
    if (currentStat < totalStats - 1) {
      const currentRef = getStatRef(currentStat);
      const nextRef = getStatRef(currentStat + 1);

      // Animate current stat out to left
      gsap.to(currentRef.current, {
        x: -400,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
      });

      // Animate next stat in from right
      gsap.fromTo(
        nextRef.current,
        { x: 400, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
          delay: 0.1,
          onComplete: () => {
            if (currentStat + 1 === 1) setShowBars(true);
          },
        }
      );

      // Reset emoji flips when navigating to stat 4
      if (currentStat + 1 === 3) {
        setMarcoEmojiFlipped(false);
        setPjEmojiFlipped(false);
      }

      setCurrentStat(currentStat + 1);
    }
  }, [currentStat, getStatRef]);

  // Navigate to previous stat
  const goToPrev = useCallback(() => {
    if (currentStat > 0) {
      const currentRef = getStatRef(currentStat);
      const prevRef = getStatRef(currentStat - 1);

      // Animate current stat out to right
      gsap.to(currentRef.current, {
        x: 400,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
      });

      // Animate previous stat in from left
      gsap.fromTo(
        prevRef.current,
        { x: -400, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
          delay: 0.1,
        }
      );

      if (currentStat === 1) setShowBars(false);
      setCurrentStat(currentStat - 1);
    }
  }, [currentStat, getStatRef]);

  // Navigate to specific stat
  const goToStat = useCallback((targetIndex: number) => {
    if (targetIndex === currentStat) return;
    if (targetIndex > currentStat) {
      // Going forward
      const currentRef = getStatRef(currentStat);
      const targetRef = getStatRef(targetIndex);

      gsap.to(currentRef.current, {
        x: -400,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
      });

      gsap.fromTo(
        targetRef.current,
        { x: 400, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
          delay: 0.1,
          onComplete: () => {
            if (targetIndex === 1) setShowBars(true);
            if (targetIndex === 3) {
              setMarcoEmojiFlipped(false);
              setPjEmojiFlipped(false);
            }
          },
        }
      );
    } else {
      // Going backward
      const currentRef = getStatRef(currentStat);
      const targetRef = getStatRef(targetIndex);

      gsap.to(currentRef.current, {
        x: 400,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
      });

      gsap.fromTo(
        targetRef.current,
        { x: -400, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
          delay: 0.1,
          onComplete: () => {
            if (targetIndex === 3) {
              setMarcoEmojiFlipped(false);
              setPjEmojiFlipped(false);
            }
          },
        }
      );

      if (targetIndex < 1) setShowBars(false);
    }

    setCurrentStat(targetIndex);
  }, [currentStat, getStatRef]);

  // Initial animation
  useEffect(() => {
    if (isActive) {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      // Reset state
      setShowCounter(false);
      setShowBars(false);
      setCurrentStat(0);
      setMarcoEmojiFlipped(false);
      setPjEmojiFlipped(false);

      // Reset elements to initial state
      gsap.set(headerRef.current, { opacity: 0, y: -20 });
      gsap.set(stat1Ref.current, { opacity: 0, x: 100, filter: 'blur(10px)' });
      gsap.set(stat2Ref.current, { opacity: 0, x: 400 });
      gsap.set(stat3Ref.current, { opacity: 0, x: 400 });
      gsap.set(stat4Ref.current, { opacity: 0, x: 400 });
      gsap.set(arrowsRef.current, { opacity: 0 });

      const tl = gsap.timeline({ delay: 0.3 });
      timelineRef.current = tl;

      // Header fades in
      tl.to(headerRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
      });

      // First stat slides in
      tl.to(stat1Ref.current, {
        opacity: 1,
        x: 0,
        filter: 'blur(0px)',
        duration: 0.8,
        ease: 'power2.out',
        onStart: () => setShowCounter(true),
      }, '-=0.2');

      // Arrows fade in
      tl.to(arrowsRef.current, {
        opacity: 1,
        duration: 0.4,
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
      className="absolute inset-0 font-sans overflow-hidden flex flex-col"
      style={{
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      {/* Header */}
      <div
        ref={headerRef}
        className="opacity-0 ds-page-top ds-page-padding text-center"
      >
        <h2 className="ds-header ds-text-primary">
          Messages
        </h2>
      </div>

      {/* Stats container */}
      <div className="flex-1 flex items-center justify-center relative">
        {/* Navigation arrows */}
        <div
          ref={arrowsRef}
          className="absolute inset-x-0 flex items-center justify-between px-4 opacity-0"
          style={{ zIndex: 10 }}
        >
          {/* Left arrow */}
          <button
            onClick={goToPrev}
            disabled={currentStat === 0}
            className="ds-nav-arrow"
            aria-label="Previous stat"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Right arrow */}
          <button
            onClick={goToNext}
            disabled={currentStat === totalStats - 1}
            className="ds-nav-arrow"
            aria-label="Next stat"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Stat 1: Total messages */}
        <div
          ref={stat1Ref}
          className="absolute text-center flex flex-col items-center gap-4 ds-page-padding"
        >
          <div className="ds-stat ds-text-primary">
            {showCounter ? (
              <Counter end={15930} duration={1200} delay={0} />
            ) : (
              '0'
            )}
          </div>
          <div className="ds-body ds-text-secondary" style={{ maxWidth: '280px' }}>
            We love to yap. This year we exchanged{' '}
            <span style={{ fontWeight: 700 }}>15,930</span> texts.
          </div>
        </div>

        {/* Stat 2: Messages by person */}
        <div
          ref={stat2Ref}
          className="absolute flex flex-col items-center gap-6 ds-page-padding opacity-0 w-full"
        >
          {/* Bar chart */}
          <div className="flex flex-col gap-4 w-full" style={{ maxWidth: '340px' }}>
            {/* Marco's bar */}
            <div className="relative">
              <div
                className="rounded-lg flex items-center justify-between px-4 py-3"
                style={{
                  backgroundColor: '#FB9723',
                  width: showBars ? '100%' : '0%',
                  transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                  minHeight: '72px',
                }}
              >
                <div className="flex flex-col gap-0.5">
                  <span className="ds-header" style={{ color: '#FFFFFF' }}>8,430 messages</span>
                  <span className="ds-label" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>53%</span>
                </div>
                <span className="ds-header" style={{ color: '#FFFFFF' }}>Marco</span>
              </div>
            </div>

            {/* PJ's bar */}
            <div className="relative">
              <div
                className="rounded-lg flex items-center justify-between px-4 py-3"
                style={{
                  backgroundColor: '#272727',
                  width: showBars ? '88%' : '0%',
                  transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.15s',
                  minHeight: '72px',
                }}
              >
                <div className="flex flex-col gap-0.5">
                  <span className="ds-header ds-text-on-dark">7,500 messages</span>
                  <span className="ds-label ds-text-on-dark-secondary">47%</span>
                </div>
                <span className="ds-header ds-text-on-dark">PJ</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stat 3: Longest streak */}
        <div
          ref={stat3Ref}
          className="absolute text-center flex flex-col items-center gap-4 ds-page-padding opacity-0"
        >
          <div className="ds-body ds-text-secondary">
            Marco & PJ&apos;s longest streak
          </div>
          <div className="ds-stat ds-text-primary">
            140 days
          </div>
        </div>

        {/* Stat 4: Top Emojis with flip reveal */}
        <div
          ref={stat4Ref}
          className="absolute flex flex-col items-center gap-6 ds-page-padding opacity-0 w-full"
        >
          {/* Two flip cards side by side */}
          <div className="flex items-center justify-center" style={{ gap: '32px' }}>
            {/* Left card - Marco's emoji */}
            <div className="flex flex-col items-center gap-3">
              <div className="ds-label ds-text-secondary text-center">
                Marco&apos;s #1 Emoji
              </div>

              {/* Flip card container */}
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  perspective: '1000px',
                  cursor: 'pointer',
                }}
                onClick={() => setMarcoEmojiFlipped(true)}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    transformStyle: 'preserve-3d',
                    transform: marcoEmojiFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {/* Front face - Question mark */}
                  <div
                    className="absolute inset-0 rounded-full flex items-center justify-center ds-stat ds-text-tertiary"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      border: '3px dashed var(--text-tertiary-light)',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      fontSize: 'var(--font-stat)',
                    }}
                  >
                    ?
                  </div>

                  {/* Back face - Emoji */}
                  <div
                    className="absolute inset-0 rounded-full flex flex-col items-center justify-center"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      backgroundColor: 'rgba(255, 255, 255, 0.15)',
                      border: '3px solid rgba(255, 255, 255, 0.3)',
                    }}
                  >
                    <span className="ds-stat">❤️</span>
                  </div>
                </div>
              </div>

              {/* Usage count - appears after flip */}
              <div
                className="ds-header ds-text-primary"
                style={{
                  opacity: marcoEmojiFlipped ? 1 : 0,
                  transform: marcoEmojiFlipped ? 'translateY(0)' : 'translateY(-10px)',
                  transition: 'opacity 0.4s ease-out 0.3s, transform 0.4s ease-out 0.3s',
                }}
              >
                191x
              </div>
            </div>

            {/* Right card - PJ's emoji */}
            <div className="flex flex-col items-center gap-3">
              <div className="ds-label ds-text-secondary text-center">
                PJ&apos;s top emoji
              </div>

              {/* Flip card container */}
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  perspective: '1000px',
                  cursor: 'pointer',
                }}
                onClick={() => setPjEmojiFlipped(true)}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    transformStyle: 'preserve-3d',
                    transform: pjEmojiFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {/* Front face - Question mark */}
                  <div
                    className="absolute inset-0 rounded-full flex items-center justify-center ds-stat ds-text-tertiary"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      border: '3px dashed var(--text-tertiary-light)',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      fontSize: 'var(--font-stat)',
                    }}
                  >
                    ?
                  </div>

                  {/* Back face - Emoji */}
                  <div
                    className="absolute inset-0 rounded-full flex flex-col items-center justify-center"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      backgroundColor: 'rgba(255, 255, 255, 0.15)',
                      border: '3px solid rgba(255, 255, 255, 0.3)',
                    }}
                  >
                    <span className="ds-stat">😭</span>
                  </div>
                </div>
              </div>

              {/* Usage count - appears after flip */}
              <div
                className="ds-header ds-text-primary"
                style={{
                  opacity: pjEmojiFlipped ? 1 : 0,
                  transform: pjEmojiFlipped ? 'translateY(0)' : 'translateY(-10px)',
                  transition: 'opacity 0.4s ease-out 0.3s, transform 0.4s ease-out 0.3s',
                }}
              >
                51x
              </div>
            </div>
          </div>

          {/* Tap to reveal instruction */}
          <div
            className="ds-label ds-text-tertiary"
            style={{
              opacity: (marcoEmojiFlipped && pjEmojiFlipped) ? 0 : 1,
              transition: 'opacity 0.3s ease-out',
            }}
          >
            Tap to reveal
          </div>
        </div>
      </div>

      {/* Pagination dots */}
      <div className="ds-page-bottom flex justify-center gap-2">
        {[0, 1, 2, 3].map((index) => (
          <button
            key={index}
            onClick={() => goToStat(index)}
            className={`ds-dot ${index === currentStat ? 'ds-dot-active' : ''}`}
            aria-label={`Go to stat ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
