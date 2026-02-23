// File validation utilities for handling invalid/oversized files
import { ALLOWED_FILE_TYPES } from '@/app/services/constant';

// Re-export ALLOWED_FILE_TYPES for use in other modules
export { ALLOWED_FILE_TYPES };

// Magic byte signatures for common file types
// Used to validate file content matches declared MIME type
const MAGIC_BYTES: Record<string, number[][]> = {
  // Images
  'image/jpeg': [[0xFF, 0xD8, 0xFF]],
  'image/png': [[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]],
  'image/gif': [[0x47, 0x49, 0x46, 0x38, 0x37, 0x61], [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]], // GIF87a, GIF89a
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF (WebP starts with RIFF)
  'image/bmp': [[0x42, 0x4D]], // BM
  // Video
  'video/mp4': [[0x00, 0x00, 0x00], [0x66, 0x74, 0x79, 0x70]], // ftyp at offset 4
  'video/webm': [[0x1A, 0x45, 0xDF, 0xA3]], // EBML
  'video/quicktime': [[0x00, 0x00, 0x00]], // Similar to MP4
  // Audio
  'audio/mpeg': [[0xFF, 0xFB], [0xFF, 0xFA], [0xFF, 0xF3], [0x49, 0x44, 0x33]], // MP3 or ID3 tag
  'audio/wav': [[0x52, 0x49, 0x46, 0x46]], // RIFF
  'audio/ogg': [[0x4F, 0x67, 0x67, 0x53]], // OggS
  'audio/flac': [[0x66, 0x4C, 0x61, 0x43]], // fLaC
  // Documents
  'application/pdf': [[0x25, 0x50, 0x44, 0x46]], // %PDF
};

// File size limits in MB
export const FILE_SIZE_LIMITS = {
  image: 50, // 50MB for images
  video: 500, // 500MB for videos
  audio: 50, // 50MB for audio
  text: 10, // 10MB for text files
  default: 50 // Default limit
} as const;

// Maximum total size for multiple file uploads (2GB)
export const MAX_TOTAL_UPLOAD_SIZE = 2 * 1024; // 2GB in MB

// File type validation
export const validateFileType = (file: File, expectedType: keyof typeof ALLOWED_FILE_TYPES): boolean => {
  const allowedTypes = ALLOWED_FILE_TYPES[expectedType];
  return allowedTypes.includes(file.type);
};

/**
 * Validate file content by checking magic bytes (file signature)
 * This prevents MIME type spoofing attacks
 * @param file - File to validate
 * @returns Promise that resolves to true if magic bytes match declared MIME type
 */
export const validateFileMagicBytes = async (file: File): Promise<boolean> => {
  const signatures = MAGIC_BYTES[file.type];

  // If we don't have signatures for this type, skip magic byte validation
  if (!signatures) {
    return true;
  }

  try {
    // Read the first 12 bytes of the file
    const headerSize = 12;
    const buffer = await file.slice(0, headerSize).arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Check if any signature matches
    return signatures.some(signature => {
      return signature.every((byte, index) => bytes[index] === byte);
    });
  } catch {
    // On error, fail open for usability but log warning
    console.warn('Failed to validate file magic bytes:', file.name);
    return true;
  }
};

// File size validation
export const validateFileSize = (file: File, fileType: keyof typeof FILE_SIZE_LIMITS = 'default'): boolean => {
  const maxSizeMB = FILE_SIZE_LIMITS[fileType];
  const fileSizeMB = file.size / (1024 * 1024);
  return fileSizeMB <= maxSizeMB;
};

