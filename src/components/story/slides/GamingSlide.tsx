'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { DAYS_ANIMATIONS, EASING } from '@/config/animations';
import Starburst from '../Starburst';

interface GamingSlideProps {
  isActive?: boolean;
  onNavigateNext?: () => void;
  onNavigatePrev?: () => void;
}

// Character data with dominant colors for each
const BOOMERANG_CHARACTERS = [
  { image: 'avocado.png', name: 'Avocado', color: '#7CB342' },      // Green
  { image: 'bacon.png', name: 'Bacon', color: '#C62828' },          // Red
  { image: 'banana.png', name: 'Banana', color: '#FDD835' },        // Yellow
  { image: 'boba.png', name: 'Boba', color: '#8D6E63' },            // Brown
  { image: 'bread.png', name: 'Bread', color: '#D4A056' },          // Tan
  { image: 'burger.png', name: 'Burger', color: '#E65100' },        // Orange-brown
  { image: 'carrot.png', name: 'Carrot', color: '#FF7043' },        // Orange
  { image: 'coffee.png', name: 'Coffee', color: '#5D4037' },        // Dark brown
  { image: 'connie\'s revenge.png', name: 'Connie', color: '#7B1FA2' }, // Purple
  { image: 'eggplant.png', name: 'Eggplant', color: '#6A1B9A' },    // Purple
  { image: 'fries.png', name: 'Fries', color: '#FFCA28' },          // Golden
  { image: 'hot sauce.png', name: 'Hot Sauce', color: '#D32F2F' },  // Red
  { image: 'milk.png', name: 'Milk', color: '#64B5F6' },            // Light blue
  { image: 'pineapple.png', name: 'Pineapple', color: '#FFB300' },  // Yellow-orange
  { image: 'popsicle.png', name: 'Popsicle', color: '#EC407A' },    // Pink
  { image: 'ramen.png', name: 'Ramen', color: '#FF8A65' },          // Peachy orange
  { image: 'sushi.png', name: 'Sushi', color: '#F48FB1' },          // Salmon pink
  { image: 'watermelon.png', name: 'Watermelon', color: '#43A047' }, // Green
];

// Darken a hex color by a percentage
function darkenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max((num >> 16) - amt, 0);
  const G = Math.max((num >> 8 & 0x00FF) - amt, 0);
  const B = Math.max((num & 0x0000FF) - amt, 0);
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}

// Lighten a hex color by a percentage
function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min((num >> 16) + amt, 255);
  const G = Math.min((num >> 8 & 0x00FF) + amt, 255);
  const B = Math.min((num & 0x0000FF) + amt, 255);
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}

// Calculate relative luminance of a hex color (0-1 scale)
function getLuminance(hex: string): number {
  const num = parseInt(hex.replace('#', ''), 16);
  const R = (num >> 16) / 255;
  const G = (num >> 8 & 0x00FF) / 255;
  const B = (num & 0x0000FF) / 255;
  // Weighted luminance formula for human perception
  return 0.299 * R + 0.587 * G + 0.114 * B;
}

// Get a legible text color based on background color
// Returns a shade of the same color family that contrasts with the background
function getLegibleTextColor(backgroundColor: string, baseColor: string): string {
  const luminance = getLuminance(backgroundColor);

  if (luminance > 0.5) {
    // Light background - use a darker shade of the base color
    return darkenColor(baseColor, 50);
  } else {
    // Dark background - use a lighter shade of the base color
    return lightenColor(baseColor, 60);
  }
}

// Generate unique floating animation parameters for each image
const FLOAT_ANIMATIONS = BOOMERANG_CHARACTERS.map((_, index) => {
  const seed = index * 7 + 3;
  return {
    duration: 4 + (seed % 3) + (index % 5) * 0.5,
    delay: (index * 0.3) % 2,
    xAmount: 1 + (seed % 2),
    yAmount: 1.5 + (seed % 2),
    rotateAmount: 0.5 + (seed % 1.5),
    xPhase: (index * 47) % 360,
    yPhase: (index * 73) % 360,
    rotatePhase: (index * 97) % 360,
  };
});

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

// Design system colors
const YELLOW = '#FBCC23';
const DARK_BG = '#141414';

// 8-bit pixel corner clip path
const PIXEL_CORNERS = `polygon(
  0 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0,
  calc(100% - 8px) 0, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px,
  100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%,
  8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0 calc(100% - 8px)
)`;

