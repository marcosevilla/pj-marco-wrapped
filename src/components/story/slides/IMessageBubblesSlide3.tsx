'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { DAYS_ANIMATIONS, EASING, IMESSAGE_ANIMATIONS } from '@/config/animations';
import Starburst from '../Starburst';

interface IMessageBubblesSlide3Props {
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

// Get tilt angles from config (same as WeddingsSlide)
const TILT_ANGLES = DAYS_ANIMATIONS['days-subtitle-tilt'].angles;

// Cream color for text on dark background
const CREAM_COLOR = '#EFF1ED';

// 8-bit pixel corner clip path (reusable)
const PIXEL_CORNERS = `polygon(
  0 12px, 6px 12px, 6px 6px, 12px 6px, 12px 0,
  calc(100% - 12px) 0, calc(100% - 12px) 6px, calc(100% - 6px) 6px, calc(100% - 6px) 12px, 100% 12px,
  100% calc(100% - 12px), calc(100% - 6px) calc(100% - 12px), calc(100% - 6px) calc(100% - 6px), calc(100% - 12px) calc(100% - 6px), calc(100% - 12px) 100%,
  12px 100%, 12px calc(100% - 6px), 6px calc(100% - 6px), 6px calc(100% - 12px), 0 calc(100% - 12px)
)`;

// Avatar configuration
const AVATAR_SIZE = 100;

// Emoji card data
const MARCO_EMOJIS = {
  first: '❤️',
  others: [
    { rank: '#2', emoji: '😭' },
    { rank: '#3', emoji: '🙂' },
    { rank: '#4', emoji: '🙁' },
  ],
};

const PJ_EMOJIS = {
  first: '😭',
  others: [
    { rank: '#2', emoji: '🙂' },
    { rank: '#3', emoji: '😭😭😭' },
    { rank: '#4', emoji: '❤️' },
  ],
};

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

// Invisible ink overlay component
function InvisibleInkOverlay({
  isRevealed,
  onReveal,
  bgColor,
  particleColor = 'light',
}: {
  isRevealed: boolean;
  onReveal: () => void;
  bgColor: string;
  particleColor?: 'light' | 'dark';
}) {
  const particleRgba = particleColor === 'light'
    ? (opacity: number) => `rgba(255, 255, 255, ${opacity})`
    : (opacity: number) => `rgba(80, 80, 80, ${opacity})`;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const isRevealingRef = useRef(false);
  const bgOpacityRef = useRef(1);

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
      ctx.fillStyle = particleRgba(shimmerOpacity);
      ctx.fill();
    });

    animationRef.current = requestAnimationFrame(animateShimmer);
  }, [isRevealed, bgColor, particleRgba]);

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
        ctx.fillStyle = particleRgba(particle.opacity);
        ctx.fill();
      }
    });

    if (!allGone || bgOpacityRef.current > 0) {
      animationRef.current = requestAnimationFrame(animateReveal);
    }
  }, [bgColor, particleRgba]);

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
      className="absolute inset-0 cursor-pointer overflow-hidden"
      style={{ clipPath: PIXEL_CORNERS }}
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

// Emoji Card Component
function EmojiCard({
  name,
  emojis,
  bgColor,
  textColor,
  secondaryBg,
  particleColor,
  isRevealed,
  onReveal,
}: {
  name: string;
  emojis: { first: string; others: { rank: string; emoji: string }[] };
  bgColor: string;
  textColor: string;
  secondaryBg: string;
  particleColor: 'light' | 'dark';
  isRevealed: boolean;
  onReveal: () => void;
}) {
  return (
    <div className="relative" style={{ width: 180 }}>
      <div
        style={{
          backgroundColor: bgColor,
          padding: '22px',
          clipPath: PIXEL_CORNERS,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
        }}
      >
        {/* Title and #1 emoji */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              fontFamily: 'var(--font-vt323)',
              fontWeight: 400,
              fontSize: '28px',
              lineHeight: '1em',
              letterSpacing: '-0.017em',
              color: textColor,
              whiteSpace: 'nowrap',
            }}
          >
            {name}&apos;s #1 emoji
          </span>
          <span
            style={{
              fontFamily: 'var(--font-geist-sans)',
              fontWeight: 400,
              fontSize: '48px',
              lineHeight: '1.3em',
              textAlign: 'center',
            }}
          >
            {emojis.first}
          </span>
        </div>

        {/* Other emojis (#2, #3, #4) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '100%' }}>
          {emojis.others.map((item) => (
            <div
              key={item.rank}
              style={{
                backgroundColor: secondaryBg,
                borderRadius: '8px',
                padding: '5px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0 6px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-geist-sans)',
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '1.3em',
                    letterSpacing: '-0.034em',
                    color: textColor,
                  }}
                >
                  {item.rank}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-geist-sans)',
                    fontWeight: 400,
                    fontSize: '16px',
                    lineHeight: '1.3em',
                  }}
                >
                  {item.emoji}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Invisible ink overlay */}
      <InvisibleInkOverlay
        isRevealed={isRevealed}
        onReveal={onReveal}
        bgColor={bgColor}
        particleColor={particleColor}
      />
    </div>
  );
}

