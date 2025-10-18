/**
 * Individual mixer channel component
 */
'use client';

import { useCallback } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { LevelMeter } from './LevelMeter';
import type { Track } from '@/types';

interface MixerChannelProps {
  track: Track;
  onGainChange: (id: string, gain: number) => void;
  onPanChange: (id: string, pan: number) => void;
  onMuteToggle: (id: string) => void;
  onSoloToggle: (id: string) => void;
  getAnalyserData: (id: string) => { left: Uint8Array; right: Uint8Array } | null;
}

export function MixerChannel({
  track,
  onGainChange,
  onPanChange,
  onMuteToggle,
  onSoloToggle,
  getAnalyserData,
}: MixerChannelProps) {
  const handleGainChange = useCallback((value: number[]) => {
    onGainChange(track.id, value[0]);
  }, [track.id, onGainChange]);
  
  const handlePanChange = useCallback((value: number[]) => {
    onPanChange(track.id, value[0]);
  }, [track.id, onPanChange]);
  
  const handleMuteClick = useCallback(() => {
    onMuteToggle(track.id);
  }, [track.id, onMuteToggle]);
  
  const handleSoloClick = useCallback(() => {
    onSoloToggle(track.id);
  }, [track.id, onSoloToggle]);
  
  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-gray-800 rounded-lg border border-gray-700 w-24">
      {/* Level Meter */}
      <LevelMeter
        getAnalyserData={() => getAnalyserData(track.id) || { left: new Uint8Array(0), right: new Uint8Array(0) }}
        width={30}
        height={120}
      />
      
      {/* Gain Slider (Vertical) */}
      <div className="flex flex-col items-center gap-2">
        <Label className="text-xs text-gray-400">Gain</Label>
        <Slider
          value={[track.gain]}
          onValueChange={handleGainChange}
          min={0}
          max={2}
          step={0.01}
          className="h-32 w-8"
          orientation="vertical"
        />
        <span className="text-xs text-gray-500">{track.gain.toFixed(2)}</span>
      </div>
      
      {/* Pan Knob (Horizontal Slider) */}
      <div className="flex flex-col items-center gap-2 w-full">
        <Label className="text-xs text-gray-400">Pan</Label>
        <Slider
          value={[track.pan]}
          onValueChange={handlePanChange}
          min={-1}
          max={1}
          step={0.01}
          className="w-full"
        />
        <span className="text-xs text-gray-500">
          {track.pan === 0 ? 'C' : track.pan < 0 ? `L${Math.abs(track.pan * 100).toFixed(0)}` : `R${(track.pan * 100).toFixed(0)}`}
        </span>
      </div>
      
      {/* Mute/Solo Buttons */}
      <div className="flex gap-2 w-full">
        <Button
          variant={track.muted ? "destructive" : "outline"}
          size="sm"
          onClick={handleMuteClick}
          className="flex-1"
        >
          {track.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
        <Button
          variant={track.solo ? "default" : "outline"}
          size="sm"
          onClick={handleSoloClick}
          className="flex-1"
        >
          S
        </Button>
      </div>
      
      {/* Track Title */}
      <div className="text-xs text-center text-gray-300 truncate w-full">
        {track.title}
      </div>
    </div>
  );
}

