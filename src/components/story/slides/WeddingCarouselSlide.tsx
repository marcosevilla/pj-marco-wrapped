'use client';

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import Counter from '../Counter';

interface Wedding {
  id: number;
  name: string;
  image: string;
}

interface WeddingCarouselSlideProps {
  weddings: Wedding[];
  backgroundClass?: string;
  isActive?: boolean;
  onNavigateNext?: () => void;
  onNavigatePrev?: () => void;
}

// Predetermined rotation angles for each position to look naturally splayed
const ROTATION_ANGLES = [-8, 5, -4, 7, -6, 4, -5];

// Heart positions - primarily at top and bottom, with some on far left/right edges
// x, y are percentages, size is 'small' | 'medium' | 'large', rotation in degrees
const HEART_POSITIONS = [
  // Top area (y: 2-15%)
  { x: 5, y: 3, size: 'medium', rotation: -15 },
  { x: 25, y: 5, size: 'small', rotation: 8 },
  { x: 50, y: 4, size: 'small', rotation: -10 },
  { x: 75, y: 6, size: 'medium', rotation: 12 },
  { x: 92, y: 4, size: 'large', rotation: -8 },
  { x: 15, y: 12, size: 'small', rotation: 18 },
  { x: 40, y: 10, size: 'medium', rotation: -12 },
  { x: 65, y: 13, size: 'small', rotation: 15 },
  { x: 85, y: 11, size: 'small', rotation: -20 },
  // Far left edge (x: 2-8%, y: 25-75%)
  { x: 4, y: 30, size: 'small', rotation: 10 },
  { x: 6, y: 50, size: 'medium', rotation: -15 },
  { x: 3, y: 70, size: 'small', rotation: 18 },
  // Far right edge (x: 92-98%, y: 25-75%)
  { x: 95, y: 35, size: 'small', rotation: -12 },
  { x: 93, y: 55, size: 'medium', rotation: 14 },
  { x: 96, y: 68, size: 'small', rotation: -8 },
  // Bottom area (y: 85-98%)
  { x: 8, y: 86, size: 'small', rotation: 15 },
  { x: 30, y: 88, size: 'medium', rotation: -12 },
  { x: 55, y: 85, size: 'small', rotation: 8 },
  { x: 78, y: 87, size: 'large', rotation: -10 },
  { x: 95, y: 86, size: 'small', rotation: 16 },
  { x: 18, y: 94, size: 'medium', rotation: -18 },
  { x: 45, y: 96, size: 'small', rotation: 12 },
  { x: 68, y: 95, size: 'small', rotation: -8 },
  { x: 88, y: 93, size: 'medium', rotation: 20 },
] as const;

const HEART_SIZES = {
  small: 24,
  medium: 32,
  large: 42,
};

// Generate unique floating animation parameters for each heart
const HEART_FLOAT_ANIMATIONS = HEART_POSITIONS.map((_, index) => {
  const seed = index * 5 + 2;
  return {
    duration: 4 + (seed % 3) + (index % 4) * 0.5,
    delay: (index * 0.2) % 2,
    xAmount: 1 + (seed % 2),
    yAmount: 1.5 + (seed % 2),
    rotateAmount: 0.5 + (seed % 1.5),
  };
});

