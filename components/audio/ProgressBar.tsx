/**
 * Progress bar component for audio timeline
 */
'use client';

import { useCallback } from 'react';

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  onSeek: (percent: number) => void;
}

export function ProgressBar({ currentTime, duration, onSeek }: ProgressBarProps) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  
  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = (x / rect.width) * 100;
    onSeek(Math.max(0, Math.min(100, percent)));
  }, [onSeek]);
  
  return (
    <div
      className="w-full h-2 bg-gray-700 rounded-full cursor-pointer hover:h-3 transition-all"
      onClick={handleClick}
    >
      <div
        className="h-full bg-green-500 rounded-full transition-all"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

