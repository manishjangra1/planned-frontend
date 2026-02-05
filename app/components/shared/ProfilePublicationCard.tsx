"use client";

import React, { useMemo } from "react";
import {
  Globe,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Copy,
  Loader2,
  Edit,
} from "lucide-react";
import { toast } from "sonner";
import AlertDialog from "../popups/AlertDialog";
import { urlService } from "@/app/utils/urlService";
import { useRouter } from "next/navigation";

interface CreatorType {
  _id?: string;
  id?: string;
  isProfilePublished: boolean;
  publicProfileSlug?: string;
  deathCertificateMediaId?: { _id: string; fileName: string; downloadUrl?: string } | string;
}

interface ProfilePublicationCardProps {
  creator: CreatorType | null;
  obituaries: any[];
  handlePublishProfile: () => Promise<void>;
  isLoading?: boolean;
}

const ProfilePublicationCard: React.FC<ProfilePublicationCardProps> = ({
  creator,
  obituaries,
  handlePublishProfile,
  isLoading = false,
}) => {
  const router = useRouter();
  const isPublished = creator?.isProfilePublished;
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const publicUrl = useMemo(() => {
    if (typeof window !== "undefined" && creator?.publicProfileSlug) {
      return urlService.getProfileUrl(creator.publicProfileSlug);
    }
    return "";
  }, [creator]);


  const handleCopy = async (slug?: string, type?: string) => {
    try {
      const url = slug && type
        ? urlService.getObituaryUrl(slug, type)
        : publicUrl;

      if (!url) throw new Error("Invalid URL");

      console.log('📋 Copying URL to clipboard:', url);
      await urlService.copyToClipboard(url);
      toast.success("Copied to clipboard!");
    } catch (error) {
      console.error("❌ Clipboard copy failed", error);
      toast.error("Copy failed. Please try manually.");
    }
  };

  const handleEditObituary = (type: string, userId: string) => {
    // Map obituary types to their edit routes
    const routeMap: Record<string, string> = {
      'trifold': '/obituary/trifold',
      'booklet': '/obituary/booklet',
      'video': '/obituary/video',
      'audio': '/obituary/voice',
      'voice': '/obituary/voice',
      'professional': '/obituary/booklet/page-professional'
    };

    const route = routeMap[type] || '/obituary/trifold';

    // Navigate to the edit page with userId query parameter for trustee editing
    router.push(`${route}?userId=${userId}`);
  };


  const handleUnpublish = async () => {
    // Prevent multiple simultaneous operations
    if (isLoading) {
      console.log('⚠️ Operation already in progress, ignoring request');
      return;
    }

    try {
      console.log('🔄 ProfilePublicationCard: Starting publish/unpublish operation');
      setError(null);
      setSuccessMessage(null);

      // Call the parent's publish handler
      await handlePublishProfile();

      // Close dialog after successful operation
      setOpen(false);

      // Show success message
      const message = `Profile ${isPublished ? 'unpublished' : 'published'} successfully!`;
      setSuccessMessage(message);
      toast.success(message);

      // Clear success message after 3 seconds
      timeoutRef.current = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);

    } catch (error: any) {
      console.error('❌ ProfilePublicationCard: Error in handleUnpublish:', error);
      const errorMessage = error?.message || 'An error occurred. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  // Clear error and success message when dialog opens
  React.useEffect(() => {
    if (open) {
      setError(null);
      setSuccessMessage(null);
      // Clear any pending timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  }, [open]);

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  console.log('ProfilePublicationCard - Creator state:', {
    isProfilePublished: creator?.isProfilePublished,
    publicProfileSlug: creator?.publicProfileSlug,
    creatorId: creator?._id || creator?.id,
    isLoading: isLoading
  });

  const hasDeathCertificate = useMemo(() => {
    return !!creator?.deathCertificateMediaId;
  }, [creator]);

  return (
    <div className="relative w-full p-4 bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 lg:sticky top-26 self-start">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#425586]" />
            <p className="text-sm font-medium text-gray-700">
              Processing...
            </p>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-center mb-4">
        <div
          className={`p-4 rounded-full ${isPublished ? "bg-green-100" : "bg-amber-100"
            } transition-all duration-300`}
        >
          {isPublished ? (
            <Globe className="w-8 h-8 text-green-600" />
          ) : (
            <EyeOff className="w-8 h-8 text-amber-600" />
          )}
        </div>
      </div>

      {/* Status */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-3">
          {isPublished ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-600" />
          )}
          <h2 className="text-2xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">Profile Status</h2>
        </div>
        <p className="text-lg text-gray-600 mb-2">
          Your profile is currently{" "}
          <span
            className={`font-semibold px-3 py-1 rounded-full text-sm ${isPublished
              ? "bg-green-100 text-green-800"
              : "bg-amber-100 text-amber-800"
              }`}
          >
            {isPublished ? "Published" : "Not Published"}
          </span>
        </p>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          {isPublished
            ? "Your profile is live and visible to everyone on the internet."
            : "Your profile is private and only visible to you."}
        </p>
      </div>

      {/* Action Section */}
      <div className="space-y-4">
        {!isPublished ? (
          <div className="text-center">
            <button
              className={`group relative px-8 py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-xl font-semibold transition-all duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-[#425586]/30 ${isLoading || !hasDeathCertificate
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:shadow-xl transform hover:scale-105'
                }`}
              onClick={() => {
                if (hasDeathCertificate) {
                  setOpen(true);
                }
              }}
              disabled={isLoading || !hasDeathCertificate}
              title={!hasDeathCertificate ? "Please upload death certificate first" : "Make Profile Public"}
            >
              <div className="flex items-center gap-2">
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Globe className="w-5 h-5" />
                )}
                <span>{isLoading ? 'Processing...' : 'Make Profile Public'}</span>
              </div>
              {!isLoading && hasDeathCertificate && (
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-xl transition-opacity duration-300"></div>
              )}
            </button>
            <p className="text-xs text-gray-500 mt-2">
              {!hasDeathCertificate ? (
                <span className="text-red-500 font-medium flex items-center justify-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Death certificate required to publish
                </span>
              ) : (
                "Click to make your profile visible to everyone"
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Published Info */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-full">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-800">
                    Profile is Live!
                  </h3>
                  <p className="text-sm text-green-600">
                    Your profile is now publicly accessible
                  </p>
                </div>
              </div>
            </div>

            {/* Unpublish */}
            <div className="mt-6 pt-3 border-t border-gray-200">
              <div className="text-center">
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Need to make changes?
                </h4>
                <button
                  className={`group flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold transition-all duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-red-300 mx-auto ${isLoading
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:from-red-600 hover:to-red-700 hover:shadow-xl transform hover:-translate-y-0.5'
                    }`}
                  onClick={() => setOpen(true)}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <EyeOff className="w-5 h-5" />
                  )}
                  <span>{isLoading ? 'Processing...' : 'Unpublish Profile'}</span>
                </button>
                <p className="text-xs text-gray-500 mt-2">
                  This will make your profile private again
                </p>
              </div>
            </div>

            {/* Public URL */}

            <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Globe className="w-4 h-4 text-gray-400" />
                  <span>Your Public Profile URL</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="flex items-center justify-center w-[35px] h-[35px] text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full transition-all duration-300 shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#f5f5f5]"
                    onClick={() => handleCopy()}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {publicUrl && (
                    <div className="flex items-center gap-3">
                      <a
                        href={publicUrl}
                        className="flex items-center justify-center w-[35px] h-[35px] bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-full hover:from-emerald-700 hover:to-emerald-800  transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-emerald-300"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="View Profile"
                      >
                        <Eye className="w-5 h-5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {(() => {
              // Group obituaries by type to avoid duplicates
              const uniqueObituaries = obituaries?.reduce((acc: any[], obituary: any) => {
                if (!obituary?.type) return acc;

                // Check if we already have an obituary with this type
                const existingIndex = acc.findIndex(o => o.type === obituary.type);

                if (existingIndex === -1) {
                  // Add new type
                  acc.push(obituary);
                } else {
                  // Keep the most recent one (or first one found)
                  // You can modify this logic based on your needs
                }

                return acc;
              }, []) || [];

              console.log("Unique obituaries:", uniqueObituaries);

              return uniqueObituaries.map((obituary: any) => (
                <div
                  key={`${obituary.type}-${obituary._id}`}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <label className="block text-sm font-base text-gray-700">
                        <span className="capitalize font-bold ">
                          {obituary?.type}&nbsp;
                        </span>
                        Obituary
                      </label>
                    </div>
                    <div className="flex gap-2">
                      {obituary?.publicSlug && (
                        <>
                          <button
                            className="flex items-center justify-center w-[35px] h-[35px] text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full transition-all duration-300 shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#f5f5f5]"
                            onClick={() =>
                              handleCopy(obituary?.publicSlug, obituary?.type)
                            }
                            title="Copy URL"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <a
                            href={urlService.getObituaryUrl(obituary?.publicSlug, obituary?.type)}
                            className="flex items-center justify-center w-[35px] h-[35px] bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-full hover:from-emerald-700 hover:to-emerald-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-emerald-300"
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View Obituary"
                          >
                            <Eye className="w-5 h-5" />
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                  {/* Edit Button */}
                  <div className="flex items-center justify-end">
                    <button
                      onClick={() => handleEditObituary(obituary?.type, creator?._id || creator?.id || '')}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-[#425586]/30"
                      title="Edit Obituary"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              ));
            })()}
          </div>
        )}

        {/* Success Display */}
        {successMessage && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-center gap-2 text-sm text-green-700">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => setOpen(true)}
                className="text-xs bg-red-100 hover:bg-red-200 text-red-700 px-2 py-1 rounded transition-colors"
                disabled={isLoading}
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-6 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <AlertCircle className="w-4 h-4" />
            <span>
              {isPublished
                ? "You can unpublish your profile anytime from settings."
                : "Publishing makes your profile searchable and shareable."}
            </span>
          </div>
        </div>
      </div>

      <AlertDialog
        open={open}
        handleClose={() => !isLoading && setOpen(false)}
        handleConfirm={handleUnpublish}
        confirmText={isPublished ? "Unpublish" : "Publish"}
        cancelText="Cancel"
        title={isPublished ? "Unpublish Profile" : "Publish Profile"}
        description={
          isPublished
            ? "Are you sure you want to unpublish your profile? This will make your profile private again."
            : "Are you sure you want to publish your profile? This will make your profile public and searchable."
        }
        icon={isPublished ? <EyeOff className="w-8 h-8 text-red-600" /> : <Globe className="w-8 h-8 text-red-600" />}
        isLoading={isLoading}
      />

    </div>
  );
};

export default ProfilePublicationCard;