export default function WeddingCarouselSlide({
  weddings,
  backgroundClass = '',
  isActive = false,
  onNavigateNext,
  onNavigatePrev,
}: WeddingCarouselSlideProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [animationPhase, setAnimationPhase] = useState<
    | 'initial'
    | 'loveIntro'
    | 'loveOutro'
    | 'togetherIntro'
    | 'numberIntro'
    | 'counting'
    | 'togetherOutro'
    | 'transitioning'
    | 'complete'
  >('initial');
  const [visibleHearts, setVisibleHearts] = useState<number[]>([]);
  const [heartPhase, setHeartPhase] = useState<'appearing' | 'visible' | 'disappearing'>('appearing');
  const containerRef = useRef<HTMLDivElement>(null);

  const totalWeddings = weddings.length;

  // Generate CSS keyframes for heart floating animations
  const heartFloatKeyframes = useMemo(() => {
    return HEART_FLOAT_ANIMATIONS.map((anim, index) => {
      const keyframeName = `heart-float-${index}`;
      const keyframe = `
        @keyframes ${keyframeName} {
          0%, 100% {
            transform: translate(0px, 0px) rotate(0deg);
          }
          25% {
            transform: translate(${anim.xAmount}px, -${anim.yAmount}px) rotate(${anim.rotateAmount}deg);
          }
          50% {
            transform: translate(-${anim.xAmount * 0.5}px, ${anim.yAmount * 0.7}px) rotate(-${anim.rotateAmount * 0.5}deg);
          }
          75% {
            transform: translate(-${anim.xAmount}px, -${anim.yAmount * 0.5}px) rotate(${anim.rotateAmount * 0.7}deg);
          }
        }
      `;
      return { keyframeName, keyframe, ...anim };
    });
  }, []);

  // Trigger animation sequence when slide becomes active
  useEffect(() => {
    if (isActive && animationPhase === 'initial') {
      // Start the love intro phase after a brief delay
      const timer = setTimeout(() => {
        setAnimationPhase('loveIntro');
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isActive, animationPhase]);

  // Progress through intro animation phases
  useEffect(() => {
    if (!isActive) return;

    const timers: NodeJS.Timeout[] = [];

    if (animationPhase === 'loveIntro') {
      // "This year, love was in the air..." stays for a moment, then fades out
      timers.push(setTimeout(() => setAnimationPhase('loveOutro'), 2000));
    } else if (animationPhase === 'loveOutro') {
      // After love text fades out, show "Together we attended,"
      timers.push(setTimeout(() => setAnimationPhase('togetherIntro'), 800));
    } else if (animationPhase === 'togetherIntro') {
      // After "Together we attended," appears, show "7 weddings" below
      timers.push(setTimeout(() => setAnimationPhase('numberIntro'), 1000));
    } else if (animationPhase === 'numberIntro') {
      // Start the counter
      timers.push(setTimeout(() => setAnimationPhase('counting'), 100));
    }

    return () => timers.forEach(t => clearTimeout(t));
  }, [isActive, animationPhase]);

  // Handle counter completion
  const handleCounterComplete = useCallback(() => {
    // Longer pause after counting so user can read "Together we attended, 7 weddings"
    setTimeout(() => {
      setAnimationPhase('togetherOutro');
      // After "Together we attended," fades out, transition "7 weddings" up
      setTimeout(() => {
        setAnimationPhase('transitioning');
        // After transition animation completes, mark as complete
        setTimeout(() => {
          setAnimationPhase('complete');
        }, 600); // Match transition duration
      }, 800); // Time for "Together we attended," to fade out
    }, 1800); // Linger on the full text
  }, []);

  // Heart animation - fade in one by one and stay visible
  useEffect(() => {
    if (!isActive) return;

    const totalHearts = HEART_POSITIONS.length;
    const appearInterval = 180; // ms between each heart appearing

    const timeoutIds: NodeJS.Timeout[] = [];

    // Appear phase - add hearts one by one
    for (let i = 0; i < totalHearts; i++) {
      const id = setTimeout(() => {
        setVisibleHearts(prev => [...prev, i]);
      }, i * appearInterval);
      timeoutIds.push(id);
    }

    // After all hearts appear, mark as visible (and stay that way)
    const appearDuration = totalHearts * appearInterval;
    const visibleId = setTimeout(() => {
      setHeartPhase('visible');
    }, appearDuration);
    timeoutIds.push(visibleId);

    return () => {
      timeoutIds.forEach(id => clearTimeout(id));
    };
  }, [isActive]);

  // Navigate to next image or slide
  const goToNext = useCallback(() => {
    if (currentIndex < totalWeddings - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else if (onNavigateNext) {
      onNavigateNext();
    }
  }, [currentIndex, totalWeddings, onNavigateNext]);

  // Navigate to previous image or slide
  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else if (onNavigatePrev) {
      onNavigatePrev();
    }
  }, [currentIndex, onNavigatePrev]);

  // Keyboard navigation
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        goToPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isActive, goToNext, goToPrev]);

  // Handle tap navigation
  const handleTap = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (isDragging) return;

      const target = e.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      const clientX = 'touches' in e ? e.changedTouches[0].clientX : e.clientX;
      const tapPosition = (clientX - rect.left) / rect.width;

      if (tapPosition < 0.4) {
        goToPrev();
      } else {
        goToNext();
      }
    },
    [isDragging, goToNext, goToPrev]
  );

  // Drag handlers
  const handleDragStart = useCallback((clientX: number) => {
    setIsDragging(true);
    setDragStartX(clientX);
    setDragOffset(0);
  }, []);

  const handleDragMove = useCallback(
    (clientX: number) => {
      if (!isDragging) return;
      const offset = clientX - dragStartX;
      setDragOffset(offset);
    },
    [isDragging, dragStartX]
  );

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;

    const threshold = 50;
    if (dragOffset > threshold) {
      goToPrev();
    } else if (dragOffset < -threshold) {
      goToNext();
    }

    setIsDragging(false);
    setDragOffset(0);
  }, [isDragging, dragOffset, goToNext, goToPrev]);

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleDragStart(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleDragMove(e.clientX);
  };

  const handleMouseUp = () => {
    if (isDragging) {
      handleDragEnd();
    }
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleDragMove(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    handleDragEnd();
  };

  // Get image styles based on position relative to current
  const getImageStyle = (index: number) => {
    const diff = index - currentIndex;
    const dragInfluence = isDragging ? dragOffset * 0.3 : 0;

    // Base dimensions - focused image is larger
    const centerWidth = 320;
    const centerHeight = 420;
    const sideWidth = 160;
    const sideHeight = 210;

    // Calculate position and scale based on diff
    let translateX = dragInfluence;
    let scale = 1;
    let zIndex = 10;
    let opacity = 1;
    let width = centerWidth;
    let height = centerHeight;
    let rotation = 0;

    // Get rotation angle for this image (based on its original index)
    const baseRotation = ROTATION_ANGLES[index % ROTATION_ANGLES.length];

    if (diff === 0) {
      // Center (current) image - straight, no rotation
      translateX += 0;
      scale = 1;
      zIndex = 30;
      width = centerWidth;
      height = centerHeight;
      rotation = 0; // Focused image is straight
    } else if (diff === -1) {
      // Left image
      translateX += -130 + dragInfluence * 0.5;
      scale = 0.85;
      zIndex = 20;
      width = sideWidth;
      height = sideHeight;
      rotation = baseRotation - 3; // Slightly askew
    } else if (diff === 1) {
      // Right image
      translateX += 130 + dragInfluence * 0.5;
      scale = 0.85;
      zIndex = 20;
      width = sideWidth;
      height = sideHeight;
      rotation = baseRotation + 3; // Slightly askew
    } else if (diff === -2) {
      // Far left
      translateX += -200 + dragInfluence * 0.3;
      scale = 0.7;
      zIndex = 10;
      opacity = 0.6;
      width = sideWidth * 0.85;
      height = sideHeight * 0.85;
      rotation = baseRotation - 5;
    } else if (diff === 2) {
      // Far right
      translateX += 200 + dragInfluence * 0.3;
      scale = 0.7;
      zIndex = 10;
      opacity = 0.6;
      width = sideWidth * 0.85;
      height = sideHeight * 0.85;
      rotation = baseRotation + 5;
    } else {
      // Hidden
      opacity = 0;
      zIndex = 0;
    }

    return {
      transform: `translateX(${translateX}px) scale(${scale}) rotate(${rotation}deg)`,
      zIndex,
      opacity,
      width,
      height,
      transition: isDragging ? 'none' : 'all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)',
    };
  };

  const currentWedding = weddings[currentIndex];

  // Phase helpers
  const isLovePhase = animationPhase === 'loveIntro' || animationPhase === 'loveOutro';
  const isTogetherPhase = animationPhase === 'togetherIntro' || animationPhase === 'numberIntro' || animationPhase === 'counting' || animationPhase === 'togetherOutro';
  const isNumberVisible = animationPhase === 'numberIntro' || animationPhase === 'counting' || animationPhase === 'togetherOutro' || animationPhase === 'transitioning' || animationPhase === 'complete';
  const isTogetherVisible = animationPhase === 'togetherIntro' || animationPhase === 'numberIntro' || animationPhase === 'counting';
  const isIntroPhase = isLovePhase || isTogetherPhase;
  const isTransitioning = animationPhase === 'transitioning';
  const showCarousel = animationPhase === 'transitioning' || animationPhase === 'complete';

  return (
    <div
      className={`absolute inset-0 flex flex-col font-sans overflow-hidden ${backgroundClass}`}
      style={{
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      {/* Inject heart floating animation keyframes */}
      <style>
        {heartFloatKeyframes.map(f => f.keyframe).join('\n')}
      </style>

      {/* Scattered hearts - appear one by one with floating animation */}
      {HEART_POSITIONS.map((heart, index) => {
        const isVisible = visibleHearts.includes(index);
        const size = HEART_SIZES[heart.size];
        const floatAnim = heartFloatKeyframes[index];

        return (
          <div
            key={`heart-${index}`}
            className="absolute pointer-events-none"
            style={{
              left: `${heart.x}%`,
              top: `${heart.y}%`,
              width: size,
              height: size,
              transform: `rotate(${heart.rotation}deg) translate(-50%, -50%)`,
              opacity: isVisible ? 1 : 0,
              transition: 'opacity 300ms ease-out',
              zIndex: 5,
            }}
          >
            {/* Floating animation wrapper */}
            <div
              style={{
                width: size,
                height: size,
                animation: isVisible
                  ? `${floatAnim.keyframeName} ${floatAnim.duration}s ease-in-out ${floatAnim.delay}s infinite`
                  : 'none',
              }}
            >
              <img
                src="/images/heart-single.png"
                alt=""
                style={{
                  width: size,
                  height: size,
                }}
              />
            </div>
          </div>
        );
      })}

      {/* "This year, love was in the air..." intro text */}
      <div
        className="absolute left-0 right-0 ds-page-padding flex justify-center items-center"
        style={{
          top: '50%',
          transform: 'translateY(-50%)',
          opacity: animationPhase === 'loveIntro' ? 1 : 0,
          filter: animationPhase === 'loveIntro' ? 'blur(0px)' : 'blur(10px)',
          transition: 'opacity 600ms ease-out, filter 600ms ease-out',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        <span className="ds-header ds-text-primary-dark text-center">
          This year, love was in the air...
        </span>
      </div>

      {/* "Together we attended," + "7 weddings" intro */}
      <div
        className="absolute left-0 right-0 ds-page-padding flex flex-col justify-center items-center"
        style={{
          top: isTogetherPhase ? '50%' : 'calc(50% - 210px - 40px)',
          transform: isTogetherPhase
            ? 'translateY(-50%)'
            : 'translateY(-100%)',
          opacity: (isTogetherVisible || isNumberVisible) ? 1 : 0,
          transition: 'top 600ms cubic-bezier(0.4, 0, 0.2, 1), transform 600ms cubic-bezier(0.4, 0, 0.2, 1)',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        {/* "Together we attended," text */}
        <span
          className="ds-header ds-text-primary-dark text-center"
          style={{
            opacity: isTogetherVisible ? 1 : 0,
            filter: isTogetherVisible ? 'blur(0px)' : 'blur(8px)',
            transition: 'opacity 500ms ease-out, filter 500ms ease-out, margin-bottom 400ms ease-out',
            marginBottom: isNumberVisible && isTogetherVisible ? '0.5rem' : '0',
          }}
        >
          Together we attended,
        </span>

        {/* "7 weddings" number and text */}
        <div
          className="flex items-baseline gap-3"
          style={{
            opacity: isNumberVisible ? 1 : 0,
            filter: isNumberVisible ? 'blur(0px)' : 'blur(10px)',
            transition: 'opacity 500ms ease-out, filter 500ms ease-out',
          }}
        >
          <span className="ds-stat ds-text-primary-dark">
            {isNumberVisible ? (
              <Counter
                end={7}
                duration={400}
                delay={0}
                onComplete={handleCounterComplete}
              />
            ) : (
              '0'
            )}
          </span>
          <span className="ds-stat ds-text-primary-dark">
            weddings
          </span>
        </div>
      </div>

      {/* Carousel - vertically centered with fixed height */}
      <div
        ref={containerRef}
        className="absolute left-0 right-0 flex items-center justify-center cursor-grab active:cursor-grabbing"
        style={{
          top: '50%',
          transform: showCarousel ? 'translateY(-50%)' : 'translateY(calc(-50% + 20px))',
          height: '420px',
          opacity: showCarousel ? 1 : 0,
          filter: showCarousel ? 'blur(0px)' : 'blur(12px)',
          transition: 'opacity 500ms ease-out, transform 500ms ease-out, filter 500ms ease-out',
          transitionDelay: isTransitioning ? '100ms' : '0ms',
          pointerEvents: showCarousel ? 'auto' : 'none',
          zIndex: 10,
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleTap}
      >
        <div className="relative w-full h-full flex items-center justify-center">
          {weddings.map((wedding, index) => {
            const style = getImageStyle(index);
            const isVisible = Math.abs(index - currentIndex) <= 2;

            if (!isVisible) return null;

            return (
              <div
                key={wedding.id}
                className="absolute flex items-center justify-center"
                style={{
                  ...style,
                  width: style.width,
                  height: style.height,
                }}
              >
                <div
                  className="relative w-full h-full overflow-hidden"
                  style={{
                    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.15), 0px 4px 8px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <Image
                    src={wedding.image}
                    alt={wedding.name}
                    fill
                    className="object-cover pointer-events-none"
                    sizes="(max-width: 768px) 300px, 400px"
                    priority={Math.abs(index - currentIndex) <= 1}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Caption - positioned below the carousel with fixed gap */}
      <div
        className="absolute left-0 right-0 ds-page-padding"
        style={{
          top: 'calc(50% + 210px + 24px)',
          opacity: showCarousel ? 1 : 0,
          transform: showCarousel ? 'translateY(0)' : 'translateY(10px)',
          filter: showCarousel ? 'blur(0px)' : 'blur(8px)',
          transition: 'opacity 500ms ease-out, transform 500ms ease-out, filter 500ms ease-out',
          transitionDelay: isTransitioning ? '200ms' : '0ms',
          zIndex: 10,
        }}
      >
        <p className="ds-header ds-text-primary-dark text-center">
          {currentWedding.id}. {currentWedding.name}
        </p>
      </div>
    </div>
  );
}
