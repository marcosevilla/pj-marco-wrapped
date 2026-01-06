'use client';

import { useEffect, useState } from 'react';
import Counter from '../Counter';

interface StatSlideProps {
  value: number;
  label: string;
  sublabel?: string;
  prefix?: string;
  suffix?: string;
  backgroundClass?: string;
  isActive?: boolean;
}

export default function StatSlide({
  value,
  label,
  sublabel,
  prefix = '',
  suffix = '',
  backgroundClass = 'bg-intro',
  isActive = false,
}: StatSlideProps) {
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
      <div className="relative z-10 text-center">
        <div
          className={`ds-stat ds-text-primary mb-4 opacity-0 ${animate ? 'animate-fade-in-scale' : ''}`}
        >
          {animate && isActive ? (
            <Counter
              end={value}
              prefix={prefix}
              suffix={suffix}
              duration={1500}
              delay={200}
            />
          ) : (
            <span>{prefix}0{suffix}</span>
          )}
        </div>
        <p
          className={`ds-header ds-text-primary opacity-0 ${animate ? 'animate-fade-in-up stagger-2' : ''}`}
        >
          {label}
        </p>
        {sublabel && (
          <p
            className={`ds-body ds-text-secondary mt-2 opacity-0 ${animate ? 'animate-fade-in-up stagger-3' : ''}`}
          >
            {sublabel}
          </p>
        )}
      </div>
    </div>
  );
}
