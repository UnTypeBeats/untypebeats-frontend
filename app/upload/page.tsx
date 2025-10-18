/**
 * Audio upload and processing page
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Upload, Loader2 } from 'lucide-react';

export default function UploadPage() {
  const { user, getIdToken } = useAuth();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [jobType, setJobType] = useState<'stem-separation' | 'mastering'>('stem-separation');
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };
  
  const handleUpload = async () => {
    if (!file || !user) return;
    
    try {
      setUploading(true);
      setError(null);
      
      // Get Firebase ID token
      const token = await getIdToken();
      if (!token) {
        throw new Error('Authentication failed');
      }
      
      // Step 1: Get signed upload URL from our API
      const uploadUrlResponse = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
        }),
      });
      
      if (!uploadUrlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }
      
      const { uploadUrl, fileId } = await uploadUrlResponse.json();
      
      // Step 2: Upload file directly to GCS
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      });
      
      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }
      
      setUploading(false);
      setProcessing(true);
      setProgress(10);
      
      // Step 3: Create processing job
      const processResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/process`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            fileId,
            jobType,
          }),
        }
      );
      
      if (!processResponse.ok) {
        throw new Error('Failed to create processing job');
      }
      
      const { jobId } = await processResponse.json();
      
      // Step 4: Poll for job status
      pollJobStatus(jobId, token);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setUploading(false);
      setProcessing(false);
    }
  };
  
  const pollJobStatus = async (jobId: string, token: string) => {
    const poll = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/jobs/${jobId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );
        
        if (!response.ok) {
          throw new Error('Failed to get job status');
        }
        
        const job = await response.json();
        setProgress(job.progress);
        
        if (job.status === 'completed') {
          setProcessing(false);
          // Redirect to results page (or show download links)
          alert('Processing completed! Download links: ' + JSON.stringify(job.downloadUrls));
        } else if (job.status === 'failed') {
          throw new Error(job.error || 'Processing failed');
        } else {
          // Continue polling
          setTimeout(poll, 2000);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Status check failed');
        setProcessing(false);
      }
    };
    
    poll();
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/beats')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-white">Upload Audio</h1>
            <p className="text-gray-400">Process audio with AI</p>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Upload & Process</CardTitle>
            <CardDescription>
              Upload an audio file to separate stems or apply mastering
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* File Input */}
            <div className="space-y-2">
              <Label htmlFor="file">Audio File</Label>
              <Input
                id="file"
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                disabled={uploading || processing}
              />
              {file && (
                <p className="text-sm text-gray-500">
                  Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>
            
            {/* Job Type Selection */}
            <div className="space-y-2">
              <Label>Processing Type</Label>
              <div className="flex gap-4">
                <Button
                  variant={jobType === 'stem-separation' ? 'default' : 'outline'}
                  onClick={() => setJobType('stem-separation')}
                  disabled={uploading || processing}
                >
                  Stem Separation
                </Button>
                <Button
                  variant={jobType === 'mastering' ? 'default' : 'outline'}
                  onClick={() => setJobType('mastering')}
                  disabled={uploading || processing}
                >
                  Mastering
                </Button>
              </div>
              <p className="text-sm text-gray-500">
                {jobType === 'stem-separation'
                  ? 'Separate audio into vocals, drums, bass, and other'
                  : 'Apply AI-powered mastering to your audio'}
              </p>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500 rounded-lg text-red-500">
                {error}
              </div>
            )}
            
            {/* Progress */}
            {(uploading || processing) && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">
                    {uploading ? 'Uploading...' : `Processing... ${progress}%`}
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
            
            {/* Upload Button */}
            <Button
              className="w-full"
              onClick={handleUpload}
              disabled={!file || uploading || processing}
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : processing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload & Process
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

