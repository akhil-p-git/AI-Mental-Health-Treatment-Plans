'use client';

import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, Loader2, Upload, Cpu } from 'lucide-react';

export type UploadStatus = 'idle' | 'uploading' | 'processing' | 'ready' | 'error';

interface UploadProgressIndicatorProps {
  status: UploadStatus;
  progress?: number;
  errorMessage?: string;
  fileName?: string;
  estimatedTime?: number; // in seconds
  className?: string;
}

const statusConfig = {
  idle: {
    icon: Upload,
    label: 'Ready to upload',
    color: 'text-zinc-400',
    bgColor: 'bg-zinc-100 dark:bg-zinc-800',
  },
  uploading: {
    icon: Loader2,
    label: 'Uploading...',
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-950',
  },
  processing: {
    icon: Cpu,
    label: 'Processing transcript...',
    color: 'text-amber-500',
    bgColor: 'bg-amber-50 dark:bg-amber-950',
  },
  ready: {
    icon: CheckCircle2,
    label: 'Processing complete',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950',
  },
  error: {
    icon: XCircle,
    label: 'Error occurred',
    color: 'text-red-500',
    bgColor: 'bg-red-50 dark:bg-red-950',
  },
};

export function UploadProgressIndicator({
  status,
  progress = 0,
  errorMessage,
  fileName,
  estimatedTime,
  className,
}: UploadProgressIndicatorProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const isAnimating = status === 'uploading' || status === 'processing';

  return (
    <div className={cn('rounded-lg p-4', config.bgColor, className)}>
      <div className="flex items-center gap-3">
        <div className={cn('flex-shrink-0', config.color)}>
          <Icon 
            className={cn('h-5 w-5', isAnimating && 'animate-spin')} 
          />
        </div>
        
        <div className="flex-grow min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className={cn('font-medium text-sm', config.color)}>
              {config.label}
            </p>
            {isAnimating && progress > 0 && (
              <span className="text-xs text-zinc-500 tabular-nums">
                {Math.round(progress)}%
              </span>
            )}
          </div>
          
          {fileName && (
            <p className="text-xs text-zinc-500 truncate mt-0.5">
              {fileName}
            </p>
          )}
          
          {status === 'error' && errorMessage && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errorMessage}
            </p>
          )}
          
          {estimatedTime !== undefined && estimatedTime > 0 && isAnimating && (
            <p className="text-xs text-zinc-500 mt-1">
              Estimated time: {formatTime(estimatedTime)}
            </p>
          )}
        </div>
      </div>
      
      {/* Progress bar */}
      {isAnimating && (
        <div className="mt-3">
          <div className="h-1.5 w-full bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300 ease-out',
                status === 'uploading' ? 'bg-blue-500' : 'bg-amber-500'
              )}
              style={{ 
                width: progress > 0 ? `${progress}%` : '100%',
                animation: progress === 0 ? 'pulse 1.5s ease-in-out infinite' : undefined,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

/**
 * Compact inline version of the progress indicator
 */
export function UploadProgressBadge({
  status,
  className,
}: {
  status: UploadStatus;
  className?: string;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const isAnimating = status === 'uploading' || status === 'processing';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
        config.bgColor,
        config.color,
        className
      )}
    >
      <Icon className={cn('h-3 w-3', isAnimating && 'animate-spin')} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

