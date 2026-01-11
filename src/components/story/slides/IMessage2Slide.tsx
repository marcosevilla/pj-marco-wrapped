'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { EASING } from '@/config/animations';
import Starburst from '../Starburst';

interface IMessage2SlideProps {
  isActive?: boolean;
}

// Starburst positions (x, y in %, delay in ms, size in px)
const STARBURST_POSITIONS = [
  { x: 15, y: 12, delay: 0, size: 17 },
  { x: 88, y: 8, delay: 400, size: 19 },
  { x: 8, y: 35, delay: 800, size: 15 },
  { x: 92, y: 30, delay: 200, size: 18 },
  { x: 20, y: 75, delay: 600, size: 20 },
  { x: 85, y: 70, delay: 300, size: 16 },
  { x: 10, y: 88, delay: 900, size: 17 },
  { x: 75, y: 85, delay: 500, size: 19 },
  { x: 50, y: 5, delay: 700, size: 15 },
  { x: 95, y: 55, delay: 150, size: 18 },
];

// Text lines to animate in sequence
// textOffset: negative = shift left, positive = shift right (away from bubble tail)
// align: 'left' for received (grey), 'right' for sent (blue), 'center' for title
// Bubble dimensions: 175x65 (scaled down 2x from 350x130)
const BUBBLE_WIDTH = 175;
const BUBBLE_HEIGHT = 65;
const CONTAINER_WIDTH = 280; // Width of the message container for alignment
const TEXT_LINES = [
  { text: 'We lived.', isTitle: false, bubble: '/images/imessage/we-lived-bubble.svg', textColor: '#FFFFFF', textOffset: -8, align: 'right' as const },
  { text: 'We laughed.', isTitle: false, bubble: '/images/imessage/we-laughed-bubble.svg', textColor: '#000000', textOffset: 11, align: 'left' as const },
  { text: 'We yapped.', isTitle: false, bubble: '/images/imessage/we-yapped-bubble.svg', textColor: '#FFFFFF', textOffset: -8, align: 'right' as const },
  { text: "And we love a good yap session via text. Let's look back at our year according to iMessage...", isTitle: true, bubble: null, textColor: '#EFF1ED', textOffset: 0, align: 'center' as const },
];

export default function IMessage2Slide({ isActive = false }: IMessage2SlideProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasAnimatedRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Animation sequence
  useEffect(() => {
    if (!isActive || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const tl = gsap.timeline();
    timelineRef.current = tl;

    // Animate each text line in sequence
    TEXT_LINES.forEach((_, index) => {
      // Show this text element
      tl.call(() => setVisibleCount(index + 1));

      // Animate the new text sliding up from bottom to center
      tl.fromTo(
        textRefs.current[index],
        {
          y: '100vh',
          opacity: 1,
        },
        {
          y: 0,
          duration: 0.4,
          ease: EASING.stopMotion,
        },
        index === 0 ? 0 : '+=0' // First one starts immediately, others follow
      );

      // If there are previous texts, move them up to make room
      if (index > 0) {
        // Move all previous texts up simultaneously with the new one entering
        for (let i = 0; i < index; i++) {
          tl.to(
            textRefs.current[i],
            {
              y: `-=${getOffsetForIndex(index, i)}`,
              duration: 0.4,
              ease: EASING.stopMotion,
            },
            '<' // Start at same time as the new text animation
          );
        }
      }

      // Add pause after each text (except the last one)
      if (index < TEXT_LINES.length - 1) {
        tl.addPause('+=0.4');
        // Resume after pause
        tl.call(() => {}, [], '+=0');
      }
    });

    // Auto-resume pauses after delay
    const resumeTimeline = () => {
      if (timelineRef.current && timelineRef.current.paused()) {
        timelineRef.current.resume();
      }
    };

    // Set up intervals to resume the timeline after each pause
    const pauseDelay = 400; // 0.4s
    const animDuration = 400; // rough animation duration

    const timeouts: NodeJS.Timeout[] = [];
    for (let i = 1; i < TEXT_LINES.length; i++) {
      const delay = (animDuration + pauseDelay) * i;
      timeouts.push(setTimeout(resumeTimeline, delay));
    }

    return () => {
      timeouts.forEach(clearTimeout);
      tl.kill();
    };
  }, [isActive]);

  // Reset when leaving slide
  useEffect(() => {
    if (!isActive && hasAnimatedRef.current) {
      hasAnimatedRef.current = false;
      setVisibleCount(0);

      // Reset all text positions
      textRefs.current.forEach((ref) => {
        if (ref) {
          gsap.set(ref, { y: '100vh', opacity: 1 });
        }
      });

      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
    }
  }, [isActive]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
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

      {/* Text container - fixed width for message alignment */}
      <div className="flex flex-col gap-1" style={{ width: CONTAINER_WIDTH }}>
        {TEXT_LINES.map((line, index) => (
          <div
            key={index}
            ref={(el) => { textRefs.current[index] = el; }}
            className="flex"
            style={{
              opacity: visibleCount > index ? 1 : 0,
              transform: 'translateY(100vh)',
              justifyContent: line.align === 'right' ? 'flex-end' : line.align === 'left' ? 'flex-start' : 'center',
            }}
          >
            {line.isTitle ? (
              <h1
                style={{
                  fontFamily: 'var(--font-geist-sans)',
                  fontSize: '28px',
                  fontWeight: 500,
                  letterSpacing: '-0.04em',
                  lineHeight: '1.25em',
                  color: line.textColor,
                  margin: 0,
                  textAlign: 'center',
                  maxWidth: '320px',
                }}
              >
                {line.text}
              </h1>
            ) : (
              <div className="relative" style={{ width: BUBBLE_WIDTH, height: BUBBLE_HEIGHT }}>
                {/* Bubble background */}
                <Image
                  src={line.bubble!}
                  alt=""
                  width={BUBBLE_WIDTH}
                  height={BUBBLE_HEIGHT}
                  className="absolute inset-0"
                  priority
                />
                {/* Text overlay */}
                <span
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    fontFamily: 'var(--font-vt323)',
                    fontSize: '30px',
                    fontWeight: 500,
                    lineHeight: '0.78em',
                    color: line.textColor,
                    textAlign: 'center',
                    transform: `translateX(${line.textOffset}px)`,
                  }}
                >
                  {line.text}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Calculate how much to offset previous texts when new one enters
function getOffsetForIndex(newIndex: number, existingIndex: number): number {
  // Bubble elements are 65px tall + 4px gap
  const bubbleHeight = 69;
  // Title is smaller (~45px + gap)
  const titleHeight = 49;

  // When the title (index 3) enters, use title height
  // Otherwise use bubble height
  if (newIndex === 3) {
    return titleHeight;
  }
  return bubbleHeight;
}
