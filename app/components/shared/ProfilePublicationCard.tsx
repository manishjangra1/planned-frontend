"use client";

import React, { useMemo } from "react";
import {
  Globe,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import AlertDialog from "../popups/AlertDialog";
import { urlService } from "@/app/utils/urlService";

interface CreatorType {
  isProfilePublished: boolean;
  publicProfileSlug?: string;
}

interface ProfilePublicationCardProps {
  creator: CreatorType | null;
  obituaries: any[];
  handlePublishProfile: () => void;
  isLoading?: boolean;
}

const ProfilePublicationCard: React.FC<ProfilePublicationCardProps> = ({
  creator,
  obituaries,
  handlePublishProfile,
  isLoading = false,
}) => {
  const isPublished = creator?.isProfilePublished;
  const [open, setOpen] = React.useState(false);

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


  const handleUnpublish = () => {
    try {
      console.log('🔄 ProfilePublicationCard: Starting publish/unpublish operation');
      handlePublishProfile();
      setOpen(false);
    } catch (error) {
      console.error('❌ ProfilePublicationCard: Error in handleUnpublish:', error);
      toast.error('An error occurred. Please try again.');
    }
  };

  console.log(creator);

  return (
    <div className="w-full p-4 bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 lg:sticky top-26 self-start">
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
              className="group relative px-8 py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-xl font-semibold hover:shadow-xl transition-all duration-300 shadow-lg transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#425586]/30"
              onClick={() => setOpen(true)}
            >
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                <span>Make Profile Public</span>
              </div>
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-xl transition-opacity duration-300"></div>
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Click to make your profile visible to everyone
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
                  className="group flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-red-300 mx-auto"
                  onClick={() => setOpen(true)}
                >
                  <EyeOff className="w-5 h-5" />
                  <span>Unpublish Profile</span>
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
                if (!obituary?.type || !obituary?.publicSlug) return acc;
                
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
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <label className="block text-sm font-base text-gray-700">
                        Your Public{" "}
                        <span className="capitalize font-bold ">
                          {obituary?.type}&nbsp;
                        </span>
                        Obituary URL
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="flex items-center justify-center w-[35px] h-[35px] text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full transition-all duration-300 shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#f5f5f5]"
                        onClick={() =>
                          handleCopy(obituary?.publicSlug, obituary?.type)
                        }
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <a
                        href={urlService.getObituaryUrl(obituary?.publicSlug, obituary?.type)}
                        className="flex items-center justify-center w-[35px] h-[35px] bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-full hover:from-emerald-700 hover:to-emerald-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-emerald-300"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="View Profile"
                      >
                        <Eye className="w-5 h-5" />
                      </a>
                    </div>
                  </div>
                </div>
              ));
            })()}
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
        handleClose={() => setOpen(false)}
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
