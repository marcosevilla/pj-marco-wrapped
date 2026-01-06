'use client';

import { useEffect, useState } from 'react';

interface FinaleSlideProps {
  headline: string;
  message: string;
  signature?: string;
  backgroundClass?: string;
  isActive?: boolean;
}

export default function FinaleSlide({
  headline,
  message,
  signature,
  backgroundClass = 'bg-finale',
  isActive = false,
}: FinaleSlideProps) {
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
      {/* Decorative hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 text-4xl opacity-30 animate-float">❤️</div>
        <div className="absolute bottom-32 left-8 text-3xl opacity-25 animate-float" style={{ animationDelay: '0.5s' }}>💕</div>
        <div className="absolute top-1/3 left-12 text-2xl opacity-20 animate-float" style={{ animationDelay: '1.5s' }}>✨</div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-md">
        <h1
          className={`ds-stat ds-text-primary mb-6 opacity-0 ${animate ? 'animate-fade-in-up' : ''}`}
        >
          {headline}
        </h1>
        <p
          className={`ds-body ds-text-secondary leading-relaxed mb-8 opacity-0 ${animate ? 'animate-fade-in-up stagger-2' : ''}`}
        >
          {message}
        </p>
        {signature && (
          <p
            className={`ds-header ds-text-tertiary italic opacity-0 ${animate ? 'animate-fade-in-up stagger-4' : ''}`}
          >
            {signature}
          </p>
        )}
      </div>
    </div>
  );
}
