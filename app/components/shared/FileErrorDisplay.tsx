import React from 'react';
import { AlertTriangle, X, CheckCircle, Info } from 'lucide-react';
import { FileValidationResult } from '@/app/utils/fileValidation';

interface FileErrorDisplayProps {
  validationResult: FileValidationResult;
  onDismiss?: () => void;
  className?: string;
}

const FileErrorDisplay: React.FC<FileErrorDisplayProps> = ({
  validationResult,
  onDismiss,
  className = ''
}) => {
  const getPrettyErrorMessage = (error: string): string => {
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

  const getPrettyWarningMessage = (warning: string): string => {
    // Handle specific warning patterns with emojis and friendly messages
    if (warning.includes('close to the limit')) {
      return '⚠️ File size is close to the limit. Consider using a smaller file.';
    }
    if (warning.includes('near limit')) {
      return '⚠️ File size is approaching the limit.';
    }
    
    // Default fallback with emoji
    return `⚠️ ${warning}`;
  };

  // Only show if there are actual errors (not just warnings)
  if (validationResult.isValid) {
    return null;
  }

  return (
    <div className={`bg-white border rounded-lg shadow-sm ${className}`}>
      {/* Errors */}
      {validationResult.errors.length > 0 && (
        <div className="hidden p-4 border-b border-red-200 bg-red-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-red-800 mb-2">
                File Upload Errors
              </h4>
              <ul className="space-y-2">
                {validationResult.errors.map((error, index) => (
                  <li key={index} className="text-sm text-red-700 flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                    <span className="flex-1">
                      {getPrettyErrorMessage(error)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="text-red-400 hover:text-red-600 transition-colors"
                aria-label="Dismiss errors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Warnings */}
      {validationResult.warnings.length > 0 && (
        <div className="p-4 bg-yellow-50">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-yellow-800 mb-2">
                Warnings
              </h4>
              <ul className="space-y-2">
                {validationResult.warnings.map((warning, index) => (
                  <li key={index} className="text-sm text-yellow-700 flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></span>
                    <span className="flex-1">
                      {getPrettyWarningMessage(warning)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Success message for valid files */}
      {validationResult.isValid && validationResult.warnings.length === 0 && (
        <div className="p-4 bg-green-50">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
            <span className="text-sm text-green-700 font-medium">
              File validation passed
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileErrorDisplay;
