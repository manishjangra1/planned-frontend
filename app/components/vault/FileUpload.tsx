"use client";

import React, { useRef, useState } from "react";
import { Upload, X, FileText, Image, File } from "lucide-react";
import { toast } from "sonner";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onRemove?: () => void;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
  error?: string;
  value?: File | null;
  disabled?: boolean;
  isVaultUpload?: boolean; // Flag to enable strict vault validation
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  onRemove,
  accept = "application/pdf,image/*",
  maxSizeMB = 10,
  label = "Upload Document",
  error,
  value,
  disabled = false,
  isVaultUpload = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFileSelection(file);
    }
  };

  const validateVaultFile = (file: File): { isValid: boolean; error?: string } => {
    // Get file extension (case-insensitive)
    const fileName = file.name.toLowerCase();
    const extension = fileName.substring(fileName.lastIndexOf('.') + 1);
    
    // Allowed image formats: jpg, jpeg, png, webp, heic
    const allowedImageExtensions = ['jpg', 'jpeg', 'png', 'webp', 'heic'];
    // Allowed document formats: pdf, doc, docx
    const allowedDocExtensions = ['pdf', 'doc', 'docx'];
    
    const allAllowedExtensions = [...allowedImageExtensions, ...allowedDocExtensions];
    
    // Check if extension is allowed
    if (!allAllowedExtensions.includes(extension)) {
      return {
        isValid: false,
        error: `File format not allowed. Please upload only: Images (${allowedImageExtensions.join(', ').toUpperCase()}) or Documents (${allowedDocExtensions.join(', ').toUpperCase()})`
      };
    }
    
    return { isValid: true };
  };

  const handleFileSelection = (file: File) => {
    // Validate file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSizeMB) {
      toast.error(`File size exceeds the maximum limit of ${maxSizeMB}MB`);
      return;
    }

    // If this is a vault upload, apply strict validation
    if (isVaultUpload) {
      const vaultValidation = validateVaultFile(file);
      if (!vaultValidation.isValid) {
        toast.error(vaultValidation.error || "Invalid file format");
        return;
      }
    } else {
      // Standard validation for non-vault uploads
      const acceptedTypes = accept.split(",").map((type) => type.trim());
      const isAccepted = acceptedTypes.some((type) => {
        if (type.endsWith("/*")) {
          const baseType = type.split("/")[0];
          return file.type.startsWith(baseType + "/");
        }
        return file.type === type;
      });

      if (!isAccepted && accept !== "*") {
        toast.error("File type not accepted");
        return;
      }
    }

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }

    onFileSelect(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (onRemove) {
      onRemove();
    }
  };

  const getFileIcon = () => {
    if (value) {
      if (value.type.startsWith("image/")) {
        return <Image className="w-8 h-8 text-gray-400" />;
      }
      return <FileText className="w-8 h-8 text-gray-400" />;
    }
    return <File className="w-8 h-8 text-gray-400" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <div
        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          dragActive
            ? "border-blue-500 bg-blue-50"
            : error
            ? "border-red-300 bg-red-50"
            : "border-gray-300 bg-gray-50 hover:border-gray-400"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />

        {value ? (
          <div className="space-y-2">
            {preview ? (
              <div className="relative mx-auto w-32 h-32 mb-4">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
            ) : (
              <div className="flex justify-center mb-4">{getFileIcon()}</div>
            )}
            <div className="text-sm font-medium text-gray-700">{value.name}</div>
            <div className="text-xs text-gray-500">
              {formatFileSize(value.size)}
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="mt-2 inline-flex items-center gap-1 px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
                Remove
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="w-8 h-8 text-gray-400 mx-auto" />
            <div className="text-sm text-gray-600">
              <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
            </div>
            <div className="text-xs text-gray-500">
              {isVaultUpload ? (
                <>Images (JPG, JPEG, PNG, WEBP, HEIC) or Documents (PDF, DOC, DOCX) (Max {maxSizeMB}MB)</>
              ) : (
                <>
                  {accept.includes("pdf") && "PDF, "}
                  {accept.includes("image") && "Images "}
                  (Max {maxSizeMB}MB)
                </>
              )}
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default FileUpload;
