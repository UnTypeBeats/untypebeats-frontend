/**
 * Beats listing page
 */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Beat } from '@/types';

export default function BeatsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [beats, setBeats] = useState<Beat[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    
    if (user) {
      loadBeats();
    }
  }, [user, authLoading, router]);
  
  const loadBeats = async () => {
    try {
      const beatsCollection = collection(db, 'beats');
      const snapshot = await getDocs(beatsCollection);
      const beatsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Beat[];
      
      setBeats(beatsData);
    } catch (error) {
      console.error('Error loading beats:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading beats...</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">UnType Beats</h1>
            <p className="text-gray-400">Browse and mix your favorite beats</p>
          </div>
          <Button onClick={() => router.push('/upload')}>
            Upload Audio
          </Button>
        </div>
        
        {beats.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No Beats Found</CardTitle>
              <CardDescription>
                Upload some audio files to get started with AI-powered stem separation and mixing.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {beats.map((beat) => (
              <Card
                key={beat.id}
                className="cursor-pointer hover:border-green-500 transition-all"
                onClick={() => router.push(`/beats/${beat.id}`)}
              >
                <CardHeader className="p-0">
                  {beat.imageUrl && (
                    <img
                      src={beat.imageUrl}
                      alt={beat.name}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                  )}
                </CardHeader>
                <CardContent className="p-4">
                  <CardTitle className="mb-2">{beat.name}</CardTitle>
                  <CardDescription>
                    {beat.tempo} BPM • {beat.tonality}
                  </CardDescription>
                  <div className="mt-4 text-sm text-gray-500">
                    {beat.tracks?.length || 0} tracks
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

