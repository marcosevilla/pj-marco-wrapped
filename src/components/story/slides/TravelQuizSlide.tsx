'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import Starburst from '../Starburst';

// ==============================================
// TOGGLE THIS TO SWITCH BETWEEN STYLES
// Set to false to revert to original button style
// ==============================================
const USE_STAMP_STYLE = false;

// Design system colors
const YELLOW = '#FBCC23';
const DARK_BG = '#141414';
const CREAM = '#EFF1ED';

// Starburst positions (x, y in %, delay in ms, size in px)
const STARBURST_POSITIONS = [
  { x: 8, y: 6, delay: 200, size: 17 },
  { x: 92, y: 10, delay: 600, size: 19 },
  { x: 5, y: 30, delay: 400, size: 15 },
  { x: 95, y: 35, delay: 800, size: 18 },
  { x: 10, y: 55, delay: 100, size: 20 },
  { x: 90, y: 60, delay: 500, size: 16 },
  { x: 6, y: 80, delay: 300, size: 17 },
  { x: 94, y: 85, delay: 700, size: 19 },
  { x: 50, y: 3, delay: 250, size: 15 },
  { x: 3, y: 45, delay: 850, size: 18 },
];

interface TravelQuizSlideProps {
  isActive?: boolean;
  onNavigateNext?: () => void;
  onNavigatePrev?: () => void;
}

interface CityOption {
  name: string;
  isCorrect: boolean;
}

// Predefined rotations for stamp effect (slight randomness)
const STAMP_ROTATIONS = [
  -3, 2, -1, 4, -2, 1, -4, 3, -1, 2, -3, 1, 4, -2, 3
];

// Shape and border style configurations for passport stamps
type StampShape = 'circle' | 'oval' | 'rectangle' | 'triangle';
type StampBorderStyle = 'solid' | 'dashed' | 'double' | 'combo';

interface StampStyle {
  shape: StampShape;
  borderStyle: StampBorderStyle;
}

// Deterministic stamp styles for each city
// Only circles and ovals with varying sizes and stroke styles
const CITY_STAMP_STYLES: Record<string, StampStyle & { size: number }> = {
  // Circles (8) - various sizes and strokes
  "Lana'i": { shape: 'circle', borderStyle: 'double', size: 88 },
  'Sydney': { shape: 'circle', borderStyle: 'combo', size: 95 },
  'San Diego': { shape: 'circle', borderStyle: 'solid', size: 105 },
  'Brisbane': { shape: 'circle', borderStyle: 'dashed', size: 92 },
  'Seattle': { shape: 'circle', borderStyle: 'solid', size: 90 },
  'Reno': { shape: 'circle', borderStyle: 'dashed', size: 82 },
  'Cancun': { shape: 'circle', borderStyle: 'combo', size: 94 },
  "Kaua'i": { shape: 'circle', borderStyle: 'double', size: 90 },
  // Ovals (7) - various sizes and strokes
  'Honolulu': { shape: 'oval', borderStyle: 'solid', size: 108 },
  'Melbourne': { shape: 'oval', borderStyle: 'dashed', size: 110 },
  'Los Angeles': { shape: 'oval', borderStyle: 'double', size: 112 },
  'Las Vegas': { shape: 'oval', borderStyle: 'combo', size: 108 },
  'New York City': { shape: 'oval', borderStyle: 'solid', size: 118 },
  'Puerto Vallarta': { shape: 'oval', borderStyle: 'double', size: 125 },
  'Cabo San Lucas': { shape: 'oval', borderStyle: 'dashed', size: 122 },
};

