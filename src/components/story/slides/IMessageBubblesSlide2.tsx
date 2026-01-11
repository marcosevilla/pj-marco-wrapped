'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { IMESSAGE_ANIMATIONS } from '@/config/animations';
import Starburst from '../Starburst';

interface IMessageBubblesSlide2Props {
  isActive?: boolean;
}

// Starburst positions (x, y in %, delay in ms, size in px)
const STARBURST_POSITIONS = [
  { x: 10, y: 8, delay: 200, size: 17 },
  { x: 92, y: 12, delay: 600, size: 19 },
  { x: 6, y: 38, delay: 400, size: 15 },
  { x: 94, y: 42, delay: 800, size: 18 },
  { x: 12, y: 72, delay: 100, size: 20 },
  { x: 86, y: 78, delay: 500, size: 16 },
  { x: 18, y: 90, delay: 300, size: 17 },
  { x: 80, y: 85, delay: 700, size: 19 },
  { x: 55, y: 5, delay: 250, size: 15 },
  { x: 4, y: 58, delay: 850, size: 18 },
];

// Links shared data by platform
const LINKS_DATA = [
  { platform: 'Twitter', pjCount: 366, marcoCount: 305, pjHigher: true },
  { platform: 'TikTok', pjCount: 159, marcoCount: 171, pjHigher: false },
  { platform: 'Instagram', pjCount: 14, marcoCount: 5, pjHigher: true },
];

// Stats grid data (2x2 grid)
const STATS_GRID = [
  { value: '3 PM', label: '🏔️ Peak texting', position: 'top-left' },
  { value: 'Wed', label: '☀️ Busiest day', position: 'top-right' },
  { value: '120 days', label: '🔥 Longest streak', position: 'bottom-left' },
  { value: 'Jun 11', label: '📈 Busiest date', position: 'bottom-right' },
];

// 8-bit pixel corner clip path (reusable)
const PIXEL_CORNERS = `polygon(
  0 12px, 6px 12px, 6px 6px, 12px 6px, 12px 0,
  calc(100% - 12px) 0, calc(100% - 12px) 6px, calc(100% - 6px) 6px, calc(100% - 6px) 12px, 100% 12px,
  100% calc(100% - 12px), calc(100% - 6px) calc(100% - 12px), calc(100% - 6px) calc(100% - 6px), calc(100% - 12px) calc(100% - 6px), calc(100% - 12px) 100%,
  12px 100%, 12px calc(100% - 6px), 6px calc(100% - 6px), 6px calc(100% - 12px), 0 calc(100% - 12px)
)`;

