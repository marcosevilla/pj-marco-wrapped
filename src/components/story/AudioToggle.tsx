'use client';

import Image from 'next/image';

interface AudioToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
  visible?: boolean;
}

const BUTTON_SIZE = 35; // Display size (scaled down from 140px original)

export default function AudioToggle({ isPlaying, onToggle, visible = true }: AudioToggleProps) {
  if (!visible) return null;

  return (
    <button
      onClick={onToggle}
      className="absolute z-50 p-2 transition-opacity duration-200 hover:opacity-80 active:opacity-60"
      style={{
        top: '16px',
        right: '16px',
      }}
      aria-label={isPlaying ? 'Mute audio' : 'Unmute audio'}
    >
      <Image
        src={isPlaying ? '/images/ui/audio-on.svg' : '/images/ui/audio-off.svg'}
        alt={isPlaying ? 'Audio on' : 'Audio off'}
        width={BUTTON_SIZE}
        height={BUTTON_SIZE}
        style={{ imageRendering: 'pixelated' }}
        priority
      />
    </button>
  );
}
