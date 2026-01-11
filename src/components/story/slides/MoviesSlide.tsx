'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import Counter from '../Counter';
import Starburst from '../Starburst';

interface Movie {
  id: number;
  title: string;
  director: string;
  poster: string;
}

interface MoviesSlideProps {
  isActive?: boolean;
}

// Starburst positions (x, y in %, delay in ms, size in px)
const STARBURST_POSITIONS = [
  { x: 6, y: 8, delay: 150, size: 17 },
  { x: 94, y: 12, delay: 550, size: 19 },
  { x: 4, y: 35, delay: 300, size: 16 },
  { x: 96, y: 40, delay: 750, size: 18 },
  { x: 8, y: 65, delay: 200, size: 20 },
  { x: 92, y: 70, delay: 600, size: 15 },
  { x: 5, y: 90, delay: 400, size: 17 },
  { x: 95, y: 88, delay: 850, size: 16 },
  { x: 50, y: 3, delay: 500, size: 15 },
];

const MOVIES: Movie[] = [
  { id: 1, title: 'Nosferatu', director: 'Robert Eggers', poster: '/images/movies/nosferatu.jpg' },
  { id: 2, title: 'Wicked: For Good', director: 'Jon M. Chu', poster: '/images/movies/wicked-for-good.jpg' },
  { id: 3, title: 'Mickey 17', director: 'Bong Joon-ho', poster: '/images/movies/mickey-17.jpg' },
  { id: 4, title: 'Companion', director: 'Drew Hancock', poster: '/images/movies/companion.jpg' },
  { id: 5, title: 'Marty Supreme', director: 'Josh Safdie', poster: '/images/movies/marty-supreme.jpg' },
  { id: 6, title: 'Materialists', director: 'Celine Song', poster: '/images/movies/materialists-v2.jpg' },
  { id: 7, title: 'Bugonia', director: 'Yorgos Lanthimos', poster: '/images/movies/bugonia.jpg' },
  { id: 8, title: 'Bring Her Back', director: 'The Philippou Brothers', poster: '/images/movies/bring-her-back-v2.jpg' },
  { id: 9, title: 'Weapons', director: 'Zach Cregger', poster: '/images/movies/weapons.jpg' },
  { id: 10, title: 'Zootopia 2', director: 'Byron Howard', poster: '/images/movies/zootopia-2.jpg' },
  { id: 11, title: "Howl's Moving Castle", director: 'Hayao Miyazaki', poster: '/images/movies/howls-moving-castle.jpg' },
];

// Predetermined rotation angles for each position to look naturally splayed
const ROTATION_ANGLES = [-8, 5, -4, 7, -6, 4, -5, 8, -3, 6, -7];

