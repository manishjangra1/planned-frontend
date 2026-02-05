import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, Quote, Info, ShieldX } from 'lucide-react';
import dayjs from 'dayjs';

const CreatorProfileCard = ({ creator, allLoading }: any) => {
  // State to track image load errors (React-based, no DOM manipulation)
  const [profileImageError, setProfileImageError] = useState(false);
  const [bannerImageError, setBannerImageError] = useState(false);

  // Reset error states when creator data changes
  useEffect(() => {
    setProfileImageError(false);
    setBannerImageError(false);
  }, [creator?._id, creator?.profileImage, creator?.backgroundDisplayImageMediaIds]);

  console.log("CreatorProfileCard received:", creator);
  console.log("Profile image data:", {
    profileImage: creator?.profileImage,
    profileImageMediaId: creator?.profileImageMediaId,
    profilePicture: creator?.profilePicture
  });
  console.log("Background image data:", {
    backgroundDisplayImageMediaIds: creator?.backgroundDisplayImageMediaIds,
    backgroundImages: creator?.backgroundImages
  });
  if (allLoading?.fetchLoading) {
    return (
      <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-white animate-pulse group">
        {/* Background Skeleton */}
        <div className="relative w-full h-56 bg-gradient-to-br from-gray-200 via-gray-300 to-gray-200">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
          <div className="absolute top-4 right-4 w-8 h-8 bg-gray-300 rounded-full"></div>
        </div>

        {/* Profile Content Skeleton */}
        <div className="relative px-8 py-6 -mt-16">
          {/* Avatar Skeleton */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-300 shadow-xl">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gray-300 to-gray-400"></div>
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gray-300 rounded-full border-4 border-white"></div>
            </div>
          </div>

          {/* Name and Email Skeleton */}
          <div className="text-center mb-8">
            <div className="w-48 h-7 bg-gray-300 rounded-lg mx-auto mb-3"></div>
            <div className="w-36 h-4 bg-gray-200 rounded-full mx-auto mb-2"></div>
            <div className="w-24 h-4 bg-gray-200 rounded-full mx-auto"></div>
          </div>

          {/* Info Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-300 rounded"></div>
                <div className="w-32 h-4 bg-gray-200 rounded"></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-300 rounded"></div>
                <div className="w-28 h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-300 rounded"></div>
                <div className="w-36 h-4 bg-gray-200 rounded"></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-gray-300 rounded"></div>
                <div className="w-24 h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>

          {/* Quote and Bio Skeleton */}
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-2xl p-6">
              <div className="w-20 h-5 bg-gray-300 rounded mb-3"></div>
              <div className="space-y-2">
                <div className="w-full h-4 bg-gray-200 rounded"></div>
                <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6">
              <div className="w-24 h-5 bg-gray-300 rounded mb-3"></div>
              <div className="space-y-2">
                <div className="w-full h-4 bg-gray-200 rounded"></div>
                <div className="w-full h-4 bg-gray-200 rounded"></div>
                <div className="w-2/3 h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!creator) {
    console.log("CreatorProfileCard: No creator data provided");
    return (
      <div className="relative rounded-[15px] overflow-hidden shadow border border-gray-100 bg-white p-8">
        <div className="text-center text-gray-500">
          <User className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-semibold">No creator data available</p>
          <p className="text-sm mt-2">Please check the console for debugging information</p>
        </div>
      </div>
    );
  }

  const isPublished = creator?.isProfilePublished;

  return (
    <div className="relative rounded-[15px] overflow-hidden shadow border border-gray-100 bg-white hover:shadow-3xl transition-all duration-500 group">
      {/* Background Image with Overlay */}
      <div className="relative w-full h-56 bg-gradient-to-br from-[#425586] via-[#7B68EE] to-[#425586]">
        {(() => {
          // Try to get the banner image URL from various possible locations
          const bannerUrl =
            creator.backgroundDisplayImageMediaIds?.[0]?.downloadUrl ||
            creator.backgroundImages?.[0]?.downloadUrl ||
            (typeof creator.backgroundDisplayImageMediaIds?.[0] === 'string' ? creator.backgroundDisplayImageMediaIds[0] : null) ||
            (typeof creator.backgroundImages?.[0] === 'string' ? creator.backgroundImages[0] : null);

          console.log("Banner URL resolved to:", bannerUrl);

          // Show banner image only if URL exists and no error occurred
          if (bannerUrl && !bannerImageError) {
            return (
              <img
                src={bannerUrl}
                alt="Background"
                className="w-full h-full object-cover"
                onError={() => {
                  console.log("Banner image failed to load:", bannerUrl);
                  setBannerImageError(true);
                }}
              />
            );
          }

          // Default gradient background (shown when no banner URL or error occurred)
          return (
            <div className="absolute inset-0 bg-gradient-to-br from-[#425586] via-[#7B68EE] to-[#425586]">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}></div>
              </div>
            </div>
          );
        })()}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent"></div>
      </div>

      {/* Profile Content */}
      <div className="relative px-8 py-6 -mt-16">
        {/* Profile Avatar */}
        <div className="flex justify-center mb-2">
          <div className="relative group/avatar">
            {(() => {
              // Try to get the profile image URL from various possible locations
              const profileUrl =
                creator.profileImage?.downloadUrl ||
                creator.profileImageMediaId?.downloadUrl ||
                creator.profilePicture?.downloadUrl ||
                (typeof creator.profileImage === 'string' ? creator.profileImage : null) ||
                (typeof creator.profileImageMediaId === 'string' ? creator.profileImageMediaId : null) ||
                (typeof creator.profilePicture === 'string' ? creator.profilePicture : null);

              console.log("Profile URL resolved to:", profileUrl);

              // Show profile image only if URL exists and no error occurred
              if (profileUrl && !profileImageError) {
                return (
                  <img
                    src={profileUrl}
                    alt={creator.name}
                    className="w-32 h-32 rounded-full border-4 border-white shadow-xl object-cover group-hover/avatar:scale-105 transition-transform duration-300"
                    onError={() => {
                      console.log("Profile image failed to load:", profileUrl);
                      setProfileImageError(true);
                    }}
                  />
                );
              }

              // Default user icon (shown when no profile URL or error occurred)
              return (
                <div className="w-32 h-32 rounded-full border-4 border-white shadow-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <User className="w-16 h-16 text-gray-400" />
                </div>
              );
            })()}
          </div>
        </div>

        {/* Name and Basic Info */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 capitalize transition-colors duration-300">
            {creator.name}
          </h2>

          {isPublished ? (
            <>
              <div className="flex items-center justify-center gap-2 text-gray-500 mb-2">
                <Mail size={16} />
                <span className="text-sm">{creator.email}</span>
              </div>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 text-sm font-medium">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                Active Creator
              </div>
            </>
          ) : (
            <div className="inline-flex items-center px-4 py-2 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-sm font-medium shadow-sm">
              <ShieldX className="w-4 h-4 mr-2" />
              This profile is currently set to Private
            </div>
          )}
        </div>

        {isPublished ? (
          <>
            {/* Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Phone</p>
                    <p className="text-gray-900 font-medium">{creator.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Calendar className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Date of Birth</p>
                    <p className="text-gray-900 font-medium">
                      {dayjs(creator.dateOfBirth).format("DD MMM YYYY")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <User className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Member Since</p>
                    <p className="text-gray-900 font-medium">
                      {dayjs(creator.createdAt).format("MMM YYYY")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <ShieldX className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Date of Death</p>
                    <p className="text-gray-900 font-medium">{creator.dateOfDeath ? dayjs(creator.dateOfDeath).format("DD MMM YYYY") : "N/A"}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quote Section */}
            {creator.quote && (
              <div className="mb-6">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                      <Quote className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Personal Quote</h4>
                      <blockquote className="text-gray-700 italic text-lg leading-relaxed">
                        &quot;{creator.quote}&quot;
                      </blockquote>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bio Section */}
            {creator.profile?.bio && (
              <div className="mb-6">
                <div className="bg-gradient-to-r from-gray-50 to-blue-50 border border-gray-100 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gray-400 to-blue-400"></div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-gray-100 rounded-lg flex-shrink-0">
                      <Info className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">About Me</h4>
                      <p className="text-gray-700 leading-relaxed">{creator.profile.bio}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-gray-50/50 border-2 border-dashed border-gray-200 rounded-[20px] p-12 text-center group-hover:border-gray-300 transition-colors">
            <div className="inline-flex p-4 bg-white rounded-2xl shadow-sm mb-4">
              <ShieldX className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Details are Private</h3>
            <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
              Personal information, quotes, and stories are currently hidden.
              These details will be visible here and on the public memorial once you publish the profile.
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatorProfileCard;