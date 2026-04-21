"use client";

import React, { useEffect, useState } from "react";
import AlertDialog from "@/app/components/popups/AlertDialog";
import dynamic from "next/dynamic";
const SelectContentDialogEnhanced = dynamic(() => import("@/app/components/popups/SelectContentDialogEnhanced"), { ssr: false });
import { useMediaManagement } from "@/app/hooks/useMediaManagement";
import { usePageAccess } from "@/app/hooks/usePageAccess";
import SearchAndFilter from "@/app/components/gallery/SearchAndFilter";
import MediaGallery from "@/app/components/gallery/MediaGallery";
import Pagination from "@/app/components/gallery/Pagination";
import { Plus, Image, Video, Mic, FileText, Folder, LayoutGrid, Upload } from "lucide-react";
import { BrandingWatermark } from "@/app/components/shared/Watermark";

const ITEMS_PER_PAGE = 20;

type ContentType = "" | "image" | "video" | "text" | "audio";

const tabConfig: { key: ContentType; label: string; icon: typeof LayoutGrid; color: string; bg: string; text: string }[] = [
  { key: "", label: "All", icon: LayoutGrid, color: "from-[var(--custom-primary)] to-[var(--custom-primary-light)]", bg: "bg-gray-100", text: "text-gray-600" },
  { key: "image", label: "Photos", icon: Image, color: "from-blue-500 to-blue-600", bg: "bg-blue-50", text: "text-blue-600" },
  { key: "video", label: "Videos", icon: Video, color: "from-emerald-500 to-emerald-600", bg: "bg-emerald-50", text: "text-emerald-600" },
  { key: "audio", label: "Audio", icon: Mic, color: "from-violet-500 to-violet-600", bg: "bg-violet-50", text: "text-violet-600" },
  { key: "text", label: "Text", icon: FileText, color: "from-amber-500 to-amber-600", bg: "bg-amber-50", text: "text-amber-600" },
];

const quickAddConfig: { key: ContentType; icon: typeof Image; label: string; hoverBg: string; ring: string }[] = [
  { key: "image", icon: Image, label: "Photo", hoverBg: "hover:bg-blue-50 hover:text-blue-600", ring: "focus-visible:ring-blue-300" },
  { key: "video", icon: Video, label: "Video", hoverBg: "hover:bg-emerald-50 hover:text-emerald-600", ring: "focus-visible:ring-emerald-300" },
  { key: "audio", icon: Mic, label: "Audio", hoverBg: "hover:bg-violet-50 hover:text-violet-600", ring: "focus-visible:ring-violet-300" },
  { key: "text", icon: FileText, label: "Text", hoverBg: "hover:bg-amber-50 hover:text-amber-600", ring: "focus-visible:ring-amber-300" },
];

const SkeletonCard = ({ index }: { index: number }) => (
  <div
    className="bg-white rounded-xl overflow-hidden border border-gray-100 animate-pulse"
    style={{ animationDelay: `${index * 75}ms` }}
  >
    <div className="h-36 sm:h-44 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
    <div className="p-3">
      <div className="h-4 bg-gray-200 rounded-md w-3/4 mb-2" />
      <div className="h-3 bg-gray-100 rounded-md w-1/2" />
    </div>
  </div>
);

const SkeletonGrid = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
    {Array.from({ length: 20 }).map((_, i) => (
      <SkeletonCard key={i} index={i} />
    ))}
  </div>
);

