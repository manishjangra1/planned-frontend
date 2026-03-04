'use client';

import React, { useState } from "react";
import {
    X,
    Upload,
    Camera,
    Video,
    Mic,
    CheckCircle,
    AlertCircle,
    FileText,
    Image as ImageIcon,
    CloudUpload,
    Smartphone,
    FileUp,
    ImagePlus,
    Film,
    Music,
    PenTool,
    Trash2,
    AlertTriangle,
} from "lucide-react";
import { ALLOWED_FILE_TYPES, tabsValue } from "@/app/services/constant";
import dynamic from "next/dynamic";
const MediaCaptureDialog = dynamic(() => import("./MediaCaptureDialog"), { ssr: false });
import { useFileValidation } from "@/app/hooks/useFileValidation";
import { FILE_SIZE_LIMITS } from "@/app/utils/fileValidation";
import FileErrorDisplay from "@/app/components/shared/FileErrorDisplay";
import { FileValidationResult } from "@/app/utils/fileValidation";
import { toast } from "sonner";

interface SelectContentDialogProps {
    open: boolean;
    handleClose: () => void;
    selectedContenetType: string;
    setSelectedContentType: (
        type: "image" | "video" | "text" | "audio" | ""
    ) => void;
    selectedFile: File | null;
    setSelectedFile: (file: File | null) => void;
    selectedFiles: File[];
    setSelectedFiles: (files: File[]) => void;
    setContentData: (data: any) => void;
    handleAddMedia: () => void;
    isLoading?: boolean;
    fileInputRef?: React.RefObject<HTMLInputElement>;
    capturedFile: File | Blob | null;
    setCapturedFile: any;
}

