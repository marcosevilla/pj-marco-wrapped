'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { IMESSAGE_ANIMATIONS } from '@/config/animations';
import Starburst from '../Starburst';

interface IMessageBubblesSlideProps {
  isActive?: boolean;
}

// Starburst positions (x, y in %, delay in ms, size in px)
const STARBURST_POSITIONS = [
  { x: 12, y: 10, delay: 100, size: 17 },
  { x: 90, y: 15, delay: 500, size: 19 },
  { x: 5, y: 40, delay: 300, size: 15 },
  { x: 95, y: 45, delay: 700, size: 18 },
  { x: 8, y: 70, delay: 200, size: 20 },
  { x: 88, y: 75, delay: 600, size: 16 },
  { x: 15, y: 92, delay: 400, size: 17 },
  { x: 82, y: 88, delay: 800, size: 19 },
  { x: 50, y: 3, delay: 150, size: 15 },
  { x: 3, y: 55, delay: 900, size: 18 },
];

interface StatCard {
  id: number;
  emoji: string;
  value: string;
  label: string;
}

// Stats to display (more can be added here)
const STATS: StatCard[] = [
  { id: 1, emoji: '💬', value: '15,930', label: 'Texts exchanged' },
];

// Monthly data for bar graph (heights are relative, max = 100)
const MONTHLY_DATA = [
  { month: 'JAN', height: 40 },
  { month: 'FEB', height: 55 },
  { month: 'MAR', height: 62 },
  { month: 'APR', height: 78 },
  { month: 'MAY', height: 10, isLowest: true },
  { month: 'JUN', height: 100, isHighest: true },
  { month: 'JUL', height: 85 },
  { month: 'AUG', height: 88 },
  { month: 'SEP', height: 65 },
  { month: 'OCT', height: 52 },
  { month: 'NOV', height: 72 },
  { month: 'DEC', height: 78 },
];

// 8-bit pixel corner clip path (reusable)
const PIXEL_CORNERS = `polygon(
  0 12px, 6px 12px, 6px 6px, 12px 6px, 12px 0,
  calc(100% - 12px) 0, calc(100% - 12px) 6px, calc(100% - 6px) 6px, calc(100% - 6px) 12px, 100% 12px,
  100% calc(100% - 12px), calc(100% - 6px) calc(100% - 12px), calc(100% - 6px) calc(100% - 6px), calc(100% - 12px) calc(100% - 6px), calc(100% - 12px) 100%,
  12px 100%, 12px calc(100% - 6px), 6px calc(100% - 6px), 6px calc(100% - 12px), 0 calc(100% - 12px)
)`;

// Particle for the invisible ink effect
interface Particle {
  x: number;
  y: number;
  size: number;
  opacity: number;
  velocityX: number;
  velocityY: number;
  baseX: number;
  baseY: number;
}

