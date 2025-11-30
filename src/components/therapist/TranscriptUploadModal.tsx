'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TranscriptUploader } from './TranscriptUploader';
import { UploadProgressIndicator, type UploadStatus } from './UploadProgressIndicator';
import { useTranscriptUpload } from '@/hooks/useTranscriptUpload';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { Loader2, CheckCircle2 } from 'lucide-react';

interface Session {
  id: string;
  scheduledAt: string;
  status: string;
  client: {
    firstName: string;
    lastName: string;
  };
}

interface TranscriptUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedSessionId?: string;
  onSuccess?: (transcriptId: string) => void;
}

export function TranscriptUploadModal({
  isOpen,
  onClose,
  preselectedSessionId,
  onSuccess,
}: TranscriptUploadModalProps) {
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    preselectedSessionId || ''
  );

  // Fetch available sessions
  const { data: sessionsData, isLoading: isLoadingSessions } = useQuery({
    queryKey: ['sessions-for-upload'],
    queryFn: async () => {
      const response = await fetch('/api/therapist/sessions?status=COMPLETED&hasTranscript=false');
      if (!response.ok) {
        throw new Error('Failed to fetch sessions');
      }
      return response.json();
    },
    enabled: isOpen,
  });

  const sessions: Session[] = sessionsData?.data || [];

  // Set preselected session when modal opens
  useEffect(() => {
    if (isOpen && preselectedSessionId) {
      setSelectedSessionId(preselectedSessionId);
    }
  }, [isOpen, preselectedSessionId]);

  // Upload hook
  const {
    status,
    progress,
    error,
    fileName,
    uploadFile,
    uploadText,
    reset,
    isLoading,
    isSuccess,
  } = useTranscriptUpload({
    sessionId: selectedSessionId,
    onSuccess: (transcriptId) => {
      toast.success('Transcript uploaded and processed successfully');
      onSuccess?.(transcriptId);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to upload transcript');
    },
  });

  // Map internal status to UploadStatus
  const uploadStatus: UploadStatus = isSuccess 
    ? 'ready' 
    : status === 'error'
      ? 'error'
      : status;

  const handleClose = () => {
    if (!isLoading) {
      reset();
      setSelectedSessionId(preselectedSessionId || '');
      onClose();
    }
  };

  const canUpload = selectedSessionId && !isLoading;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Transcript</DialogTitle>
          <DialogDescription>
            Upload a therapy session transcript for AI-powered analysis and
            treatment planning.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Session Selection */}
          {!preselectedSessionId && (
            <div className="space-y-2">
              <Label htmlFor="session">Select Session</Label>
              <Select
                value={selectedSessionId}
                onValueChange={setSelectedSessionId}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a session..." />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingSessions ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  ) : sessions.length === 0 ? (
                    <div className="py-4 text-center text-sm text-zinc-500">
                      No sessions available
                    </div>
                  ) : (
                    sessions.map((session) => (
                      <SelectItem key={session.id} value={session.id}>
                        <span className="flex items-center gap-2">
                          <span>
                            {session.client.firstName} {session.client.lastName}
                          </span>
                          <span className="text-zinc-500">
                            {formatDate(session.scheduledAt)}
                          </span>
                        </span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Show success state */}
          {isSuccess ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                Upload Complete!
              </h3>
              <p className="text-sm text-zinc-500 mb-6">
                Your transcript has been processed and is ready for analysis.
              </p>
              <Button onClick={handleClose}>
                Close
              </Button>
            </div>
          ) : (
            <>
              {/* Upload Status Indicator */}
              {(status === 'uploading' || status === 'processing') && (
                <UploadProgressIndicator
                  status={uploadStatus}
                  progress={progress}
                  fileName={fileName ?? undefined}
                />
              )}

              {/* Error State */}
              {status === 'error' && error && (
                <UploadProgressIndicator
                  status="error"
                  errorMessage={error}
                  fileName={fileName ?? undefined}
                />
              )}

              {/* Uploader Component */}
              {status === 'idle' && (
                <TranscriptUploader
                  onFileSelect={uploadFile}
                  onTextSubmit={uploadText}
                  isUploading={isLoading}
                  disabled={!canUpload}
                />
              )}

              {/* Retry Button for Errors */}
              {status === 'error' && (
                <div className="flex justify-end">
                  <Button variant="outline" onClick={reset}>
                    Try Again
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