const SelectContentDialogEnhanced = ({
    open,
    handleClose,
    selectedContenetType,
    setSelectedContentType,
    selectedFile,
    setSelectedFile,
    selectedFiles,
    setSelectedFiles,
    setContentData,
    handleAddMedia,
    fileInputRef,
    capturedFile,
    setCapturedFile,
    isLoading = false,
}: SelectContentDialogProps) => {
    const [openCaptureType, setOpenCaptureType] = useState('');
    const [titleValue, setTitleValue] = useState('');
    const [descriptionValue, setDescriptionValue] = useState('');
    const [textContentValue, setTextContentValue] = useState('');
    const [currentStep, setCurrentStep] = useState(1);
    const [validationResults, setValidationResults] = useState<FileValidationResult[]>([]);
    const [showValidationErrors, setShowValidationErrors] = useState(false);

    // File validation hook
    const { validateFiles, getFileSizeInfo, clearValidationResults } = useFileValidation({
        maxFiles: selectedContenetType === 'text' ? 1 : 10, // max 10 files for image/video/audio
        showToast: false, // We show custom popup toasts below for file count and size
        onValidationChange: (result) => {
            setValidationResults(prev => [...prev, result]);
        }
    });
    
    // Reset state when dialog opens/closes
    React.useEffect(() => {
        if (!open) {
            setTitleValue('');
            setDescriptionValue('');
            setTextContentValue('');
            setCurrentStep(1);
        }
    }, [open]);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files || []);
        if (files.length > 0) {
            await handleFilesWithValidation(files);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) {
            setCapturedFile(null);
            await handleFilesWithValidation(files);
        }
        // Reset the input value so the same file can be selected again
        // This ensures validation error messages show every time
        if (e.target) {
            e.target.value = '';
        }
        // Also reset the fileInputRef if it exists
        if (fileInputRef?.current) {
            fileInputRef.current.value = '';
        }
    };

    // Helper function to check video duration
    // Uses a seek trick to resolve the real duration for recorded WebM blobs
    // where the browser initially reports Infinity.
    const checkVideoDuration = (file: File): Promise<number> => {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            video.preload = 'metadata';

            const objectUrl = URL.createObjectURL(file);

            const cleanup = () => {
                URL.revokeObjectURL(objectUrl);
            };

            video.onloadedmetadata = () => {
                if (video.duration !== Infinity && !isNaN(video.duration) && video.duration > 0) {
                    cleanup();
                    resolve(video.duration);
                    return;
                }

                // Seek trick: force the browser to calculate actual duration for
                // MediaRecorder-produced WebM blobs that report Infinity.
                video.currentTime = Number.MAX_SAFE_INTEGER;
                video.ontimeupdate = () => {
                    video.ontimeupdate = null;
                    const realDuration = video.duration;
                    cleanup();
                    if (!isNaN(realDuration) && realDuration !== Infinity && realDuration > 0) {
                        resolve(realDuration);
                    } else {
                        // Cannot determine duration — allow the upload
                        resolve(0);
                    }
                };
            };

            video.onerror = () => {
                cleanup();
                reject(new Error('Failed to load video metadata'));
            };

            video.src = objectUrl;
        });
    };

    const handleFilesWithValidation = async (files: File[]) => {
        // Clear previous validation results
        clearValidationResults();
        setValidationResults([]);

        if (selectedContenetType === 'text') {
            // For text content, we don't need file validation
            if (files.length === 1) {
                setSelectedFile(files[0]);
                setContentData((prev: any) => ({
                    ...prev,
                    file: files[0],
                }));
            }
            return;
        }

        // Validate files for other content types
        const validationResult = validateFiles(files, selectedContenetType as any);
        
        if (!validationResult.isValid) {
            setShowValidationErrors(true);
            
            // Show user-friendly error messages
            if (validationResult.errors.some(error => error.includes('Invalid file type'))) {
                const allowedTypes = selectedContenetType === 'image' ? 'JPG, PNG, GIF, WebP' :
                                   selectedContenetType === 'video' ? 'MP4, MOV, AVI, WebM' :
                                   selectedContenetType === 'audio' ? 'MP3, WAV, M4A, OGG' : 'Text files';
                toast.error(`Please select valid ${selectedContenetType} files (${allowedTypes})`);
            } else if (validationResult.errors.some(error => error.includes('File size'))) {
                const maxSizeMB = selectedContenetType === 'image' ? FILE_SIZE_LIMITS.image :
                              selectedContenetType === 'video' ? FILE_SIZE_LIMITS.video :
                              selectedContenetType === 'audio' ? FILE_SIZE_LIMITS.audio : FILE_SIZE_LIMITS.default;
                
                // Calculate the actual file size
                const totalSizeBytes = files.reduce((sum, file) => sum + file.size, 0);
                const totalSizeMB = totalSizeBytes / (1024 * 1024);
                const totalSizeGB = totalSizeMB / 1024;
                
                // Format file size for display
                const actualSize = totalSizeGB >= 1 
                    ? `${totalSizeGB.toFixed(2)}GB` 
                    : `${totalSizeMB.toFixed(2)}MB`;
                
                const maxSizeDisplay = maxSizeMB >= 1000 
                    ? `${(maxSizeMB / 1024).toFixed(2)}GB` 
                    : `${maxSizeMB}MB`;
                
                toast.error(`File is too large. Maximum size for ${selectedContenetType} is ${maxSizeDisplay}. You are trying to upload ${actualSize}.`);
            } else if (validationResult.errors.some(error => error.includes('Too many files'))) {
                const maxAllowed = selectedContenetType === 'text' ? 1 : 10;
                toast.error(`Too many files. Maximum ${maxAllowed} files allowed. You selected ${files.length}.`);
            } else {
                toast.error('Please check the file requirements and try again.');
            }
            return;
        }

        // Additional validation for video duration (10 minutes max)
        if (selectedContenetType === 'video') {
            for (const file of files) {
                try {
                    const duration = await checkVideoDuration(file);
                    const maxDurationMinutes = 10;
                    const maxDurationSeconds = maxDurationMinutes * 60;
                    
                    if (duration > maxDurationSeconds) {
                        const actualMinutes = Math.floor(duration / 60);
                        const actualSeconds = Math.floor(duration % 60);
                        toast.error(
                            `Video is too long. Maximum duration allowed is ${maxDurationMinutes} minutes. Your video is ${actualMinutes}:${actualSeconds.toString().padStart(2, '0')} minutes long.`
                        );
                        return;
                    }
                } catch (error) {
                    console.error('Error checking video duration:', error);
                    // Continue with upload if duration check fails (don't block upload)
                }
            }
        }

        // If validation passes, hide any previous error sections
        setShowValidationErrors(false);

        // If validation passes, proceed with file selection
        if (files.length === 1) {
            // Single file - maintain backward compatibility
            setSelectedFile(files[0]);
            setContentData((prev: any) => ({
                ...prev,
                file: files[0],
            }));
        } else {
            // Multiple files
            setSelectedFiles(files);
            setContentData((prev: any) => ({
                ...prev,
                files: files,
            }));
        }

        // Clear any previous validation errors since files are valid
        setValidationResults([]);
        setShowValidationErrors(false);
    };

    const handleSelectContentType = (id: string) => {
        setSelectedContentType(id as any);
        setSelectedFile(null);
        setSelectedFiles([]);
        setCapturedFile(null);
        setValidationResults([]);
        setShowValidationErrors(false);
        clearValidationResults();
        setContentData((prev: any) => ({
            ...prev,
            contentType: id,
            file: null,
            files: [],
        }));
    };

    const getFileUrl = () => {
        if (capturedFile) return URL.createObjectURL(capturedFile);
        if (selectedFile) return URL.createObjectURL(selectedFile);
        return null;
    };

    const handleOpenCapture = () => {
        setOpenCaptureType(selectedContenetType);
    }

    if (!open) {
        return null;
    }

    const canProceedToStep2 = titleValue.trim().length > 0;
    const canProceedToStep3 = canProceedToStep2 && selectedContenetType;
    const canUpload = canProceedToStep3 && (selectedFile || selectedFiles.length > 0 || capturedFile || (selectedContenetType === 'text' && textContentValue));

    // Define colors and features for each media type
    const mediaTypeConfig = {
        image: { 
            bg: "from-blue-50 to-blue-100", 
            border: "border-blue-300", 
            icon: "bg-blue-500",
            hover: "hover:border-blue-400 hover:shadow-blue-200",
            features: ["Up to 10 photos at a time", "Take pictures"],
            formats: "JPG, PNG, GIF",
            maxSize: "50MB"
        },
        video: { 
            bg: "from-green-50 to-green-100", 
            border: "border-green-300", 
            icon: "bg-green-500",
            hover: "hover:border-green-400 hover:shadow-green-200",
            features: ["Upload multiple videos", "Record video", "Max 10 min duration"],
            formats: "MP4, MOV",
            maxSize: "500MB"
        },
        audio: { 
            bg: "from-purple-50 to-purple-100", 
            border: "border-purple-300", 
            icon: "bg-purple-500",
            hover: "hover:border-purple-400 hover:shadow-purple-200",
            features: ["Upload multiple audio", "Record voice"],
            formats: "MP3, WAV, M4A",
            maxSize: "50MB"
        },
        text: { 
            bg: "from-amber-50 to-amber-100", 
            border: "border-amber-300", 
            icon: "bg-amber-500",
            hover: "hover:border-amber-400 hover:shadow-amber-200",
            features: ["Write stories", "Format text"],
            formats: "Rich text editor",
            maxSize: "N/A"
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white md:rounded-2xl rounded-xl shadow-2xl max-w-[900px] w-full max-h-[90vh] flex flex-col transform transition duration-300 scale-100 animate-slideUp">
                {/* Enhanced Header */}
                <div className="relative p-6 bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-t-xl md:rounded-t-2xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-lg">
                                <CloudUpload className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Create New Content</h3>
                                <p className="text-white/90 text-sm mt-0.5">Add media to your digital collection</p>
                            </div>
                        </div>
                        <button
                            onClick={handleClose}
                            disabled={isLoading}
                            className={`w-10 h-10 backdrop-blur-sm rounded-lg flex items-center justify-center transition duration-200 group ${
                                isLoading 
                                    ? 'bg-white/10 cursor-not-allowed' 
                                    : 'bg-white/20 hover:bg-white/30'
                            }`}
                        >
                            <X className={`w-5 h-5 text-white transition-transform duration-200 ${
                                isLoading ? 'opacity-50' : 'group-hover:rotate-90'
                            }`} />
                        </button>
                    </div>
                    
                    {/* Enhanced Progress Steps */}
                    <div className="mt-4 flex items-center justify-center gap-3">
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition ${
                                canProceedToStep2 ? 'bg-white text-[#425586]' : 'bg-white/30 text-white'
                            }`}>
                                {canProceedToStep2 ? <CheckCircle className="w-5 h-5" /> : '1'}
                            </div>
                            <span className="text-white font-medium text-sm hidden sm:inline">Title</span>
                        </div>
                        <div className={`w-12 h-0.5 transition ${
                            canProceedToStep2 ? 'bg-white' : 'bg-white/30'
                        }`}></div>
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition ${
                                selectedContenetType ? 'bg-white text-[#425586]' : 'bg-white/30 text-white'
                            }`}>
                                {selectedContenetType ? <CheckCircle className="w-5 h-5" /> : '2'}
                            </div>
                            <span className="text-white font-medium text-sm hidden sm:inline">Type</span>
                        </div>
                        <div className={`w-12 h-0.5 transition ${
                            selectedContenetType ? 'bg-white' : 'bg-white/30'
                        }`}></div>
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition ${
                                (selectedFile || selectedFiles.length > 0 || capturedFile || (selectedContenetType === 'text' && textContentValue)) ? 'bg-white text-[#425586]' : 'bg-white/30 text-white'
                            }`}>
                                {(selectedFile || selectedFiles.length > 0 || capturedFile || (selectedContenetType === 'text' && textContentValue)) ? <CheckCircle className="w-5 h-5" /> : '3'}
                            </div>
                            <span className="text-white font-medium text-sm hidden sm:inline">Upload</span>
                        </div>
                    </div>
                </div>

                {/* Scrollable Content Area */}
                <div className="flex-1 p-6 space-y-6 overflow-x-hidden overflow-y-auto relative">
                    {/* Uploading Overlay */}
                    {isLoading && (
                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
                            <div className="bg-white rounded-xl p-8 shadow-2xl border border-gray-200 max-w-md mx-4">
                                <div className="text-center">
                                    <div className="w-16 h-16 border-4 border-[#425586] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Uploading Media</h3>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Please wait while your {selectedContenetType} is being uploaded...
                                    </p>
                                    <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
                                        <div className="bg-gradient-to-r from-[#425586] to-[#4A90E2] h-full w-full animate-pulse"></div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-3">
                                        Do not close this window or refresh the page
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    {/* Step 1: Basic Information */}
                    <div className="space-y-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <div className={`w-8 h-8 mt-0.5 ${canProceedToStep2 ? 'bg-green-500' : 'bg-[#4A90E2]'} text-white rounded-full flex items-center justify-center text-sm font-bold transition duration-300`}>
                                    {canProceedToStep2 ? <CheckCircle className="w-5 h-5" /> : '1'}
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-1">Step 1: Basic Information</h4>
                                    <p className="text-sm text-gray-600">Give your content a meaningful title</p>
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Title 
                                <span className="text-red-500 ml-1">*</span>
                                <span className="text-gray-400 font-normal ml-2 text-xs">(Required)</span>
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={titleValue}
                                    placeholder="E.g., Family Vacation 2024, My Wedding Day, Grandma's Recipe"
                                    className={`w-full px-4 py-3 bg-white border-2 rounded-lg focus:outline-none transition duration-200 pr-10 ${
                                        titleValue.length > 0 
                                            ? 'border-green-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/20' 
                                            : 'border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20'
                                    }`}
                                    onChange={(e) => {
                                        setTitleValue(e.target.value);
                                        setContentData((prev: any) => ({
                                            ...prev,
                                            title: e.target.value,
                                        }));
                                    }}
                                />
                                {titleValue.length > 0 && (
                                    <CheckCircle className="absolute right-3 top-3.5 w-5 h-5 text-green-500" />
                                )}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                {titleValue.length}/100 characters
                            </p>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Description 
                                <span className="text-gray-400 font-normal ml-2 text-xs">(Optional but helps organize your content)</span>
                            </label>
                            <textarea
                                value={descriptionValue}
                                placeholder="Add context, date, location, or any memories associated with this content..."
                                rows={3}
                                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-200 resize-none"
                                onChange={(e) => {
                                    setDescriptionValue(e.target.value);
                                    setContentData((prev: any) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }));
                                }}
                            />
                            <div className="flex justify-between items-center mt-1">
                                <p className="text-xs text-gray-500">
                                    {descriptionValue.length}/500 characters
                                </p>
                                {descriptionValue.length > 0 && (
                                    <span className="text-xs text-green-600 font-medium">✓ Good description</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Step 2: Select Content Type */}
                    <div className={`transition duration-300 ${!canProceedToStep2 ? 'opacity-50 pointer-events-none' : ''}`}>
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                            <div className="flex items-start gap-3">
                                <div className={`w-8 h-8 mt-0.5 ${selectedContenetType ? 'bg-green-500' : 'bg-purple-500'} text-white rounded-full flex items-center justify-center text-sm font-bold transition duration-300`}>
                                    {selectedContenetType ? <CheckCircle className="w-5 h-5" /> : '2'}
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-1">Step 2: Select Media Type</h4>
                                    <p className="text-sm text-gray-600">Choose from 4 different content types</p>
                                </div>
                            </div>
                        </div>
                        
                        {!canProceedToStep2 && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                                <p className="text-sm text-yellow-800">
                                    Please enter a title first before selecting content type
                                </p>
                            </div>
                        )}
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {tabsValue.map(({ id, label, icon: Icon }) => {
                                const config = mediaTypeConfig[id as keyof typeof mediaTypeConfig];
                                
                                return (
                                    <button
                                        key={id}
                                        onClick={() => handleSelectContentType(id)}
                                        disabled={!canProceedToStep2}
                                        className={`relative flex flex-col p-4 cursor-pointer rounded-xl transition duration-300 group
                                            ${selectedContenetType === id
                                                ? `bg-gradient-to-br ${config.bg} ${config.border} border-2 shadow-lg scale-105`
                                                : `bg-white border-2 border-gray-200 ${config.hover} hover:shadow-lg hover:scale-105`
                                            } ${!canProceedToStep2 ? 'cursor-not-allowed opacity-50' : ''}`}
                                        aria-selected={selectedContenetType === id}
                                        role="option"
                                    >
                                        {selectedContenetType === id && (
                                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                                <CheckCircle className="w-4 h-4 text-white" />
                                            </div>
                                        )}
                                        <div className={`p-3 ${config.icon} rounded-lg mb-3 mx-auto`}>
                                            <Icon className="w-7 h-7 text-white" />
                                        </div>
                                        <span className="text-sm font-bold text-gray-800 mb-1">
                                            {label}
                                        </span>
                                        <span className="text-xs text-gray-500 mb-2">
                                            {config.formats}
                                        </span>
                                        <div className="space-y-1 mt-2 pt-2 border-t border-gray-100">
                                            {config.features.map((feature, idx) => (
                                                <div key={idx} className="flex items-center gap-1 justify-center">
                                                    <CheckCircle className="w-3 h-3 text-gray-400" />
                                                    <span className="text-xs text-gray-600">{feature}</span>
                                                </div>
                                            ))}
                                            <div className="text-xs text-gray-400 pt-1">
                                                Max: {config.maxSize}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Step 3: Upload Content - Enhanced */}
                    {selectedContenetType && (
                        <div className={`transition duration-300 ${!canProceedToStep3 ? 'opacity-50 pointer-events-none' : ''}`}>
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                                <div className="flex items-start gap-3">
                                <div className={`w-8 h-8 mt-0.5 ${(selectedFile || selectedFiles.length > 0 || capturedFile || (selectedContenetType === 'text' && textContentValue)) ? 'bg-green-500' : 'bg-green-600'} text-white rounded-full flex items-center justify-center text-sm font-bold transition duration-300`}>
                                    {(selectedFile || selectedFiles.length > 0 || capturedFile || (selectedContenetType === 'text' && textContentValue)) ? <CheckCircle className="w-5 h-5" /> : '3'}
                                </div>
                                    <div className="flex-1">
                                        <h4 className="text-lg font-semibold text-gray-800 mb-1">
                                            Step 3: Add Your {selectedContenetType.charAt(0).toUpperCase() + selectedContenetType.slice(1)}
                                        </h4>
                                        <p className="text-sm text-gray-600">Choose how you want to add your content</p>
                                    </div>
                                </div>
                            </div>

                            {/* Upload Options */}
                            {selectedContenetType !== "text" && !selectedFile && selectedFiles.length === 0 && !capturedFile && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Upload from Device */}
                                    <div
                                        onClick={() => fileInputRef?.current?.click()}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-[#425586] hover:bg-gray-50 transition duration-200 cursor-pointer group"
                                    >
                                        <div className="text-center">
                                            <div className="p-3 bg-[#425586]/10 rounded-lg mx-auto w-fit mb-3 group-hover:bg-[#425586]/20 transition">
                                                <Upload className="w-8 h-8 text-[#425586]" />
                                            </div>
                                            <h5 className="font-semibold text-gray-800 mb-1">Upload from Device</h5>
                                            <p className="text-xs text-gray-500">Drag & drop or click to browse (multiple files supported)</p>
                                            <p className="text-xs text-gray-400 mt-2">
                                                Supported: {mediaTypeConfig[selectedContenetType as keyof typeof mediaTypeConfig].formats}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Capture Directly */}
                                    <div
                                        onClick={handleOpenCapture}
                                        className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-[#4A90E2] hover:bg-gray-50 transition duration-200 cursor-pointer group"
                                    >
                                        <div className="text-center">
                                            <div className="p-3 bg-[#4A90E2]/10 rounded-lg mx-auto w-fit mb-3 group-hover:bg-[#4A90E2]/20 transition">
                                                <Camera className="w-8 h-8 text-[#4A90E2]" />
                                            </div>
                                            <h5 className="font-semibold text-gray-800 mb-1">
                                                {selectedContenetType === 'image' ? 'Take Photo' : 
                                                 selectedContenetType === 'video' ? 'Record Video' : 
                                                 'Record Audio'}
                                            </h5>
                                            <p className="text-xs text-gray-500">Use your device camera/microphone</p>
                                            <p className="text-xs text-gray-400 mt-2">
                                                Direct capture from device
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Text Content Editor */}
                            {selectedContenetType === "text" && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Write Your Content
                                    </label>
                                    <textarea
                                        value={textContentValue}
                                        placeholder="Start writing your story, memory, or note..."
                                        rows={8}
                                        className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-200 resize-none"
                                        onChange={(e) => {
                                            setTextContentValue(e.target.value);
                                            setContentData((prev: any) => ({
                                                ...prev,
                                                textContent: e.target.value,
                                            }));
                                        }}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        {textContentValue.length} characters
                                    </p>
                                </div>
                            )}

                            {/* File Preview */}
                            {(selectedFile || selectedFiles.length > 0 || capturedFile) && selectedContenetType !== "text" && (
                                <div className="mt-4 relative">
                                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h5 className="font-semibold text-gray-800">Preview</h5>
                                                <p className="text-xs text-gray-500">
                                                    {selectedFiles.length > 0 
                                                        ? `${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''} selected`
                                                        : selectedFile 
                                                            ? selectedFile.name 
                                                            : 'Captured content'
                                                    }
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setSelectedFile(null);
                                                    setSelectedFiles([]);
                                                    setCapturedFile(null);
                                                    setContentData((prev: any) => ({
                                                        ...prev,
                                                        file: null,
                                                        files: [],
                                                    }));
                                                }}
                                                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                        
                                        {/* Show preview for single file or captured file */}
                                        {selectedFile && !selectedFiles.length && (
                                            <>
                                                {selectedContenetType === "image" && getFileUrl() && (
                                                    <img
                                                        src={getFileUrl()!}
                                                        alt="Preview"
                                                        className="w-full max-h-64 object-contain rounded-lg"
                                                    />
                                                )}
                                                
                                                {selectedContenetType === "video" && getFileUrl() && (
                                                    <video
                                                        src={getFileUrl()!}
                                                        controls
                                                        className="w-full max-h-64 rounded-lg"
                                                    />
                                                )}
                                                
                                                {selectedContenetType === "audio" && getFileUrl() && (
                                                    <audio
                                                        src={getFileUrl()!}
                                                        controls
                                                        className="w-full"
                                                    />
                                                )}
                                            </>
                                        )}

                                        {/* Show preview for captured file */}
                                        {capturedFile && !selectedFile && selectedFiles.length === 0 && (
                                            <>
                                                {selectedContenetType === "image" && getFileUrl() && (
                                                    <img
                                                        src={getFileUrl()!}
                                                        alt="Preview"
                                                        className="w-full max-h-64 object-contain rounded-lg"
                                                    />
                                                )}
                                                
                                                {selectedContenetType === "video" && getFileUrl() && (
                                                    <video
                                                        src={getFileUrl()!}
                                                        controls
                                                        className="w-full max-h-64 rounded-lg"
                                                    />
                                                )}
                                                
                                                {selectedContenetType === "audio" && getFileUrl() && (
                                                    <audio
                                                        src={getFileUrl()!}
                                                        controls
                                                        className="w-full"
                                                    />
                                                )}
                                            </>
                                        )}

                                        {/* Show file list for multiple files */}
                                        {selectedFiles.length > 0 && (
                                            <div className="space-y-2">
                                                <div className="text-sm font-medium text-gray-700 mb-2">
                                                    Selected Files:
                                                </div>
                                                <div className="max-h-48 overflow-y-auto space-y-2">
                                                    {selectedFiles.map((file, index) => (
                                                        <div key={index} className="flex items-center gap-3 p-2 bg-white rounded-lg border border-gray-200">
                                                            <div className="flex-shrink-0">
                                                                {selectedContenetType === "image" && (
                                                                    <ImageIcon className="w-5 h-5 text-blue-500" />
                                                                )}
                                                                {selectedContenetType === "video" && (
                                                                    <Video className="w-5 h-5 text-green-500" />
                                                                )}
                                                                {selectedContenetType === "audio" && (
                                                                    <Mic className="w-5 h-5 text-purple-500" />
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                                    {file.name}
                                                                </p>
                                                                <p className="text-xs text-gray-500">
                                                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* File Validation Errors - Only show if there are actual errors */}
                            {showValidationErrors && validationResults.length > 0 && validationResults.some(result => !result.isValid) && (
                                <div className="hidden mt-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <AlertTriangle className="w-5 h-5 text-red-600" />
                                        <h4 className="text-sm font-semibold text-red-800">
                                            📁 File Upload Issues
                                        </h4>
                                        <button
                                            onClick={() => setShowValidationErrors(false)}
                                            className="ml-auto text-red-400 hover:text-red-600 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {validationResults
                                            .filter(result => !result.isValid)
                                            .map((result, index) => (
                                                <FileErrorDisplay
                                                    key={index}
                                                    validationResult={result}
                                                    onDismiss={() => {
                                                        setValidationResults(prev => prev.filter((_, i) => i !== index));
                                                    }}
                                                />
                                            ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple={selectedContenetType !== 'text'}
                        accept={selectedContenetType === 'image' ? ALLOWED_FILE_TYPES.image.join(',') : 
                                selectedContenetType === 'video' ? ALLOWED_FILE_TYPES.video.join(',') : 
                                selectedContenetType === 'audio' ? ALLOWED_FILE_TYPES.audio.join(',') : '*'}
                        onChange={handleFileChange}
                        className="hidden"
                    />
                </div>

                {/* Enhanced Footer */}
                <div className="p-6 bg-gray-50 border-t border-gray-200 rounded-b-xl md:rounded-b-2xl">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                            {canUpload ? (
                                <span className="flex items-center gap-2 text-green-600 font-medium">
                                    <CheckCircle className="w-4 h-4" />
                                    Ready to upload
                                </span>
                            ) : (
                                <span>Complete all steps to continue</span>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleClose}
                                disabled={isLoading}
                                className={`px-4 py-2 border rounded-lg font-medium transition duration-200 ${
                                    isLoading
                                        ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                        : 'border-gray-300 text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddMedia}
                                disabled={!canUpload || isLoading}
                                className={`px-6 py-2 rounded-lg font-medium transition duration-200 flex items-center gap-2 ${
                                    canUpload && !isLoading
                                        ? 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white hover:shadow-lg'
                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                            >
                                {isLoading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Uploading...
                                    </>
                                ) : selectedFiles.length > 0 ? (
                                    `Add ${selectedFiles.length} Files to Gallery`
                                ) : (
                                    'Add to Gallery'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enhanced Media Capture Dialog */}
            <MediaCaptureDialog
                open={!!openCaptureType && openCaptureType !== ''}
                type={openCaptureType as 'image' | 'video' | 'audio' | ''}
                onClose={() => setOpenCaptureType('')}
                setCapturedFile={(file) => {
                    setCapturedFile(file);
                    setContentData((prev: any) => ({
                        ...prev,
                        file: file,
                    }));
                    setOpenCaptureType('');
                }}
                setContentData={setContentData}
            />
        </div>
    );
};

export default SelectContentDialogEnhanced;