// Collage positions - organic scattered layout
// Positions are percentages from top-left of container
// Designed to feel hand-placed with natural variation
const COLLAGE_POSITIONS: { x: number; y: number }[] = [
  // Top scattered row
  { x: 2, y: 0 },
  { x: 24, y: 3 },
  { x: 48, y: 1 },
  { x: 72, y: 4 },
  // Upper middle - offset from top
  { x: 8, y: 21 },
  { x: 35, y: 18 },
  { x: 60, y: 22 },
  // Middle row
  { x: 0, y: 40 },
  { x: 22, y: 43 },
  { x: 46, y: 38 },
  { x: 70, y: 41 },
  // Lower middle
  { x: 12, y: 60 },
  { x: 38, y: 58 },
  { x: 64, y: 62 },
  // Bottom
  { x: 28, y: 78 },
];

// SVG path generators for each shape
const getShapePath = (shape: StampShape, size: number, inset: number = 0): string => {
  const s = size - inset * 2;
  const offset = inset;

  switch (shape) {
    case 'circle':
      // Circle path
      const r = s / 2;
      const cx = offset + r;
      const cy = offset + r;
      return `M ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy}`;

    case 'oval':
      // Oval (ellipse) - wider than tall
      const rx = s / 2;
      const ry = s / 2.5;
      const ocx = offset + rx;
      const ocy = offset + s / 2;
      return `M ${ocx + rx} ${ocy} A ${rx} ${ry} 0 1 1 ${ocx - rx} ${ocy} A ${rx} ${ry} 0 1 1 ${ocx + rx} ${ocy}`;

    case 'rectangle':
      // Rounded rectangle
      const rr = 12; // corner radius
      const w = s;
      const h = s * 0.7;
      const rx2 = offset;
      const ry2 = offset + (s - h) / 2;
      return `M ${rx2 + rr} ${ry2}
              L ${rx2 + w - rr} ${ry2}
              Q ${rx2 + w} ${ry2} ${rx2 + w} ${ry2 + rr}
              L ${rx2 + w} ${ry2 + h - rr}
              Q ${rx2 + w} ${ry2 + h} ${rx2 + w - rr} ${ry2 + h}
              L ${rx2 + rr} ${ry2 + h}
              Q ${rx2} ${ry2 + h} ${rx2} ${ry2 + h - rr}
              L ${rx2} ${ry2 + rr}
              Q ${rx2} ${ry2} ${rx2 + rr} ${ry2}
              Z`;

    case 'triangle':
      // Equilateral-ish triangle with nicely rounded corners
      const padding = 4;
      const triSize = s - padding * 2;
      const triCx = offset + s / 2;
      const triTop = offset + padding + triSize * 0.1;
      const triBottom = offset + s - padding - triSize * 0.05;
      const triHeight = triBottom - triTop;
      const triWidth = triHeight * 1.1; // slightly wider than tall
      const triLeft = triCx - triWidth / 2;
      const triRight = triCx + triWidth / 2;
      const cornerRadius = 15;

      // Clean equilateral triangle with rounded corners using quadratic curves
      return `M ${triCx} ${triTop + cornerRadius * 0.3}
              Q ${triCx + cornerRadius * 0.5} ${triTop} ${triCx + cornerRadius} ${triTop + cornerRadius * 0.8}
              L ${triRight - cornerRadius * 0.8} ${triBottom - cornerRadius * 0.5}
              Q ${triRight} ${triBottom} ${triRight - cornerRadius} ${triBottom}
              L ${triLeft + cornerRadius} ${triBottom}
              Q ${triLeft} ${triBottom} ${triLeft + cornerRadius * 0.8} ${triBottom - cornerRadius * 0.5}
              L ${triCx - cornerRadius} ${triTop + cornerRadius * 0.8}
              Q ${triCx - cornerRadius * 0.5} ${triTop} ${triCx} ${triTop + cornerRadius * 0.3}
              Z`;

    default:
      return '';
  }
};

// Stamp SVG component
interface StampSVGProps {
  shape: StampShape;
  borderStyle: StampBorderStyle;
  color: string;
  size?: number;
}

