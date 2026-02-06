import React, { useState, useEffect } from 'react';
import { Image, Play, FileText, Music, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatFileSize } from '@/app/utils/helpers';
import CustomTabs from './CustomTabs';
import { toast } from 'sonner';
// import LazyImg from '@/app/components/shared/LazyImg';

interface MediaItem {
  _id: string;
  downloadUrl: string;
  title: string;
  fileType: 'image' | 'audio' | 'video' | 'text';
  fileSize?: number;
  slideText?: string; // Optional text for image slides
}

interface GalleryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectMedia: string;
  setSelectMedia: React.Dispatch<React.SetStateAction<string>>;
  allMedia: MediaItem[];
  editSlides: MediaItem[];
  setEditSlides: React.Dispatch<React.SetStateAction<MediaItem[]>>;
}

const GalleryDialog: React.FC<GalleryDialogProps> = ({
  isOpen,
  onClose,
  selectMedia,
  setSelectMedia,
  allMedia,
  editSlides,
  setEditSlides,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Reset page when tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectMedia]);

  if (!isOpen) return null;

  // Filter media by selected type (only image and text for slideshow)
  const filteredMedia = allMedia.filter((item) => 
    item.fileType === selectMedia && (item.fileType === 'image' || item.fileType === 'text')
  );
  
  // Calculate pagination
  const totalPages = Math.ceil(filteredMedia.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredMedia.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };
console.log(allMedia, 'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk');

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50">
      <div className="bg-white px-4 py-6 rounded-lg shadow-lg xl:max-w-[820px] max-w-[90%]">
        <div>
          <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
            <Image className="w-5 h-5 mr-2 text-blue-600" />
            Add Media
          </h4>
          <CustomTabs activeTab={selectMedia} setActiveTab={setSelectMedia} isAdd={false} />
          <div className="rounded-xl p-3 mb-4 text-center transition-colors bg-blue-50/30 max-h-[calc(100vh-300px)] overflow-y-auto overflow-x-hidden">
            {currentItems.length > 0 ? (
              <div className="grid md:grid-cols-3 grid-cols-2 gap-4">
                {currentItems.map((item) => (
                  <div key={item._id} className="group relative z-10">
                    <div
                      className={`bg-gray-100 border-2 cursor-pointer ${
                        editSlides.some((e) => e._id === item._id) ? 'border-blue-500' : 'border-gray-300'
                      } rounded-2xl z-10 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}
                      onClick={() => {
                        if (editSlides.length >= 20 && !editSlides.some((e) => e._id === item._id)) {
                          toast.error('You can only add up to 20 slides');
                          return;
                        }
                        
                        if (!editSlides.some((e) => e._id === item._id)) {
                          setEditSlides([...editSlides, item]);
                        } else {
                          setEditSlides(editSlides.filter((e) => e._id !== item._id));
                        }
                      }}
                    >
                      <div
                        className={`h-26 flex items-center justify-center overflow-hidden ${
                          item.fileType === 'image'
                            ? 'bg-gradient-to-br from-blue-200 to-indigo-200'
                            : item.fileType === 'video'
                            ? 'bg-gradient-to-br from-red-200 to-pink-200'
                            : item.fileType === 'text'
                            ? 'bg-gradient-to-br from-gray-200 to-gray-300'
                            : 'bg-gradient-to-br from-purple-200 to-pink-200'
                        }`}
                      >
                        {item.fileType === 'image' && (
                          <img
                            src={item.downloadUrl}
                            alt={item.title}
                            className="w-full z-20 h-full object-cover"
                            crossOrigin="anonymous"
                            referrerPolicy="no-referrer"
                          />
                        )}
                        {item.fileType === 'video' && <Play className="w-16 h-16 text-white/80" />}
                        {item.fileType === 'text' && <FileText className="w-16 h-16 text-white/80" />}
                        {item.fileType === 'audio' && <Music className="w-16 h-16 text-white/80" />}
                      </div>
                      <div className="text-center p-2 flex justify-between">
                        <span>{item.title.length > 10 ? `${item.title.slice(0, 10)}...` : item.title}</span>
                        <span className="pl-2 text-sm text-amber-600">{formatFileSize(item.fileSize)}</span>
                      </div>
                      {editSlides.some((e) => e._id === item._id) && (
                        <div className="bg-blue-400 w-[22px] h-[22px] flex justify-center items-center absolute top-2 z-50 right-2 group-hover:opacity-100 transition-opacity rounded-full">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-gray-500">
                No {selectMedia} files found
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </button>
              
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages} ({filteredMedia.length} items)
              </span>
              
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          )}
        </div>
        <div className="flex justify-end w-full space-x-4">
          <button
            className="px-6 py-2.5 text-gray-600 bg-white border border-gray-300 rounded-xl font-medium hover:bg-blue-50/40 transition-all duration-200"
            onClick={onClose}
            aria-label="Cancel add images"
          >
            Cancel
          </button>
          <button
            className="px-8 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 hover:scale-105"
            onClick={onClose}
            aria-label="Save selected images"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default GalleryDialog;
