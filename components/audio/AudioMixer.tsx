/**
 * Main audio mixer component
 */
'use client';

import { useEffect } from 'react';
import { useMixerStore } from '@/lib/stores/mixer-store';
import { useAudioMixer } from '@/lib/hooks/useAudioMixer';
import { MixerChannel } from './MixerChannel';
import { TransportControls } from './TransportControls';
import { ProgressBar } from './ProgressBar';
import { LevelMeter } from './LevelMeter';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import type { Track } from '@/types';

interface AudioMixerProps {
  tracks: Track[];
  onLoaded?: () => void;
}

export function AudioMixer({ tracks, onLoaded }: AudioMixerProps) {
  const {
    tracks: stateTracks,
    masterGain,
    masterPan,
    isPlaying,
    currentTime,
    duration,
    setMasterGain,
    setMasterPan,
    updateTrack,
    toggleMute,
    toggleSolo,
    loadMixerState,
  } = useMixerStore();
  
  const {
    loadTracks,
    play,
    pause,
    stop,
    seek,
    updateTrackGain,
    updateTrackPan,
    updateTrackMute,
    updateTrackSolo,
    getAnalyserData,
    getMasterAnalyserData,
  } = useAudioMixer();
  
  // Load tracks when prop changes
  useEffect(() => {
    if (tracks.length > 0) {
      // Update store with new tracks
      loadMixerState({ tracks });
      
      // Load into audio engine
      loadTracks(tracks).then(() => {
        onLoaded?.();
      });
    }
  }, [tracks, loadTracks, loadMixerState, onLoaded]);
  
  // Sync track controls with engine
  const handleGainChange = (id: string, gain: number) => {
    updateTrack(id, { gain });
    updateTrackGain(id, gain);
  };
  
  const handlePanChange = (id: string, pan: number) => {
    updateTrack(id, { pan });
    updateTrackPan(id, pan);
  };
  
  const handleMuteToggle = (id: string) => {
    const track = stateTracks.find(t => t.id === id);
    if (track) {
      const newMuted = !track.muted;
      updateTrack(id, { muted: newMuted });
      updateTrackMute(id, newMuted);
    }
    toggleMute(id);
  };
  
  const handleSoloToggle = (id: string) => {
    const track = stateTracks.find(t => t.id === id);
    if (track) {
      const newSolo = !track.solo;
      updateTrack(id, { solo: newSolo });
      updateTrackSolo(id, newSolo);
    }
    toggleSolo(id);
  };
  
  const handleMasterGainChange = (value: number[]) => {
    setMasterGain(value[0]);
  };
  
  const handleMasterPanChange = (value: number[]) => {
    setMasterPan(value[0]);
  };
  
  if (stateTracks.length === 0) {
    return (
      <div className="flex items-center justify-center p-8 text-gray-500">
        No tracks loaded
      </div>
    );
  }
  
  return (
    <div className="flex flex-col gap-6 p-6 bg-gray-900 rounded-lg">
      {/* Transport Controls */}
      <div className="flex items-center justify-between">
        <TransportControls
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          onPlay={play}
          onPause={pause}
          onStop={stop}
        />
      </div>
      
      {/* Progress Bar */}
      <ProgressBar
        currentTime={currentTime}
        duration={duration}
        onSeek={seek}
      />
      
      {/* Mixer Channels */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {/* Individual Track Channels */}
        {stateTracks.filter(t => !t.hidden).map(track => (
          <MixerChannel
            key={track.id}
            track={track}
            onGainChange={handleGainChange}
            onPanChange={handlePanChange}
            onMuteToggle={handleMuteToggle}
            onSoloToggle={handleSoloToggle}
            getAnalyserData={getAnalyserData}
          />
        ))}
        
        {/* Master Channel */}
        <div className="flex flex-col items-center gap-4 p-4 bg-gray-800 rounded-lg border-2 border-green-600 w-24">
          {/* Level Meter */}
          <LevelMeter
            getAnalyserData={getMasterAnalyserData}
            width={30}
            height={120}
          />
          
          {/* Master Gain */}
          <div className="flex flex-col items-center gap-2">
            <Label className="text-xs text-gray-400">Master</Label>
            <Slider
              value={[masterGain]}
              onValueChange={handleMasterGainChange}
              min={0}
              max={2}
              step={0.01}
              className="h-32 w-8"
              orientation="vertical"
            />
            <span className="text-xs text-gray-500">{masterGain.toFixed(2)}</span>
          </div>
          
          {/* Master Pan */}
          <div className="flex flex-col items-center gap-2 w-full">
            <Label className="text-xs text-gray-400">Pan</Label>
            <Slider
              value={[masterPan]}
              onValueChange={handleMasterPanChange}
              min={-1}
              max={1}
              step={0.01}
              className="w-full"
            />
            <span className="text-xs text-gray-500">
              {masterPan === 0 ? 'C' : masterPan < 0 ? `L${Math.abs(masterPan * 100).toFixed(0)}` : `R${(masterPan * 100).toFixed(0)}`}
            </span>
          </div>
          
          <div className="text-xs text-center text-green-400 font-bold">
            MASTER
          </div>
        </div>
      </div>
    </div>
  );
}

