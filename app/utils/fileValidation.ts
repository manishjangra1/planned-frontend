// File validation utilities for handling invalid/oversized files
import { ALLOWED_FILE_TYPES } from '@/app/services/constant';

// Re-export ALLOWED_FILE_TYPES for use in other modules
export { ALLOWED_FILE_TYPES };

// File size limits in MB
export const FILE_SIZE_LIMITS = {
  image: 10, // 10MB for images
  video: 500, // 500MB for videos
  audio: 50, // 50MB for audio
  text: 10, // 10MB for text files
  default: 10 // Default limit
} as const;

// Maximum total size for multiple file uploads (2GB)
export const MAX_TOTAL_UPLOAD_SIZE = 2 * 1024; // 2GB in MB

// File type validation
export const validateFileType = (file: File, expectedType: keyof typeof ALLOWED_FILE_TYPES): boolean => {
  const allowedTypes = ALLOWED_FILE_TYPES[expectedType];
  return allowedTypes.includes(file.type);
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

  // Check file type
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

// Multiple file validation
export const validateMultipleFiles = (
  files: File[],
  expectedType: keyof typeof ALLOWED_FILE_TYPES,
  maxFiles: number = 20
): FileValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check number of files
  if (files.length > maxFiles) {
    errors.push(`Too many files. Maximum allowed: ${maxFiles}`);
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
