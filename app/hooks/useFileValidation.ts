import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { 
  validateFile, 
  validateMultipleFiles, 
  FileValidationResult,
  getFileErrorMessage,
  formatFileSize,
  FILE_SIZE_LIMITS,
  ALLOWED_FILE_TYPES
} from '@/app/utils/fileValidation';

interface UseFileValidationOptions {
  maxFiles?: number;
  customSizeLimit?: number;
  showToast?: boolean;
  onValidationChange?: (result: FileValidationResult) => void;
}

export const useFileValidation = (options: UseFileValidationOptions = {}) => {
  const {
    maxFiles = 20,
    customSizeLimit,
    showToast = true,
    onValidationChange
  } = options;

  const [validationResults, setValidationResults] = useState<FileValidationResult[]>([]);
  const [isValidating, setIsValidating] = useState(false);

  const validateSingleFile = useCallback((
    file: File,
    expectedType: keyof typeof ALLOWED_FILE_TYPES
  ): FileValidationResult => {
    const result = validateFile(file, expectedType, customSizeLimit);
    
    if (onValidationChange) {
      onValidationChange(result);
    }

    if (showToast && !result.isValid) {
      result.errors.forEach(error => {
        toast.error(getFileErrorMessage(error));
      });
    }

    if (showToast && result.warnings.length > 0) {
      result.warnings.forEach(warning => {
        toast.warning(warning);
      });
    }

    return result;
  }, [customSizeLimit, showToast, onValidationChange]);

  const validateFiles = useCallback((
    files: File[],
    expectedType: keyof typeof ALLOWED_FILE_TYPES
  ): FileValidationResult => {
    setIsValidating(true);
    
    try {
      const result = validateMultipleFiles(files, expectedType, maxFiles);
      
      if (onValidationChange) {
        onValidationChange(result);
      }

      if (showToast && !result.isValid) {
        result.errors.forEach(error => {
          toast.error(getFileErrorMessage(error));
        });
      }

      if (showToast && result.warnings.length > 0) {
        result.warnings.forEach(warning => {
          toast.warning(warning);
        });
      }

      return result;
    } finally {
      setIsValidating(false);
    }
  }, [maxFiles, showToast, onValidationChange]);

  const validateFileWithProgress = useCallback(async (
    file: File,
    expectedType: keyof typeof ALLOWED_FILE_TYPES,
    onProgress?: (progress: number) => void
  ): Promise<FileValidationResult> => {
    setIsValidating(true);
    
    try {
      // Simulate validation progress for large files
      if (file.size > 10 * 1024 * 1024) { // 10MB
        for (let i = 0; i <= 100; i += 10) {
          await new Promise(resolve => setTimeout(resolve, 10));
          onProgress?.(i);
        }
      }

      const result = validateFile(file, expectedType, customSizeLimit);
      
      if (onValidationChange) {
        onValidationChange(result);
      }

      if (showToast && !result.isValid) {
        result.errors.forEach(error => {
          toast.error(getFileErrorMessage(error));
        });
      }

      if (showToast && result.warnings.length > 0) {
        result.warnings.forEach(warning => {
          toast.warning(warning);
        });
      }

      return result;
    } finally {
      setIsValidating(false);
    }
  }, [customSizeLimit, showToast, onValidationChange]);

  const clearValidationResults = useCallback(() => {
    setValidationResults([]);
  }, []);

  const getFileSizeInfo = useCallback((file: File) => {
    const sizeMB = file.size / (1024 * 1024);
    const limitMB = customSizeLimit || FILE_SIZE_LIMITS.default;
    const percentage = (sizeMB / limitMB) * 100;
    
    return {
      size: formatFileSize(file.size),
      sizeMB,
      limitMB,
      percentage: Math.min(percentage, 100),
      isNearLimit: percentage > 80,
      isOverLimit: percentage > 100
    };
  }, [customSizeLimit]);

  const getValidationSummary = useCallback(() => {
    const totalFiles = validationResults.length;
    const validFiles = validationResults.filter(r => r.isValid).length;
    const filesWithErrors = validationResults.filter(r => !r.isValid).length;
    const filesWithWarnings = validationResults.filter(r => r.warnings.length > 0).length;

    return {
      totalFiles,
      validFiles,
      filesWithErrors,
      filesWithWarnings,
      isValid: filesWithErrors === 0,
      hasWarnings: filesWithWarnings > 0
    };
  }, [validationResults]);

  return {
    validateSingleFile,
    validateFiles,
    validateFileWithProgress,
    clearValidationResults,
    getFileSizeInfo,
    getValidationSummary,
    validationResults,
    isValidating
  };
};