// Invisible ink overlay component (covers just the number)
function InvisibleInkOverlay({
  isRevealed,
  onReveal,
  bgColor,
}: {
  isRevealed: boolean;
  onReveal: () => void;
  bgColor: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const isRevealingRef = useRef(false);
  const bgOpacityRef = useRef(1);

  // Initialize particles
  const initParticles = useCallback(() => {
    if (!containerRef.current) return;

    const shimmerConfig = IMESSAGE_ANIMATIONS['imessage-ink-shimmer'];
    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const particles: Particle[] = [];

    const paddingX = shimmerConfig.padding.x;
    const paddingY = shimmerConfig.padding.y;
    const innerWidth = width - paddingX * 2;
    const innerHeight = height - paddingY * 2;

    const particleCount = Math.floor((innerWidth * innerHeight) / shimmerConfig.particleDensity);

    for (let i = 0; i < particleCount; i++) {
      const randomX = (Math.random() + Math.random() + Math.random()) / 3;
      const randomY = (Math.random() + Math.random() + Math.random()) / 3;

      const x = paddingX + randomX * innerWidth;
      const y = paddingY + randomY * innerHeight;

      const sizeRange = shimmerConfig.particleSize.max - shimmerConfig.particleSize.min;
      const opacityRange = shimmerConfig.opacity.max - shimmerConfig.opacity.min;

      particles.push({
        x,
        y,
        baseX: x,
        baseY: y,
        size: shimmerConfig.particleSize.min + Math.random() * sizeRange,
        opacity: shimmerConfig.opacity.min + Math.random() * opacityRange,
        velocityX: 0,
        velocityY: 0,
      });
    }

    particlesRef.current = particles;
  }, []);

  // Shimmer animation
  const animateShimmer = useCallback(() => {
    if (!canvasRef.current || isRevealingRef.current || isRevealed) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const time = Date.now() * 0.003;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    particlesRef.current.forEach((particle, i) => {
      const offsetX = Math.sin(time + i * 0.1) * 1.5;
      const offsetY = Math.cos(time + i * 0.15) * 1.5;
      const twinkle = Math.sin(time * 3 + i * 0.5) * 0.5 + 0.5;
      const shimmerOpacity = particle.opacity * twinkle;

      ctx.beginPath();
      ctx.arc(
        particle.baseX + offsetX,
        particle.baseY + offsetY,
        particle.size,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(255, 255, 255, ${shimmerOpacity})`;
      ctx.fill();
    });

    animationRef.current = requestAnimationFrame(animateShimmer);
  }, [isRevealed, bgColor]);

  // Reveal animation
  const animateReveal = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const explodeConfig = IMESSAGE_ANIMATIONS['imessage-ink-explode'];
    let allGone = true;

    bgOpacityRef.current = Math.max(0, bgOpacityRef.current - explodeConfig.bgFadeSpeed);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (bgOpacityRef.current > 0) {
      ctx.globalAlpha = bgOpacityRef.current;
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }

    particlesRef.current.forEach((particle) => {
      particle.x += particle.velocityX;
      particle.y += particle.velocityY;
      particle.opacity -= explodeConfig.opacityDecay;

      if (particle.opacity > 0) {
        allGone = false;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
        ctx.fill();
      }
    });

    if (!allGone || bgOpacityRef.current > 0) {
      animationRef.current = requestAnimationFrame(animateReveal);
    }
  }, [bgColor]);

  // Handle tap to reveal
  const handleTap = () => {
    if (isRevealed || isRevealingRef.current) return;

    isRevealingRef.current = true;
    bgOpacityRef.current = 1;

    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const explodeConfig = IMESSAGE_ANIMATIONS['imessage-ink-explode'];
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      particlesRef.current.forEach((particle) => {
        const dx = particle.x - centerX;
        const dy = particle.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        const speed = explodeConfig.speed.min + Math.random() * (explodeConfig.speed.max - explodeConfig.speed.min);

        particle.velocityX = (dx / distance) * speed;
        particle.velocityY = (dy / distance) * speed;
      });
    }

    cancelAnimationFrame(animationRef.current);
    animateReveal();

    setTimeout(() => {
      onReveal();
    }, 400);
  };

  // Setup canvas and start animation
  useEffect(() => {
    if (isRevealed) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    initParticles();
    animateShimmer();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isRevealed, initParticles, animateShimmer]);

  // Re-cover animation when resetting
  useEffect(() => {
    if (!isRevealed && isRevealingRef.current) {
      isRevealingRef.current = false;
      bgOpacityRef.current = 1;
      initParticles();
      animateShimmer();
    }
  }, [isRevealed, initParticles, animateShimmer]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-pointer rounded-[4px] overflow-hidden"
      onClick={handleTap}
    >
      {!isRevealed && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 10 }}
        />
      )}
    </div>
  );
}

// Stat card component
function StatCardComponent({ stat }: { stat: StatCard }) {
  return (
    <div
      className="flex flex-col justify-center"
      style={{
        backgroundColor: '#007AFF',
        padding: '40px',
        gap: '6px',
        width: '400px',
        clipPath: PIXEL_CORNERS,
      }}
    >
      {/* Emoji + Value row */}
      <div className="inline-flex items-baseline gap-1">
        <span
          style={{
            fontFamily: 'var(--font-vt323)',
            fontWeight: 400,
            fontSize: '64px',
            lineHeight: '1em',
            letterSpacing: '-0.01em',
            color: '#FFFFFF',
          }}
        >
          {stat.emoji}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-vt323)',
            fontWeight: 400,
            fontSize: '64px',
            lineHeight: '1em',
            letterSpacing: '-0.01em',
            color: '#FFFFFF',
          }}
        >
          {stat.value}
        </span>
      </div>

      {/* Label */}
      <span
        style={{
          fontFamily: 'var(--font-geist-sans)',
          fontWeight: 400,
          fontSize: '20px',
          lineHeight: '1.3em',
          letterSpacing: '-0.034em',
          color: '#FFFFFF',
        }}
      >
        {stat.label}
      </span>
    </div>
  );
}

// Bar graph stat card component
function BarGraphCard() {
  const maxBarHeight = 100; // Max height in pixels for tallest bar

  return (
    <div
      className="flex flex-col"
      style={{
        backgroundColor: '#FFFFFF',
        padding: '32px',
        gap: '24px',
        width: '400px',
        clipPath: PIXEL_CORNERS,
      }}
    >
      {/* Title */}
      <span
        style={{
          fontFamily: 'var(--font-vt323)',
          fontWeight: 400,
          fontSize: '32px',
          lineHeight: '1em',
          letterSpacing: '-0.017em',
          color: '#000000',
        }}
      >
        📅 Texts per month
      </span>

      {/* Bar graph */}
      <div
        className="flex items-end justify-between"
        style={{ gap: '6px', height: `${maxBarHeight + 20}px` }}
      >
        {MONTHLY_DATA.map((data) => (
          <div
            key={data.month}
            className="flex flex-col items-center justify-end"
            style={{ gap: '4px' }}
          >
            {/* Bar */}
            <div
              style={{
                width: '22px',
                height: `${data.height}px`,
                backgroundColor: '#C0C0C0',
                borderRadius: '3px',
              }}
            />
            {/* Month label */}
            <span
              style={{
                fontFamily: 'var(--font-geist-sans)',
                fontWeight: data.isLowest || data.isHighest ? 700 : 500,
                fontSize: '10px',
                lineHeight: '1.3em',
                letterSpacing: '-0.05em',
                color: data.isLowest ? '#FF0000' : data.isHighest ? 'rgba(0, 128, 0, 0.8)' : '#000000',
                textAlign: 'center',
              }}
            >
              {data.month}
            </span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-col" style={{ gap: '8px' }}>
        {/* Lowest */}
        <div className="flex items-center" style={{ gap: '16px' }}>
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 500,
              fontSize: '16px',
              lineHeight: '1em',
              letterSpacing: '-0.034em',
              color: '#FF0000',
              width: '80px',
            }}
          >
            Lowest
          </span>
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 400,
              fontSize: '16px',
              lineHeight: '1em',
              letterSpacing: '-0.034em',
              color: '#000000',
            }}
          >
            May (159)
          </span>
        </div>
        {/* Highest */}
        <div className="flex items-center" style={{ gap: '16px' }}>
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 500,
              fontSize: '16px',
              lineHeight: '1em',
              letterSpacing: '-0.034em',
              color: 'rgba(0, 128, 0, 0.8)',
              width: '80px',
            }}
          >
            Highest
          </span>
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 400,
              fontSize: '16px',
              lineHeight: '1em',
              letterSpacing: '-0.034em',
              color: '#000000',
            }}
          >
            June (1,876)
          </span>
        </div>
      </div>
    </div>
  );
}

export default function IMessageBubblesSlide({ isActive = false }: IMessageBubblesSlideProps) {
  const [revealedStats, setRevealedStats] = useState<Set<number>>(new Set());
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
        setRevealedStats(new Set());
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

  const handleReveal = (statId: number) => {
    setRevealedStats((prev) => new Set([...prev, statId]));
  };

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
        {/* First stat - texts exchanged */}
        {STATS.map((stat, index) => (
          <div
            key={stat.id}
            ref={(el) => { cardsRef.current[index] = el; }}
            style={{ opacity: 0 }}
          >
            <StatCardComponent stat={stat} />
          </div>
        ))}
        {/* Second stat - bar graph */}
        <div
          ref={(el) => { cardsRef.current[STATS.length] = el; }}
          style={{ opacity: 0 }}
        >
          <BarGraphCard />
        </div>
      </div>
    </div>
  );
}
