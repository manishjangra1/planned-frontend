import React, { useState } from "react";
import ImageCard from "./ImageCard";
import VideoCard from "./VideoCard";
import TextCard from "./TextCard";
import AudioPlayer from "@/app/components/slideshow/AudioPlayer";
import { MediaItem } from "@/app/types/media.types";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import { X } from "lucide-react";

interface MediaGalleryProps {
  allMedia: MediaItem[];
  activeTab: string;
  setSelectedMediaId: (id: string) => void;
  setOpenDeleteDialog: any;
}

const MediaGallery: React.FC<MediaGalleryProps> = ({
  allMedia,
  activeTab,
  setSelectedMediaId,
  setOpenDeleteDialog,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  const handleItemClick = (item: MediaItem) => {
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

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMedia.map((item) => (
          <div key={item._id} className="group relative">
            {(activeTab === "image" || (activeTab === "" && item.fileType === "image")) && (
              <ImageCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
              />
            )}

            {(activeTab === "video" || (activeTab === "" && item.fileType === "video")) && (
              <VideoCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
              />
            )}

            {(activeTab === "text" || (activeTab === "" && item.fileType === "text")) && (
              <TextCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
              />
            )}

            {(activeTab === "audio" || (activeTab === "" && item.fileType === "audio")) && (
              <AudioPlayer
                item={item}
                onEdit={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
              />
            )}
          </div>
        ))}
      </div>

      {/* Dialog for Media Preview */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          style: {
            backgroundColor: "#111827",
            borderRadius: "1rem",
            overflow: "hidden",
            padding: 0,
          },
        }}
      >
        <DialogContent className="relative !p-0 md:min-h-[60vh] md:h-[90vh] flex items-center justify-center">
          <IconButton
            aria-label="close"
            onClick={() => setOpenDialog(false)}
            sx={{
              position: "absolute",
              right: 16,
              top: 16,
              color: "white",
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(4px)",
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.2)",
              },
            }}
          >
            <X />
          </IconButton>

          {selectedItem && (
            <div className="w-full h-full flex items-center justify-center p-4">
              {selectedItem.fileType === "image" && (
                <img
                  src={selectedItem.downloadUrl}
                  alt={selectedItem.title || "Selected Image"}
                  className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-white/10"
                />
              )}

              {selectedItem.fileType === "video" && (
                <video
                  controls
                  autoPlay
                  src={selectedItem.downloadUrl}
                  className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-white/10"
                >
                  Your browser does not support the video tag.
                </video>
              )}

              {selectedItem.fileType === "audio" && (
                <div className="bg-gray-900 text-white p-6 rounded-xl shadow-xl w-full max-w-xl">
                  <h2 className="text-xl font-semibold mb-3 text-center">{selectedItem.title || "Audio Playback"}</h2>
                  <audio controls src={selectedItem.downloadUrl} className="w-full">
                    Your browser does not support the audio element.
                  </audio>
                  {selectedItem.description && (
                    <p className="mt-4 text-sm text-gray-400 text-center">{selectedItem.description}</p>
                  )}
                </div>
              )}

              {selectedItem.fileType === "text" && (
                <div className="bg-white p-6 rounded-xl shadow-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto">
                  <h3 className="text-2xl font-bold mb-4">{selectedItem.title || "Text Content"}</h3>
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                    {selectedItem.textContent || "No content available."}
                  </p>
                  {selectedItem.description && (
                    <p className="mt-4 text-sm text-gray-600">{selectedItem.description}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MediaGallery;
