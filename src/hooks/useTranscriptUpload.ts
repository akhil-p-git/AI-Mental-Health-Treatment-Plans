'use client';

import { useState, useCallback, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export type UploadStatus = 'idle' | 'uploading' | 'processing' | 'ready' | 'error';

interface TranscriptUploadState {
  status: UploadStatus;
  transcriptId: string | null;
  jobId: string | null;
  progress: number;
  error: string | null;
  fileName: string | null;
}

interface UploadResponse {
  success: boolean;
  transcript: {
    id: string;
    status: string;
    jobId?: string;
    fileName?: string;
    fileSize?: number;
  };
}

interface StatusResponse {
  id: string;
  status: 'UPLOADING' | 'PROCESSING' | 'READY' | 'ERROR';
  source: string;
  wordCount: number | null;
  fileName: string | null;
  error?: string;
  progress?: {
    state: string;
    percent: number;
  };
}

interface UseTranscriptUploadOptions {
  sessionId: string;
  onSuccess?: (transcriptId: string) => void;
  onError?: (error: Error) => void;
  pollingInterval?: number; // in milliseconds
}

export function useTranscriptUpload({
  sessionId,
  onSuccess,
  onError,
  pollingInterval = 2000,
}: UseTranscriptUploadOptions) {
  const queryClient = useQueryClient();
  
  const [state, setState] = useState<TranscriptUploadState>({
    status: 'idle',
    transcriptId: null,
    jobId: null,
    progress: 0,
    error: null,
    fileName: null,
  });

  const [shouldPoll, setShouldPoll] = useState(false);

  // Upload file mutation
  const uploadFileMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sessionId', sessionId);

      const response = await fetch('/api/transcripts/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      return response.json() as Promise<UploadResponse>;
    },
    onMutate: (file) => {
      setState({
        status: 'uploading',
        transcriptId: null,
        jobId: null,
        progress: 10,
        error: null,
        fileName: file.name,
      });
    },
    onSuccess: (data) => {
      setState((prev) => ({
        ...prev,
        status: 'processing',
        transcriptId: data.transcript.id,
        jobId: data.transcript.jobId ?? null,
        progress: 30,
      }));
      setShouldPoll(true);
    },
    onError: (error: Error) => {
      setState((prev) => ({
        ...prev,
        status: 'error',
        error: error.message,
        progress: 0,
      }));
      onError?.(error);
    },
  });

  // Upload text mutation
  const uploadTextMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch('/api/transcripts/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, content }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      return response.json() as Promise<UploadResponse>;
    },
    onMutate: () => {
      setState({
        status: 'uploading',
        transcriptId: null,
        jobId: null,
        progress: 10,
        error: null,
        fileName: 'Pasted text',
      });
    },
    onSuccess: (data) => {
      setState((prev) => ({
        ...prev,
        status: 'processing',
        transcriptId: data.transcript.id,
        jobId: data.transcript.jobId ?? null,
        progress: 30,
      }));
      setShouldPoll(true);
    },
    onError: (error: Error) => {
      setState((prev) => ({
        ...prev,
        status: 'error',
        error: error.message,
        progress: 0,
      }));
      onError?.(error);
    },
  });

  // Status polling query
  const statusQuery = useQuery({
    queryKey: ['transcript-status', state.transcriptId],
    queryFn: async () => {
      if (!state.transcriptId) return null;
      
      const response = await fetch(`/api/transcripts/${state.transcriptId}/status`);
      if (!response.ok) {
        throw new Error('Failed to fetch status');
      }
      return response.json() as Promise<StatusResponse>;
    },
    enabled: shouldPoll && !!state.transcriptId,
    refetchInterval: shouldPoll ? pollingInterval : false,
  });

  // Handle status updates
  useEffect(() => {
    if (statusQuery.data) {
      const data = statusQuery.data;
      
      if (data.status === 'READY') {
        setState((prev) => ({
          ...prev,
          status: 'ready',
          progress: 100,
        }));
        setShouldPoll(false);
        queryClient.invalidateQueries({ queryKey: ['transcripts'] });
        onSuccess?.(data.id);
      } else if (data.status === 'ERROR') {
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: data.error || 'Processing failed',
          progress: 0,
        }));
        setShouldPoll(false);
        onError?.(new Error(data.error || 'Processing failed'));
      } else if (data.status === 'PROCESSING' && data.progress) {
        setState((prev) => ({
          ...prev,
          progress: Math.max(prev.progress, 30 + data.progress.percent * 0.7),
        }));
      }
    }
  }, [statusQuery.data, queryClient, onSuccess, onError]);

  // Upload handlers
  const uploadFile = useCallback((file: File) => {
    uploadFileMutation.mutate(file);
  }, [uploadFileMutation]);

  const uploadText = useCallback((content: string) => {
    uploadTextMutation.mutate(content);
  }, [uploadTextMutation]);

  // Reset function
  const reset = useCallback(() => {
    setState({
      status: 'idle',
      transcriptId: null,
      jobId: null,
      progress: 0,
      error: null,
      fileName: null,
    });
    setShouldPoll(false);
  }, []);

  return {
    // State
    status: state.status,
    transcriptId: state.transcriptId,
    progress: state.progress,
    error: state.error,
    fileName: state.fileName,
    
    // Actions
    uploadFile,
    uploadText,
    reset,
    
    // Loading states
    isUploading: state.status === 'uploading',
    isProcessing: state.status === 'processing',
    isLoading: state.status === 'uploading' || state.status === 'processing',
    isSuccess: state.status === 'ready',
    isError: state.status === 'error',
  };
}