// Comprehensive file validation
export interface FileValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const validateFile = (
  file: File,
  expectedType: keyof typeof ALLOWED_FILE_TYPES,
  customSizeLimit?: number
): FileValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check file type (MIME type)
  if (!validateFileType(file, expectedType)) {
    const allowedTypes = ALLOWED_FILE_TYPES[expectedType];
    errors.push(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
  }

  // Check file size
  const sizeLimit = customSizeLimit || FILE_SIZE_LIMITS[expectedType];
  const fileSizeMB = file.size / (1024 * 1024);
  const fileSizeGB = fileSizeMB / 1024;
  
  if (fileSizeMB > sizeLimit) {
    // Format file size for display
    const actualSize = fileSizeGB >= 1 
      ? `${fileSizeGB.toFixed(2)}GB` 
      : `${fileSizeMB.toFixed(2)}MB`;
    
    const maxSizeDisplay = sizeLimit >= 1000 
      ? `${(sizeLimit / 1024).toFixed(2)}GB` 
      : `${sizeLimit}MB`;
    
    errors.push(`File size exceeds the ${maxSizeDisplay} limit. You are trying to upload ${actualSize}`);
  } else if (fileSizeMB > sizeLimit * 0.8) {
    warnings.push(`File size is close to the limit (${fileSizeMB.toFixed(1)}MB / ${sizeLimit}MB)`);
  }

  // Check for empty files
  if (file.size === 0) {
    errors.push('File is empty');
  }

  // Check for suspiciously large files (over 1GB)
  if (file.size > 1024 * 1024 * 1024) {
    const fileSizeGB = file.size / (1024 * 1024 * 1024);
    errors.push(`File is too large. You are trying to upload ${fileSizeGB.toFixed(2)}GB which exceeds reasonable limits`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

/**
 * Async version of validateFile that includes magic byte validation
 * Use this for more thorough file validation that prevents MIME spoofing
 */
export const validateFileAsync = async (
  file: File,
  expectedType: keyof typeof ALLOWED_FILE_TYPES,
  customSizeLimit?: number
): Promise<FileValidationResult> => {
  // First run sync validation
  const syncResult = validateFile(file, expectedType, customSizeLimit);

  // Then run magic byte validation
  const magicBytesValid = await validateFileMagicBytes(file);
  if (!magicBytesValid) {
    syncResult.errors.push('File content does not match declared file type. Possible file spoofing detected.');
    syncResult.isValid = false;
  }

  return syncResult;
};

// Multiple file validation
export const validateMultipleFiles = (
  files: File[],
  expectedType: keyof typeof ALLOWED_FILE_TYPES,
  maxFiles: number = 10
): FileValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check number of files (e.g. 11+ when limit is 10 → show popup)
  if (files.length > maxFiles) {
    errors.push(`Too many files. Maximum allowed: ${maxFiles}. You selected ${files.length}.`);
  }

  // Check total size (sum of all files) - 2GB limit for multiple uploads
  const totalSizeMB = files.reduce((sum, file) => sum + file.size, 0) / (1024 * 1024);
  
  if (totalSizeMB > MAX_TOTAL_UPLOAD_SIZE) {
    errors.push(`Total file size (${totalSizeMB.toFixed(1)}MB) exceeds the 2GB limit for multiple uploads`);
  }

  // Validate each file
  files.forEach((file, index) => {
    const result = validateFile(file, expectedType);
    if (!result.isValid) {
      errors.push(`File ${index + 1} (${file.name}): ${result.errors.join(', ')}`);
    }
    warnings.push(...result.warnings.map(w => `File ${index + 1}: ${w}`));
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

// Format file size for display
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Get file type from MIME type
export const getFileTypeFromMime = (mimeType: string): keyof typeof ALLOWED_FILE_TYPES | null => {
  for (const [type, mimes] of Object.entries(ALLOWED_FILE_TYPES)) {
    if (mimes.includes(mimeType)) {
      return type as keyof typeof ALLOWED_FILE_TYPES;
    }
  }
  return null;
};

// Check if file is supported
export const isFileSupported = (file: File): boolean => {
  const fileType = getFileTypeFromMime(file.type);
  return fileType !== null;
};

// Get user-friendly error messages
export const getFileErrorMessage = (error: string): string => {
  // Handle specific error patterns with emojis and friendly messages
  if (error.includes('Invalid file type')) {
    return '❌ Unsupported file format. Please select a supported file type.';
  }
  if (error.includes('File size') && error.includes('exceeds')) {
    return '📏 File is too large. Please choose a smaller file.';
  }
  if (error.includes('File is empty')) {
    return '📄 The selected file appears to be empty.';
  }
  if (error.includes('Too many files')) {
    return '📁 Too many files selected. Please select fewer files.';
  }
  if (error.includes('Total file size exceeds limit')) {
    return '💾 Total file size is too large. Please reduce the number or size of files.';
  }
  if (error.includes('File is too large')) {
    return '📏 File exceeds the size limit.';
  }
  
  // Default fallback with emoji
  return `⚠️ ${error}`;
};
