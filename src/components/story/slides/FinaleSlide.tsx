'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { DAYS_ANIMATIONS, EASING } from '@/config/animations';
import Starburst from '../Starburst';

interface FinaleSlideProps {
  headline: string;
  message: string;
  signature?: string;
  isActive?: boolean;
  onReplay?: () => void;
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

// Get tilt angles from config
const TILT_ANGLES = DAYS_ANIMATIONS['days-subtitle-tilt'].angles;

// 8-bit pixel corner clip path
const PIXEL_CORNERS = `polygon(
  0 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0,
  calc(100% - 8px) 0, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px,
  100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%,
  8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0 calc(100% - 8px)
)`;

export default function FinaleSlide({
  headline,
  message,
  signature,
  isActive = false,
  onReplay,
}: FinaleSlideProps) {
  const [tiltIndex, setTiltIndex] = useState(0);
  const [showReplayButton, setShowReplayButton] = useState(false);

  const headlineRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const signatureRef = useRef<HTMLParagraphElement>(null);
  const replayButtonRef = useRef<HTMLButtonElement>(null);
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

    // Animate headline sliding in from left
    gsap.fromTo(headlineRef.current,
      { x: '-100%', opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.5,
        ease: EASING.stopMotion,
        delay: 0.3,
        onComplete: () => {
          playWiggle(headlineRef.current);
        },
      }
    );

    // Animate message sliding in from right
    gsap.fromTo(messageRef.current,
      { x: '100%', opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.5,
        ease: EASING.stopMotion,
        delay: 0.6,
        onComplete: () => {
          playWiggle(messageRef.current);
        },
      }
    );

    // Animate signature sliding in from bottom
    if (signatureRef.current) {
      gsap.fromTo(signatureRef.current,
        { y: '50px', opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          ease: EASING.stopMotion,
          delay: 0.9,
          onComplete: () => {
            playWiggle(signatureRef.current);
            // Show replay button after signature animation
            setTimeout(() => {
              setShowReplayButton(true);
            }, 500);
          },
        }
      );
    } else {
      // If no signature, show replay button after message
      setTimeout(() => {
        setShowReplayButton(true);
      }, 1200);
    }
  }, [isActive]);

  // Reset when leaving slide
  useEffect(() => {
    if (!isActive && hasAnimatedRef.current) {
      hasAnimatedRef.current = false;
      setShowReplayButton(false);

      if (headlineRef.current) {
        gsap.set(headlineRef.current, { x: '-100%', opacity: 0, rotation: 0 });
      }
      if (messageRef.current) {
        gsap.set(messageRef.current, { x: '100%', opacity: 0, rotation: 0 });
      }
      if (signatureRef.current) {
        gsap.set(signatureRef.current, { y: '50px', opacity: 0, rotation: 0 });
      }
    }
  }, [isActive]);

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center ds-page-padding font-sans overflow-hidden"
      style={{ backgroundColor: '#141414' }}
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
      <div className="relative z-10 text-center max-w-md">
        <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)` }}>
          <h1
            ref={headlineRef}
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontSize: '48px',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: '#EFF1ED',
              marginBottom: '24px',
              opacity: 0,
              transform: 'translateX(-100%)',
            }}
          >
            {headline}
          </h1>
        </div>

        <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)` }}>
          <p
            ref={messageRef}
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '24px',
              lineHeight: '1.4em',
              color: 'rgba(239, 241, 237, 0.8)',
              marginBottom: '32px',
              opacity: 0,
              transform: 'translateX(100%)',
            }}
          >
            {message}
          </p>
        </div>

        {signature && (
          <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)` }}>
            <p
              ref={signatureRef}
              style={{
                fontFamily: 'var(--font-vt323)',
                fontSize: '20px',
                color: 'rgba(239, 241, 237, 0.6)',
                fontStyle: 'italic',
                opacity: 0,
                transform: 'translateY(50px)',
              }}
            >
              {signature}
            </p>
          </div>
        )}

        {/* Replay button - 8-bit yellow style */}
        {onReplay && (
          <div
            style={{
              marginTop: '40px',
              opacity: showReplayButton ? 1 : 0,
              transform: showReplayButton ? 'translateY(0)' : 'translateY(20px)',
              transition: 'opacity 400ms ease-out, transform 400ms ease-out',
            }}
          >
            <button
              ref={replayButtonRef}
              onClick={onReplay}
              style={{
                fontFamily: 'var(--font-vt323)',
                fontSize: '24px',
                fontWeight: 400,
                padding: '14px 32px',
                backgroundColor: '#FBCC23',
                color: '#141414',
                clipPath: PIXEL_CORNERS,
                cursor: 'pointer',
                border: 'none',
              }}
            >
              Replay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
