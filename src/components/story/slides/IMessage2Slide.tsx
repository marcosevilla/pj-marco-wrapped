'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';

interface IMessage2SlideProps {
  isActive?: boolean;
}

interface Message {
  id: number;
  text: string;
  type: 'sender' | 'recipient';
  hasInvisibleInk: boolean;
}

const MESSAGES: Message[] = [
  { id: 1, text: 'This year we exchanged\n15,930 texts in total.', type: 'sender', hasInvisibleInk: true },
  { id: 2, text: 'Marco sent 8,430 texts (53%)', type: 'recipient', hasInvisibleInk: true },
  { id: 3, text: 'PJ sent 7,500 texts (47%)', type: 'sender', hasInvisibleInk: true },
  { id: 4, text: 'omg our longest texting streak\nwas 140 days !!', type: 'recipient', hasInvisibleInk: true },
  { id: 5, text: "PJ's #1 emoji was: 😭 (51x)", type: 'sender', hasInvisibleInk: true },
  { id: 6, text: "Marco's #1 emoji was: ❤️ (191x)", type: 'recipient', hasInvisibleInk: true },
];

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

// Invisible ink bubble component
function InvisibleInkBubble({
  message,
  isRevealed,
  onReveal,
}: {
  message: Message;
  isRevealed: boolean;
  onReveal: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const isRevealingRef = useRef(false);

  const bubbleColor = message.type === 'sender' ? '#007AFF' : '#E9E9EB';
  const textColor = message.type === 'sender' ? '#FFFFFF' : '#000000';

  // Initialize particles - sparse cloud-like fairy dust
  const initParticles = useCallback(() => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const particles: Particle[] = [];

    // Padding from edges
    const paddingX = 12;
    const paddingY = 8;
    const innerWidth = width - paddingX * 2;
    const innerHeight = height - paddingY * 2;

    // Sparse cloud-like distribution
    const particleCount = Math.floor((innerWidth * innerHeight) / 40);

    for (let i = 0; i < particleCount; i++) {
      // Use gaussian-like distribution for cloud effect (center-weighted)
      const randomX = (Math.random() + Math.random() + Math.random()) / 3;
      const randomY = (Math.random() + Math.random() + Math.random()) / 3;

      const x = paddingX + randomX * innerWidth;
      const y = paddingY + randomY * innerHeight;

      particles.push({
        x,
        y,
        baseX: x,
        baseY: y,
        size: 0.5 + Math.random() * 1.5, // Tiny particles (0.5-2px)
        opacity: 0.3 + Math.random() * 0.5,
        velocityX: 0,
        velocityY: 0,
      });
    }

    particlesRef.current = particles;
  }, []);

  // Shimmer animation (hidden state) - white sparkly fairy dust
  const animateShimmer = useCallback(() => {
    if (!canvasRef.current || isRevealingRef.current || isRevealed) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const time = Date.now() * 0.003;

    // Fill with bubble color to hide text completely
    ctx.fillStyle = bubbleColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw tiny white sparkles
    particlesRef.current.forEach((particle, i) => {
      // Subtle movement based on noise-like pattern
      const offsetX = Math.sin(time + i * 0.1) * 1.5;
      const offsetY = Math.cos(time + i * 0.15) * 1.5;
      // Sparkle effect - particles twinkle in and out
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
      // White sparkles with slight glow
      ctx.fillStyle = `rgba(255, 255, 255, ${shimmerOpacity})`;
      ctx.fill();
    });

    animationRef.current = requestAnimationFrame(animateShimmer);
  }, [isRevealed, bubbleColor]);

  // Reveal animation (particles disperse) - background fades, white sparkles fly out
  const bgOpacityRef = useRef(1);

  const animateReveal = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let allGone = true;

    // Fade out the background
    bgOpacityRef.current = Math.max(0, bgOpacityRef.current - 0.08);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw fading background
    if (bgOpacityRef.current > 0) {
      ctx.globalAlpha = bgOpacityRef.current;
      ctx.fillStyle = bubbleColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }

    particlesRef.current.forEach((particle) => {
      // Apply velocity
      particle.x += particle.velocityX;
      particle.y += particle.velocityY;
      particle.opacity -= 0.03;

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
  }, [bubbleColor]);

  // Handle tap to reveal
  const handleTap = () => {
    if (!message.hasInvisibleInk || isRevealed || isRevealingRef.current) return;

    isRevealingRef.current = true;
    bgOpacityRef.current = 1; // Reset background opacity for reveal animation

    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    // Calculate center for explosion
    const canvas = canvasRef.current;
    if (canvas) {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Give particles velocity away from center
      particlesRef.current.forEach((particle) => {
        const dx = particle.x - centerX;
        const dy = particle.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        const speed = 4 + Math.random() * 6;

        particle.velocityX = (dx / distance) * speed;
        particle.velocityY = (dy / distance) * speed;
      });
    }

    // Cancel shimmer and start reveal
    cancelAnimationFrame(animationRef.current);
    animateReveal();

    // Mark as revealed after animation
    setTimeout(() => {
      onReveal();
    }, 400);
  };

  // Setup canvas and start animation
  useEffect(() => {
    if (!message.hasInvisibleInk || isRevealed) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Set canvas size
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    initParticles();
    animateShimmer();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [message.hasInvisibleInk, isRevealed, initParticles, animateShimmer]);

  // Re-cover animation when resetting
  useEffect(() => {
    if (!message.hasInvisibleInk) return;

    if (!isRevealed && isRevealingRef.current) {
      // Reset state
      isRevealingRef.current = false;
      bgOpacityRef.current = 1;
      initParticles();
      animateShimmer();
    }
  }, [isRevealed, message.hasInvisibleInk, initParticles, animateShimmer]);

  const isSender = message.type === 'sender';

  return (
    <div
      className={`flex ${isSender ? 'justify-end' : 'justify-start'} w-full px-4`}
    >
      <div
        ref={containerRef}
        className="relative max-w-[80%] cursor-pointer"
        onClick={handleTap}
      >
        {/* Bubble */}
        <div
          className="rounded-[18px] px-3 py-[6px]"
          style={{ backgroundColor: bubbleColor }}
        >
          <p
            style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro", system-ui, sans-serif',
              fontSize: '17px',
              fontWeight: 400,
              letterSpacing: '-0.024em',
              lineHeight: '1.3em',
              color: textColor,
              margin: 0,
              whiteSpace: 'pre-wrap',
            }}
          >
            {message.text}
          </p>
        </div>

        {/* Invisible ink overlay */}
        {message.hasInvisibleInk && !isRevealed && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 rounded-[18px] pointer-events-none"
            style={{ zIndex: 10 }}
          />
        )}
      </div>
    </div>
  );
}

