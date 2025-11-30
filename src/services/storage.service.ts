/**
 * File Storage Service
 * Handles file upload, retrieval, and deletion
 * Uses local filesystem in development, prepared for S3 in production
 */

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export interface UploadResult {
  filePath: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface StorageConfig {
  provider: 'local' | 's3';
  basePath: string;
  baseUrl: string;
  s3Bucket?: string;
  s3Region?: string;
}

// Default configuration
const config: StorageConfig = {
  provider: process.env.STORAGE_PROVIDER as 'local' | 's3' || 'local',
  basePath: process.env.STORAGE_PATH || './uploads',
  baseUrl: process.env.STORAGE_URL || '/uploads',
  s3Bucket: process.env.AWS_S3_BUCKET,
  s3Region: process.env.AWS_REGION || 'us-east-1',
};

/**
 * Ensures the upload directory exists
 */
async function ensureDirectory(dirPath: string): Promise<void> {
  try {
    await fs.access(dirPath);
  } catch {
    await fs.mkdir(dirPath, { recursive: true });
  }
}

/**
 * Generates a unique filename with the original extension
 */
function generateUniqueFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const hash = crypto.randomBytes(16).toString('hex');
  const timestamp = Date.now();
  return `${timestamp}-${hash}${ext}`;
}

/**
 * Gets the subdirectory based on content type
 */
function getSubdirectory(mimeType: string): string {
  if (mimeType.startsWith('audio/')) {
    return 'audio';
  }
  if (mimeType.startsWith('video/')) {
    return 'video';
  }
  if (mimeType.startsWith('text/') || mimeType === 'application/json') {
    return 'text';
  }
  return 'other';
}

/**
 * Uploads a file to local storage
 */
async function uploadLocal(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  const subdir = getSubdirectory(mimeType);
  const dirPath = path.join(config.basePath, subdir);
  await ensureDirectory(dirPath);

  const fileName = generateUniqueFilename(originalName);
  const filePath = path.join(dirPath, fileName);
  const relativePath = path.join(subdir, fileName);

  await fs.writeFile(filePath, buffer);

  return {
    filePath: relativePath,
    fileName: originalName,
    mimeType,
    size: buffer.length,
    url: `${config.baseUrl}/${relativePath}`,
  };
}

/**
 * Uploads a file to S3 (placeholder for production)
 */
async function uploadS3(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  // In production, this would use AWS SDK
  // For now, fall back to local storage
  console.warn('[Storage] S3 upload not implemented, using local storage');
  return uploadLocal(buffer, originalName, mimeType);
}

/**
 * Uploads a file
 * 
 * @param buffer - File content as Buffer
 * @param originalName - Original filename
 * @param mimeType - MIME type of the file
 * @returns Upload result with file path and URL
 */
export async function uploadFile(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  if (config.provider === 's3') {
    return uploadS3(buffer, originalName, mimeType);
  }
  return uploadLocal(buffer, originalName, mimeType);
}

/**
 * Gets a file URL from its path
 */
export function getFileUrl(filePath: string): string {
  if (config.provider === 's3') {
    // In production, generate presigned URL
    return `https://${config.s3Bucket}.s3.${config.s3Region}.amazonaws.com/${filePath}`;
  }
  return `${config.baseUrl}/${filePath}`;
}

/**
 * Reads a file from storage
 */
export async function readFile(filePath: string): Promise<Buffer> {
  const fullPath = path.join(config.basePath, filePath);
  return fs.readFile(fullPath);
}

/**
 * Checks if a file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    const fullPath = path.join(config.basePath, filePath);
    await fs.access(fullPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Deletes a file from storage
 */
export async function deleteFile(filePath: string): Promise<void> {
  if (config.provider === 's3') {
    // In production, use S3 SDK to delete
    console.warn('[Storage] S3 delete not implemented');
    return;
  }

  const fullPath = path.join(config.basePath, filePath);
  try {
    await fs.unlink(fullPath);
  } catch (error) {
    // Ignore if file doesn't exist
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
}

/**
 * Gets file metadata without reading content
 */
export async function getFileStats(filePath: string): Promise<{
  size: number;
  createdAt: Date;
  modifiedAt: Date;
} | null> {
  try {
    const fullPath = path.join(config.basePath, filePath);
    const stats = await fs.stat(fullPath);
    return {
      size: stats.size,
      createdAt: stats.birthtime,
      modifiedAt: stats.mtime,
    };
  } catch {
    return null;
  }
}

/**
 * Validates file type against allowed types
 */
export function validateFileType(
  mimeType: string,
  allowedTypes: string[]
): boolean {
  return allowedTypes.some((allowed) => {
    if (allowed.endsWith('/*')) {
      const category = allowed.slice(0, -2);
      return mimeType.startsWith(category + '/');
    }
    return mimeType === allowed;
  });
}

/**
 * Gets MIME type from file extension
 */
export function getMimeTypeFromExtension(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes: Record<string, string> = {
    '.txt': 'text/plain',
    '.md': 'text/markdown',
    '.json': 'application/json',
    '.mp3': 'audio/mpeg',
    '.mp4': 'audio/mp4',
    '.m4a': 'audio/m4a',
    '.wav': 'audio/wav',
    '.webm': 'audio/webm',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

// File size limits
export const FILE_SIZE_LIMITS = {
  text: 10 * 1024 * 1024,      // 10MB for text files
  audio: 100 * 1024 * 1024,    // 100MB for audio files
  video: 500 * 1024 * 1024,    // 500MB for video files
} as const;

// Allowed file types for transcripts
export const ALLOWED_TEXT_TYPES = ['text/plain', 'text/markdown'];
export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp4',
  'audio/m4a', 
  'audio/wav',
  'audio/webm',
  'audio/ogg',
  'audio/flac',
];

