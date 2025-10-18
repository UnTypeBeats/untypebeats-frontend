/**
 * Beat player page with mixer
 */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/hooks/useAuth';
import { AudioMixer } from '@/components/audio/AudioMixer';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import type { Beat, Track } from '@/types';

export default function BeatPlayerPage({ params }: { params: { id: string } }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [beat, setBeat] = useState<Beat | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [mixerLoaded, setMixerLoaded] = useState(false);
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    
    if (user) {
      loadBeat();
    }
  }, [user, authLoading, params.id, router]);
  
  const loadBeat = async () => {
    try {
      const beatDoc = await getDoc(doc(db, 'beats', params.id));
      
      if (!beatDoc.exists()) {
        router.push('/beats');
        return;
      }
      
      const beatData = {
        id: beatDoc.id,
        ...beatDoc.data(),
      } as Beat;
      
      setBeat(beatData);
      
      // Convert beat tracks to mixer tracks
      const mixerTracks: Track[] = beatData.tracks.map((track, index) => ({
        id: `track-${index}`,
        title: track.title,
        url: track.url,
        pan: 0,
        gain: 1.0,
        muted: false,
        solo: false,
        hidden: false,
      }));
      
      setTracks(mixerTracks);
    } catch (error) {
      console.error('Error loading beat:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-gray-500">Loading beat...</div>
      </div>
    );
  }
  
  if (!beat) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-gray-500">Beat not found</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/beats')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white">{beat.name}</h1>
            <p className="text-gray-400">
              {beat.tempo} BPM • {beat.tonality}
            </p>
          </div>
          
          {beat.imageUrl && (
            <img
              src={beat.imageUrl}
              alt={beat.name}
              className="w-20 h-20 rounded-lg object-cover"
            />
          )}
        </div>
        
        {/* Mixer */}
        {!mixerLoaded && (
          <div className="flex items-center justify-center p-12 bg-gray-800 rounded-lg">
            <div className="text-gray-400">Loading mixer...</div>
          </div>
        )}
        
        <div className={mixerLoaded ? '' : 'hidden'}>
          <AudioMixer
            tracks={tracks}
            onLoaded={() => setMixerLoaded(true)}
          />
        </div>
      </div>
    </div>
  );
}

