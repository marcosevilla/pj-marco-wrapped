'use client';

import { useEffect, useState } from 'react';

interface EndScreenProps {
  onReplay: () => void;
}

export default function EndScreen({ onReplay }: EndScreenProps) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black font-sans">
      {/* Subtle gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, #1a1a2e 0%, #0a0a0a 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Hearts decoration */}
        <div
          className={`text-6xl mb-6 opacity-0 ${animate ? 'animate-fade-in-scale' : ''}`}
        >
          ❤️ ❤️
        </div>

        <h1
          className={`text-display-lg text-white mb-8 opacity-0 ${animate ? 'animate-fade-in-up stagger-2' : ''}`}
        >
          The End
        </h1>

        <button
          onClick={onReplay}
          className={`px-8 py-4 rounded-full text-heading font-semibold transition-all opacity-0 ${
            animate ? 'animate-fade-in-up stagger-4' : ''
          }`}
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
            color: 'white',
          }}
        >
          Replay
        </button>

        <p
          className={`text-caption text-white/40 mt-8 font-mono opacity-0 ${animate ? 'animate-fade-in stagger-5' : ''}`}
        >
          PJ & Marco • 2025
        </p>
      </div>
    </div>
  );
}
