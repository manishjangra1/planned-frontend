import React, { useState } from "react";
import ImageCard from "./ImageCard";
import VideoCard from "./VideoCard";
import TextCard from "./TextCard";
import AudioPreviewPlayer from "./AudioPreviewPlayer";
import AudioCard from "./AudioCard";
import { MediaItem } from "@/app/types/media.types";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import { X } from "lucide-react";
import { BrandingWatermark } from "../shared/Watermark";

interface MediaGalleryProps {
  allMedia: MediaItem[];
  activeTab: string;
  setSelectedMediaId: (id: string) => void;
  setOpenDeleteDialog: (open: boolean) => void;
  page: number;
  itemsPerPage?: number;
  selectionMode?: boolean;
  selectedIds?: string[];
  onToggleSelection?: (item: MediaItem) => void;
}

const MediaGallery: React.FC<MediaGalleryProps> = ({
  allMedia,
  activeTab,
  setSelectedMediaId,
  setOpenDeleteDialog,
  page,
  itemsPerPage = 20,
  selectionMode = false,
  selectedIds = [],
  onToggleSelection,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [playingMediaId, setPlayingMediaId] = useState<string | null>(null);

  const handleItemClick = (item: MediaItem) => {
    if (selectionMode && onToggleSelection) {
      onToggleSelection(item);
      return;
    }
    setPlayingMediaId("preview");
    setSelectedItem(item);
    setOpenDialog(true);
  };

  const handleDeleteClick = (id: string) => {
    setSelectedMediaId(id);
    setOpenDeleteDialog(true);
  };

  const filteredMedia = activeTab === ""
    ? allMedia
    : allMedia.filter((item) => item?.fileType === activeTab);

  // Paginate
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMedia = filteredMedia.slice(startIndex, endIndex);

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {paginatedMedia.map((item, index) => (
          <div key={item._id} className="group relative" style={{ animationDelay: `${index * 50}ms` }}>
            {(activeTab === "image" || (activeTab === "" && item.fileType === "image")) && (
              <ImageCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
                selectionMode={selectionMode}
                isSelected={selectedIds.includes(item._id)}
                index={index}
              />
            )}

            {(activeTab === "video" || (activeTab === "" && item.fileType === "video")) && (
              <VideoCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
                selectionMode={selectionMode}
                isSelected={selectedIds.includes(item._id)}
                index={index}
              />
            )}

            {(activeTab === "text" || (activeTab === "" && item.fileType === "text")) && (
              <TextCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
                selectionMode={selectionMode}
                isSelected={selectedIds.includes(item._id)}
                index={index}
              />
            )}

            {(activeTab === "audio" || (activeTab === "" && item.fileType === "audio")) && (
              <AudioCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
                currentPlayingId={playingMediaId}
                onPlay={(id: string) => setPlayingMediaId(id)}
                selectionMode={selectionMode}
                isSelected={selectedIds.includes(item._id)}
                index={index}
              />
            )}
          </div>
        ))}
      </div>

      {/* Dialog for Media Preview */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        aria-label="Media preview"
        maxWidth="lg"
        fullWidth
        fullScreen={false}
        PaperProps={{
          style: {
            backgroundColor: "#111827",
            borderRadius: "1rem",
            overflow: "hidden",
            padding: 0,
            margin: "1rem",
            maxHeight: "calc(100vh - 2rem)",
          },
        }}
      >
        <DialogContent className="relative !p-0 min-h-[50vh] sm:min-h-[60vh] h-[80vh] sm:h-[90vh] flex items-center justify-center">
          <IconButton
            aria-label="close"
            onClick={() => setOpenDialog(false)}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: "white",
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(4px)",
              zIndex: 1,
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.2)",
              },
            }}
          >
            <X />
          </IconButton>

          {selectedItem && (
            <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
              {selectedItem.fileType === "image" && selectedItem.downloadUrl && (
                <img
                  src={selectedItem.downloadUrl}
                  alt={selectedItem.title || "Selected Image"}
                  className="max-w-full max-h-[75vh] sm:max-h-[85vh] object-contain rounded-lg sm:rounded-xl shadow-2xl border border-white/10"
                  onError={(e) => {
                    // Prevent infinite retry loop
                    const img = e.currentTarget;
                    img.onerror = null;
                    img.style.display = 'none';
                  }}
                />
              )}

              {selectedItem.fileType === "video" && (
                <video
                  controls
                  autoPlay
                  src={selectedItem.downloadUrl}
                  className="max-w-full max-h-[75vh] sm:max-h-[85vh] object-contain rounded-lg sm:rounded-xl shadow-2xl border border-white/10"
                >
                  Your browser does not support the video tag.
                </video>
              )}

              {selectedItem.fileType === "audio" && (
                <AudioPreviewPlayer item={selectedItem} />
              )}

              {selectedItem.fileType === "text" && (
                <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-xl max-w-3xl w-full max-h-[75vh] sm:max-h-[85vh] overflow-y-auto mx-4">
                  <h3 className="text-xl sm:text-2xl font-bold mb-4">{selectedItem.title || "Text Content"}</h3>
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
                    {selectedItem.textContent || "No content available."}
                  </p>
                  {selectedItem.description && (
                    <p className="mt-4 text-sm text-gray-600">{selectedItem.description}</p>
                  )}
                </div>
              )}

              {(selectedItem.fileType === "video" || selectedItem.fileType === "audio") && (
                <BrandingWatermark className="absolute bottom-4 right-4 z-[100]" showMusicBlurb={true} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MediaGallery;
