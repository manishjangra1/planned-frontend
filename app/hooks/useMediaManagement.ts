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

// Plan-based file size limits (in MB)
const PLAN_LIMITS = {
  Free: {
    maxFileSize: 10, // Updated to 10MB as per user request
    maxTotalStorage: 25, // 50MB
  },
  Basic: {
    maxFileSize: 10, // 10MB
    maxTotalStorage: 50, // 200MB
  },
  "Tier One": {
    maxFileSize: 15, // 25MB
    maxTotalStorage: 75, // 500MB
  },
  "Tier Two": {
    maxFileSize: 15, // 50MB
    maxTotalStorage: 100, // 1GB
  },
  "Tier Three": {
    maxFileSize: 30, // 100MB
    maxTotalStorage: 150, // 2GB
  },
  "Tier Four": {
    maxFileSize: 30, // 200MB
    maxTotalStorage: 200, // 5GB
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
  const limit = 6;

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
  const validateFileSize = (file: File) => {
    // Skip validation for non-legacy_creator roles
    if (userRole !== "legacy_creator") {
      return true;
    }

    const fileSizeMB = bytesToMB(file.size);

    if (fileSizeMB > planLimits.maxFileSize) {
      toast.error(
        `File size (${formatFileSize(file.size)}) exceeds your plan limit of ${
          planLimits.maxFileSize
        }MB. Please upgrade your plan or choose a smaller file.`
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

    if (totalAfterUpload > planLimits.maxTotalStorage) {
      toast.error(
        `Adding this file would exceed your storage limit of ${
          planLimits.maxTotalStorage
        }MB. Current usage: ${currentStorageMB.toFixed(
          1
        )}MB. Please upgrade your plan or delete some files.`
      );
      return false;
    }

    return true;
  };

  const getAllMedia = async (dates?: { startDate?: string; endDate?: string; searchTerm?: string }) => {
    setAllLoading((prev) => ({ ...prev, fetchLoading: true }));
    try {
      const params: any = {
        page,
        limit,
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
    try {
      setAllLoading((prev) => ({ ...prev, uploadLoading: true }));
      
      // Determine files to upload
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
        setAllLoading((prev) => ({ ...prev, uploadLoading: false }));
        return false;
      }
    }

    // Determine files to upload
    const filesToUpload = capturedFile 
      ? [capturedFile] 
      : contentData.files?.length > 0 
        ? contentData.files 
        : contentData.file 
          ? [contentData.file] 
          : [];

    // Validate file size and storage limits for non-text content (only for legacy_creator)
    if (selectedContentType !== "text" && filesToUpload.length > 0) {
      for (const file of filesToUpload) {
        if (!validateFileSize(file as File)) {
          setAllLoading((prev) => ({ ...prev, uploadLoading: false }));
          return false;
        }

        if (!validateTotalStorage((file as File).size)) {
          setAllLoading((prev) => ({ ...prev, uploadLoading: false }));
          return false;
        }
      }
    }

    // If multiple files, upload them using the multiple upload endpoint
    if (filesToUpload.length > 1) {
      try {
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
      } catch (error: any) {
        console.error("Multiple files upload error:", error);
        toast.error(error?.message || "Failed to upload multiple files");
        return false;
      }
    } else if (filesToUpload.length === 1) {
      // Single file upload (existing logic)
      const formData = new FormData();
      formData.append("title", contentData?.title ?? "");
      formData.append("description", contentData.description ?? "");
      
      // Always append contentType
      formData.append("contentType", selectedContentType);
      
      if (selectedContentType === "text") {
        // For text content, send the textContent
        formData.append("textContent", contentData.textContent ?? "");
      } else if (filesToUpload[0]) {
        // For other types, send the file
        formData.append("file", filesToUpload[0]);
      }
      
      // Log FormData contents for debugging
      console.log("FormData being sent:");
      for (const [key, value] of formData.entries()) {
        console.log(`${key}:`, value instanceof File ? `File: ${value.name}` : value);
      }

      try {
        console.log("Sending media to backend...");
        const response = await appServiceInstance.addMedia(formData);
        console.log("Media upload response:", response);
        console.log("Response status:", response?.status);
        console.log("Response data:", response?.data);
        
        if (response?.status === 201 || response?.status === 200) {
          toast.success("Content added successfully!");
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
          return true; // Return success
        } else {
          console.error("Upload failed:", response);
          toast.error(response?.data?.message || "Failed to add content");
          return false;
        }
      } catch (error: any) {
        console.error("Upload error:", error);
        toast.error(error?.message || "Failed to add content");
        return false;
      }
    } else {
      toast.error("No files selected for upload");
      return false;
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
    formatFileSize,
  };
};
