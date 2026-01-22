"use client";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import appServiceInstance from "@/app/services/AppServices";
import { ContentDataType, MediaItem } from "../types/media.types";
import { contentDataSchema } from "../services/constant";
import { useAppSelector } from "../store/hooks";
import { getUserPlan, getRole } from "../store/reducers/life.selector";

interface LoadingState {
  uploadLoading: boolean;
  fetchLoading: boolean;
  deleteLoading: boolean;
}

interface MediaStats {
  totalFiles: number;
  totalSize: number;
  byFileType: { _id: string; count: number; totalSize: number }[];
}

// Plan-based file size limits (in MB) - Updated with new limits
const PLAN_LIMITS = {
  Free: {
    maxFileSize: 10, // 10MB for images and text
    maxVideoSize: 500, // 500MB for videos
    maxAudioSize: 50, // 50MB for audio
    maxTotalStorage: 10000, // 100MB
    maxTotalUploadSize: 2 * 1024, // 2GB for multiple uploads
  },
  Basic: {
    maxFileSize: 10, // 10MB for images and text
    maxVideoSize: 500, // 500MB for videos
    maxAudioSize: 50, // 50MB for audio
    maxTotalStorage: 250, // 250MB
    maxTotalUploadSize: 2 * 1024, // 2GB for multiple uploads
  },
  "Tier One": {
    maxFileSize: 10, // 10MB for images and text
    maxVideoSize: 500, // 500MB for videos
    maxAudioSize: 50, // 50MB for audio
    maxTotalStorage: 500, // 500MB
    maxTotalUploadSize: 2 * 1024, // 2GB for multiple uploads
  },
  "Tier Two": {
    maxFileSize: 10, // 10MB for images and text
    maxVideoSize: 500, // 500MB for videos
    maxAudioSize: 50, // 50MB for audio
    maxTotalStorage: 1000, // 1GB
    maxTotalUploadSize: 2 * 1024, // 2GB for multiple uploads
  },
  "Tier Three": {
    maxFileSize: 10, // 10MB for images and text
    maxVideoSize: 500, // 500MB for videos
    maxAudioSize: 50, // 50MB for audio
    maxTotalStorage: 2000, // 2GB
    maxTotalUploadSize: 2 * 1024, // 2GB for multiple uploads
  },
  "Tier Four": {
    maxFileSize: 10, // 10MB for images and text
    maxVideoSize: 500, // 500MB for videos
    maxAudioSize: 50, // 50MB for audio
    maxTotalStorage: 5000, // 5GB
    maxTotalUploadSize: 2 * 1024, // 2GB for multiple uploads
  },
};

