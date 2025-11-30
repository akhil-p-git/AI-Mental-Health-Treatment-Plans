'use client';

import { useState, useCallback, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload, FileText, ClipboardPaste, X, File } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TranscriptUploaderProps {
  onFileSelect: (file: File) => void;
  onTextSubmit: (text: string) => void;
  isUploading?: boolean;
  disabled?: boolean;
  maxFileSize?: number; // in bytes
  acceptedTypes?: string[];
  className?: string;
}

const DEFAULT_MAX_SIZE = 10 * 1024 * 1024; // 10MB
const DEFAULT_ACCEPTED_TYPES = ['.txt', '.md'];

export function TranscriptUploader({
  onFileSelect,
  onTextSubmit,
  isUploading = false,
  disabled = false,
  maxFileSize = DEFAULT_MAX_SIZE,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  className,
}: TranscriptUploaderProps) {
  const [activeTab, setActiveTab] = useState<'file' | 'paste'>('file');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedTypes.includes(ext)) {
      return `Invalid file type. Accepted: ${acceptedTypes.join(', ')}`;
    }

    // Check file size
    if (file.size > maxFileSize) {
      return `File too large. Maximum size: ${formatFileSize(maxFileSize)}`;
    }

    return null;
  }, [acceptedTypes, maxFileSize]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const validationError = validateFile(files[0]);
      if (validationError) {
        setError(validationError);
        return;
      }
      setSelectedFile(files[0]);
    }
  }, [validateFile]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = e.target.files;
    if (files && files[0]) {
      const validationError = validateFile(files[0]);
      if (validationError) {
        setError(validationError);
        return;
      }
      setSelectedFile(files[0]);
    }
  }, [validateFile]);

  const handleUploadClick = () => {
    if (selectedFile) {
      onFileSelect(selectedFile);
    }
  };

  const handlePasteSubmit = () => {
    if (pastedText.trim()) {
      onTextSubmit(pastedText.trim());
    }
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isDisabled = disabled || isUploading;

  return (
    <div className={cn('w-full', className)}>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'file' | 'paste')}>
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="file" disabled={isDisabled} className="gap-2">
            <Upload className="h-4 w-4" />
            Upload File
          </TabsTrigger>
          <TabsTrigger value="paste" disabled={isDisabled} className="gap-2">
            <ClipboardPaste className="h-4 w-4" />
            Paste Text
          </TabsTrigger>
        </TabsList>

        <TabsContent value="file" className="mt-0">
          <Card className="p-0 overflow-hidden">
            {/* Drop zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={cn(
                'relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg transition-colors',
                dragActive && 'border-blue-500 bg-blue-50 dark:bg-blue-950/20',
                !dragActive && 'border-zinc-200 dark:border-zinc-800',
                isDisabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={acceptedTypes.join(',')}
                onChange={handleFileChange}
                disabled={isDisabled}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />

              {selectedFile ? (
                <SelectedFilePreview
                  file={selectedFile}
                  onClear={clearSelectedFile}
                  disabled={isDisabled}
                />
              ) : (
                <div className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
                    <FileText className="h-6 w-6 text-zinc-500" />
                  </div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                    Drop your transcript file here
                  </p>
                  <p className="text-xs text-zinc-500 mb-2">
                    or click to browse
                  </p>
                  <p className="text-xs text-zinc-400">
                    Supported: {acceptedTypes.join(', ')} (max {formatFileSize(maxFileSize)})
                  </p>
                </div>
              )}
            </div>

            {error && (
              <p className="px-4 py-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30">
                {error}
              </p>
            )}

            {selectedFile && (
              <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                <Button
                  onClick={handleUploadClick}
                  disabled={isDisabled}
                  className="w-full"
                >
                  {isUploading ? 'Uploading...' : 'Upload Transcript'}
                </Button>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="paste" className="mt-0">
          <Card className="p-4">
            <Textarea
              placeholder="Paste your transcript text here...

Example format:
Therapist: How are you feeling today?
Client: I've been struggling with anxiety lately..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              disabled={isDisabled}
              className="min-h-[200px] resize-y font-mono text-sm"
            />
            
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-zinc-500">
                {pastedText.length > 0 
                  ? `${countWords(pastedText)} words · ${formatFileSize(new Blob([pastedText]).size)}`
                  : 'No text entered'
                }
              </p>
              <Button
                onClick={handlePasteSubmit}
                disabled={isDisabled || !pastedText.trim()}
              >
                {isUploading ? 'Uploading...' : 'Submit Transcript'}
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SelectedFilePreview({
  file,
  onClear,
  disabled,
}: {
  file: File;
  onClear: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 w-full max-w-sm">
      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
        <File className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
      </div>
      <div className="flex-grow min-w-0">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
          {file.name}
        </p>
        <p className="text-xs text-zinc-500">
          {formatFileSize(file.size)}
        </p>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClear();
        }}
        disabled={disabled}
        className="flex-shrink-0 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
      >
        <X className="h-4 w-4 text-zinc-500" />
      </button>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((w) => w.length > 0).length;
}

