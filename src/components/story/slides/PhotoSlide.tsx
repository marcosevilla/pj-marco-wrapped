'use client';

import { useEffect, useState } from 'react';

interface PhotoSlideProps {
  imageSrc: string;
  caption: string;
  subcaption?: string;
  backgroundClass?: string;
  isActive?: boolean;
}

export default function PhotoSlide({
  imageSrc,
  caption,
  subcaption,
  backgroundClass = 'bg-travel',
  isActive = false,
}: PhotoSlideProps) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (isActive) {
      setAnimate(false);
      const timer = setTimeout(() => setAnimate(true), 50);
      return () => clearTimeout(timer);
    }
  }, [isActive]);

  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center ds-page-padding font-sans ${backgroundClass}`}>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-sm">
        {/* Photo frame */}
        <div
          className={`relative w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl mb-6 opacity-0 ${animate ? 'animate-fade-in-scale' : ''}`}
          style={{
            transform: animate ? 'rotate(-2deg)' : 'rotate(0deg)',
            transition: 'transform 0.5s ease-out',
          }}
        >
          {/* Placeholder for photo - replace src with actual image */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center"
          >
            {imageSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageSrc}
                alt={caption}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <span className="text-gray-600 ds-body">Photo placeholder</span>
            )}
          </div>
          {/* Photo frame border effect */}
          <div className="absolute inset-0 border-4 border-white/20 rounded-2xl pointer-events-none" />
        </div>

        {/* Caption */}
        <p
          className={`ds-header ds-text-primary text-center opacity-0 ${animate ? 'animate-fade-in-up stagger-2' : ''}`}
        >
          {caption}
        </p>
        {subcaption && (
          <p
            className={`ds-caption ds-text-tertiary mt-2 font-mono opacity-0 ${animate ? 'animate-fade-in-up stagger-3' : ''}`}
          >
            {subcaption}
          </p>
        )}
      </div>
    </div>
  );
}