type AnimationPhase =
  | 'initial'
  | 'gridIntro'
  | 'complete'
  | 'reveal'
  | 'marcoReveal';

// Marco's fixed selections
const MARCO_SELECTION_FOR_PJ = 'sushi.png';
const MARCO_SELECTION_FOR_MARCO = 'eggplant.png';

// Get character data by image filename
function getCharacterByImage(imageName: string) {
  return BOOMERANG_CHARACTERS.find(c => c.image === imageName);
}

type SelectionStep = 'pj' | 'marco';

export default function GamingSlide({
  isActive = false,
  onNavigateNext,
  onNavigatePrev,
}: GamingSlideProps) {
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>('initial');
  const [visibleImages, setVisibleImages] = useState<number[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectionStep, setSelectionStep] = useState<SelectionStep>('pj');
  const [pjSelectedIndex, setPjSelectedIndex] = useState<number | null>(null);
  const [marcoSelectedIndex, setMarcoSelectedIndex] = useState<number | null>(null);
  const [tiltIndex, setTiltIndex] = useState(0);

  // Marco's reveal flip states
  const [marcoCirclesVisible, setMarcoCirclesVisible] = useState(false);
  const [pjCardFlipped, setPjCardFlipped] = useState(false);
  const [marcoCardFlipped, setMarcoCardFlipped] = useState(false);

  // Refs for GSAP animations
  const headerTextRef = useRef<HTMLParagraphElement>(null);
  const marcoHeaderTextRef = useRef<HTMLParagraphElement>(null);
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

  // Generate CSS keyframes for floating animations
  const floatKeyframes = useMemo(() => {
    return FLOAT_ANIMATIONS.map((anim, index) => {
      const keyframeName = `float-${index}`;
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

  // Stop-motion tilt animation for text
  useEffect(() => {
    if (!isActive) return;

    const { interval: intervalMs } = DAYS_ANIMATIONS['days-subtitle-tilt'];
    const interval = setInterval(() => {
      setTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isActive]);

  // Start animation when slide becomes active - go directly to grid intro
  useEffect(() => {
    if (isActive && animationPhase === 'initial') {
      hasAnimatedRef.current = true;
      const timer = setTimeout(() => {
        setAnimationPhase('gridIntro');

        // Animate header text sliding in from right with stop-motion
        gsap.fromTo(headerTextRef.current,
          { x: '120%', opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.4,
            ease: EASING.stopMotion,
            delay: 0.2,
            onComplete: () => { playWiggle(headerTextRef.current); },
          }
        );
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isActive, animationPhase]);

  // Progress through animation phases
  useEffect(() => {
    if (!isActive) return;

    const timers: NodeJS.Timeout[] = [];

    if (animationPhase === 'gridIntro') {
      const imageDelay = 80;
      BOOMERANG_CHARACTERS.forEach((_, index) => {
        timers.push(
          setTimeout(() => {
            setVisibleImages(prev => [...prev, index]);
          }, index * imageDelay)
        );
      });

      timers.push(
        setTimeout(() => {
          setAnimationPhase('complete');
        }, BOOMERANG_CHARACTERS.length * imageDelay + 300)
      );
    } else if (animationPhase === 'reveal') {
      // After 2 seconds in reveal phase, transition to marcoReveal
      timers.push(
        setTimeout(() => {
          setAnimationPhase('marcoReveal');
        }, 2000)
      );
    } else if (animationPhase === 'marcoReveal') {
      // Show Marco's circles after a brief delay
      timers.push(
        setTimeout(() => {
          setMarcoCirclesVisible(true);
        }, 300)
      );
    }

    return () => timers.forEach(t => clearTimeout(t));
  }, [isActive, animationPhase]);

  // Keyboard navigation
  useEffect(() => {
    if (!isActive || animationPhase !== 'complete') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        onNavigateNext?.();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        onNavigatePrev?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isActive, animationPhase, onNavigateNext, onNavigatePrev]);

  // Handle character selection
  const handleCharacterClick = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (animationPhase !== 'complete') return;

    if (selectionStep === 'pj') {
      // PJ's selection step
      setPjSelectedIndex(pjSelectedIndex === index ? null : index);
    } else {
      // Marco's selection step - can't select PJ's character
      if (index === pjSelectedIndex) return;
      setMarcoSelectedIndex(marcoSelectedIndex === index ? null : index);
    }
  };

  // Handle Continue button click
  const handleContinue = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectionStep === 'pj' && pjSelectedIndex !== null) {
      // Animate PJ text out to the left
      gsap.to(headerTextRef.current, {
        x: '-120%',
        opacity: 0,
        duration: 0.3,
        ease: EASING.stopMotion,
        onComplete: () => {
          setSelectionStep('marco');
          // Animate Marco text in from the right
          gsap.fromTo(marcoHeaderTextRef.current,
            { x: '120%', opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.4,
              ease: EASING.stopMotion,
              onComplete: () => { playWiggle(marcoHeaderTextRef.current); },
            }
          );
        },
      });
    } else if (selectionStep === 'marco' && marcoSelectedIndex !== null) {
      setAnimationPhase('reveal');
    }
  };

  // Handle Go Back button click
  const handleGoBack = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Animate Marco text out to the right
    gsap.to(marcoHeaderTextRef.current, {
      x: '120%',
      opacity: 0,
      duration: 0.3,
      ease: EASING.stopMotion,
      onComplete: () => {
        setSelectionStep('pj');
        setMarcoSelectedIndex(null);
        // Animate PJ text back in from the left
        gsap.fromTo(headerTextRef.current,
          { x: '-120%', opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.4,
            ease: EASING.stopMotion,
            onComplete: () => { playWiggle(headerTextRef.current); },
          }
        );
      },
    });
  };

  // Handle tap navigation (only on background, not on characters or buttons)
  const handleBackgroundTap = (e: React.MouseEvent | React.TouchEvent) => {
    if (animationPhase !== 'complete') return;

    const target = e.target as HTMLElement;
    // Only navigate if clicking on the background, not on characters or buttons
    if (target.closest('[data-character]') || target.closest('[data-button]')) return;

    const currentTarget = e.currentTarget as HTMLElement;
    const rect = currentTarget.getBoundingClientRect();
    const clientX = 'touches' in e ? e.changedTouches[0].clientX : e.clientX;
    const tapPosition = (clientX - rect.left) / rect.width;

    if (tapPosition < 0.4) {
      onNavigatePrev?.();
    } else {
      onNavigateNext?.();
    }
  };

  // Phase helpers
  const showGrid = animationPhase === 'gridIntro' || animationPhase === 'complete';
  const isRevealPhase = animationPhase === 'reveal';
  const isMarcoRevealPhase = animationPhase === 'marcoReveal';

  // Selection helpers
  const showPjContinue = selectionStep === 'pj' && pjSelectedIndex !== null;
  const showMarcoButtons = selectionStep === 'marco';
  const marcoCanContinue = marcoSelectedIndex !== null;

  // Get selected characters for reveal phase
  const pjCharacter = pjSelectedIndex !== null ? BOOMERANG_CHARACTERS[pjSelectedIndex] : null;
  const marcoCharacter = marcoSelectedIndex !== null ? BOOMERANG_CHARACTERS[marcoSelectedIndex] : null;
  const pjFloatAnim = pjSelectedIndex !== null ? floatKeyframes[pjSelectedIndex] : null;
  const marcoFloatAnim = marcoSelectedIndex !== null ? floatKeyframes[marcoSelectedIndex] : null;

  // Marco's fixed character selections
  const marcoPickForPj = getCharacterByImage(MARCO_SELECTION_FOR_PJ);
  const marcoPickForMarco = getCharacterByImage(MARCO_SELECTION_FOR_MARCO);

  // Get float animations for Marco's picks (use consistent indices based on character position)
  const marcoPickForPjIndex = BOOMERANG_CHARACTERS.findIndex(c => c.image === MARCO_SELECTION_FOR_PJ);
  const marcoPickForMarcoIndex = BOOMERANG_CHARACTERS.findIndex(c => c.image === MARCO_SELECTION_FOR_MARCO);
  const marcoPickForPjFloatAnim = marcoPickForPjIndex !== -1 ? floatKeyframes[marcoPickForPjIndex] : null;
  const marcoPickForMarcoFloatAnim = marcoPickForMarcoIndex !== -1 ? floatKeyframes[marcoPickForMarcoIndex] : null;

  // Both cards flipped = show swipe up
  const bothCardsFlipped = pjCardFlipped && marcoCardFlipped;

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center font-sans overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-dark)',
      }}
      onClick={handleBackgroundTap}
    >
      {/* Inject floating animation keyframes */}
      <style>
        {floatKeyframes.map(f => f.keyframe).join('\n')}
      </style>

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

      {/* Grid section with header */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6"
        style={{
          opacity: showGrid && !isRevealPhase ? 1 : 0,
          filter: showGrid && !isRevealPhase ? 'blur(0px)' : 'blur(15px)',
          transition: 'opacity 600ms ease-out, filter 600ms ease-out',
          zIndex: 5,
          pointerEvents: isRevealPhase ? 'none' : 'auto',
        }}
      >
        {/* Header text - changes based on selection step, 8-bit font with tilt */}
        <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)`, position: 'relative' }}>
          {/* PJ step text */}
          <p
            ref={headerTextRef}
            className="text-center ds-text-on-dark mb-5"
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '24px',
              fontWeight: 400,
              letterSpacing: '-0.04em',
              lineHeight: '1.3em',
              opacity: 0,
              transform: 'translateX(120%)',
              display: selectionStep === 'pj' ? 'block' : 'none',
            }}
          >
            Select the character that represented
            <br />
            you the most this year.
          </p>
          {/* Marco step text */}
          <p
            ref={marcoHeaderTextRef}
            className="text-center ds-text-on-dark mb-5"
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '24px',
              fontWeight: 400,
              letterSpacing: '-0.04em',
              lineHeight: '1.3em',
              opacity: 0,
              transform: 'translateX(120%)',
              display: selectionStep === 'marco' ? 'block' : 'none',
            }}
          >
            Select the character you think represented
            <br />
            <span style={{ textDecoration: 'underline' }}>Marco</span> the most this year.
          </p>
        </div>

        {/* Image grid - 4 columns, with last 2 centered */}
        <div
          className="flex flex-col gap-3 items-center"
          style={{
            width: '100%',
            maxWidth: '360px',
          }}
        >
          {/* Main grid - first 16 characters in 4x4 */}
          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: 'repeat(4, 1fr)',
              width: '100%',
            }}
          >
            {BOOMERANG_CHARACTERS.slice(0, 16).map((character, index) => {
              const isVisible = visibleImages.includes(index);
              const floatAnim = floatKeyframes[index];
              const isPjSelected = pjSelectedIndex === index;
              const isMarcoSelected = marcoSelectedIndex === index;
              const isSelected = isPjSelected || isMarcoSelected;
              const isDisabled = selectionStep === 'marco' && isPjSelected;
              const isHovered = hoveredIndex === index && !isDisabled;
              const isEnlarged = (isHovered || isSelected) && !isDisabled;
              const borderColor = darkenColor(character.color, 20);
              const pillTextColor = getLegibleTextColor(borderColor, character.color);

              // Determine which pill label to show
              let pillLabel = '';
              if (isPjSelected) pillLabel = 'PJ';
              if (isMarcoSelected) pillLabel = 'Marco';

              return (
                <div
                  key={character.image}
                  data-character
                  className="relative flex flex-col items-center"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    filter: isVisible ? 'blur(0px)' : 'blur(10px)',
                    transition: 'opacity 300ms ease-out, filter 300ms ease-out',
                  }}
                >
                  {/* Character container */}
                  <div
                    className="aspect-square relative flex items-center justify-center"
                    style={{
                      width: '100%',
                      transform: isVisible
                        ? isEnlarged ? 'scale(1.1)' : 'scale(1)'
                        : 'scale(0.8)',
                      transition: 'transform 200ms ease-out',
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                    }}
                    onMouseEnter={() => !isDisabled && setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onClick={(e) => handleCharacterClick(index, e)}
                  >
                    {/* Floating animation wrapper - contains both image and pill */}
                    <div
                      className="w-full h-full relative"
                      style={{
                        animation: isVisible
                          ? `${floatAnim.keyframeName} ${floatAnim.duration}s ease-in-out ${floatAnim.delay}s infinite`
                          : 'none',
                      }}
                    >
                      {/* Border ring - dashed on hover, solid on selected */}
                      <div
                        className="absolute inset-0 rounded-full"
                        style={{
                          border: (isHovered || isSelected)
                            ? `3px ${isSelected ? 'solid' : 'dashed'} ${borderColor}`
                            : '3px solid transparent',
                          transition: 'border 200ms ease-out',
                        }}
                      />

                      {/* Circular clip container */}
                      <div
                        className="w-full h-full rounded-full overflow-hidden flex items-center justify-center"
                        style={{
                          padding: '6%',
                        }}
                      >
                        <div className="relative w-full h-full">
                          <Image
                            src={`/images/boomerang-fu/${character.image}`}
                            alt={character.name}
                            fill
                            className="object-contain"
                            sizes="(max-width: 768px) 80px, 100px"
                            draggable={false}
                          />
                        </div>
                      </div>

                      {/* Pill label - inside floating wrapper so it floats with the image */}
                      <div
                        className="absolute left-1/2 px-3 py-0.5 rounded-full"
                        style={{
                          bottom: '-12px',
                          fontFamily: 'var(--font-vt323)',
                          backgroundColor: borderColor,
                          color: pillTextColor,
                          fontSize: '16px',
                          fontWeight: 400,
                          opacity: isSelected ? 1 : 0,
                          transform: isSelected
                            ? 'translateX(-50%) translateY(0)'
                            : 'translateX(-50%) translateY(-5px)',
                          transition: 'opacity 200ms ease-out, transform 200ms ease-out',
                          pointerEvents: 'none',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {pillLabel}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Last row - 2 centered characters (using same grid sizing) */}
          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: 'repeat(4, 1fr)',
              width: '100%',
            }}
          >
            {BOOMERANG_CHARACTERS.slice(16).map((character, i) => {
              const index = 16 + i;
              const isVisible = visibleImages.includes(index);
              const floatAnim = floatKeyframes[index];
              const isPjSelected = pjSelectedIndex === index;
              const isMarcoSelected = marcoSelectedIndex === index;
              const isSelected = isPjSelected || isMarcoSelected;
              const isDisabled = selectionStep === 'marco' && isPjSelected;
              const isHovered = hoveredIndex === index && !isDisabled;
              const isEnlarged = (isHovered || isSelected) && !isDisabled;
              const borderColor = darkenColor(character.color, 20);
              const pillTextColor = getLegibleTextColor(borderColor, character.color);

              // Determine which pill label to show
              let pillLabel = '';
              if (isPjSelected) pillLabel = 'PJ';
              if (isMarcoSelected) pillLabel = 'Marco';

              return (
                <div
                  key={character.image}
                  data-character
                  className="relative flex flex-col items-center"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    filter: isVisible ? 'blur(0px)' : 'blur(10px)',
                    transition: 'opacity 300ms ease-out, filter 300ms ease-out',
                    gridColumn: i === 0 ? 2 : 3, // Center the 2 items in columns 2 and 3
                  }}
                >
                  {/* Character container */}
                  <div
                    className="aspect-square relative flex items-center justify-center"
                    style={{
                      width: '100%',
                      transform: isVisible
                        ? isEnlarged ? 'scale(1.1)' : 'scale(1)'
                        : 'scale(0.8)',
                      transition: 'transform 200ms ease-out',
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                    }}
                    onMouseEnter={() => !isDisabled && setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onClick={(e) => handleCharacterClick(index, e)}
                  >
                    {/* Floating animation wrapper - contains both image and pill */}
                    <div
                      className="w-full h-full relative"
                      style={{
                        animation: isVisible
                          ? `${floatAnim.keyframeName} ${floatAnim.duration}s ease-in-out ${floatAnim.delay}s infinite`
                          : 'none',
                      }}
                    >
                      {/* Border ring - dashed on hover, solid on selected */}
                      <div
                        className="absolute inset-0 rounded-full"
                        style={{
                          border: (isHovered || isSelected)
                            ? `3px ${isSelected ? 'solid' : 'dashed'} ${borderColor}`
                            : '3px solid transparent',
                          transition: 'border 200ms ease-out',
                        }}
                      />

                      {/* Circular clip container */}
                      <div
                        className="w-full h-full rounded-full overflow-hidden flex items-center justify-center"
                        style={{
                          padding: '6%',
                        }}
                      >
                        <div className="relative w-full h-full">
                          <Image
                            src={`/images/boomerang-fu/${character.image}`}
                            alt={character.name}
                            fill
                            className="object-contain"
                            sizes="(max-width: 768px) 80px, 100px"
                            draggable={false}
                          />
                        </div>
                      </div>

                      {/* Pill label - inside floating wrapper so it floats with the image */}
                      <div
                        className="absolute left-1/2 px-3 py-0.5 rounded-full"
                        style={{
                          bottom: '-12px',
                          fontFamily: 'var(--font-vt323)',
                          backgroundColor: borderColor,
                          color: pillTextColor,
                          fontSize: '16px',
                          fontWeight: 400,
                          opacity: isSelected ? 1 : 0,
                          transform: isSelected
                            ? 'translateX(-50%) translateY(0)'
                            : 'translateX(-50%) translateY(-5px)',
                          transition: 'opacity 200ms ease-out, transform 200ms ease-out',
                          pointerEvents: 'none',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {pillLabel}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Buttons */}
        <div
          className="mt-6 flex gap-3"
          style={{
            opacity: (showPjContinue || showMarcoButtons) ? 1 : 0,
            transform: (showPjContinue || showMarcoButtons) ? 'translateY(0)' : 'translateY(10px)',
            transition: 'opacity 200ms ease-out, transform 200ms ease-out',
            pointerEvents: (showPjContinue || showMarcoButtons) ? 'auto' : 'none',
          }}
        >
          {/* Go Back button - only in Marco step */}
          {showMarcoButtons && (
            <button
              data-button
              onClick={handleGoBack}
              style={{
                fontFamily: 'var(--font-vt323)',
                fontSize: '20px',
                fontWeight: 400,
                padding: '12px 24px',
                backgroundColor: 'transparent',
                color: YELLOW,
                clipPath: PIXEL_CORNERS,
                boxShadow: `inset 0 0 0 2px ${YELLOW}`,
                cursor: 'pointer',
                border: 'none',
              }}
            >
              Go back
            </button>
          )}

          {/* Continue button */}
          <button
            data-button
            onClick={handleContinue}
            disabled={selectionStep === 'marco' && !marcoCanContinue}
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '20px',
              fontWeight: 400,
              padding: '12px 24px',
              backgroundColor: (selectionStep === 'marco' && !marcoCanContinue) ? 'rgba(251, 204, 35, 0.3)' : YELLOW,
              color: (selectionStep === 'marco' && !marcoCanContinue) ? 'rgba(20, 20, 20, 0.5)' : DARK_BG,
              clipPath: PIXEL_CORNERS,
              cursor: (selectionStep === 'marco' && !marcoCanContinue) ? 'not-allowed' : 'pointer',
              border: 'none',
            }}
          >
            Continue
          </button>
        </div>
      </div>

      {/* Reveal phase - two selected characters centered */}
      {pjCharacter && marcoCharacter && pjFloatAnim && marcoFloatAnim && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{
            opacity: (isRevealPhase || isMarcoRevealPhase) ? 1 : 0,
            transition: 'opacity 600ms ease-out',
            zIndex: 20,
            pointerEvents: isMarcoRevealPhase ? 'auto' : 'none',
          }}
        >
          {/* PJ's selections container - animates up when Marco's circles appear */}
          <div
            className="flex flex-col items-center"
            style={{
              transform: marcoCirclesVisible ? 'translateY(-40px)' : 'translateY(0)',
              transition: 'transform 500ms ease-out',
            }}
          >
            {/* Header for PJ's selections */}
            <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)` }}>
              <p
                className="text-center ds-text-on-dark-secondary mb-4"
                style={{
                  fontFamily: 'var(--font-vt323)',
                  fontSize: '24px',
                  fontWeight: 400,
                  letterSpacing: '-0.04em',
                }}
              >
                Your selections:
              </p>
            </div>

            <div
              className="flex items-center justify-center"
              style={{
                gap: '40px',
              }}
            >
            {/* PJ's character - left side */}
            <div
              className="relative"
              style={{
                width: '140px',
                height: '140px',
              }}
            >
              {/* Floating animation wrapper */}
              <div
                className="w-full h-full relative"
                style={{
                  animation: `${pjFloatAnim.keyframeName} ${pjFloatAnim.duration}s ease-in-out ${pjFloatAnim.delay}s infinite`,
                }}
              >
                {/* Circular clip container */}
                <div
                  className="w-full h-full rounded-full overflow-hidden flex items-center justify-center"
                >
                  <div className="relative w-full h-full">
                    <Image
                      src={`/images/boomerang-fu/${pjCharacter.image}`}
                      alt={pjCharacter.name}
                      fill
                      className="object-contain"
                      sizes="140px"
                      draggable={false}
                    />
                  </div>
                </div>

                {/* PJ pill label */}
                <div
                  className="absolute left-1/2 px-3 py-0.5 rounded-full"
                  style={{
                    bottom: '-14px',
                    fontFamily: 'var(--font-vt323)',
                    backgroundColor: darkenColor(pjCharacter.color, 20),
                    color: getLegibleTextColor(darkenColor(pjCharacter.color, 20), pjCharacter.color),
                    fontSize: '16px',
                    fontWeight: 400,
                    transform: 'translateX(-50%)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  PJ
                </div>
              </div>
            </div>

            {/* Marco's character - right side */}
            <div
              className="relative"
              style={{
                width: '140px',
                height: '140px',
              }}
            >
              {/* Floating animation wrapper */}
              <div
                className="w-full h-full relative"
                style={{
                  animation: `${marcoFloatAnim.keyframeName} ${marcoFloatAnim.duration}s ease-in-out ${marcoFloatAnim.delay}s infinite`,
                }}
              >
                {/* Circular clip container */}
                <div
                  className="w-full h-full rounded-full overflow-hidden flex items-center justify-center"
                >
                  <div className="relative w-full h-full">
                    <Image
                      src={`/images/boomerang-fu/${marcoCharacter.image}`}
                      alt={marcoCharacter.name}
                      fill
                      className="object-contain"
                      sizes="140px"
                      draggable={false}
                    />
                  </div>
                </div>

                {/* Marco pill label */}
                <div
                  className="absolute left-1/2 px-3 py-0.5 rounded-full"
                  style={{
                    bottom: '-14px',
                    fontFamily: 'var(--font-vt323)',
                    backgroundColor: darkenColor(marcoCharacter.color, 20),
                    color: getLegibleTextColor(darkenColor(marcoCharacter.color, 20), marcoCharacter.color),
                    fontSize: '16px',
                    fontWeight: 400,
                    transform: 'translateX(-50%)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Marco
                </div>
              </div>
            </div>
          </div>
          </div>

          {/* Marco's picks section - appears after delay in marcoReveal phase */}
          {isMarcoRevealPhase && marcoPickForPj && marcoPickForMarco && marcoPickForPjFloatAnim && marcoPickForMarcoFloatAnim && (
            <div
              className="flex flex-col items-center mt-16"
              style={{
                opacity: marcoCirclesVisible ? 1 : 0,
                transform: marcoCirclesVisible ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 500ms ease-out, transform 500ms ease-out',
              }}
            >
              {/* Combined header */}
              <div style={{ transform: `rotate(${TILT_ANGLES[tiltIndex]}deg)` }}>
                <p
                  className="text-center ds-text-on-dark-secondary mb-4"
                  style={{
                    fontFamily: 'var(--font-vt323)',
                    fontSize: '24px',
                    fontWeight: 400,
                    letterSpacing: '-0.04em',
                  }}
                >
                  Tap to reveal Marco&apos;s selections
                </p>
              </div>

              {/* Two flip cards side by side */}
              <div
                className="flex items-center justify-center"
                style={{ gap: '40px' }}
              >
                {/* Left card - Marco's selection for PJ */}
                <div className="flex flex-col items-center">
                  {/* Flip card container */}
                  <div
                    style={{
                      width: '140px',
                      height: '140px',
                      perspective: '1000px',
                      cursor: 'pointer',
                    }}
                    onClick={() => setPjCardFlipped(true)}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        position: 'relative',
                        transformStyle: 'preserve-3d',
                        transform: pjCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      {/* Front face - Question mark */}
                      <div
                        className="absolute inset-0 rounded-full flex items-center justify-center"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          border: `3px dashed ${darkenColor(marcoPickForPj.color, 20)}`,
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'var(--font-vt323)',
                            fontSize: '72px',
                            fontWeight: 400,
                            color: darkenColor(marcoPickForPj.color, 20),
                          }}
                        >
                          ?
                        </span>
                      </div>

                      {/* Back face - Character */}
                      <div
                        className="absolute inset-0"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                      >
                        {/* Floating animation wrapper */}
                        <div
                          className="w-full h-full relative"
                          style={{
                            animation: pjCardFlipped
                              ? `${marcoPickForPjFloatAnim.keyframeName} ${marcoPickForPjFloatAnim.duration}s ease-in-out ${marcoPickForPjFloatAnim.delay}s infinite`
                              : 'none',
                          }}
                        >
                          <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                            <div className="relative w-full h-full">
                              <Image
                                src={`/images/boomerang-fu/${marcoPickForPj.image}`}
                                alt={marcoPickForPj.name}
                                fill
                                className="object-contain"
                                sizes="140px"
                                draggable={false}
                              />
                            </div>
                          </div>

                          {/* Pill label - appears after flip */}
                          <div
                            className="absolute left-1/2 px-3 py-0.5 rounded-full"
                            style={{
                              bottom: '-14px',
                              fontFamily: 'var(--font-vt323)',
                              backgroundColor: darkenColor(marcoPickForPj.color, 20),
                              color: getLegibleTextColor(darkenColor(marcoPickForPj.color, 20), marcoPickForPj.color),
                              fontSize: '16px',
                              fontWeight: 400,
                              transform: 'translateX(-50%)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            PJ
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right card - Marco's selection for Marco */}
                <div className="flex flex-col items-center">
                  {/* Flip card container */}
                  <div
                    style={{
                      width: '140px',
                      height: '140px',
                      perspective: '1000px',
                      cursor: 'pointer',
                    }}
                    onClick={() => setMarcoCardFlipped(true)}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        position: 'relative',
                        transformStyle: 'preserve-3d',
                        transform: marcoCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      {/* Front face - Question mark */}
                      <div
                        className="absolute inset-0 rounded-full flex items-center justify-center"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          border: `3px dashed ${darkenColor(marcoPickForMarco.color, 20)}`,
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'var(--font-vt323)',
                            fontSize: '72px',
                            fontWeight: 400,
                            color: darkenColor(marcoPickForMarco.color, 20),
                          }}
                        >
                          ?
                        </span>
                      </div>

                      {/* Back face - Character */}
                      <div
                        className="absolute inset-0"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                      >
                        {/* Floating animation wrapper */}
                        <div
                          className="w-full h-full relative"
                          style={{
                            animation: marcoCardFlipped
                              ? `${marcoPickForMarcoFloatAnim.keyframeName} ${marcoPickForMarcoFloatAnim.duration}s ease-in-out ${marcoPickForMarcoFloatAnim.delay}s infinite`
                              : 'none',
                          }}
                        >
                          <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                            <div className="relative w-full h-full">
                              <Image
                                src={`/images/boomerang-fu/${marcoPickForMarco.image}`}
                                alt={marcoPickForMarco.name}
                                fill
                                className="object-contain"
                                sizes="140px"
                                draggable={false}
                              />
                            </div>
                          </div>

                          {/* Pill label - appears after flip */}
                          <div
                            className="absolute left-1/2 px-3 py-0.5 rounded-full"
                            style={{
                              bottom: '-14px',
                              fontFamily: 'var(--font-vt323)',
                              backgroundColor: darkenColor(marcoPickForMarco.color, 20),
                              color: getLegibleTextColor(darkenColor(marcoPickForMarco.color, 20), marcoPickForMarco.color),
                              fontSize: '16px',
                              fontWeight: 400,
                              transform: 'translateX(-50%)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Marco
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              </div>
          )}

          {/* Swipe up instruction - fixed at bottom, appears after both cards are flipped */}
          {isMarcoRevealPhase && (
            <div
              className="absolute bottom-8 left-0 right-0 text-center"
              style={{
                opacity: bothCardsFlipped ? 1 : 0,
                transform: bothCardsFlipped ? 'translateY(0)' : 'translateY(10px)',
                transition: 'opacity 400ms ease-out, transform 400ms ease-out',
              }}
            >
              <p
                className="ds-text-on-dark-tertiary animate-bounce"
                style={{
                  fontFamily: 'var(--font-vt323)',
                  fontSize: '20px',
                  fontWeight: 400,
                  letterSpacing: '-0.04em',
                }}
              >
                Swipe up to continue
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
