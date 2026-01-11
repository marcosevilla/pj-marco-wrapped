'use client';

import { useEffect, useState, useCallback } from 'react';

interface StarburstProps {
  size?: number;
  duration?: number;
  delay?: number;
  loop?: boolean;
  autoPlay?: boolean;
  color?: string;
  onComplete?: () => void;
  className?: string;
}

// Frame configuration
const FRAME_COUNT = 9;
const FRAME_SIZE = 60; // Each frame is 60x60 at 2x retina (30x30 at 1x)

// Generate frame paths
const FRAME_PATHS = Array.from({ length: FRAME_COUNT }, (_, i) =>
  `/images/sprite animation/${i + 1}.png`
);

export default function Starburst({
  size = 30,
  duration = 500,
  delay = 0,
  loop = false,
  autoPlay = true,
  color = '#FBCC23',
  onComplete,
  className = '',
}: StarburstProps) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Handle initial delay
  useEffect(() => {
    if (!autoPlay || hasStarted) return;

    const delayTimer = setTimeout(() => {
      setIsPlaying(true);
      setHasStarted(true);
    }, delay);

    return () => clearTimeout(delayTimer);
  }, [autoPlay, delay, hasStarted]);

  // Frame timing
  const frameInterval = duration / FRAME_COUNT;

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setCurrentFrame((prev) => {
        const nextFrame = prev + 1;

        if (nextFrame >= FRAME_COUNT) {
          if (loop) {
            return 0;
          } else {
            setIsPlaying(false);
            onComplete?.();
            return prev;
          }
        }

        return nextFrame;
      });
    }, frameInterval);

    return () => clearInterval(timer);
  }, [isPlaying, loop, frameInterval, onComplete]);

  // Reset and play function
  const play = useCallback(() => {
    setCurrentFrame(0);
    setIsPlaying(true);
  }, []);

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        position: 'relative',
      }}
    >
      {/* Current frame image */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url("${FRAME_PATHS[currentFrame]}")`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          // CSS filter to change black to yellow (#FBCC23)
          filter: 'brightness(0) saturate(100%) invert(85%) sepia(47%) saturate(1000%) hue-rotate(357deg) brightness(103%) contrast(97%)',
        }}
      />
    </div>
  );
}
