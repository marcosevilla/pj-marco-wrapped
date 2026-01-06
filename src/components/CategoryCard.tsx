'use client';

import { useState, useRef, useCallback } from 'react';

export interface Category {
  id: string;
  name: string;
  color: string;
  pattern?: 'hearts' | 'none';
  messages: string[];
}

interface CategoryCardProps {
  category: Category;
  isSelected: boolean;
  onSelect: (category: Category, rect: DOMRect) => void;
  isHidden: boolean;
}

export default function CategoryCard({
  category,
  isSelected,
  onSelect,
  isHidden,
}: CategoryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 3D tilt state
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [shinePosition, setShinePosition] = useState({ x: 50, y: 50 });

  const maxTilt = 15;

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isHidden) return;

    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * maxTilt;
    const rotateX = ((centerY - e.clientY) / (rect.height / 2)) * maxTilt;

    setTilt({ rotateX, rotateY });

    const shineX = ((e.clientX - rect.left) / rect.width) * 100;
    const shineY = ((e.clientY - rect.top) / rect.height) * 100;
    setShinePosition({ x: shineX, y: shineY });
  }, [isHidden, maxTilt]);

  const handleMouseEnter = useCallback(() => {
    if (!isHidden) setIsHovering(true);
  }, [isHidden]);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    setTilt({ rotateX: 0, rotateY: 0 });
    setShinePosition({ x: 50, y: 50 });
  }, []);

  const handleClick = () => {
    if (!isHidden && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      onSelect(category, rect);
    }
  };

  // Dynamic shadow based on tilt
  const shadowX = -tilt.rotateY * 0.5;
  const shadowY = tilt.rotateX * 0.5;

  // Card dimensions from Figma: 373 x 215
  return (
    <div
      ref={containerRef}
      className="relative cursor-pointer transition-opacity duration-300"
      style={{
        width: '100%',
        maxWidth: 373,
        aspectRatio: '373 / 215',
        perspective: '1000px',
        opacity: isHidden ? 0 : 1,
        pointerEvents: isHidden ? 'none' : 'auto',
      }}
      onClick={handleClick}
    >
      {/* Card with 3D transform */}
      <div
        ref={cardRef}
        className="relative w-full h-full transition-all duration-300 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) ${isHovering ? 'scale(1.03)' : 'scale(1)'}`,
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Front face - Category design */}
        <div
          className="absolute inset-0 rounded-[16px] overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            boxShadow: isHovering
              ? `${shadowX}px ${shadowY + 8}px 20px 4px rgba(0, 0, 0, 0.25)`
              : '0px 2px 3px 0px rgba(0, 0, 0, 0.3), 0px 6px 10px 4px rgba(0, 0, 0, 0.15)',
          }}
        >
          {/* Background - gradient or solid color */}
          <div
            className="absolute inset-0"
            style={{
              background: category.pattern === 'hearts'
                ? 'linear-gradient(164deg, rgba(255, 63, 31, 1) 5%, rgba(238, 34, 0, 1) 100%)'
                : category.color,
            }}
          />

          {/* Heart pattern overlay */}
          {category.pattern === 'hearts' && (
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: 'url(/heart-pattern.png)',
                backgroundRepeat: 'repeat',
                backgroundSize: '14%',
                backgroundPosition: 'left top',
              }}
            />
          )}

          {/* Metallic sheen overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 50%, rgba(0,0,0,0.05) 100%)',
            }}
          />

          {/* Dynamic shine on hover */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-150"
            style={{
              background: `
                radial-gradient(ellipse 80% 50% at ${shinePosition.x}% ${shinePosition.y}%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.1) 30%, transparent 60%),
                linear-gradient(${105 + tilt.rotateY}deg, transparent 0%, rgba(255, 255, 255, 0.1) 45%, rgba(255, 255, 255, 0.25) 50%, rgba(255, 255, 255, 0.1) 55%, transparent 100%)
              `,
              opacity: isHovering ? 1 : 0,
            }}
          />

          {/* Border */}
          <div className="absolute inset-0 rounded-[16px] border-2 border-white/30 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
