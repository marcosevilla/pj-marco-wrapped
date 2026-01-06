'use client';

import { useEffect, useState } from 'react';

interface ListItem {
  title: string;
  subtitle?: string;
}

interface ListSlideProps {
  heading: string;
  items: ListItem[];
  backgroundClass?: string;
  accentColor?: string;
  isActive?: boolean;
}

export default function ListSlide({
  heading,
  items,
  backgroundClass = 'bg-movies',
  accentColor = '#FDE047',
  isActive = false,
}: ListSlideProps) {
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
      <div className="relative z-10 w-full max-w-sm">
        <h2
          className={`ds-header ds-text-primary mb-8 opacity-0 ${animate ? 'animate-fade-in-up' : ''}`}
        >
          {heading}
        </h2>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className={`flex items-start gap-4 opacity-0 ${animate ? 'animate-fade-in-up' : ''}`}
              style={{ animationDelay: animate ? `${(index + 1) * 150}ms` : '0ms' }}
            >
              {/* Rank badge */}
              <div
                className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-mono font-bold text-lg"
                style={{ backgroundColor: accentColor, color: '#1E1B4B' }}
              >
                {index + 1}
              </div>
              {/* Item content */}
              <div className="flex-1 pt-1">
                <p className="ds-header ds-text-primary">{item.title}</p>
                {item.subtitle && (
                  <p className="ds-caption ds-text-secondary mt-1">{item.subtitle}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
