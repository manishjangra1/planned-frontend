'use client';

import { X, Image as ImageIcon, Video, LayoutGrid, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import MediaGallery from '@/app/components/gallery/MediaGallery';
import Pagination from '@/app/components/gallery/Pagination';

interface GallerySelectionModalProps {
  open: boolean;
  onClose: () => void;
  filteredMedia: any[];
  selectedItems: any[];
  galleryPage: number;
  setGalleryPage: (page: number) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleSelection: (item: any) => void;
  onConfirm: () => void;
}

const ITEMS_PER_PAGE = 8;

const tabs = [
  { id: '', label: 'All', icon: LayoutGrid },
  { id: 'image', label: 'Images', icon: ImageIcon },
  { id: 'video', label: 'Videos', icon: Video },
];

export default function GallerySelectionModal({
  open,
  onClose,
  filteredMedia,
  selectedItems,
  galleryPage,
  setGalleryPage,
  activeTab,
  setActiveTab,
  onToggleSelection,
  onConfirm,
}: GallerySelectionModalProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xl"
      fullWidth
      PaperProps={{
        style: {
          borderRadius: '1rem',
          overflow: 'hidden',
          maxHeight: '90vh',
        },
      }}
    >
      <DialogContent className="p-0 bg-gray-50 flex flex-col h-[80vh] sm:h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-white border-b border-gray-200 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Select from Gallery</h3>
            <p className="text-sm text-gray-500">{selectedItems.length} items selected</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={selectedItems.length === 0}
              className="px-6 py-2 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-medium shadow-md hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Selected
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-4 sm:px-6 py-2 bg-white border-b border-gray-100 gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setGalleryPage(1);
              }}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#425586] text-white shadow-md'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Pagination bar - always visible so users can go to next/previous page */}
        {filteredMedia.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-white border-b border-gray-100">
            <span className="text-sm text-gray-500">
              Page {galleryPage} of {Math.ceil(filteredMedia.length / ITEMS_PER_PAGE)} · {filteredMedia.length} items
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={galleryPage <= 1}
                onClick={() => setGalleryPage(Math.max(1, galleryPage - 1))}
                aria-label="Previous page"
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                disabled={galleryPage >= Math.ceil(filteredMedia.length / ITEMS_PER_PAGE)}
                onClick={() => setGalleryPage(galleryPage + 1)}
                aria-label="Next page"
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Gallery Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <MediaGallery
            allMedia={filteredMedia.filter(m => m.fileType === 'image' || m.fileType === 'video')}
            activeTab={activeTab}
            setSelectedMediaId={() => {}}
            setOpenDeleteDialog={() => {}}
            page={galleryPage}
            itemsPerPage={ITEMS_PER_PAGE}
            selectionMode={true}
            selectedIds={selectedItems.map(i => i._id)}
            onToggleSelection={onToggleSelection}
          />
          <Pagination
            page={galleryPage}
            setPage={setGalleryPage}
            hasMore={filteredMedia.length > galleryPage * ITEMS_PER_PAGE}
            totalItems={filteredMedia.length}
            itemsPerPage={ITEMS_PER_PAGE}
          />
        </div>

        {/* Selected Preview Bar */}
        <AnimatePresence>
          {selectedItems.length > 0 && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="p-4 bg-white border-t border-gray-200 flex items-center gap-4 overflow-x-auto no-scrollbar shadow-[0_-4px_10px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-[#425586] text-white text-[10px] font-bold rounded uppercase whitespace-nowrap">
                  Selected
                </span>
                <span className="text-sm font-bold text-gray-700">{selectedItems.length}</span>
              </div>
              <div className="flex gap-3">
                {selectedItems.map((item) => (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative group w-14 h-14 flex-shrink-0"
                  >
                    {item.fileType === 'video' ? (
                      <div className="w-full h-full rounded-lg border border-gray-200 bg-gray-900 flex items-center justify-center overflow-hidden">
                        <video src={item.downloadUrl} className="w-full h-full object-cover opacity-60" />
                        <Video className="w-4 h-4 text-white absolute" />
                      </div>
                    ) : (
                      <img
                        src={item.downloadUrl || item.url}
                        alt=""
                        className="w-full h-full object-cover rounded-lg border border-gray-200"
                      />
                    )}
                    <button
                      onClick={() => onToggleSelection(item)}
                      className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
