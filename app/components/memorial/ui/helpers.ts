import { getAccessibleImageUrl } from "@/app/utils/imageUtils"

export const getMediaFromTimeline = (item: any) => {
  const mediaItems: { url: string; type: "image" | "video" }[] = [];

  // 1. Linked Media from Gallery
  if (item.media && Array.isArray(item.media)) {
    item.media.forEach((m: any) => {
      if (m.mediaId) {
        const media = m.mediaId;
        const url = getAccessibleImageUrl(media.downloadUrl || media.filePath);
        if (url) {
          mediaItems.push({
            url,
            type: media.fileType === "video" ? "video" : "image"
          });
        }
      }
    });
  }

  // 2. Direct Images
  if (item.images && Array.isArray(item.images)) {
    item.images.forEach((img: any) => {
      const url = typeof img === 'string' ? img : img.url || img.downloadUrl;
      if (url) {
        mediaItems.push({ url, type: "image" });
      }
    });
  }

  // 3. Standalone Video
  if (item.video) {
    let videoUrl = "";
    if (typeof item.video === 'string') {
      videoUrl = item.video;
    } else if (item.video.downloadUrl) {
      videoUrl = item.video.downloadUrl;
    } else if (item.video.url) {
      videoUrl = item.video.url;
    }

    const url = getAccessibleImageUrl(videoUrl);
    if (url) {
      mediaItems.push({ url, type: "video" });
    }
  }

  return mediaItems;
};
