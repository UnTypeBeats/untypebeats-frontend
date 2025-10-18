/**
 * Transport controls (play, pause, stop) component
 */
'use client';

import { Play, Pause, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TransportControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function TransportControls({
  isPlaying,
  currentTime,
  duration,
  onPlay,
  onPause,
  onStop,
}: TransportControlsProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex gap-2">
        {isPlaying ? (
          <Button
            variant="outline"
            size="icon"
            onClick={onPause}
            className="h-12 w-12"
          >
            <Pause className="h-6 w-6" />
          </Button>
        ) : (
          <Button
            variant="outline"
            size="icon"
            onClick={onPlay}
            className="h-12 w-12"
          >
            <Play className="h-6 w-6" />
          </Button>
        )}
        
        <Button
          variant="outline"
          size="icon"
          onClick={onStop}
          className="h-12 w-12"
        >
          <Square className="h-6 w-6" />
        </Button>
      </div>
      
      <div className="text-sm font-mono">
        <span className="text-gray-300">{formatTime(currentTime)}</span>
        <span className="text-gray-500 mx-2">/</span>
        <span className="text-gray-500">{formatTime(duration)}</span>
      </div>
    </div>
  );
}