const Page = () => {
  usePageAccess();

  const [filters, setFilters] = useState({
    searchTerm: "",
    startDate: "",
    endDate: "",
  });

  const {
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
    setContentData,
    selectedContentType,
    setSelectedContentType,
    getAllMedia,
    handleAddMedia,
    handleDeleteMedia,
  } = useMediaManagement();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isSelectContentDialogOpen, setIsSelectContentDialogOpen] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState("");

  const getCountByType = (type: string) => mediaStats?.byFileType?.[type]?.count || 0;
  const totalCount = allMedia?.length || 0;

  const handleAddNew = (type?: string) => {
    setSelectedContentType((type || activeTab) as "" | "image" | "video" | "text" | "audio");
    setIsSelectContentDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    await handleDeleteMedia(selectedMediaId);
    setOpenDeleteDialog(false);
  };

  const handleDialogClose = () => {
    setIsSelectContentDialogOpen(false);
    setContentData({
      title: "",
      description: "",
      file: null,
      files: [],
      contentType: "",
      textContent: "",
    });
    setSelectedFile(null);
    setSelectedFiles([]);
  };

  const handleAddMediaAndClose = async () => {
    const success = await handleAddMedia();
    if (success) handleDialogClose();
  };

  const handleFilterChange = (params: { searchTerm: string; startDate: string; endDate: string }) => {
    setFilters(params);
  };

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filters.searchTerm, filters.startDate, filters.endDate]);

  useEffect(() => {
    setIsMounted(true);
    if (!allLoading.uploadLoading) {
      // Only fetch when search or dates change. Tab switching is client-side now.
      getAllMedia(filters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.searchTerm, filters.startDate, filters.endDate]); // Removed activeTab from here

  useEffect(() => {
    if (!isSelectContentDialogOpen) {
      setContentData({ title: "", description: "", file: null, files: [], contentType: "", textContent: "" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSelectContentDialogOpen]);

  const isDisabled = allLoading.uploadLoading;

  return (
    <div className="min-h-[calc(100vh-60px)] flex flex-col p-3 sm:p-4 md:p-5">
      {/* Upload overlay */}
      {allLoading.uploadLoading && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 p-6 text-center">
            <div className="w-14 h-14 border-[3px] border-[var(--custom-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-base font-semibold text-gray-800 mb-1">Uploading media...</p>
            <p className="text-sm text-gray-500">This may take a moment</p>
          </div>
        </div>
      )}

      <div className={`max-w-[1600px] mx-auto flex-1 flex flex-col ${isDisabled ? "pointer-events-none opacity-60" : ""}`}>
        {/* Quick-add cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mb-4">
          {quickAddConfig.map(({ key, icon: Icon, label, hoverBg }) => (
            <button
              key={key}
              onClick={() => handleAddNew(key)}
              className={`group flex items-center gap-2.5 p-2.5 sm:p-3 bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-200`}
            >
              <div className={`p-1.5 rounded-lg ${
                key === "image" ? "bg-blue-50" : key === "video" ? "bg-emerald-50" : key === "audio" ? "bg-violet-50" : "bg-amber-50"
              } flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${
                  key === "image" ? "text-blue-500" : key === "video" ? "text-emerald-500" : key === "audio" ? "text-violet-500" : "text-amber-500"
                }`} />
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-medium text-gray-800">Add {label}</p>
                <p className="text-[10px] text-gray-400 hidden sm:block">
                  {key === "text" ? "Write stories" : "Upload multiple"}
                </p>
              </div>
              <Upload className="w-3 h-3 text-gray-300 group-hover:text-gray-400 ml-auto flex-shrink-0 hidden sm:block" />
            </button>
          ))}
        </div>

        {/* Item count + Add Media button */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="text-xs text-gray-500">{totalCount} {totalCount === 1 ? "item" : "items"} in your collection</p>
          <button
            onClick={() => handleAddNew()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-[var(--custom-primary)] text-white hover:bg-[var(--custom-primary)]/90 transition-all shadow-sm hover:shadow"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Media</span>
          </button>
        </div>

        {/* Toolbar: tabs + search */}
        <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3 py-2.5">
            {/* Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide -mx-1 px-1">
              {tabConfig.map(({ key, label, icon: Icon, color, bg, text }) => {
                const isActive = activeTab === key;
                const count = key === "" ? totalCount : getCountByType(key);
                return (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? `bg-gradient-to-r ${color} text-white shadow-sm`
                        : `${bg} ${text} hover:opacity-80`
                    }`}
                  >
                    <Icon className="w-3 h-3 flex-shrink-0" />
                    <span>{label}</span>
                    <span className={`text-[10px] px-1 py-0.5 rounded-full min-w-[18px] text-center leading-none ${
                      isActive ? "bg-white/20" : "bg-black/5"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* Search & filter */}
            <div className="flex-shrink-0">
              <SearchAndFilter onFilterChange={handleFilterChange} />
            </div>
          </div>
        </div>

        {/* Content */}
        {allLoading.fetchLoading ? (
          <SkeletonGrid />
        ) : isMounted && allMedia?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--custom-primary)]/10 to-[var(--custom-primary-light)]/10 flex items-center justify-center mb-4">
              <Folder className="w-7 h-7 text-[var(--custom-primary)]" />
            </div>
            <h3 className="text-base font-semibold text-gray-800 mb-1">No media yet</h3>
            <p className="text-sm text-gray-500 mb-6 text-center max-w-xs">Start preserving your memories by adding photos, videos, audio, or text</p>
            <div className="flex items-center gap-2">
              {quickAddConfig.map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  onClick={() => handleAddNew(key)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white border border-gray-200 text-gray-600 hover:border-[var(--custom-primary-light)] hover:text-[var(--custom-primary)] transition-all shadow-sm"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            <MediaGallery
              allMedia={filteredMedia}
              activeTab={activeTab}
              setSelectedMediaId={setSelectedMediaId}
              setOpenDeleteDialog={setOpenDeleteDialog}
              page={page}
              itemsPerPage={ITEMS_PER_PAGE}
            />
            <div className="mt-auto">
              <Pagination
                page={page}
                setPage={setPage}
                hasMore={filteredMedia.length > page * ITEMS_PER_PAGE}
                totalItems={filteredMedia.length}
                itemsPerPage={ITEMS_PER_PAGE}
              />
            </div>
          </div>
        )}
      </div>

      <SelectContentDialogEnhanced
        open={isSelectContentDialogOpen}
        handleClose={handleDialogClose}
        selectedContenetType={selectedContentType}
        setSelectedContentType={setSelectedContentType}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        selectedFiles={selectedFiles}
        setSelectedFiles={setSelectedFiles}
        setContentData={setContentData}
        handleAddMedia={handleAddMediaAndClose}
        isLoading={allLoading.uploadLoading}
        fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
        capturedFile={capturedFile}
        setCapturedFile={setCapturedFile}
      />

      <AlertDialog
        open={openDeleteDialog}
        handleClose={() => setOpenDeleteDialog(false)}
        handleConfirm={handleDeleteConfirm}
        confirmText="Delete"
        cancelText="Cancel"
        title="Delete Media"
        description="Are you sure you want to delete this media?"
      />
      <BrandingWatermark className="fixed bottom-6 right-6" showMusicBlurb={true} />
    </div>
  );
};

export default Page;