export default function MoviesSlide({ isActive = false }: MoviesSlideProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [showCarousel, setShowCarousel] = useState(false);
  const [showCounter, setShowCounter] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const totalMovies = MOVIES.length;

  // Initial animation
  useEffect(() => {
    if (isActive) {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      // Reset state
      setShowCounter(false);
      setShowCarousel(false);
      setCurrentIndex(0);

      // Reset elements
      gsap.set(numberRef.current, { opacity: 0, y: 30, filter: 'blur(10px)' });
      gsap.set(subtitleRef.current, { opacity: 0, y: 20, filter: 'blur(8px)' });
      gsap.set(carouselRef.current, { opacity: 0, y: 40 });

      const tl = gsap.timeline({ delay: 0.3 });
      timelineRef.current = tl;

      // Animate number in
      tl.to(numberRef.current, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.8,
        ease: 'power2.out',
        onStart: () => setShowCounter(true),
      });

      // Animate subtitle
      tl.to(subtitleRef.current, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.6,
        ease: 'power2.out',
      }, '-=0.4');

      // Animate carousel in
      tl.to(carouselRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
        onStart: () => setShowCarousel(true),
      }, '-=0.3');
    }

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [isActive]);

  // Navigate to next movie
  const goToNext = useCallback(() => {
    if (currentIndex < totalMovies - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, totalMovies]);

  // Navigate to previous movie
  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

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

  // Get image styles based on position relative to current (same as weddings)
  const getImageStyle = (index: number) => {
    const diff = index - currentIndex;
    const dragInfluence = isDragging ? dragOffset * 0.3 : 0;

    // Base dimensions - focused image is larger
    const centerWidth = 280;
    const centerHeight = 420;
    const sideWidth = 180;
    const sideHeight = 270;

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
      translateX += -160 + dragInfluence * 0.5;
      scale = 0.85;
      zIndex = 20;
      width = sideWidth;
      height = sideHeight;
      rotation = baseRotation - 3;
    } else if (diff === 1) {
      // Right image
      translateX += 160 + dragInfluence * 0.5;
      scale = 0.85;
      zIndex = 20;
      width = sideWidth;
      height = sideHeight;
      rotation = baseRotation + 3;
    } else if (diff === -2) {
      // Far left
      translateX += -240 + dragInfluence * 0.3;
      scale = 0.7;
      zIndex = 10;
      opacity = 0.6;
      width = sideWidth * 0.85;
      height = sideHeight * 0.85;
      rotation = baseRotation - 5;
    } else if (diff === 2) {
      // Far right
      translateX += 240 + dragInfluence * 0.3;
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

  // Keyboard navigation
  useEffect(() => {
    if (!isActive || !showCarousel) return;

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
  }, [isActive, showCarousel, goToNext, goToPrev]);

  const currentMovie = MOVIES[currentIndex];

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 font-sans overflow-hidden flex flex-col"
      style={{
        backgroundColor: '#141414',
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
            color="#FBCC23"
          />
        </div>
      ))}

      {/* Top section - Stats */}
      <div className="flex flex-col items-center ds-page-top ds-page-padding relative z-10">
        {/* Big number */}
        <div
          ref={numberRef}
          className="opacity-0"
          style={{
            fontFamily: 'var(--font-geist-sans)',
            fontSize: '72px',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: '#EFF1ED',
          }}
        >
          {showCounter ? (
            <Counter end={11} duration={800} delay={0} />
          ) : (
            '0'
          )}
        </div>

        {/* Subtitle */}
        <div
          ref={subtitleRef}
          className="opacity-0 text-center mt-2"
          style={{
            fontFamily: 'var(--font-vt323)',
            fontSize: '24px',
            lineHeight: '1.4em',
            color: 'rgba(239, 241, 237, 0.8)',
            maxWidth: '280px',
          }}
        >
          We watched 11 movies in theatres together. Nicole Kidman would be proud.
        </div>
      </div>

      {/* Carousel - vertically centered with fixed height */}
      <div
        ref={carouselRef}
        className="flex-1 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing opacity-0 relative z-10"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleTap}
      >
        <div
          className="relative w-full flex items-center justify-center"
          style={{ height: '420px' }}
        >
          {MOVIES.map((movie, index) => {
            const style = getImageStyle(index);
            const isVisible = Math.abs(index - currentIndex) <= 2;

            if (!isVisible) return null;

            return (
              <div
                key={movie.id}
                className="absolute flex items-center justify-center"
                style={{
                  ...style,
                  width: style.width,
                  height: style.height,
                }}
              >
                <div
                  className="relative w-full h-full overflow-hidden rounded-sm"
                  style={{
                    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.3), 0px 4px 8px rgba(0, 0, 0, 0.2)',
                    backgroundColor: '#1a1a1a',
                  }}
                >
                  <Image
                    src={movie.poster}
                    alt={movie.title}
                    fill
                    className="object-cover pointer-events-none"
                    sizes="(max-width: 768px) 280px, 400px"
                    priority={Math.abs(index - currentIndex) <= 1}
                    unoptimized
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Caption - positioned below the carousel */}
        <div
          className="text-center mt-6 ds-page-padding"
          style={{
            opacity: showCarousel ? 1 : 0,
            transition: 'opacity 0.3s ease',
          }}
        >
          <div>
            <p
              style={{
                fontFamily: 'var(--font-geist-sans)',
                fontSize: '24px',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: '#EFF1ED',
              }}
            >
              {currentMovie.title}
            </p>
            <p
              className="mt-1"
              style={{
                fontFamily: 'var(--font-vt323)',
                fontSize: '20px',
                color: 'rgba(239, 241, 237, 0.6)',
              }}
            >
              Dir. {currentMovie.director}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