export default function IMessage2Slide({ isActive = false }: IMessage2SlideProps) {
  const [revealedMessages, setRevealedMessages] = useState<Set<number>>(new Set());
  const [hasEntered, setHasEntered] = useState(false);
  const wasActiveRef = useRef(isActive);
  const bubblesRef = useRef<(HTMLDivElement | null)[]>([]);

  // Progressive reveal animation when entering the slide
  useEffect(() => {
    if (isActive && !hasEntered) {
      setHasEntered(true);

      // Animate each bubble with staggered delay
      bubblesRef.current.forEach((bubble, index) => {
        if (bubble) {
          gsap.fromTo(
            bubble,
            {
              opacity: 0,
              filter: 'blur(10px)',
              y: 20,
            },
            {
              opacity: 1,
              filter: 'blur(0px)',
              y: 0,
              duration: 0.4,
              delay: index * 0.1,
              ease: 'power2.out',
            }
          );
        }
      });
    }
  }, [isActive, hasEntered]);

  // Subtle float animation for bubbles
  useEffect(() => {
    if (!hasEntered) return;

    const animations: gsap.core.Tween[] = [];

    bubblesRef.current.forEach((bubble, index) => {
      if (bubble) {
        const floatY = 3 + Math.random() * 2;
        const duration = 2.5 + Math.random() * 1;
        const delay = index * 0.2;

        const anim = gsap.to(bubble, {
          y: floatY,
          duration,
          delay,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
        animations.push(anim);
      }
    });

    return () => {
      animations.forEach((anim) => anim.kill());
    };
  }, [hasEntered]);

  // Reset revealed messages and entrance state when leaving the slide
  useEffect(() => {
    if (wasActiveRef.current && !isActive) {
      // Leaving the slide - reset after a short delay for re-cover animation
      const timeout = setTimeout(() => {
        setRevealedMessages(new Set());
        setHasEntered(false);
        // Reset bubble opacity for next entrance
        bubblesRef.current.forEach((bubble) => {
          if (bubble) {
            gsap.set(bubble, { opacity: 0, filter: 'blur(10px)', y: 20 });
          }
        });
      }, 300);
      return () => clearTimeout(timeout);
    }
    wasActiveRef.current = isActive;
  }, [isActive]);

  const handleReveal = (messageId: number) => {
    setRevealedMessages((prev) => new Set([...prev, messageId]));
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center py-8">
      {/* Header */}
      <div className="text-center mt-8 mb-6">
        <p
          style={{
            fontFamily: 'var(--font-geist-mono)',
            fontSize: '18px',
            fontWeight: 500,
            letterSpacing: '-0.06em',
            lineHeight: '1.25em',
            color: '#23231A',
            marginBottom: '4px',
          }}
        >
          We lived. We laughed. We yapped.
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '40px',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            lineHeight: '1.125em',
            color: '#23231A',
            margin: 0,
          }}
        >
          iMessage wrapped
        </h1>
      </div>

      {/* Message bubbles */}
      <div className="flex flex-col justify-center gap-3 flex-1 w-full">
        {MESSAGES.map((message, index) => (
          <div
            key={message.id}
            ref={(el) => { bubblesRef.current[index] = el; }}
            style={{ opacity: 0 }}
          >
            <InvisibleInkBubble
              message={message}
              isRevealed={revealedMessages.has(message.id)}
              onReveal={() => handleReveal(message.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
