'use client';

interface ProgressBarProps {
  totalSlides: number;
  currentSlide: number;
  progress: number; // 0-100 for current slide progress
  isPaused: boolean;
}

export default function ProgressBar({
  totalSlides,
  currentSlide,
  progress,
  isPaused,
}: ProgressBarProps) {
  return (
    <div className="flex gap-1 w-full px-2 safe-area-top pt-3">
      {Array.from({ length: totalSlides }).map((_, index) => (
        <div
          key={index}
          className="flex-1 h-[3px] rounded-full overflow-hidden"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.3)' }}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 1)',
              width:
                index < currentSlide
                  ? '100%'
                  : index === currentSlide
                  ? `${progress}%`
                  : '0%',
              transition: isPaused ? 'none' : 'width 0.1s linear',
            }}
          />
        </div>
      ))}
    </div>
  );
}