export const useMediaManagement = () => {
  const userPlan = useAppSelector(getUserPlan)?.name || "Free";
  const userRole = useAppSelector(getRole);
  const planLimits =
    PLAN_LIMITS[userPlan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.Free;

  const [activeTab, setActiveTab] = useState<
    "image" | "video" | "text" | "audio" | ""
  >("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [capturedFile, setCapturedFile] = useState(null);
  const [page, setPage] = useState<number>(1);
  const limit = 8; // Set to 8 items per page to better fill the grid (4 columns x 2 rows on xl screens)
  // Use a high limit when fetching all items for client-side pagination
  const fetchLimit = 1000; // Fetch all items for client-side filtering and pagination

  const [allLoading, setAllLoading] = useState<LoadingState>({
    uploadLoading: false,
    fetchLoading: false,
    deleteLoading: false,
  });

  const [selectedContentType, setSelectedContentType] = useState<
    "image" | "video" | "text" | "audio" | ""
  >("image");

  const [allMedia, setAllMedia] = useState<MediaItem[]>([]);
  const [filteredMedia, setFilteredMedia] = useState<MediaItem[]>([]); // only what’s shown

  const [contentData, setContentData] = useState<ContentDataType>({
    title: "",
    description: "",
    file: null,
    files: [],
    contentType: "image",
    textContent: "",
  });

  const [mediaStats, setMediaStats] = useState<MediaStats>({
    totalFiles: 0,
    totalSize: 0,
    byFileType: [],
  });

  // Helper function to convert bytes to MB
  const bytesToMB = (bytes: number) => bytes / (1024 * 1024);

  // Helper function to format file size
  const formatFileSize = (bytes: number) => {
    const mb = bytesToMB(bytes);
    return mb < 1 ? `${(bytes / 1024).toFixed(1)} KB` : `${mb.toFixed(1)} MB`;
  };

  // Check if file size is within plan limits (only for legacy_creator)
  const validateFileSize = (file: File, contentType?: string) => {
    // Skip validation for non-legacy_creator roles
    if (userRole !== "legacy_creator") {
      return true;
    }

    const fileSizeMB = bytesToMB(file.size);
    let maxSizeMB = planLimits.maxFileSize; // Default for images and text

    // Determine size limit based on content type
    if (contentType === 'video') {
      maxSizeMB = planLimits.maxVideoSize;
    } else if (contentType === 'audio') {
      maxSizeMB = planLimits.maxAudioSize;
    }

    if (fileSizeMB > maxSizeMB) {
      // Format max size for display
      const maxSizeDisplay = maxSizeMB >= 1000 
        ? `${(maxSizeMB / 1024).toFixed(2)}GB` 
        : `${maxSizeMB}MB`;
      
      toast.error(
        `File is too large. Maximum size limit to upload ${contentType || 'this file type'} is ${maxSizeDisplay} and you are trying to upload ${formatFileSize(file.size)}`
      );
      return false;
    }

    return true;
  };

  // Check total storage usage (only for legacy_creator)
  const validateTotalStorage = (newFileSize: number) => {
    // Skip validation for non-legacy_creator roles
    if (userRole !== "legacy_creator") {
      return true;
    }

    const currentStorageMB = allMedia.reduce(
      (total, media) => total + bytesToMB(media.fileSize || 0),
      0
    );
    const newFileSizeMB = bytesToMB(newFileSize);
    const totalAfterUpload = currentStorageMB + newFileSizeMB;

    // if (totalAfterUpload > planLimits.maxTotalStorage) {
    //   toast.error(
    //     `Adding this file would exceed your storage limit of ${
    //       planLimits.maxTotalStorage
    //     }MB. Current usage: ${currentStorageMB.toFixed(
    //       1
    //     )}MB. Please upgrade your plan or delete some files.`
    //   );
    //   return false;
    // }

    return true;
  };

  // Check total upload size for multiple files (2GB limit)
  const validateTotalUploadSize = (files: File[]) => {
    const totalSizeMB = files.reduce((sum, file) => sum + bytesToMB(file.size), 0);
    
    if (totalSizeMB > planLimits.maxTotalUploadSize) {
      toast.error(
        `Total file size (${totalSizeMB.toFixed(1)}MB) exceeds the 2GB limit for multiple uploads. Please reduce the number or size of files.`
      );
      return false;
    }

    return true;
  };

  // Helper function to check video duration
  const checkVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        resolve(video.duration);
      };
      
      video.onerror = () => {
        reject(new Error('Failed to load video metadata'));
      };
      
      video.src = URL.createObjectURL(file);
    });
  };

  const getAllMedia = async (dates?: { startDate?: string; endDate?: string; searchTerm?: string }) => {
    setAllLoading((prev) => ({ ...prev, fetchLoading: true }));
    try {
      // Fetch all items (or a large number) for client-side filtering and pagination
      // This ensures we have all items available when filtering by tab
      const params: any = {
        page: 1, // Always fetch from page 1
        limit: fetchLimit, // Fetch all items at once
        startDate: dates?.startDate || null,
        endDate: dates?.endDate || null,
        search: dates?.searchTerm || null
      };
      
      // Only add fileType if activeTab is not empty
      // if (activeTab) {
      //   params.fileType = activeTab;
      // }
      
      const response = await appServiceInstance.getAllMedia(params);
      if (response?.status === 200) {
        const files = response?.data?.data?.files || []
        setAllMedia(files);
        console.log(`Media is:`, files);

        // apply tab + filters client-side
        let data = [...files];
        if (activeTab) {
          data = data.filter(m => m.fileType === activeTab);
        }
        if (dates?.searchTerm) {
          data = data.filter(m => m.title?.toLowerCase().includes(dates.searchTerm.toLowerCase()));
        }
        if (dates?.startDate) {
          data = data.filter(m => new Date(m.createdAt) >= new Date(dates.startDate!));
        }
        if (dates?.endDate) {
          data = data.filter(m => new Date(m.createdAt) <= new Date(dates.endDate!));
        }

        setFilteredMedia(data);
        getMediaStats();
      } else if (response?.status !== 401 && response?.status !== 403) {
        // Only show error if it's not an authentication issue
        // (401/403 are handled by the interceptor which redirects to login)
        toast.error(response?.data?.message || "Failed to fetch media");
      }
    } catch (error: any) {
      // Don't show error for authentication issues
      if (error?.response?.status !== 401 && error?.response?.status !== 403) {
        toast.error(error?.message || "Failed to fetch media");
      }
    } finally {
      setAllLoading((prev) => ({ ...prev, fetchLoading: false }));
    }
  };

  const getMediaStats = async () => {
    try {
      const response = await appServiceInstance.getMediaStats();
      if (response?.status === 200) {
        console.log(`Response stats:`, response);
        
        setMediaStats(response?.data?.data || { totalFiles: 0, totalSize: 0, byFileType: [] });
      } else if (response?.status !== 401 && response?.status !== 403) {
        toast.error(response?.data?.message || "Failed to fetch media stats");
      }
    } catch (error: any) {
      if (error?.response?.status !== 401 && error?.response?.status !== 403) {
        toast.error(error?.message || "Failed to fetch media stats");
      }
    }
  };

  const handleAddMedia = async (): Promise<boolean> => {
    // Determine files to upload first
    const filesToUpload = capturedFile 
      ? [capturedFile] 
      : contentData.files?.length > 0 
        ? contentData.files 
        : contentData.file 
          ? [contentData.file] 
          : [];
    
    // Update contentData with the actual files to upload
    const updatedContentData = {
      ...contentData,
      file: filesToUpload[0] || null,
      files: filesToUpload,
      contentType: selectedContentType
    };
    
    // Log for debugging
    console.log("Media upload debug:", {
      selectedContentType,
      hasFile: !!filesToUpload[0],
      hasFiles: filesToUpload.length > 0,
      filesCount: filesToUpload.length,
      hasTextContent: !!contentData.textContent,
      title: contentData.title,
      description: contentData.description
    });
    
    // Validate form data first (before setting loading state)
    try {
      contentDataSchema.parse(updatedContentData);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          const path = err.path[0];
          if (path) {
            newErrors[path] = err.message;
          }
        });
        console.log("Validation errors:", newErrors);
        toast.error("Please check the form for errors");
        return false;
      }
    }

    // Additional validation for text content
    if (selectedContentType === "text") {
      if (!contentData.textContent || contentData.textContent.trim() === "") {
        toast.error("Please enter some text content");
        return false;
      }
      // For text content, we don't need any files - skip all file validations
      console.log("Text content validation passed, skipping file validations");
      console.log("Text content:", contentData.textContent);
    }

    // Validate file size and storage limits for non-text content (only for legacy_creator)
    if (selectedContentType !== "text" && filesToUpload.length > 0) {
      // Validate total upload size for multiple files (2GB limit)
      if (!validateTotalUploadSize(filesToUpload as File[])) {
        return false;
      }

      for (const file of filesToUpload) {
        if (!validateFileSize(file as File, selectedContentType)) {
          return false;
        }

        if (!validateTotalStorage((file as File).size)) {
          return false;
        }
      }
    }

    // Additional validation for video duration (10 minutes max)
    if (selectedContentType === "video" && filesToUpload.length > 0) {
      for (const file of filesToUpload) {
        try {
          const duration = await checkVideoDuration(file as File);
          const maxDurationMinutes = 10;
          const maxDurationSeconds = maxDurationMinutes * 60;
          
          if (duration > maxDurationSeconds) {
            const actualMinutes = Math.floor(duration / 60);
            const actualSeconds = Math.floor(duration % 60);
            toast.error(
              `Video is too long. Maximum duration allowed is ${maxDurationMinutes} minutes. Your video is ${actualMinutes}:${actualSeconds.toString().padStart(2, '0')} minutes long.`
            );
            return false;
          }
        } catch (error) {
          console.error('Error checking video duration:', error);
          // Continue with upload if duration check fails (don't block upload)
        }
      }
    }

    // Only set loading state after all validations pass
    setAllLoading((prev) => ({ ...prev, uploadLoading: true }));

    try {
      console.log("Starting upload logic:", {
        selectedContentType,
        filesToUploadLength: filesToUpload.length,
        hasTextContent: !!contentData.textContent,
        textContentLength: contentData.textContent?.length || 0
      });
      
      // Handle text content separately - NO FILES NEEDED
      if (selectedContentType === "text") {
        console.log("Processing text content...");
        console.log("Text content details:", {
          title: contentData?.title,
          description: contentData.description,
          textContent: contentData.textContent,
          textContentLength: contentData.textContent?.length || 0
        });
        
        const formData = new FormData();
        formData.append("title", contentData?.title ?? "");
        formData.append("description", contentData.description ?? "");
        formData.append("contentType", selectedContentType);
        formData.append("textContent", contentData.textContent ?? "");
        
        // Log FormData contents for debugging
        console.log("Text content FormData being sent:");
        for (const [key, value] of formData.entries()) {
          console.log(`${key}:`, value instanceof File ? `File: ${value.name}` : value);
        }

        console.log("Sending text content to backend...");
        const response = await appServiceInstance.addMedia(formData);
        console.log("Text content upload response:", response);
        console.log("Response status:", response?.status);
        console.log("Response data:", response?.data);
        
        if (response?.status === 201 || response?.status === 200) {
          toast.success("Text content added successfully!");
          setContentData({
            title: "",
            description: "",
            file: null,
            files: [],
            textContent: "",
            contentType: "image",
          });
          setSelectedFile(null);
          setSelectedFiles([]);
          setCapturedFile(null);
          await getAllMedia(); // Refresh the media list
          await getMediaStats(); // refresh stats
          return true;
        } else {
          console.error("Text content upload failed:", response);
          toast.error(response?.data?.message || "Failed to add text content");
          return false;
        }
      }
      // If multiple files, upload them using the multiple upload endpoint
      else if (filesToUpload.length > 1) {
        console.log("Processing multiple files...");
        const formData = new FormData();
        formData.append("title", contentData?.title ?? "");
        formData.append("description", contentData.description ?? "");
        formData.append("contentType", selectedContentType);
        
        // Append all files to the FormData
        filesToUpload.forEach((file) => {
          formData.append("files", file);
        });
        
        // Log FormData contents for debugging
        console.log("Multiple files FormData being sent:");
        for (const [key, value] of formData.entries()) {
          console.log(`${key}:`, value instanceof File ? `File: ${value.name}` : value);
        }

        console.log("Sending multiple files to backend...");
        const response = await appServiceInstance.addMultipleMedia(formData);
        console.log("Multiple files upload response:", response);
        console.log("Response status:", response?.status);
        console.log("Response data:", response?.data);
        
        if (response?.status === 201 || response?.status === 200) {
          toast.success(`${filesToUpload.length} file${filesToUpload.length > 1 ? 's' : ''} uploaded successfully!`);
          
          // Reset state
          setContentData({
            title: "",
            description: "",
            file: null,
            files: [],
            textContent: "",
            contentType: "image",
          });
          setSelectedFile(null);
          setSelectedFiles([]);
          setCapturedFile(null);
          await getAllMedia(); // Refresh the media list
          await getMediaStats(); // refresh stats
          return true;
        } else {
          console.error("Multiple files upload failed:", response);
          toast.error(response?.data?.message || "Failed to upload multiple files");
          return false;
        }
      } else if (filesToUpload.length === 1) {
        console.log("Processing single file...");
        // Single file upload
        const formData = new FormData();
        formData.append("title", contentData?.title ?? "");
        formData.append("description", contentData.description ?? "");
        formData.append("contentType", selectedContentType);
        formData.append("file", filesToUpload[0]);
        
        // Log FormData contents for debugging
        console.log("Single file FormData being sent:");
        for (const [key, value] of formData.entries()) {
          console.log(`${key}:`, value instanceof File ? `File: ${value.name}` : value);
        }

        console.log("Sending single file to backend...");
        const response = await appServiceInstance.addMedia(formData);
        console.log("Single file upload response:", response);
        console.log("Response status:", response?.status);
        console.log("Response data:", response?.data);
        
        if (response?.status === 201 || response?.status === 200) {
          toast.success("File uploaded successfully!");
          setContentData({
            title: "",
            description: "",
            file: null,
            files: [],
            textContent: "",
            contentType: "image",
          });
          setSelectedFile(null);
          setSelectedFiles([]);
          setCapturedFile(null);
          await getAllMedia(); // Refresh the media list
          await getMediaStats(); // refresh stats
          return true;
        } else {
          console.error("Single file upload failed:", response);
          toast.error(response?.data?.message || "Failed to upload file");
          return false;
        }
      } else {
        console.log("No valid content found - showing error");
        console.log("Debug info:", {
          selectedContentType,
          filesToUploadLength: filesToUpload.length,
          hasTextContent: !!contentData.textContent,
          textContentValue: contentData.textContent
        });
        
        // Provide appropriate error message based on content type
        if (selectedContentType === "text" as any) {
          toast.error("Please enter some text content");
        } else {
          toast.error("No files selected for upload");
        }
        return false;
      }
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error?.message || "Failed to add content");
      return false;
    } finally {
      // Always reset loading state
      setAllLoading((prev) => ({ ...prev, uploadLoading: false }));
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!id) {
      toast.error("Media ID is missing");
      return;
    }

    setAllLoading((prev) => ({ ...prev, deleteLoading: true }));
    try {
      const response = await appServiceInstance.deleteMedia(id);
      if (response?.status === 200) {
        toast.success("Media deleted successfully!");
        await getAllMedia(); // Refresh the media list
        await getMediaStats(); // ✅ refresh stats
      } else {
        toast.error(response?.data?.message || "Failed to delete media");
      }
    } catch (error) {
      console.error("Error deleting media:", error);
      toast.error("Failed to delete media");
    } finally {
      setAllLoading((prev) => ({ ...prev, deleteLoading: false }));
    }
  };

  return {
    allMedia,
    filteredMedia,
    mediaStats,
    allLoading,
    page,
    setPage,
    activeTab,
    setActiveTab,
    selectedFile,
    setSelectedFile,
    selectedFiles,
    setSelectedFiles,
    capturedFile,
    setCapturedFile,
    contentData,
    setContentData,
    selectedContentType,
    setSelectedContentType,
    getAllMedia,
    getMediaStats,
    handleAddMedia,
    handleDeleteMedia,
    planLimits,
    validateFileSize,
    validateTotalUploadSize,
    formatFileSize,
  };
};
