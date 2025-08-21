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
    Sparkles,
    ArrowRight,
} from "lucide-react";
import { ALLOWED_FILE_TYPES, tabsValue } from "@/app/services/constant";
import CameraPhoto from "../shared/CameraPhoto";
import CameraVideo from "../shared/CameraVideo";
import AudioCapture from "../shared/AudioRecorder";

interface SelectContentDialogProps {
    open: boolean; // This prop is crucial for controlling visibility
    handleClose: () => void;
    selectedContenetType: string;
    setSelectedContentType: (
        type: "image" | "video" | "text" | "audio" | ""
    ) => void;
    selectedFile: File | null;
    setSelectedFile: (file: File | null) => void;
    setContentData: (data: any) => void;
    handleAddMedia: () => void;
    isLoading?: boolean;
    fileInputRef?: React.RefObject<HTMLInputElement>;
    capturedFile: File | Blob | null;
    setCapturedFile: any;
}

const SelectContentDialog = ({
    open, // Destructure the 'open' prop
    handleClose,
    selectedContenetType,
    setSelectedContentType,
    selectedFile,
    setSelectedFile,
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

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) {
            setSelectedFile(file);
            setContentData((prev: any) => ({
                ...prev,
                file,
            }));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setCapturedFile(null); // Clear captured file when a new file is uploaded
            setContentData((prev: any) => ({
                ...prev,
                file,
            }));
        }
    };

    const handleSelectContentType = (id: string) => {
        setSelectedContentType(id as any);
        setSelectedFile(null);
        setCapturedFile(null);
        setContentData((prev: any) => ({
            ...prev,
            contentType: id,
            file: null,
        }));
    };

    // Helper to get the file URL safely
    const getFileUrl = () => {
        if (capturedFile) return URL.createObjectURL(capturedFile);;
        if (selectedFile) return URL.createObjectURL(selectedFile);
        return null;
    };

    const handleOpenCapture = () => {
        // This is fine, but consider if `isMobileDevice` really adds value here
        // as you set `openCaptureType` regardless.
        setOpenCaptureType(selectedContenetType);
    }

    // console.log("isMobile", isMobileDevice()); // Keep for debugging if needed

    // --- CRUCIAL CHANGE HERE ---
    if (!open) {
        return null; // Don't render anything if the dialog is not open
    }
    // --- END CRUCIAL CHANGE ---

    // Check if we can proceed to next steps
    const canProceedToStep2 = titleValue.trim().length > 0;
    const canProceedToStep3 = canProceedToStep2 && selectedContenetType;
    const canUpload = canProceedToStep3 && (selectedFile || capturedFile || (selectedContenetType === 'text' && textContentValue));

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white md:rounded-3xl rounded-2xl shadow-2xl max-w-[820px] w-full transform transition-all duration-300 scale-100 animate-slideUp">
                <div className="relative p-8 bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-t-2xl md:rounded-t-3xl overflow-hidden">
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                    </div>
                    
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                                <Sparkles className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h3 className="text-3xl font-bold text-white">Create New Content</h3>
                                <p className="text-white/90 text-base mt-1">Follow the steps to add your media</p>
                            </div>
                        </div>
                        <button
                            onClick={handleClose}
                            className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-200 group"
                        >
                            <X className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-200" />
                        </button>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mt-6 bg-white/20 rounded-full h-2 overflow-hidden">
                        <div 
                            className="h-full bg-white transition-all duration-500 ease-out rounded-full"
                            style={{ width: `${((selectedContenetType ? 2 : 1) + (selectedFile || capturedFile ? 1 : 0)) * 33.33}%` }}
                        ></div>
                    </div>
                </div>
                <div className="p-8 space-y-6 max-h-[calc(100vh-320px)] overflow-x-hidden overflow-y-auto w-full">
                    {/* Step 1: Basic Information */}
                    <div className="space-y-5">
                        <div className="flex items-center gap-3 mb-5">
                            <div className={`w-10 h-10 ${canProceedToStep2 ? 'bg-green-500' : 'bg-[#425586]'} text-white rounded-full flex items-center justify-center font-bold transition-all duration-300`}>
                                {canProceedToStep2 ? <CheckCircle className="w-6 h-6" /> : '1'}
                            </div>
                            <div>
                                <h4 className="text-xl font-bold text-gray-800">Basic Information</h4>
                                <p className="text-sm text-gray-500">Tell us about your content</p>
                            </div>
                        </div>
                        
                        <div className="relative">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Title <span className="text-red-500">*</span>
                                {titleValue.length > 0 && (
                                    <span className="ml-2 text-xs text-green-600 font-normal">
                                        ✓ Looking good!
                                    </span>
                                )}
                            </label>
                            <input
                                type="text"
                                value={titleValue}
                                placeholder="e.g., 'Family Vacation 2024' or 'My Favorite Recipe'"
                                className={`w-full px-5 py-3.5 bg-gray-50 border-2 rounded-xl focus:outline-none transition-all duration-200 ${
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
                                <CheckCircle className="absolute right-4 top-10 w-5 h-5 text-green-500" />
                            )}
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Description 
                                <span className="text-gray-400 font-normal ml-1">(Optional but recommended)</span>
                            </label>
                            <textarea
                                value={descriptionValue}
                                placeholder="Share the story behind this content. What makes it special?"
                                rows={3}
                                className="w-full px-5 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition-all duration-200 resize-none"
                                onChange={(e) => {
                                    setDescriptionValue(e.target.value);
                                    setContentData((prev: any) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }));
                                }}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                {descriptionValue.length}/500 characters
                            </p>
                        </div>
                    </div>

                    {/* Step 2: Select Content Type */}
                    <div className={`transition-all duration-300 ${!canProceedToStep2 ? 'opacity-50 pointer-events-none' : ''}`}>
                        <div className="flex items-center gap-3 mb-5">
                            <div className={`w-8 h-8 ${selectedContenetType ? 'bg-green-500' : 'bg-gray-400'} text-white rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300`}>
                                {selectedContenetType ? <CheckCircle className="w-5 h-5" /> : '2'}
                            </div>
                            <div>
                                <h4 className="text-lg font-semibold text-gray-800">Step 2: Choose Media Type</h4>
                                <p className="text-sm text-gray-500">Select from Images, Videos, Audio, or Text</p>
                            </div>
                        </div>
                        
                        {!canProceedToStep2 && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4 flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                                <p className="text-sm text-yellow-800">
                                    Please enter a title first before selecting content type
                                </p>
                            </div>
                        )}
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {tabsValue.map(({ id, label, icon: Icon }) => {
                                const descriptions = {
                                    image: "Photos & Pictures",
                                    video: "Video Recordings",
                                    audio: "Voice & Sounds",
                                    text: "Written Content"
                                };
                                return (
                                    <button
                                        key={id}
                                        onClick={() => handleSelectContentType(id)}
                                        disabled={!canProceedToStep2}
                                        className={`relative flex flex-col items-center md:px-6 md:py-6 p-4 cursor-pointer rounded-2xl transition-all duration-300 group
                                            ${selectedContenetType === id
                                                ? "bg-gradient-to-br from-[#425586] to-[#4A90E2] text-white shadow-xl scale-105 border-2 border-transparent"
                                                : "bg-white border-2 border-gray-200 hover:border-[#425586] hover:shadow-lg hover:scale-105"
                                            } ${!canProceedToStep2 ? 'cursor-not-allowed' : ''}`}
                                        aria-selected={selectedContenetType === id}
                                        role="option"
                                    >
                                        {selectedContenetType === id && (
                                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                                <CheckCircle className="w-4 h-4 text-white" />
                                            </div>
                                        )}
                                        <Icon
                                            className={`w-10 h-10 mb-2 transition-all duration-200 ${
                                                selectedContenetType === id 
                                                    ? "text-white" 
                                                    : "text-gray-500 group-hover:text-[#425586]"
                                            }`}
                                        />
                                        <span className={`text-sm font-bold ${
                                            selectedContenetType === id ? "text-white" : "text-gray-800"
                                        }`}>
                                            {label}
                                        </span>
                                        <span className={`text-xs mt-1 ${
                                            selectedContenetType === id ? "text-white/80" : "text-gray-500"
                                        }`}>
                                            {descriptions[id as keyof typeof descriptions]}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Step 3: Upload Content */}
                    {selectedContenetType && (
                        <div className={`transition-all duration-300 ${!canProceedToStep3 ? 'opacity-50 pointer-events-none' : ''}`}>
                            <div className="flex items-center gap-3 mb-5">
                                <div className={`w-10 h-10 ${(selectedFile || capturedFile) ? 'bg-green-500' : 'bg-[#425586]'} text-white rounded-full flex items-center justify-center font-bold transition-all duration-300`}>
                                    {(selectedFile || capturedFile) ? <CheckCircle className="w-6 h-6" /> : '3'}
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-gray-800">
                                        Add Your {selectedContenetType.charAt(0).toUpperCase() + selectedContenetType.slice(1)}
                                    </h4>
                                    <p className="text-sm text-gray-500">Upload from device or capture directly</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* File Viewer */}
                    {(selectedFile || capturedFile) && selectedContenetType !== "text" && (
                        <div className="relative z-0 animate-fadeIn">
                            <button
                                onClick={() => {
                                    setSelectedFile(null);
                                    setCapturedFile(null);
                                    setContentData((prev: any) => ({
                                        ...prev,
                                        file: null,
                                    }));
                                }}
                                className="absolute flex items-center gap-2 z-40 right-4 top-4 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-full text-white text-sm font-medium transition-all duration-200 shadow-lg"
                            >
                                <X className="w-4 h-4" />
                                Remove
                            </button>
                            {selectedContenetType === "image" && getFileUrl() && (
                                <div className="flex flex-col gap-2 mt-4">
                                    <img
                                        src={getFileUrl()!}
                                        alt="Preview"
                                        className="w-full h-64 object-cover md:rounded-2xl rounded-[12px] shadow-xl"
                                    />
                                </div>
                            )}
                            {selectedContenetType === "video" && getFileUrl() && (
                                <div className="flex flex-col gap-2 mt-4">
                                    <video
                                        src={getFileUrl()!}
                                        controls
                                        autoPlay
                                        className="w-full h-64 object-fit md:rounded-2xl rounded-[12px] shadow-xl"
                                    />
                                </div>
                            )}
                            {selectedContenetType === "audio" && getFileUrl() && (
                                <div className="flex flex-col gap-2 mt-4">
                                    <audio src={getFileUrl()!} controls className="w-full" />
                                </div>
                            )}
                        </div>
                    )}

                    {/* Upload Box */}
                    {(!selectedFile && !capturedFile) &&
                        (selectedContenetType === "image" ||
                            selectedContenetType === "video" ||
                            selectedContenetType === "audio") && (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 w-full gap-4">
                                    <div
                                        className="border-2 w-full border-dashed border-[#425586]/30 rounded-xl p-8 text-center hover:border-[#425586] hover:bg-[#425586]/5 transition-all duration-200 min-h-[200px] cursor-pointer group"
                                        onClick={() => fileInputRef?.current?.click()}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            accept={
                                                selectedContenetType === "image"
                                                    ? ALLOWED_FILE_TYPES.image.join(", ")
                                                    : selectedContenetType === "video"
                                                        ? ALLOWED_FILE_TYPES.video.join(", ")
                                                        : ALLOWED_FILE_TYPES.audio.join(", ")
                                            }
                                            className="hidden"
                                        />
                                        <Upload className="w-12 h-12 text-[#425586] mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                                        <p className="text-gray-600 mb-2 font-medium">Drag and drop your file here</p>
                                        <p className="text-gray-500 mb-3">or</p>
                                        <button className="px-5 py-2.5 bg-[#425586] text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all duration-200">
                                            Browse Files
                                        </button>
                                        <p className="text-xs text-gray-500 mt-4">
                                            Supported formats:{" "}
                                            {selectedContenetType === "image"
                                                ? ALLOWED_FILE_TYPES.image
                                                    .map((type) => type.split("/")[1].toUpperCase())
                                                    .join(", ")
                                                : selectedContenetType === "video"
                                                    ? ALLOWED_FILE_TYPES.video
                                                        .map((type) => type.split("/")[1].toUpperCase())
                                                        .join(", ")
                                                    : ALLOWED_FILE_TYPES.audio
                                                        .map((type) => type.split("/")[1].toUpperCase())
                                                        .join(", ")}
                                        </p>
                                    </div>
                                    <div
                                        className="w-full border-2 border-dashed border-[#425586]/30 flex flex-col justify-center items-center rounded-xl cursor-pointer min-h-[200px] px-4 hover:border-[#425586] hover:bg-[#425586]/5 transition-all duration-200 group"
                                        onClick={() => handleOpenCapture()}
                                    >
                                        {selectedContenetType === "image" ? (
                                            <>
                                                <Camera className="w-12 h-12 text-[#425586] mb-3 group-hover:scale-110 transition-transform duration-200" />
                                                <p className="text-gray-700 text-center font-medium">Take Photo</p>
                                                <p className="text-gray-500 text-xs mt-1">Use your camera</p>
                                            </>
                                        ) : selectedContenetType === "video" ? (
                                            <>
                                                <Video className="w-12 h-12 text-[#425586] mb-3 group-hover:scale-110 transition-transform duration-200" />
                                                <p className="text-gray-700 text-center font-medium">Record Video</p>
                                                <p className="text-gray-500 text-xs mt-1">Use your camera</p>
                                            </>
                                        ) : selectedContenetType === "audio" ? (
                                            <>
                                                <Mic className="w-12 h-12 text-[#425586] mb-3 group-hover:scale-110 transition-transform duration-200" />
                                                <p className="text-gray-700 text-center font-medium">Record Audio</p>
                                                <p className="text-gray-500 text-xs mt-1">Use your microphone</p>
                                            </>
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        )}

                    {selectedContenetType === "text" && (
                        <div>
                            <textarea
                                id="text"
                                value={textContentValue}
                                placeholder="Type or paste your text content here..."
                                rows={6}
                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition-all duration-200 resize-none"
                                onChange={(e) => {
                                    setTextContentValue(e.target.value);
                                    setContentData((prev: any) => ({
                                        ...prev,
                                        textContent: e.target.value,
                                    }));
                                }}
                            />
                        </div>
                    )}
                </div>
                <div className="p-6 border-t-2 border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100 rounded-b-2xl md:rounded-b-3xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${canProceedToStep2 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                <span className="text-xs text-gray-600">Title</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${selectedContenetType ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                <span className="text-xs text-gray-600">Type</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${(selectedFile || capturedFile) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                <span className="text-xs text-gray-600">Content</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleClose}
                                className="px-6 py-3 text-gray-700 bg-white border-2 border-gray-300 rounded-xl font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddMedia}
                                className={`px-8 py-3 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 ${
                                    canUpload
                                        ? 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white hover:[box-shadow:-2px_-2px_0_#000,0px_2px_0_#000,2px_0px_0_#000,-2px_6px_0_#000,0px_8px_0_#000] hover:scale-105 cursor-pointer'
                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                                disabled={isLoading || !canUpload}
                            >
                                {isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        {canUpload ? (
                                            <>
                                                <Upload className="w-5 h-5" />
                                                Upload Media
                                            </>
                                        ) : (
                                            <>
                                                <AlertCircle className="w-5 h-5" />
                                                Complete All Steps
                                            </>
                                        )}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            {/* The inner capture dialog is still conditionally rendered based on openCaptureType */}
            {openCaptureType !== "" && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="relative min-w-[60%] bg-white h-] rounded-2xl p-4 overflow-hidden">
                        <div
                            className="absolute top-3 right-3 cursor-pointer w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors z-10"
                            onClick={() => setOpenCaptureType("")}
                        >
                            <X />
                        </div>
                        {openCaptureType === "image" ? (
                            <CameraPhoto
                                setOpenCaptureType={setOpenCaptureType}
                                setCapturedFile={(file: File | Blob | null) => {
                                    setCapturedFile(file);
                                    if (file) {
                                        setSelectedFile(file instanceof File ? file : null);
                                        setContentData((prev: any) => ({
                                            ...prev,
                                            file,
                                        }));
                                    }
                                }}
                            />
                        ) : openCaptureType === "video" ? (
                            <CameraVideo
                                setOpenCaptureType={setOpenCaptureType}
                                setCapturedFile={(file: File | Blob | null) => {
                                    setCapturedFile(file);
                                    if (file) {
                                        setSelectedFile(file instanceof File ? file : null);
                                        setContentData((prev: any) => ({
                                            ...prev,
                                            file,
                                        }));
                                    }
                                }}
                            />
                        ) : openCaptureType === "audio" ? (
                            <AudioCapture
                                setOpenCaptureType={setOpenCaptureType}
                                setCapturedFile={(file: File | Blob | null) => {
                                    setCapturedFile(file);
                                    if (file) {
                                        setSelectedFile(file instanceof File ? file : null);
                                        setContentData((prev: any) => ({
                                            ...prev,
                                            file,
                                        }));
                                    }
                                }}
                            />
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SelectContentDialog;