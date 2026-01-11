'use client';

import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import Starburst from '../Starburst';
import { DAYS_ANIMATIONS } from '@/config/animations';

interface DaysSlide2Props {
  isActive?: boolean;
}

// Video data with organic styling
const VIDEOS = [
  { src: '/videos/27771B25-38CC-48D0-9C1B-D4956A1ACEDE.MOV', rotation: -4, label: 'Exploring new art exhibits', labelPosition: 'top' },
  { src: '/videos/IMG_2579.MOV', rotation: 3, label: 'So. Many. Concerts.', labelPosition: 'bottom' },
  { src: '/videos/IMG_2791.MOV', rotation: -2, label: 'Exploring new cities', labelPosition: 'top' },
  { src: '/videos/IMG_2922.MOV', rotation: 5, label: 'Witnessing our besties get hitched', labelPosition: 'bottom' },
  { src: '/videos/IMG_4478.MOV', rotation: -3, label: 'Good food', labelPosition: 'top' },
  { src: '/videos/IMG_5500.MOV', rotation: 4, label: 'Archery lessons', labelPosition: 'bottom' },
  { src: '/videos/IMG_6003.mov', rotation: -5, label: 'Even more concerts', labelPosition: 'top' },
] as const;

// Different scatter pattern (15-20px range)
const STARBURST_POSITIONS = [
  { x: 24, y: 70, delay: 100, size: 17 },
  { x: 44, y: 9, delay: 500, size: 19 },
  { x: 13, y: 30, delay: 300, size: 15 },
  { x: 26, y: 91, delay: 800, size: 18 },
  { x: 59, y: 2, delay: 200, size: 20 },
  { x: 90, y: 19, delay: 600, size: 16 },
  { x: 89, y: 4, delay: 400, size: 19 },
  { x: 38, y: 19, delay: 900, size: 17 },
  { x: 67, y: 62, delay: 150, size: 15 },
  { x: 89, y: 68, delay: 700, size: 20 },
];

// Get tilt angles from config
const TILT_ANGLES = DAYS_ANIMATIONS['days-subtitle-tilt'].angles;
const LABEL_TILT_ANGLES = [-2, 1.5, -1, 2, -1.5, 1, 0];

// Video dimensions
const VIDEO_WIDTH = 260;
const VIDEO_HEIGHT = 360;
const VIDEO_GAP = 4;

export default function DaysSlide2({ isActive = false }: DaysSlide2Props) {
  const [tiltIndex, setTiltIndex] = useState(0);
  const [labelTiltIndex, setLabelTiltIndex] = useState(0);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<HTMLVideoElement[]>([]);
  const animationRef = useRef<gsap.core.Tween | null>(null);

  // Stop-motion tilt animation
  useEffect(() => {
    if (!isActive) return;

    const { interval: intervalMs } = DAYS_ANIMATIONS['days-images-tilt'];
    const interval = setInterval(() => {
      setTiltIndex((prev) => (prev + 1) % TILT_ANGLES.length);
      setLabelTiltIndex((prev) => (prev + 1) % LABEL_TILT_ANGLES.length);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isActive]);

  // Handle video playback based on slide active state
  useEffect(() => {
    videoRefs.current.forEach((video) => {
      if (video) {
        if (isActive) {
          video.play().catch(() => {
            // Autoplay might be blocked, that's ok
          });
        } else {
          video.pause();
        }
      }
    });
  }, [isActive]);

  // Marquee animation
  useEffect(() => {
    if (!isActive || !marqueeRef.current) return;

    const marquee = marqueeRef.current;
    const totalWidth = (VIDEO_WIDTH + VIDEO_GAP) * VIDEOS.length;

    // Reset position
    gsap.set(marquee, { x: 0 });

    // Create infinite scrolling animation
    animationRef.current = gsap.to(marquee, {
      x: -totalWidth,
      duration: 30,
      ease: 'none',
      repeat: -1,
    });

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [isActive]);

  // Double the videos array for seamless looping
  const doubledVideos = [...VIDEOS, ...VIDEOS];

  return (
    <div
      className="absolute inset-0 overflow-hidden flex flex-col items-center justify-center font-sans"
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

      {/* Header */}
      <div
        className="absolute text-center"
        style={{
          top: 'calc(28% - 30px)',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '42px',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: '#EFF1ED',
            whiteSpace: 'nowrap',
          }}
        >
          A year filled with...
        </h1>
      </div>

      {/* Video Marquee */}
      <div
        className="absolute w-full"
        style={{
          top: '58%',
          transform: 'translateY(-50%)',
          zIndex: 10,
        }}
      >
        <div
          ref={marqueeRef}
          className="flex items-center"
          style={{
            gap: VIDEO_GAP,
            paddingLeft: 40,
          }}
        >
          {doubledVideos.map((video, index) => {
            const originalIndex = index % VIDEOS.length;
            // Alternate vertical offsets for organic feel
            const yOffset = index % 3 === 0 ? -15 : index % 3 === 1 ? 10 : -5;

            return (
              <div
                key={index}
                className="flex-shrink-0 relative"
                style={{
                  width: VIDEO_WIDTH,
                  height: VIDEO_HEIGHT,
                  transform: `rotate(${video.rotation}deg) translateY(${yOffset}px)`,
                  zIndex: index % 2 === 0 ? 2 : 1,
                }}
              >
                {/* Video container with rounded corners and shadow */}
                <div
                  className="w-full h-full overflow-hidden rounded-lg"
                  style={{
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 4px 12px rgba(0, 0, 0, 0.3)',
                  }}
                >
                  <video
                    ref={(el) => {
                      if (el) videoRefs.current[index] = el;
                    }}
                    src={video.src}
                    muted
                    loop
                    playsInline
                    autoPlay={isActive}
                    className="w-full h-full object-cover"
                    style={{
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                {/* Label with tilt animation */}
                {video.label && (
                  <div
                    className="absolute left-1/2 whitespace-nowrap"
                    style={{
                      transform: `translateX(-50%) rotate(${LABEL_TILT_ANGLES[labelTiltIndex]}deg)`,
                      transition: 'transform 0.1s steps(1)',
                      ...(video.labelPosition === 'top'
                        ? { bottom: '100%', marginBottom: '8px' }
                        : { top: '100%', marginTop: '8px' }),
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-vt323)',
                        fontSize: '20px',
                        color: '#EFF1ED',
                        textShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
                      }}
                    >
                      {video.label}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
