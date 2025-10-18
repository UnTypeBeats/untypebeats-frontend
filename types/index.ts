/**
 * Type definitions for UnTypeBeats application
 */

export interface Track {
  id: string;
  title: string;
  url: string;
  pan: number;        // -1 to 1
  gain: number;       // 0 to 2
  muted: boolean;
  solo: boolean;
  hidden: boolean;
}

export interface Beat {
  id: string;
  name: string;
  tempo: number;
  tonality: string;
  imageUrl: string;
  tracks: BeatTrack[];
  createdAt?: Date;
  userId?: string;
}

export interface BeatTrack {
  title: string;
  url: string;
}

export interface MixerState {
  tracks: Track[];
  masterGain: number;
  masterPan: number;
  masterMuted: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  soloedTracks: string[];
}

export interface Job {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  jobType: 'stem-separation' | 'mastering';
  progress: number;
  inputUrl: string;
  outputUrls?: Record<string, string>;
  downloadUrls?: Record<string, string>;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface Project {
  id: string;
  name: string;
  userId: string;
  beatId?: string;
  mixerState: MixerState;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export type ProcessingJobType = 'stem-separation' | 'mastering';