const StampSVG = ({ shape, borderStyle, color, size = 100 }: StampSVGProps) => {
  const strokeWidth = 2;
  const innerInset = 8;

  const outerPath = getShapePath(shape, size, strokeWidth);
  const innerPath = getShapePath(shape, size, innerInset);

  const dashArray = shape === 'circle' || shape === 'oval' ? '6,4' : '8,5';

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      style={{ position: 'absolute', top: 0, left: 0 }}
    >
      {borderStyle === 'solid' && (
        <path d={outerPath} stroke={color} strokeWidth={strokeWidth} fill="none" />
      )}

      {borderStyle === 'dashed' && (
        <path d={outerPath} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={dashArray} />
      )}

      {borderStyle === 'double' && (
        <>
          <path d={outerPath} stroke={color} strokeWidth={strokeWidth} fill="none" />
          <path d={innerPath} stroke={color} strokeWidth={strokeWidth} fill="none" />
        </>
      )}

      {borderStyle === 'combo' && (
        <>
          <path d={outerPath} stroke={color} strokeWidth={strokeWidth} fill="none" />
          <path d={innerPath} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={dashArray} />
        </>
      )}
    </svg>
  );
};

const CORRECT_CITIES = [
  "Lana'i",
  'Honolulu',
  'Las Vegas',
  'New York City',
  'Sydney',
  'Melbourne',
  "Kaua'i",
  'Puerto Vallarta',
  'San Diego',
];

const WRONG_CITIES = [
  'Los Angeles',
  'Seattle',
  'Cabo San Lucas',  // Tricky - similar Mexico beach
  'Brisbane',        // Tricky - similar Australian city
  'Cancun',          // Tricky - similar Mexico beach
  'Reno',            // Tricky - similar Nevada city
];

// 8-bit pixel corner clip path
const PIXEL_CORNERS = `polygon(
  0 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0,
  calc(100% - 8px) 0, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px,
  100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%,
  8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0 calc(100% - 8px)
)`;

