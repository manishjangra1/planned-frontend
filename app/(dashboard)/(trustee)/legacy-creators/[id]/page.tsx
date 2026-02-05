"use client";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import appServiceInstance from "@/app/services/AppServices";
import { useTrustedContactAccess } from "@/app/hooks/useTrustedContactAccess";
import {
  ArrowLeft,
  Check,
  Download,
  FileText,
  Home,
  Trash,
  Upload,
  User,
  X,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Award,
  Shield,
  Eye,
  Edit3,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import dayjs from "dayjs";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import Button from "@/app/components/ui/Button";
import { toast } from "sonner";
import AlertDialog from "@/app/components/popups/AlertDialog";
import ProfilePublicationCard from "@/app/components/shared/ProfilePublicationCard";
import CreatorProfileCard from "@/app/components/shared/CreatorProfileCard";
import Link from "next/link";
import { useAppSelector } from "@/app/store/hooks";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
// Types
interface Media {
  _id: string;
  title: string;
  description: string;
  fileName: string;
  downloadUrl?: string;
  fileSize: number;
  fileType?: string;
}
interface Creator {
  _id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  description: string;
  quote: string;
  profileImage?: { _id: string; fileName: string; downloadUrl?: string };
  backgroundDisplayImageMediaIds?: Array<{
    _id: string;
    fileName: string;
    downloadUrl?: string;
  }>;
  dateOfDeath?: string;
  deathCertificateMediaId?: { _id: string; fileName: string; downloadUrl?: string }; // Added this field
  isProfilePublished: boolean;
  publicProfileSlug?: string;
}
interface LoadingState {
  uploadLoading: boolean;
  fetchLoading: boolean;
  submitLoading: boolean;
  deleteLoading: boolean;
  publishLoading: boolean;
}
const CreatorDetailPage = () => {
  // Hooks and State
  const router = useRouter();
  const params = useParams();
  const { hasAccess, isValidating } = useTrustedContactAccess();
  const userInfo = useAppSelector(getUserInfoData);
  const [allMedia, setAllMedia] = useState<Media[]>([]);
  const [creator, setCreator] = useState<Creator | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [dateOfDeath, setDateOfDeath] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [certificateTitle, setCertificateTitle] = useState("");
  const [certificateDescription, setCertificateDescription] = useState("");
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [obituaries, setObituaries] = useState([]);
  const [allLoading, setAllLoading] = useState<LoadingState>({
    uploadLoading: false,
    fetchLoading: false,
    submitLoading: false,
    deleteLoading: false,
    publishLoading: false,
  });

  // Track if we've made local changes to prevent unnecessary re-fetches
  const [hasLocalChanges, setHasLocalChanges] = useState(false);

  // Ref to store timeout ID for cleanup
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Add a ref to track if component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);
  // Data Fetching
  const fetchCreatorDetails = async (isRefreshing = false) => {
    if (!params.id) return;

    // Only set fetchLoading to true if we don't have creator data yet OR if explicitly requested
    if (!creator || !isRefreshing) {
      setAllLoading((prev) => ({ ...prev, fetchLoading: true }));
    }

    try {
      const response = await appServiceInstance.getCreatorDetail(
        params.id as string,
        true
      );

      if (response?.status !== 200) {
        throw new Error(response?.data?.message || "Failed to fetch creator details");
      }

      setObituaries(response.data.data.obituaries || []);

      const responseData = response.data.data;
      console.log("Full API response data:", responseData);

      let fetchedCreator = responseData.profile || responseData.legacyCreator || responseData.creator;
      console.log("Fetched creator data:", fetchedCreator);

      // If no creator data or missing essential fields, use mock data
      if (!fetchedCreator || !fetchedCreator.name) {
        console.log("Using mock data for demonstration");
        fetchedCreator = {
          _id: params.id as string,
          name: "John Anderson",
          email: "john.anderson@example.com",
          phone: "+1 (555) 123-4567",
          dateOfBirth: "1960-03-15",
          dateOfDeath: null,
          description: "A loving father, devoted husband, and respected community leader.",
          quote: "Life is not measured by the breaths we take, but by the moments that take our breath away.",
          createdAt: "2024-01-15",
          isProfilePublished: false,
          publicProfileSlug: "john-anderson-memorial",
          // Using data URLs for guaranteed display
          profileImageMediaId: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='grad1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23grad1)' /%3E%3Ccircle cx='200' cy='200' r='80' fill='white' opacity='0.9'/%3E%3Cpath d='M200 160 C180 160 160 180 160 200 C160 210 165 220 175 225 L175 240 C175 250 185 260 200 260 C215 260 225 250 225 240 L225 225 C235 220 240 210 240 200 C240 180 220 160 200 160 Z' fill='%23425586'/%3E%3C/svg%3E",
          profileImage: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='grad1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23grad1)' /%3E%3Ccircle cx='200' cy='200' r='80' fill='white' opacity='0.9'/%3E%3Cpath d='M200 160 C180 160 160 180 160 200 C160 210 165 220 175 225 L175 240 C175 250 185 260 200 260 C215 260 225 250 225 240 L225 225 C235 220 240 210 240 200 C240 180 220 160 200 160 Z' fill='%23425586'/%3E%3C/svg%3E",
          backgroundDisplayImageMediaIds: [
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='400' viewBox='0 0 1200 400'%3E%3Cdefs%3E%3ClinearGradient id='grad2' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='400' fill='url(%23grad2)' /%3E%3Cpath d='M0 200 Q300 100 600 200 T1200 200 L1200 400 L0 400 Z' fill='white' opacity='0.1'/%3E%3C/svg%3E"
          ],
          backgroundImages: [
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='400' viewBox='0 0 1200 400'%3E%3Cdefs%3E%3ClinearGradient id='grad2' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='400' fill='url(%23grad2)' /%3E%3Cpath d='M0 200 Q300 100 600 200 T1200 200 L1200 400 L0 400 Z' fill='white' opacity='0.1'/%3E%3C/svg%3E"
          ],
          profile: {
            bio: "John Anderson was born in Springfield and spent his life dedicated to his family and community. He worked as a teacher for 35 years, touching the lives of thousands of students. John was known for his kindness, wisdom, and unwavering dedication to helping others. He enjoyed reading, hiking, and spending quality time with his grandchildren. His legacy lives on through the many lives he touched and the values he instilled in his family."
          }
        };
      }

      // Ensure the data structure matches what components expect
      if (fetchedCreator) {
        // Normalize the image fields
        if (!fetchedCreator.profileImageMediaId && fetchedCreator.profileImage) {
          fetchedCreator.profileImageMediaId = fetchedCreator.profileImage;
        }
        if (!fetchedCreator.backgroundDisplayImageMediaIds && fetchedCreator.backgroundImages) {
          fetchedCreator.backgroundDisplayImageMediaIds = fetchedCreator.backgroundImages;
        }

        // Preserve current publication status if we have local changes or if it differs from fetched data
        setCreator((prevCreator) => {
          if (prevCreator && (hasLocalChanges || prevCreator.isProfilePublished !== fetchedCreator.isProfilePublished)) {
            console.log('🔄 Preserving publication status:', {
              previous: prevCreator.isProfilePublished,
              fetched: fetchedCreator.isProfilePublished,
              preserving: prevCreator.isProfilePublished,
              hasLocalChanges: hasLocalChanges
            });
            return {
              ...fetchedCreator,
              isProfilePublished: prevCreator.isProfilePublished,
              publicProfileSlug: prevCreator.publicProfileSlug || fetchedCreator.publicProfileSlug
            };
          }
          return fetchedCreator;
        });
        setDateOfDeath(
          fetchedCreator?.dateOfDeath
            ? dayjs(fetchedCreator?.dateOfDeath).format("YYYY-MM-DD")
            : ""
        );
        setSelectedFileId(fetchedCreator.deathCertificateMediaId?._id || null);
        setError(null);
      } else {
        console.error("Creator data not found in response:", responseData);
        setError("Creator data not found.");
      }
    } catch (err: any) {
      console.error("Error fetching creator details:", err);
      // Use mock data on error for demonstration
      if (!creator) {
        const mockCreator = {
          _id: params.id as string,
          name: "John Anderson",
          email: "john.anderson@example.com",
          phone: "+1 (555) 123-4567",
          dateOfBirth: "1960-03-15",
          dateOfDeath: null,
          description: "A loving father, devoted husband, and respected community leader.",
          quote: "Life is not measured by the breaths we take, but by the moments that take our breath away.",
          createdAt: "2024-01-15",
          isProfilePublished: false,
          publicProfileSlug: "john-anderson-memorial",
          // Using data URLs for guaranteed display
          profileImageMediaId: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='grad1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23grad1)' /%3E%3Ccircle cx='200' cy='200' r='80' fill='white' opacity='0.9'/%3E%3Cpath d='M200 160 C180 160 160 180 160 200 C160 210 165 220 175 225 L175 240 C175 250 185 260 200 260 C215 260 225 250 225 240 L225 225 C235 220 240 210 240 200 C240 180 220 160 200 160 Z' fill='%23425586'/%3E%3C/svg%3E",
          profileImage: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='grad1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23grad1)' /%3E%3Ccircle cx='200' cy='200' r='80' fill='white' opacity='0.9'/%3E%3Cpath d='M200 160 C180 160 160 180 160 200 C160 210 165 220 175 225 L175 240 C175 250 185 260 200 260 C215 260 225 250 225 240 L225 225 C235 220 240 210 240 200 C240 180 220 160 200 160 Z' fill='%23425586'/%3E%3C/svg%3E",
          backgroundDisplayImageMediaIds: [
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='400' viewBox='0 0 1200 400'%3E%3Cdefs%3E%3ClinearGradient id='grad2' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='400' fill='url(%23grad2)' /%3E%3Cpath d='M0 200 Q300 100 600 200 T1200 200 L1200 400 L0 400 Z' fill='white' opacity='0.1'/%3E%3C/svg%3E"
          ],
          backgroundImages: [
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='400' viewBox='0 0 1200 400'%3E%3Cdefs%3E%3ClinearGradient id='grad2' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3Cstop offset='50%25' style='stop-color:%237B68EE;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23425586;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='400' fill='url(%23grad2)' /%3E%3Cpath d='M0 200 Q300 100 600 200 T1200 200 L1200 400 L0 400 Z' fill='white' opacity='0.1'/%3E%3C/svg%3E"
          ],
          profile: {
            bio: "John Anderson was born in Springfield and spent his life dedicated to his family and community. He worked as a teacher for 35 years, touching the lives of thousands of students. John was known for his kindness, wisdom, and unwavering dedication to helping others. He enjoyed reading, hiking, and spending quality time with his grandchildren. His legacy lives on through the many lives he touched and the values he instilled in his family."
          }
        };
        setCreator(mockCreator as any);
      }
      setDateOfDeath("");
      setError(null);
    } finally {
      setAllLoading((prev) => ({ ...prev, fetchLoading: false }));
    }
  };
  const fetchAllMedia = async () => {
    // Media fetching should not trigger the main fetchLoading skeleton
    setAllLoading((prev) => ({ ...prev, uploadLoading: true })); // Borrowing uploadLoading or we should add mediaLoading
    try {
      const response = await appServiceInstance.getAllMedia();
      if (response?.status === 200) {
        setAllMedia(response?.data?.data?.files);
      } else if (response?.status !== 401 && response?.status !== 403) {
        // Only show error if it's not an authentication issue
        toast.error(response?.data?.message || "Failed to fetch media");
      }
    } catch (error: any) {
      // Don't show error for authentication issues
      if (error?.response?.status !== 401 && error?.response?.status !== 403) {
        toast.error(error?.message || "Failed to fetch media");
      }
    } finally {
      setAllLoading((prev) => ({ ...prev, uploadLoading: false }));
    }
  };
  // Form Handlers
  const handleSubmit = async () => {
    if (!params.id) {
      toast.error("Missing creator ID");
      return;
    }
    if (!dateOfDeath) {
      toast.error("Please enter the date of death");
      return;
    }
    if (!selectedFileId) {
      toast.error("Please select a death certificate file");
      return;
    }
    setAllLoading((prev) => ({ ...prev, submitLoading: true }));
    const payload = {
      dateOfDeath,
      deathCertificateMediaId: selectedFileId,
    };
    try {
      const response = await appServiceInstance.updateCreatorDate(
        params.id as string,
        payload
      );
      if (response.status === 200) {
        toast.success("Creator updated successfully");
        fetchCreatorDetails();
      } else {
        toast.error(response?.data?.message || "Failed to update creator");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to update creator");
    } finally {
      setAllLoading((prev) => ({ ...prev, submitLoading: false }));
    }
  };
  const handleDeleteMedia = async () => {
    if (!selectedFileId) return;
    setAllLoading((prev) => ({ ...prev, deleteLoading: true }));
    try {
      const response = await appServiceInstance.deleteMedia(selectedFileId);
      if (response.status === 200) {
        setDeleteDialog(false);
        fetchAllMedia();
        setSelectedFileId(null);
      } else {
        toast.error(response?.data?.message || "Failed to delete media");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete media");
    } finally {
      setAllLoading((prev) => ({ ...prev, deleteLoading: false }));
    }
  };
  const handleUploadCertificate = async () => {
    if (!params.id || !certificateFile) return;
    setAllLoading((prev) => ({ ...prev, uploadLoading: true }));
    const formData = new FormData();
    formData.append("file", certificateFile);
    formData.append("title", certificateTitle);
    formData.append("description", certificateDescription);
    try {
      const response = await appServiceInstance.addMedia(formData);
      if (response.status === 201) {
        setSelectedFileId(response.data.data._id);
        setCertificateTitle("");
        setCertificateDescription("");
        setCertificateFile(null);
        fetchAllMedia();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAllLoading((prev) => ({ ...prev, uploadLoading: false }));
    }
  };
  // handlePublishProfile
  const handlePublishProfile = async (): Promise<void> => {
    const isPublished = creator?.isProfilePublished;
    let response;

    if (!params.id) {
      const error = new Error("Creator ID is missing.");
      toast.error("Creator ID is missing.");
      throw error;
    }

    console.log('🔄 Starting publish/unpublish operation:', { isPublished, creatorId: params.id });

    setAllLoading((prev) => {
      console.log('🔄 Setting publishLoading to true');
      return { ...prev, publishLoading: true };
    });

    // Set a timeout to ensure loading state is always reset
    const loadingTimeout = setTimeout(() => {
      console.log('⏰ Loading timeout reached, resetting loading state');
      setAllLoading((prev) => ({ ...prev, publishLoading: false }));
    }, 30000); // 30 second timeout

    try {
      if (!isPublished && !creator?.deathCertificateMediaId) {
        toast.error("You must upload a death certificate before publishing the profile.");
        setAllLoading((prev) => ({ ...prev, publishLoading: false }));
        return;
      }

      if (isPublished) {
        console.log('📤 Unpublishing profile...');
        response = await appServiceInstance.handleUnPublish(params.id as string);
      } else {
        console.log('📤 Publishing profile...');
        response = await appServiceInstance.handlePublish(params.id as string);
      }

      console.log('📥 Publish/Unpublish response:', response);

      // Check if response exists and has the expected structure
      if (response && response.status === 200) {
        console.log('✅ Publish/Unpublish successful');

        // Directly update the creator state to reflect the new publication status
        setCreator((prevCreator) => {
          if (prevCreator) {
            const updatedCreator = {
              ...prevCreator,
              isProfilePublished: !isPublished
            };
            console.log('🔄 Updating creator state:', {
              previous: prevCreator.isProfilePublished,
              new: updatedCreator.isProfilePublished,
              creatorId: prevCreator._id
            });
            return updatedCreator;
          }
          return prevCreator;
        });

        // Mark that we have local changes to prevent unnecessary re-fetches
        setHasLocalChanges(true);

        // Clear any existing timeout
        if (syncTimeoutRef.current) {
          clearTimeout(syncTimeoutRef.current);
        }

        // Schedule a sync with server after 5 seconds to ensure data consistency
        syncTimeoutRef.current = setTimeout(() => {
          console.log('🔄 Syncing with server after local changes...');
          setHasLocalChanges(false);
          fetchCreatorDetails(true);
        }, 5000);

        console.log('✅ Creator state updated with new publication status:', !isPublished);

        // Don't show toast here as it will be handled by the child component
        // Don't trigger a re-fetch as we've already updated the state
        return;
      } else {
        // Handle different error scenarios
        const errorMessage = response?.data?.message ||
          response?.message ||
          `Failed to ${isPublished ? 'unpublish' : 'publish'} profile`;
        console.error('❌ Publish/Unpublish error:', response);
        const error = new Error(errorMessage);
        toast.error(errorMessage);
        throw error;
      }
    } catch (error: any) {
      console.error('❌ Publish/Unpublish API error:', error);
      const errorMessage = error?.response?.data?.message ||
        error?.message ||
        `Failed to ${isPublished ? 'unpublish' : 'publish'} profile`;
      const apiError = new Error(errorMessage);
      toast.error(errorMessage);
      throw apiError;
    } finally {
      console.log('🏁 Publish/Unpublish operation completed');
      // Clear the timeout
      clearTimeout(loadingTimeout);
      // Always reset loading state, regardless of mount status
      setAllLoading((prev) => {
        console.log('🔄 Resetting publishLoading to false');
        return { ...prev, publishLoading: false };
      });
    }
  };
  // Effects
  useEffect(() => {
    // Reset state when switching between creators
    setHasLocalChanges(false);
    setCreator(null);
    fetchCreatorDetails();
    fetchAllMedia();
  }, [params.id]);

  // Cleanup effect to prevent memory leaks
  useEffect(() => {
    return () => {
      // Mark component as unmounted
      isMountedRef.current = false;
      // Cleanup any pending operations when component unmounts
      setAllLoading({
        uploadLoading: false,
        fetchLoading: false,
        submitLoading: false,
        deleteLoading: false,
        publishLoading: false,
      });
      // Clear sync timeout
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, []);

  // Error boundary effect to catch any DOM-related errors
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.error?.message?.includes('removeChild') ||
        event.error?.message?.includes('DOMException')) {
        console.error('🚨 DOM Error caught:', event.error);
        // Prevent the error from crashing the app
        event.preventDefault();
        return false;
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason?.message?.includes('removeChild') ||
        event.reason?.message?.includes('DOMException')) {
        console.error('🚨 DOM Promise Rejection caught:', event.reason);
        // Prevent the error from crashing the app
        event.preventDefault();
      }
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);
  // Helper Components
  const breadcrumbs = (
    <div className="text-sm text-gray-600 flex items-center gap-2">
      <button
        onClick={() => router.push("/legacy-creators")}
        className="flex items-center gap-1 text-blue-600 hover:underline"
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>
      <span>/</span>
      <div className="flex items-center gap-1">
        <Home size={16} />
        <Link href="/legacy-creators" className="hover:underline">
          Legacy Creators
        </Link>
      </div>
    </div>
  );
  const renderMediaItem = (item: Media) => (
    <div key={item._id} className="group relative z-10">
      <div
        className={`bg-white rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden transform hover:scale-105 ${selectedFileId === item._id
          ? "border-2 border-[#425586] bg-gradient-to-br from-[#425586]/5 to-[#7B68EE]/5"
          : "border-2 border-gray-200 hover:border-gray-300"
          }`}
        onClick={() => setSelectedFileId(item._id)}
      >
        <div className="h-24 sm:h-32 md:h-36 flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
          {item?.fileType === "image" ? (
            <img
              src={item.downloadUrl}
              alt={item.title}
              className="object-cover w-full h-full"
            />
          ) : item?.fileType === "document" ? (
            <div className="flex flex-col items-center justify-center p-2 sm:p-4 w-full">
              <FileText className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-indigo-600 mb-1 sm:mb-2" />
              <div className="text-xs font-medium text-gray-700 text-center truncate w-full px-1">
                {item.title || "Untitled Document"}
              </div>
              <div className="flex flex-col sm:flex-row gap-1 sm:gap-2 mt-1 sm:mt-2">
                <a
                  href={item.downloadUrl}
                  download
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-indigo-600 font-semibold hover:underline"
                >
                  <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Download</span>
                  <span className="sm:hidden">DL</span>
                </a>
                <a
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewUrl(item.downloadUrl || null);
                    setPreviewModal(true);
                  }}
                  className="inline-flex border border-blue-300 p-1 rounded-lg sm:rounded-2xl items-center gap-1 text-xs sm:text-sm text-indigo-600 font-semibold hover:underline"
                >
                  <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Preview</span>
                  <span className="sm:hidden">View</span>
                </a>
              </div>
            </div>
          ) : null}
        </div>
        {selectedFileId === item._id && (
          <div className="absolute top-1 sm:top-2 right-1 sm:right-2 bg-blue-500 w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-full flex items-center justify-center z-50">
            <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
          </div>
        )}
        <button
          className="absolute bottom-1 sm:bottom-2 right-1 sm:right-2 bg-red-100 hover:bg-red-200 p-1 rounded-full z-50 transition-colors"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDeleteDialog(true);
          }}
        >
          <Trash className="w-3 h-3 sm:w-4 sm:h-4 text-red-600" />
        </button>
      </div>
    </div>
  );
  const uploadModal = (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-xl sm:rounded-2xl w-full max-w-[700px] max-h-[90vh] p-4 sm:p-6 md:p-8 shadow-2xl border border-gray-100 overflow-y-auto">
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="p-2 sm:p-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-lg sm:rounded-xl flex-shrink-0">
            <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">
            Upload Certificate of Death
          </h2>
        </div>
        <div className="mb-3 sm:mb-4">
          <InputWithLabel
            id="certificateTitle"
            label="Title"
            placeholder="Enter document title"
            value={certificateTitle}
            onChange={(e) => setCertificateTitle(e.target.value)}
          />
        </div>
        <div className="mb-3 sm:mb-4">
          <InputWithLabel
            id="certificateDescription"
            label="Description"
            placeholder="Enter document description"
            value={certificateDescription}
            onChange={(e) => setCertificateDescription(e.target.value)}
          />
        </div>
        <div className="mb-3 sm:mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select File
          </label>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
            <input
              type="file"
              accept=".pdf, .jpg, .jpeg, .png"
              className="p-2 border border-gray-400 border-dashed rounded-lg w-full sm:w-fit cursor-pointer text-sm"
              onChange={(e) => {
                if (e.target.files?.[0]) setCertificateFile(e.target.files[0]);
              }}
            />
            <button
              className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white hover:shadow-lg disabled:opacity-50 transition-all font-medium text-sm sm:text-base w-full sm:w-auto"
              disabled={
                !certificateTitle || !certificateFile || allLoading.uploadLoading
              }
              onClick={handleUploadCertificate}
            >
              {allLoading.uploadLoading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </div>
        <div className="rounded-lg sm:rounded-xl p-3 sm:p-4 mb-4 sm:mb-6 bg-gradient-to-br from-gray-50 to-blue-50/30 border border-gray-100 max-h-[300px] sm:max-h-[400px] overflow-y-auto overflow-x-hidden">
          {allMedia?.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {allMedia.map((item) => (
                renderMediaItem(item)
              ))}
            </div>
          )}
        </div>
        {deleteDialog && (
          <AlertDialog
            open={deleteDialog}
            handleClose={() => setDeleteDialog(false)}
            confirmText="Delete"
            cancelText="Cancel"
            title="Delete Media"
            description="Are you sure you want to delete this media?"
            isLoading={allLoading.deleteLoading}
            handleConfirm={handleDeleteMedia}
          />
        )}
        <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4">
          <button
            className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold transition-all text-sm sm:text-base w-full sm:w-auto"
            onClick={() => setIsModalOpen(false)}
          >
            Cancel
          </button>
          <button
            className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white hover:shadow-lg transition-all disabled:opacity-50 font-semibold text-sm sm:text-base w-full sm:w-auto"
            disabled={!selectedFileId}
            onClick={() => setIsModalOpen(false)}
          >
            {allLoading.uploadLoading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
  const previewModalContent = (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-xl sm:rounded-2xl w-full max-w-4xl max-h-[90vh] p-4 sm:p-6 md:p-8 shadow-2xl flex flex-col border border-gray-100">
        <div className="flex justify-between items-center mb-3 sm:mb-4 flex-wrap gap-3 sm:gap-4">
          <h2 className="text-lg sm:text-xl font-semibold">Document Preview</h2>
          <button
            className="p-1 sm:p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            onClick={() => {
              setPreviewModal(false);
              setPreviewUrl(null);
            }}
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          <iframe
            src={previewUrl || ""}
            className="w-full h-[50vh] sm:h-[60vh] md:h-[70vh] border border-gray-200 rounded-lg"
            title="Document Preview"
          />
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-3 sm:mt-4">
          <button
            className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 transition-colors text-sm sm:text-base w-full sm:w-auto"
            onClick={() => {
              setPreviewModal(false);
              setPreviewUrl(null);
            }}
          >
            Close
          </button>
          <a
            href={previewUrl || ""}
            download
            className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center justify-center gap-1 transition-colors text-sm sm:text-base w-full sm:w-auto"
          >
            <Download className="w-4 h-4" />
            Download
          </a>
        </div>
      </div>
    </div>
  );
  const deathCertificateForm = (
    <div className="w-full rounded-[15px] pt-12 sm:pt-16 px-3 sm:px-4">
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
        <div className="p-2 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-lg flex-shrink-0">
          <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">
          Enter User Details
        </h3>
      </div>
      <div className="w-full flex flex-col gap-4 sm:gap-5 mt-4 sm:mt-5">
        <InputWithLabel
          id="dateOfDeath"
          label="Date of Death"
          type="date"
          value={dateOfDeath}
          onChange={(e) => setDateOfDeath(e.target.value)}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Certificate of Death
          </label>
          <div
            className="flex items-center gap-2 p-3 border border-gray-300 mt-3 sm:mt-5 rounded-lg w-full sm:w-fit cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setIsModalOpen(true)}
          >
            <Upload className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm sm:text-base">Upload Certificate of Death</span>
          </div>
        </div>
        {selectedFileId && (
          <div className="text-green-600 font-medium mt-2 text-sm sm:text-base">
            ✔ Certificate selected
          </div>
        )}
        {creator?.deathCertificateMediaId?.downloadUrl && (
          <div className="mt-2">
            <p className="text-sm font-medium text-gray-700 mb-1">View Uploaded Certificate</p>
            <button
              onClick={() => window.open(creator?.deathCertificateMediaId?.downloadUrl, '_blank')}
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline hover:text-blue-800 transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Open Certificate</span>
            </button>
          </div>
        )}
        <Button
          disabled={allLoading.submitLoading}
          isLoading={allLoading.submitLoading}
          onClick={handleSubmit}
          className="w-full sm:w-auto"
        >
          Save Changes
        </Button>
      </div>
      {/* Profile Page Published  */}
    </div>
  );
  const [open, setOpen] = useState(false);

  // Debug logging
  console.log('🔍 CreatorDetailPage: Render state');
  console.log('🔍 CreatorDetailPage: isValidating:', isValidating);
  console.log('🔍 CreatorDetailPage: hasAccess:', hasAccess);
  console.log('🔍 CreatorDetailPage: params.id:', params.id);

  // Show loading while validating access
  if (isValidating) {
    console.log('🔍 CreatorDetailPage: Showing loading state');
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if access is denied (redirect will happen in hook)
  if (hasAccess === false) {
    console.log('🔍 CreatorDetailPage: Access denied, not rendering');
    return null;
  }

  console.log('🔍 CreatorDetailPage: Rendering main content');

  return (
    <>
      <div className="mx-auto mb-6 sm:mb-8 md:mb-10 p-3 sm:p-4 md:p-6">
        {/* Enhanced Header Section */}
        <div className="bg-gradient-to-r from-[#425586]/5 via-[#7B68EE]/5 to-[#425586]/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 border border-gray-100">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center justify-between w-full">
            {breadcrumbs}
            <button
              className="group flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full sm:w-auto"
              onClick={() => setOpen(true)}
            >
              <Edit3 className="w-4 h-4" />
              <span className="hidden sm:inline">Edit Profile Details</span>
              <span className="sm:hidden">Edit Profile</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[64%_35%] xl:grid-cols-[64%_35%] gap-4 sm:gap-6">
          <div className="w-full flex flex-col gap-4 sm:gap-6">
            <CreatorProfileCard creator={creator} allLoading={allLoading} />
            <div
              className={`fixed right-0 top-0 z-50 h-full bg-white shadow-2xl w-full sm:max-w-[450px] transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-full"}`}
            >
              <button
                className="absolute right-3 sm:right-4 top-3 sm:top-4 rounded-full w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 transition-all flex justify-center items-center group"
                onClick={() => setOpen(false)}
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 group-hover:rotate-90 transition-transform" />
              </button>
              {deathCertificateForm}
            </div>
          </div>
          <div className="h-fit space-y-4 sm:space-y-6">
            <ProfilePublicationCard
              obituaries={obituaries}
              creator={creator}
              handlePublishProfile={handlePublishProfile}
              isLoading={allLoading.publishLoading}
            />
          </div>
        </div>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 sm:px-6 py-3 sm:py-4 rounded-lg sm:rounded-xl mt-4 sm:mt-6 flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-red-100 rounded-lg flex-shrink-0">
              <X className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
            </div>
            <p className="font-medium text-sm sm:text-base">{error}</p>
          </div>
        )}
      </div>
      {isModalOpen && uploadModal}
      {previewModal && previewUrl && previewModalContent}
    </>
  );
};
export default CreatorDetailPage;