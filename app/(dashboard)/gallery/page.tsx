"use client";

import React, { useEffect, useState } from "react";
import AlertDialog from "@/app/components/popups/AlertDialog";
import SelectContentDialogEnhanced from "@/app/components/popups/SelectContentDialogEnhanced";
import SpinnerCustom from "@/app/components/shared/SpinnerCustom";
import { useMediaManagement } from "@/app/hooks/useMediaManagement";
import { usePageAccess } from "@/app/hooks/usePageAccess";
import { tabsValue } from "@/app/services/constant";
import SearchAndFilter from "@/app/components/gallery/SearchAndFilter";
import MediaGallery from "@/app/components/gallery/MediaGallery";
import Pagination from "@/app/components/gallery/Pagination";
import { Plus, Image, Video, Mic, FileText, Upload, Camera, Folder, Grid3x3, Filter, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const Page = () => {
  usePageAccess(); // This will handle the access check and redirect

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
    // contentData,
    setContentData,
    selectedContentType,
    setSelectedContentType,
    getAllMedia,
    handleAddMedia,
    handleDeleteMedia
  } = useMediaManagement();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isMounted, setIsMounted] = useState(false);


  // Dialog states
  const [isSelectContentDialogOpen, setIsSelectContentDialogOpen] = useState(false);
  // const [openSelectedMedia, setOpenSelectedMedia] = useState("");
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState("");
  // const [updateData, setUpdateData] = useState({
  //   title: "",
  //   description: "",
  //   alternativeText: "",
  //   textContent: "",
  // });

  const getCountByType = (type: string) => {
    return mediaStats?.byFileType?.[type]?.count || 0;
  };

  // console.log(updateData)
  const handleAddNew = () => {
    setIsSelectContentDialogOpen(true);
    setSelectedContentType(activeTab);
    // if (openSelectedMedia) return true; // <--- This line is problematic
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
    // Call the original handleAddMedia logic
    const success = await handleAddMedia(); // Assuming this is an async operation

    // After media is added successfully, close the dialog
    if (success) {
      handleDialogClose();
    }
  };

  const handleFilterChange = (params: {
  searchTerm: string;
  startDate: string;
  endDate: string;
}) => {
  setFilters(params);
};

  useEffect(() => {
    getAllMedia(filters);
  }, [filters.searchTerm, filters.startDate, filters.endDate, activeTab, page]);

  useEffect(() => {
    setIsMounted(true);
    if (!allLoading.uploadLoading) {
      getAllMedia();
    }
  }, [allLoading.uploadLoading, activeTab, page]);

  useEffect(() => {
    if (!isSelectContentDialogOpen) {
      setContentData({
        title: "",
        description: "",
        file: null,
        files: [],
        contentType: "",
        textContent: "",
      });
    }
  }, [isSelectContentDialogOpen]);

  // useEffect(() => {
  //   if (openSelectedMedia) {
  //     setIsSelectContentDialogOpen(true);
  //   }
  // }, [openSelectedMedia]);

  return (
    <div className="relative min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
      {/* Uploading Status Banner */}
      {allLoading.uploadLoading && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="font-medium">Uploading media... Please wait</span>
            </div>
          </div>
        </div>
      )}

      {/* Clean Header */}
      <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 shadow-sm border border-gray-200 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-between items-start sm:items-center mb-4 sm:mb-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">
              Media Gallery
            </h1>
            <p className="text-xs sm:text-sm text-gray-600">
              Manage all your digital memories in one place - photos, videos, audio, and text
            </p>
          </div>
          <button
            onClick={handleAddNew}
            disabled={allLoading.uploadLoading}
            className={`w-full sm:w-auto px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-300 ${
              allLoading.uploadLoading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white hover:shadow-lg'
            }`}
          >
            {allLoading.uploadLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="hidden xs:inline">Uploading...</span>
                <span className="xs:hidden">Uploading...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span className="hidden xs:inline">Add New Media</span>
                <span className="xs:hidden">Add Media</span>
              </>
            )}
          </button>
        </div>
        
        {/* Quick Add Options - Make all 4 options prominent */}
        <div className={`grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6 ${allLoading.uploadLoading ? 'opacity-50 pointer-events-none' : ''}`}>
          <button
            onClick={() => {
              setSelectedContentType('image');
              setIsSelectContentDialogOpen(true);
            }}
            disabled={allLoading.uploadLoading}
            className="group bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg sm:rounded-xl p-3 sm:p-5 hover:shadow-lg transition-all duration-300 hover:scale-105 hover:border-[#4A90E2] disabled:cursor-not-allowed">
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="p-2 sm:p-3 bg-white rounded-lg sm:rounded-xl group-hover:bg-[#4A90E2] transition-all duration-300">
                <Image className="w-6 h-6 sm:w-8 sm:h-8 text-[#4A90E2] group-hover:text-white" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800 text-sm sm:text-base">Add Photos</p>
                <p className="text-xs text-gray-600 mt-1 hidden sm:block">Upload or capture images</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => {
              setSelectedContentType('video');
              setIsSelectContentDialogOpen(true);
            }}
            disabled={allLoading.uploadLoading}
            className="group bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-lg sm:rounded-xl p-3 sm:p-5 hover:shadow-lg transition-all duration-300 hover:scale-105 hover:border-green-500 disabled:cursor-not-allowed">
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="p-2 sm:p-3 bg-white rounded-lg sm:rounded-xl group-hover:bg-green-500 transition-all duration-300">
                <Video className="w-6 h-6 sm:w-8 sm:h-8 text-green-500 group-hover:text-white" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800 text-sm sm:text-base">Add Videos</p>
                <p className="text-xs text-gray-600 mt-1 hidden sm:block">Record or upload videos</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => {
              setSelectedContentType('audio');
              setIsSelectContentDialogOpen(true);
            }}
            disabled={allLoading.uploadLoading}
            className="group bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 rounded-lg sm:rounded-xl p-3 sm:p-5 hover:shadow-lg transition-all duration-300 hover:scale-105 hover:border-purple-500 disabled:cursor-not-allowed">
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="p-2 sm:p-3 bg-white rounded-lg sm:rounded-xl group-hover:bg-purple-500 transition-all duration-300">
                <Mic className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500 group-hover:text-white" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800 text-sm sm:text-base">Add Audio</p>
                <p className="text-xs text-gray-600 mt-1 hidden sm:block">Record voice or sounds</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => {
              setSelectedContentType('text');
              setIsSelectContentDialogOpen(true);
            }}
            disabled={allLoading.uploadLoading}
            className="group bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-200 rounded-lg sm:rounded-xl p-3 sm:p-5 hover:shadow-lg transition-all duration-300 hover:scale-105 hover:border-amber-500 disabled:cursor-not-allowed">
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="p-2 sm:p-3 bg-white rounded-lg sm:rounded-xl group-hover:bg-amber-500 transition-all duration-300">
                <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-amber-500 group-hover:text-white" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800 text-sm sm:text-base">Add Text</p>
                <p className="text-xs text-gray-600 mt-1 hidden sm:block">Write notes or stories</p>
              </div>
            </div>
          </button>
        </div>
        
        {/* Media Type Filter Tabs */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mb-4 sm:mb-6">
          <button
            onClick={() => setActiveTab('')}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base flex items-center justify-center gap-1 sm:gap-2 ${
              activeTab === ''
                ? 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Grid3x3 className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
            <span className="hidden xs:inline">All Media</span>
            <span className="xs:hidden">All</span>
          </button>
          <button
            onClick={() => setActiveTab('image')}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base flex items-center justify-center gap-1 sm:gap-2 ${
              activeTab === 'image'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            <Image className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
            <span className="hidden xs:inline">Images ({getCountByType("image")})</span>
            <span className="xs:hidden">Photos ({getCountByType("image")})</span>
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base flex items-center justify-center gap-1 sm:gap-2 ${
              activeTab === 'video'
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                : 'bg-green-50 text-green-700 hover:bg-green-100'
            }`}
          >
            <Video className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
            <span className="hidden xs:inline">Videos ({getCountByType("video")})</span>
            <span className="xs:hidden">Videos ({getCountByType("video")})</span>
          </button>
          <button
            onClick={() => setActiveTab('audio')}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base flex items-center justify-center gap-1 sm:gap-2 ${
              activeTab === 'audio'
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
            }`}
          >
            <Mic className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
            <span className="hidden xs:inline">Audio ({getCountByType("audio")})</span>
            <span className="xs:hidden">Audio ({getCountByType("audio")})</span>
          </button>
          <button
            onClick={() => setActiveTab('text')}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base flex items-center justify-center gap-1 sm:gap-2 ${
              activeTab === 'text'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <FileText className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
            <span className="hidden xs:inline">Text ({getCountByType("text")})</span>
            <span className="xs:hidden">Text ({getCountByType("text")})</span>
          </button>
        </div>
        
        {/* File Size Guidelines */}
        <div className="hidden bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 sm:mb-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-blue-800 mb-2">File Upload Guidelines</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-blue-700">
                <div className="flex items-center gap-2">
                  <Image className="w-4 h-4 text-blue-600" />
                  <span>Images: Max 10MB</span>
                </div>
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-green-600" />
                  <span>Videos: Max 100MB</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-purple-600" />
                  <span>Audio: Max 50MB</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-600" />
                  <span>Text: Max 5MB</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Photos</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">{allMedia.filter((m: any) => m.fileType === 'image').length}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50">
                <Image className="w-4 h-4 sm:w-5 sm:h-5 text-[#4A90E2]" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Videos</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">{allMedia.filter((m: any) => m.fileType === 'video').length}</p>
              </div>
              <div className="p-2 rounded-lg bg-green-50">
                <Video className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Audio</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">{allMedia.filter((m: any) => m.fileType === 'audio').length}</p>
              </div>
              <div className="p-2 rounded-lg bg-purple-50">
                <Mic className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Text</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">{allMedia.filter((m: any) => m.fileType === 'text').length}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 border border-gray-200 shadow-sm max-w-7xl mx-auto mt-4 sm:mt-6 transition-all duration-300 relative">
        {/* Uploading Overlay for Main Content */}
        {allLoading.uploadLoading && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-20 flex items-center justify-center rounded-lg sm:rounded-xl">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#425586] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Uploading Media</h3>
              <p className="text-sm text-gray-600 mb-4">
                Please wait while your media is being processed...
              </p>
              <div className="bg-gray-100 rounded-full h-2 w-64 mx-auto overflow-hidden">
                <div className="bg-gradient-to-r from-[#425586] to-[#4A90E2] h-full w-full animate-pulse"></div>
              </div>
            </div>
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 items-start sm:items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Media Collection
          </h2>
          <div className={`${allLoading.uploadLoading ? 'opacity-50 pointer-events-none' : ''}`}>
            <SearchAndFilter onFilterChange={handleFilterChange} />
          </div>
        </div>

          {allLoading.fetchLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
                <div className="w-16 h-16 border-4 border-[#425586] border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
              </div>
            </div>
          ) : isMounted && allMedia?.length === 0 ? (
            <div className="w-full flex justify-center py-8 sm:py-16">
              <div className="text-center max-w-lg px-4">
                <div className="mb-4 sm:mb-6">
                  <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-full flex items-center justify-center mx-auto shadow-lg">
                    <Folder className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">No Media Yet</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">Start building your collection by adding your first media</p>
                
                {/* Quick Add Buttons for Empty State */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-md mx-auto">
                  <button
                    onClick={() => {
                      setSelectedContentType('image');
                      setIsSelectContentDialogOpen(true);
                    }}
                    className="flex flex-col items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-all">
                    <Image className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A90E2]" />
                    <span className="text-xs font-medium text-gray-700">Add Photo</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setSelectedContentType('video');
                      setIsSelectContentDialogOpen(true);
                    }}
                    className="flex flex-col items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-all">
                    <Video className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                    <span className="text-xs font-medium text-gray-700">Add Video</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setSelectedContentType('audio');
                      setIsSelectContentDialogOpen(true);
                    }}
                    className="flex flex-col items-center gap-2 p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-all">
                    <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500" />
                    <span className="text-xs font-medium text-gray-700">Add Audio</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setSelectedContentType('text');
                      setIsSelectContentDialogOpen(true);
                    }}
                    className="flex flex-col items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-all">
                    <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />
                    <span className="text-xs font-medium text-gray-700">Add Text</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <MediaGallery
                allMedia={filteredMedia}
                activeTab={activeTab}
                // setOpenSelectedMedia={setOpenSelectedMedia}
                // setUpdateData={setUpdateData}
                setSelectedMediaId={setSelectedMediaId}
                setOpenDeleteDialog={setOpenDeleteDialog}
              />

              <Pagination
                page={page}
                setPage={setPage}
                hasMore={filteredMedia.length >= 6}
              />
            </>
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
    </div>
  );
};

export default Page;