// Links shared card component
function LinksSharedCard() {
  return (
    <div
      className="flex flex-col"
      style={{
        backgroundColor: '#FFFFFF',
        padding: '40px',
        gap: '40px',
        width: '400px',
        clipPath: PIXEL_CORNERS,
      }}
    >
      {/* Title */}
      <div className="flex items-center" style={{ gap: '8px' }}>
        <span
          style={{
            fontFamily: 'var(--font-vt323)',
            fontWeight: 400,
            fontSize: '36px',
            lineHeight: '1em',
            letterSpacing: '-0.02em',
            color: '#000000',
          }}
        >
          🔗
        </span>
        <span
          style={{
            fontFamily: 'var(--font-vt323)',
            fontWeight: 400,
            fontSize: '36px',
            lineHeight: '1em',
            letterSpacing: '-0.02em',
            color: '#000000',
          }}
        >
          1,123
        </span>
        <span
          style={{
            fontFamily: 'var(--font-vt323)',
            fontWeight: 400,
            fontSize: '36px',
            lineHeight: '1em',
            letterSpacing: '-0.02em',
            color: '#000000',
          }}
        >
          links shared
        </span>
      </div>

      {/* Platform stats table */}
      <div className="flex flex-col" style={{ gap: '12px' }}>
        {/* Header row with profile pics */}
        <div
          className="flex items-end justify-between"
          style={{ paddingBottom: '8px' }}
        >
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 400,
              fontSize: '20px',
              lineHeight: '1em',
              letterSpacing: '-0.034em',
              color: '#000000',
              width: '100px',
            }}
          >
            {/* Empty for alignment */}
          </span>
          {/* PJ column header */}
          <div className="flex flex-col items-center" style={{ gap: '6px', width: '60px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#E9E9EB',
                border: '1px solid #E9E9EB',
                overflow: 'hidden',
              }}
            >
              <Image
                src="/images/avatars/marco-avatar.png"
                alt="Marco"
                width={40}
                height={40}
                style={{ objectFit: 'cover' }}
              />
            </div>
          </div>
          {/* Marco column header */}
          <div className="flex flex-col items-center" style={{ gap: '6px', width: '60px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#E9E9EB',
                border: '1px solid #E9E9EB',
                overflow: 'hidden',
              }}
            >
              <Image
                src="/images/avatars/pj-avatar.png"
                alt="PJ"
                width={40}
                height={40}
                style={{ objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>

        {/* Platform rows */}
        {LINKS_DATA.map((data, index) => (
          <div key={data.platform}>
            {/* Divider line */}
            {index > 0 && (
              <div
                style={{
                  height: '1px',
                  backgroundColor: 'rgba(216, 216, 216, 0.5)',
                  marginBottom: '12px',
                }}
              />
            )}
            <div
              className="flex items-center justify-between"
            >
              {/* Platform label */}
              <span
                style={{
                  fontFamily: 'var(--font-geist-sans)',
                  fontWeight: 400,
                  fontSize: '20px',
                  lineHeight: '1em',
                  letterSpacing: '-0.034em',
                  color: '#000000',
                  width: '100px',
                }}
              >
                {data.platform}
              </span>
              {/* PJ count */}
              <span
                style={{
                  fontFamily: 'var(--font-geist-sans)',
                  fontWeight: 400,
                  fontSize: '24px',
                  lineHeight: '1em',
                  letterSpacing: '-0.03em',
                  color: data.pjHigher ? '#008000' : '#000000',
                  width: '60px',
                  textAlign: 'center',
                }}
              >
                {data.pjCount}
              </span>
              {/* Marco count */}
              <span
                style={{
                  fontFamily: 'var(--font-geist-sans)',
                  fontWeight: 400,
                  fontSize: '24px',
                  lineHeight: '1em',
                  letterSpacing: '-0.03em',
                  color: !data.pjHigher ? '#008000' : '#000000',
                  width: '60px',
                  textAlign: 'center',
                }}
              >
                {data.marcoCount}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Stats grid card component (2x2 grid with separate rectangles)
function StatsGridCard() {
  return (
    <div
      className="grid grid-cols-2"
      style={{
        width: '400px',
        gap: '8px',
      }}
    >
      {STATS_GRID.map((stat, index) => (
        <div
          key={index}
          className="flex flex-col items-center justify-center"
          style={{
            backgroundColor: '#007AFF',
            padding: '24px 16px',
            gap: '4px',
            clipPath: PIXEL_CORNERS,
          }}
        >
          {/* Value */}
          <span
            style={{
              fontFamily: 'var(--font-vt323)',
              fontWeight: 400,
              fontSize: '36px',
              lineHeight: '1em',
              letterSpacing: '-0.017em',
              color: '#FFFFFF',
              textAlign: 'center',
            }}
          >
            {stat.value}
          </span>
          {/* Label */}
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 400,
              fontSize: '14px',
              lineHeight: '1.3em',
              letterSpacing: '-0.034em',
              color: '#FFFFFF',
              textAlign: 'center',
            }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function IMessageBubblesSlide2({ isActive = false }: IMessageBubblesSlide2Props) {
  const [hasEntered, setHasEntered] = useState(false);
  const wasActiveRef = useRef(isActive);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Progressive reveal animation when entering the slide
  useEffect(() => {
    if (isActive && !hasEntered) {
      setHasEntered(true);

      const blurInConfig = IMESSAGE_ANIMATIONS['imessage-bubble-blurIn'];
      const cardStagger = 0.4; // 400ms between cards

      cardsRef.current.forEach((card, index) => {
        if (card) {
          gsap.fromTo(
            card,
            blurInConfig.from,
            {
              ...blurInConfig.to,
              duration: blurInConfig.duration,
              delay: index * cardStagger,
              ease: blurInConfig.ease,
            }
          );
        }
      });
    }
  }, [isActive, hasEntered]);

  // Subtle float animation for cards
  useEffect(() => {
    if (!hasEntered) return;

    const floatConfig = IMESSAGE_ANIMATIONS['imessage-bubble-float'];
    const animations: gsap.core.Tween[] = [];

    cardsRef.current.forEach((card, index) => {
      if (card) {
        const floatY = floatConfig.yAmount.min + Math.random() * (floatConfig.yAmount.max - floatConfig.yAmount.min);
        const duration = floatConfig.duration.min + Math.random() * (floatConfig.duration.max - floatConfig.duration.min);
        const delay = index * 0.2;

        const anim = gsap.to(card, {
          y: floatY,
          duration,
          delay,
          ease: floatConfig.ease,
          yoyo: floatConfig.yoyo,
          repeat: floatConfig.repeat,
        });
        animations.push(anim);
      }
    });

    return () => {
      animations.forEach((anim) => anim.kill());
    };
  }, [hasEntered]);

  // Reset when leaving the slide
  useEffect(() => {
    if (wasActiveRef.current && !isActive) {
      const timeout = setTimeout(() => {
        const blurInConfig = IMESSAGE_ANIMATIONS['imessage-bubble-blurIn'];
        setHasEntered(false);
        cardsRef.current.forEach((card) => {
          if (card) {
            gsap.set(card, blurInConfig.from);
          }
        });
      }, 300);
      return () => clearTimeout(timeout);
    }
    wasActiveRef.current = isActive;
  }, [isActive]);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center py-8 overflow-hidden">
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

      {/* Stat cards */}
      <div className="flex flex-col items-center gap-6" style={{ zIndex: 1 }}>
        {/* First stat - links shared */}
        <div
          ref={(el) => { cardsRef.current[0] = el; }}
          style={{ opacity: 0 }}
        >
          <LinksSharedCard />
        </div>
        {/* Second stat - stats grid */}
        <div
          ref={(el) => { cardsRef.current[1] = el; }}
          style={{ opacity: 0 }}
        >
          <StatsGridCard />
        </div>
      </div>
    </div>
  );
}
