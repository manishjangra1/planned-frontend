import React, { useRef, useState, useCallback } from 'react';
import { Upload, X, AlertTriangle, CheckCircle, FileText, Image, Music, Video } from 'lucide-react';
import { toast } from 'sonner';
import { useFileValidation } from '@/app/hooks/useFileValidation';
import FileErrorDisplay from './FileErrorDisplay';
import { FileValidationResult, formatFileSize } from '@/app/utils/fileValidation';

interface FileUploadWithValidationProps {
  onFilesSelected: (files: File[]) => void;
  acceptedTypes: string[];
  maxFiles?: number;
  maxSizeMB?: number;
  className?: string;
  disabled?: boolean;
  multiple?: boolean;
  fileType: 'image' | 'video' | 'audio' | 'text';
}

const FileUploadWithValidation: React.FC<FileUploadWithValidationProps> = ({
  onFilesSelected,
  acceptedTypes,
  maxFiles = 1,
  maxSizeMB,
  className = '',
  disabled = false,
  multiple = false,
  fileType
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [validationResults, setValidationResults] = useState<FileValidationResult[]>([]);

  const { validateFiles, getFileSizeInfo, clearValidationResults } = useFileValidation({
    maxFiles,
    customSizeLimit: maxSizeMB,
    showToast: false, // Disable automatic toasts - we show errors in FileErrorDisplay component
    onValidationChange: (result) => {
      setValidationResults(prev => [...prev, result]);
    }
  });

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return <Image className="w-5 h-5" />;
    if (file.type.startsWith('video/')) return <Video className="w-5 h-5" />;
    if (file.type.startsWith('audio/')) return <Music className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    
    if (fileArray.length === 0) return;

    // Clear previous validation results
    clearValidationResults();
    setValidationResults([]);

    // Validate files
    const validationResult = validateFiles(fileArray, fileType);
    
    if (!validationResult.isValid) {
      setSelectedFiles([]);
      return;
    }

    setSelectedFiles(fileArray);
    onFilesSelected(fileArray);
  }, [validateFiles, clearValidationResults, onFilesSelected, fileType]);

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
    
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  }, [disabled, handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  const removeFile = useCallback((index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    onFilesSelected(newFiles);
    
    // Clear validation results for removed file
    const newValidationResults = validationResults.filter((_, i) => i !== index);
    setValidationResults(newValidationResults);
  }, [selectedFiles, onFilesSelected, validationResults]);

  const clearAllFiles = useCallback(() => {
    setSelectedFiles([]);
    setValidationResults([]);
    clearValidationResults();
    onFilesSelected([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [clearValidationResults, onFilesSelected]);

  const openFileDialog = useCallback(() => {
    if (disabled) return;
    fileInputRef.current?.click();
  }, [disabled]);

  return (
    <div className={`w-full ${className}`}>
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${selectedFiles.length > 0 ? 'border-green-300 bg-green-50' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={acceptedTypes.join(',')}
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />
        
        <div className="flex flex-col items-center space-y-3">
          <div className="p-3 rounded-full bg-gray-100">
            <Upload className="w-6 h-6 text-gray-600" />
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-700">
              {selectedFiles.length > 0 
                ? `${selectedFiles.length} file(s) selected`
                : 'Click to upload or drag and drop'
              }
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {acceptedTypes.map(type => type.split('/')[1]).join(', ').toUpperCase()}
              {maxSizeMB && ` • Max ${maxSizeMB}MB per file`}
              {maxFiles > 1 && ` • Max ${maxFiles} files`}
            </p>
          </div>
        </div>
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-700">Selected Files</h4>
            <button
              onClick={clearAllFiles}
              className="text-xs text-red-600 hover:text-red-800 transition-colors"
            >
              Clear All
            </button>
          </div>
          
          <div className="space-y-2">
            {selectedFiles.map((file, index) => {
              const fileSizeInfo = getFileSizeInfo(file);
              return (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    {getFileIcon(file)}
                    <div>
                      <p className="text-sm font-medium text-gray-700 truncate max-w-48">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {fileSizeInfo.size}
                        {fileSizeInfo.isNearLimit && (
                          <span className="text-yellow-600 ml-1">• Near limit</span>
                        )}
                        {fileSizeInfo.isOverLimit && (
                          <span className="text-red-600 ml-1">• Over limit</span>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Validation Results */}
      {validationResults.length > 0 && (
        <div className="mt-4 space-y-2">
          {validationResults.map((result, index) => (
            <FileErrorDisplay
              key={index}
              validationResult={result}
              onDismiss={() => {
                setValidationResults(prev => prev.filter((_, i) => i !== index));
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUploadWithValidation;