export default function IMessageBubblesSlide3({ isActive = false }: IMessageBubblesSlide3Props) {
  const [tiltIndex, setTiltIndex] = useState(0);
  const [revealedStats, setRevealedStats] = useState<Set<string>>(new Set());
  const subtitleRef = useRef<HTMLDivElement>(null);
  const marcoAvatarRef = useRef<HTMLDivElement>(null);
  const pjAvatarRef = useRef<HTMLDivElement>(null);
  const marcoStatRef = useRef<HTMLDivElement>(null);
  const pjStatRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  // Wiggle animation helper - same as WeddingsSlide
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

    const subtitleAnim = DAYS_ANIMATIONS['days-subtitle-slideIn'];

    // Calculate when avatars should appear (after subtitle animation completes)
    const avatarDelay = subtitleAnim.delay + subtitleAnim.duration + 0.3;

    // Subtitle (now the main question) slides in from right, then wiggles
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

    // Marco avatar slides in from left (stop-motion style)
    gsap.fromTo(marcoAvatarRef.current,
      { x: '-150%', opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.4,
        ease: EASING.stopMotion,
        delay: avatarDelay,
      }
    );

    // PJ avatar slides in from right (stop-motion style, slightly staggered)
    gsap.fromTo(pjAvatarRef.current,
      { x: '150%', opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.4,
        ease: EASING.stopMotion,
        delay: avatarDelay + 0.15,
      }
    );

    // Stat cards slide up from bottom after avatars appear
    const statDelay = avatarDelay + 0.5;

    // Marco stat slides up (stop-motion style)
    gsap.fromTo(marcoStatRef.current,
      { y: '100%', opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: EASING.stopMotion,
        delay: statDelay,
      }
    );

    // PJ stat slides up (stop-motion style, slightly staggered)
    gsap.fromTo(pjStatRef.current,
      { y: '100%', opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: EASING.stopMotion,
        delay: statDelay + 0.15,
      }
    );
  }, [isActive]);

  // Reset animations when leaving slide
  useEffect(() => {
    if (!isActive) {
      hasAnimatedRef.current = false;
      setRevealedStats(new Set());
      const subtitleAnim = DAYS_ANIMATIONS['days-subtitle-slideIn'];

      if (subtitleRef.current) {
        gsap.set(subtitleRef.current, { ...subtitleAnim.from, rotation: 0 });
      }
      // Reset avatar positions
      if (marcoAvatarRef.current) {
        gsap.set(marcoAvatarRef.current, { x: '-150%', opacity: 0 });
      }
      if (pjAvatarRef.current) {
        gsap.set(pjAvatarRef.current, { x: '150%', opacity: 0 });
      }
      // Reset stat card positions
      if (marcoStatRef.current) {
        gsap.set(marcoStatRef.current, { y: '100%', opacity: 0 });
      }
      if (pjStatRef.current) {
        gsap.set(pjStatRef.current, { y: '100%', opacity: 0 });
      }
    }
  }, [isActive]);

  // Handle reveal for each stat
  const handleReveal = (statId: string) => {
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

      {/* Text content - centered vertically */}
      <div
        className="text-center flex flex-col items-center"
        style={{
          zIndex: 10,
        }}
      >
        {/* Question - slides in from right with wiggle, then tilts */}
        <div
          ref={subtitleRef}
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
                color: CREAM_COLOR,
                maxWidth: '320px',
              }}
            >
              What are each of our top 4 emojis of 2025?
            </p>
          </div>
        </div>

        {/* Avatars container */}
        <div
          className="flex items-center justify-center mt-8"
          style={{ gap: '60px' }}
        >
          {/* Marco avatar - comes from left */}
          <div
            ref={marcoAvatarRef}
            style={{
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
              borderRadius: '50%',
              border: '4px solid #E9E9EB',
              overflow: 'hidden',
              opacity: 0,
              transform: 'translateX(-150%)',
            }}
          >
            <Image
              src="/images/avatars/marco-avatar.png"
              alt="Marco"
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              className="w-full h-full object-cover"
              priority
            />
          </div>

          {/* PJ avatar - comes from right */}
          <div
            ref={pjAvatarRef}
            style={{
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
              borderRadius: '50%',
              border: '4px solid #007AFF',
              overflow: 'hidden',
              opacity: 0,
              transform: 'translateX(150%)',
            }}
          >
            <Image
              src="/images/avatars/pj-avatar.png"
              alt="PJ"
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </div>

        {/* Emoji cards container */}
        <div
          className="flex items-start justify-center mt-6"
          style={{ gap: '12px' }}
        >
          {/* Marco emoji card - gray background */}
          <div
            ref={marcoStatRef}
            style={{
              opacity: 0,
              transform: 'translateY(100%)',
            }}
          >
            <EmojiCard
              name="Marco"
              emojis={MARCO_EMOJIS}
              bgColor="#E9E9EB"
              textColor="#000000"
              secondaryBg="rgba(0, 0, 0, 0.1)"
              particleColor="dark"
              isRevealed={revealedStats.has('marco')}
              onReveal={() => handleReveal('marco')}
            />
          </div>

          {/* PJ emoji card - blue background */}
          <div
            ref={pjStatRef}
            style={{
              opacity: 0,
              transform: 'translateY(100%)',
            }}
          >
            <EmojiCard
              name="PJ"
              emojis={PJ_EMOJIS}
              bgColor="#007AFF"
              textColor="#FFFFFF"
              secondaryBg="rgba(255, 255, 255, 0.2)"
              particleColor="light"
              isRevealed={revealedStats.has('pj')}
              onReveal={() => handleReveal('pj')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