// Generate unique floating animation parameters for each city (used for stamp style)
const FLOAT_ANIMATIONS = Array.from({ length: 15 }, (_, index) => {
  const seed = index * 5 + 2;
  return {
    duration: 4 + (seed % 3) + (index % 4) * 0.5,
    delay: (index * 0.2) % 2,
    xAmount: 1 + (seed % 2),
    yAmount: 1.5 + (seed % 2),
    rotateAmount: 0.5 + (seed % 1.5),
  };
});

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function TravelQuizSlide({
  isActive = false,
  onNavigateNext,
  onNavigatePrev,
}: TravelQuizSlideProps) {
  const [animationPhase, setAnimationPhase] = useState<
    'initial' | 'questionIn' | 'optionsIn' | 'interactive' | 'revealed' | 'sorted'
  >('initial');
  const [selectedCities, setSelectedCities] = useState<Set<string>>(new Set());
  const [hasChecked, setHasChecked] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(new Set());

  // Shuffle cities once on mount
  const shuffledCities = useMemo(() => {
    const allCities: CityOption[] = [
      ...CORRECT_CITIES.map((name) => ({ name, isCorrect: true })),
      ...WRONG_CITIES.map((name) => ({ name, isCorrect: false })),
    ];
    return shuffleArray(allCities);
  }, []);

  // Generate CSS keyframes for floating animations
  const floatKeyframes = useMemo(() => {
    return FLOAT_ANIMATIONS.map((anim, index) => {
      const keyframeName = `city-float-${index}`;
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

  // Start animation when slide becomes active
  useEffect(() => {
    if (isActive && animationPhase === 'initial') {
      const timer = setTimeout(() => {
        setAnimationPhase('questionIn');
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isActive, animationPhase]);

  // Progress through animation phases
  useEffect(() => {
    if (!isActive) return;

    const timers: NodeJS.Timeout[] = [];

    if (animationPhase === 'questionIn') {
      timers.push(
        setTimeout(() => setAnimationPhase('optionsIn'), 1200)
      );
    } else if (animationPhase === 'optionsIn') {
      timers.push(
        setTimeout(() => setAnimationPhase('interactive'), 600)
      );
    }

    return () => timers.forEach((t) => clearTimeout(t));
  }, [isActive, animationPhase]);

  // Staggered reveal animation when checking answers
  useEffect(() => {
    if (animationPhase !== 'revealed') return;

    const timers: NodeJS.Timeout[] = [];
    const staggerDelay = 80;

    shuffledCities.forEach((_, index) => {
      timers.push(
        setTimeout(() => {
          setRevealedIndices(prev => new Set([...prev, index]));
        }, index * staggerDelay)
      );
    });

    // After all revealed, trigger sorted phase (items will slide to new positions)
    timers.push(
      setTimeout(() => {
        setAnimationPhase('sorted');
      }, shuffledCities.length * staggerDelay + 500)
    );

    return () => timers.forEach(t => clearTimeout(t));
  }, [animationPhase, shuffledCities]);

  const toggleCity = useCallback((cityName: string) => {
    if (hasChecked) return;

    setSelectedCities((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(cityName)) {
        newSet.delete(cityName);
      } else {
        newSet.add(cityName);
      }
      return newSet;
    });
  }, [hasChecked]);

  const handleCheckAnswers = useCallback(() => {
    setHasChecked(true);
    setAnimationPhase('revealed');
  }, []);

  // Enable check button after at least 1 city is selected
  const canCheck = selectedCities.size >= 1;
  const showOptions = animationPhase !== 'initial' && animationPhase !== 'questionIn';
  const isInteractive = animationPhase === 'interactive' || animationPhase === 'revealed' || animationPhase === 'sorted';
  const isSorted = animationPhase === 'sorted';

  // Calculate sorted positions for slide animation
  const sortedPositions = useMemo(() => {
    if (!isSorted) return null;

    // Get state for each city
    const cityStates = shuffledCities.map((city, originalIndex) => {
      const isSelected = selectedCities.has(city.name);
      let state: 'correct' | 'incorrect' | 'missed' | 'default' = 'default';
      if (city.isCorrect && isSelected) state = 'correct';
      else if (city.isCorrect && !isSelected) state = 'missed';
      else if (!city.isCorrect && isSelected) state = 'incorrect';
      return { city, originalIndex, state };
    });

    // Sort: correct, missed, incorrect, default (left to right, top to bottom)
    const sorted = [...cityStates].sort((a, b) => {
      const order = { correct: 0, missed: 1, incorrect: 2, default: 3 };
      return order[a.state] - order[b.state];
    });

    // Map original index to new sorted index
    const positionMap: Record<number, number> = {};
    sorted.forEach((item, newIndex) => {
      positionMap[item.originalIndex] = newIndex;
    });

    return positionMap;
  }, [isSorted, shuffledCities, selectedCities]);

  // Calculate transform for sliding to sorted position
  const getSlideTransform = (originalIndex: number): string => {
    if (!sortedPositions) return 'translate(0, 0)';

    const targetIndex = sortedPositions[originalIndex];
    const cols = USE_STAMP_STYLE ? 5 : 3;
    const itemWidth = USE_STAMP_STYLE ? (100 + 12) : (170 + 16); // width + gap
    const itemHeight = USE_STAMP_STYLE ? (100 + 12) : (64 + 16); // height + gap

    const originalRow = Math.floor(originalIndex / cols);
    const originalCol = originalIndex % cols;
    const targetRow = Math.floor(targetIndex / cols);
    const targetCol = targetIndex % cols;

    const deltaX = (targetCol - originalCol) * itemWidth;
    const deltaY = (targetRow - originalRow) * itemHeight;

    return `translate(${deltaX}px, ${deltaY}px)`;
  };

  // Calculate results
  const getOptionState = (city: CityOption): 'default' | 'correct' | 'incorrect' | 'missed' => {
    if (!hasChecked) return 'default';

    const isSelected = selectedCities.has(city.name);

    if (city.isCorrect && isSelected) return 'correct';
    if (city.isCorrect && !isSelected) return 'missed';
    if (!city.isCorrect && isSelected) return 'incorrect';
    return 'default';
  };

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center font-sans overflow-hidden px-4"
      style={{
        backgroundColor: DARK_BG,
      }}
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
            color={YELLOW}
          />
        </div>
      ))}

      {/* Inject floating animation keyframes */}
      <style>
        {floatKeyframes.map(f => f.keyframe).join('\n')}
      </style>

      {/* 8-bit Earth in background */}
      <div
        className="absolute"
        style={{
          top: '8%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 5,
        }}
      >
        <Image
          src="/images/earth-8bit-new.svg"
          alt="8-bit Earth"
          width={240}
          height={240}
          priority
        />
      </div>

      {/* Centered content wrapper - lowered */}
      <div className="w-full max-w-xl flex flex-col items-center" style={{ zIndex: 10, marginTop: '180px' }}>
        {/* Question text */}
        <div
          className="pb-8 text-center"
          style={{
            opacity: animationPhase === 'initial' ? 0 : 1,
            filter: animationPhase === 'initial' ? 'blur(10px)' : 'blur(0px)',
            transform: showOptions ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 600ms ease-out, filter 600ms ease-out, transform 500ms ease-out',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-vt323)',
              fontSize: '28px',
              color: CREAM,
              fontWeight: 400,
              letterSpacing: '-0.04em',
              lineHeight: '1.3em',
            }}
          >
            This year we needed a vacation from our vacations. Can you remember where we travelled to in 2025?
          </p>
        </div>

        {/* Stamp grid layout */}
        <div
          className="w-full"
          style={{
            opacity: showOptions ? 1 : 0,
            filter: showOptions ? 'blur(0px)' : 'blur(10px)',
            transform: showOptions ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 400ms ease-out, filter 400ms ease-out, transform 500ms ease-out',
          }}
        >
          <div
            className={USE_STAMP_STYLE ? 'grid grid-cols-5 gap-2 justify-items-center items-center' : 'flex flex-wrap gap-3 justify-center'}
          >
            {shuffledCities.map((city, index) => {
              const isSelected = selectedCities.has(city.name);
              const state = getOptionState(city);
              const isHovered = hoveredIndex === index;
              const floatAnim = floatKeyframes[index % floatKeyframes.length];
              const isRevealed = revealedIndices.has(index);
              const slideTransform = getSlideTransform(index);

              // Stagger animation delay for initial appearance
              const delay = index * 40;

              // Stamp rotation for this item
              const stampRotation = STAMP_ROTATIONS[index % STAMP_ROTATIONS.length];

              // Determine colors and styles based on state
              let backgroundColor = 'transparent';
              let textColor = YELLOW;
              let boxShadow = `inset 0 0 0 2px ${YELLOW}`;
              let resultText = '';
              let ResultIcon = null;

              // Stamp-specific styles
              let stampBorderColor = '#1a1a1a';
              let stampOpacity = 0.85;

              // Get stamp style for this city
              const stampStyle = CITY_STAMP_STYLES[city.name] || { shape: 'circle' as StampShape, borderStyle: 'solid' as StampBorderStyle, size: 100 };
              const stampSize = stampStyle.size || 100;

              // Get collage position for this stamp
              const collagePos = COLLAGE_POSITIONS[index] || { x: 50, y: 50 };

              if (!hasChecked) {
                if (isSelected) {
                  backgroundColor = USE_STAMP_STYLE ? 'transparent' : YELLOW;
                  textColor = USE_STAMP_STYLE ? '#15803d' : DARK_BG;
                  boxShadow = 'none';
                  stampBorderColor = '#15803d';
                  stampOpacity = 1;
                } else if (isHovered) {
                  boxShadow = `inset 0 0 0 2px ${CREAM}`;
                  textColor = CREAM;
                  stampOpacity = 1;
                }
              } else if (isRevealed || animationPhase === 'sorted') {
                // Results state - only show if revealed
                if (state === 'correct') {
                  backgroundColor = USE_STAMP_STYLE ? 'transparent' : '#22C55E';
                  textColor = USE_STAMP_STYLE ? '#15803d' : '#FFFFFF';
                  boxShadow = 'none';
                  stampBorderColor = '#15803d';
                  stampOpacity = 1;
                  resultText = 'Correct';
                  ResultIcon = () => (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6L5 9L10 3" stroke={USE_STAMP_STYLE ? '#15803d' : '#FFFFFF'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  );
                } else if (state === 'incorrect') {
                  backgroundColor = USE_STAMP_STYLE ? 'transparent' : '#EF4444';
                  textColor = USE_STAMP_STYLE ? '#dc2626' : '#FFFFFF';
                  boxShadow = 'none';
                  stampBorderColor = '#dc2626';
                  stampOpacity = 1;
                  resultText = 'Wrong';
                  ResultIcon = () => (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 2L10 10M10 2L2 10" stroke={USE_STAMP_STYLE ? '#dc2626' : '#FFFFFF'} strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  );
                } else if (state === 'missed') {
                  backgroundColor = USE_STAMP_STYLE ? 'transparent' : 'rgba(107, 114, 128, 0.5)';
                  textColor = USE_STAMP_STYLE ? '#6B7280' : CREAM;
                  boxShadow = 'none';
                  stampBorderColor = '#6B7280';
                  stampOpacity = 0.7;
                  resultText = 'Missed';
                  ResultIcon = () => (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <circle cx="6" cy="6" r="4" stroke={USE_STAMP_STYLE ? '#6B7280' : CREAM} strokeWidth="2" fill="none" />
                    </svg>
                  );
                } else {
                  // default (wrong but not selected)
                  stampOpacity = 0.4;
                  boxShadow = `inset 0 0 0 2px rgba(251, 204, 35, 0.3)`;
                  textColor = `rgba(251, 204, 35, 0.3)`;
                }
              }

              return (
                <div
                  key={city.name}
                  style={{
                    opacity: isInteractive ? 1 : 0.7,
                    transform: isInteractive ? 'scale(1)' : 'scale(0.9)',
                    transition: 'opacity 300ms ease-out, transform 300ms ease-out',
                    transitionDelay: hasChecked ? '0ms' : `${delay}ms`,
                  }}
                >
                  {/* Button wrapper (no floating animation) */}
                  <div>
                    <button
                      onClick={() => toggleCity(city.name)}
                      onMouseEnter={() => !hasChecked && setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      disabled={hasChecked}
                      className="relative flex flex-col items-center justify-center gap-1 transition-all duration-300"
                      style={USE_STAMP_STYLE ? {
                        // STAMP STYLE
                        width: `${stampSize}px`,
                        height: `${stampSize}px`,
                        backgroundColor: 'transparent',
                        border: 'none',
                        cursor: hasChecked ? 'default' : 'pointer',
                        transform: `rotate(${stampRotation}deg)`,
                        opacity: stampOpacity,
                      } : {
                        // ORIGINAL STYLE - 8-bit style with auto width
                        padding: '10px 16px',
                        backgroundColor,
                        clipPath: PIXEL_CORNERS,
                        boxShadow,
                        cursor: hasChecked ? 'default' : 'pointer',
                      }}
                    >
                      {/* SVG Stamp Shape */}
                      {USE_STAMP_STYLE && (
                        <StampSVG
                          shape={stampStyle.shape}
                          borderStyle={stampStyle.borderStyle}
                          color={stampBorderColor}
                          size={stampSize}
                        />
                      )}
                      {/* City name */}
                      <span
                        className="text-center leading-tight"
                        style={USE_STAMP_STYLE ? {
                          // STAMP STYLE
                          fontFamily: 'var(--font-vt323)',
                          color: stampBorderColor,
                          fontSize: '30px',
                          fontWeight: 700,
                          letterSpacing: '0.05em',
                          textTransform: 'uppercase',
                          transform: `rotate(${-stampRotation}deg)`,
                          padding: '0 8px',
                        } : {
                          // ORIGINAL STYLE - 8-bit font
                          fontFamily: 'var(--font-vt323)',
                          color: textColor,
                          fontSize: '20px',
                          fontWeight: 400,
                          letterSpacing: '-0.02em',
                        }}
                      >
                        {city.name}
                      </span>

                      {/* Checkmark for selected state (before checking) - only for original style */}
                      {!USE_STAMP_STYLE && isSelected && !hasChecked && (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="absolute right-3"
                        >
                          <path
                            d="M3 8L6.5 11.5L13 4.5"
                            stroke="#000000"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}

                      {/* Result row - icon + text (shown after reveal) */}
                      {resultText && (isRevealed || animationPhase === 'sorted') && (
                        <div
                          className="flex items-center gap-1.5"
                          style={USE_STAMP_STYLE ? {
                            transform: `rotate(${-stampRotation}deg)`,
                            marginTop: '2px',
                          } : {}}
                        >
                          {ResultIcon && <ResultIcon />}
                          <span
                            style={{
                              fontFamily: 'var(--font-vt323)',
                              color: USE_STAMP_STYLE ? stampBorderColor : textColor,
                              fontSize: USE_STAMP_STYLE ? '30px' : '16px',
                              fontWeight: 400,
                              letterSpacing: '-0.02em',
                              opacity: 0.95,
                              textTransform: USE_STAMP_STYLE ? 'uppercase' : 'none',
                            }}
                          >
                            {resultText}
                          </span>
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Check button */}
        <div
          className="w-full pt-8"
          style={{
            opacity: showOptions ? 1 : 0,
            transition: 'opacity 400ms ease-out',
            transitionDelay: '300ms',
          }}
        >
          {hasChecked && animationPhase === 'sorted' ? (
            <div className="text-center">
              <p
                style={{
                  fontFamily: 'var(--font-vt323)',
                  fontSize: '24px',
                  fontWeight: 400,
                  letterSpacing: '-0.04em',
                  color: CREAM,
                  marginBottom: '12px',
                }}
              >
                {Array.from(selectedCities).filter(
                  (name) => CORRECT_CITIES.includes(name)
                ).length}{' '}
                out of {CORRECT_CITIES.length} correct!
              </p>
              <button
                onClick={() => onNavigateNext?.()}
                style={{
                  fontFamily: 'var(--font-vt323)',
                  fontSize: '20px',
                  fontWeight: 400,
                  padding: '12px 24px',
                  backgroundColor: YELLOW,
                  color: DARK_BG,
                  clipPath: PIXEL_CORNERS,
                  cursor: 'pointer',
                  border: 'none',
                }}
              >
                Continue
              </button>
            </div>
          ) : !hasChecked ? (
            <div className="flex justify-center">
              <button
                onClick={handleCheckAnswers}
                disabled={!canCheck}
                style={{
                  fontFamily: 'var(--font-vt323)',
                  fontSize: '20px',
                  fontWeight: 400,
                  padding: '12px 24px',
                  backgroundColor: canCheck ? YELLOW : 'rgba(251, 204, 35, 0.3)',
                  color: canCheck ? DARK_BG : 'rgba(20, 20, 20, 0.5)',
                  clipPath: PIXEL_CORNERS,
                  cursor: canCheck ? 'pointer' : 'not-allowed',
                  border: 'none',
                }}
              >
                Check Answers
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
