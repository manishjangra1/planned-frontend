import type {
  MemorialProfileData,
  MemorialTimelineItem,
  MemorialGalleryItem,
  MemorialSlideshowData,
  MemorialObituaryItem,
  MemorialMessage,
} from "@/app/components/memorial/types"

/**
 * Adapts the preview page's separate API responses into the unified MemorialViewProps shape.
 * The public page's single response already matches, so this adapter is preview-only.
 */

export function adaptProfileData(profileResult: any): MemorialProfileData {
  if (!profileResult) return {} as MemorialProfileData;
  const data = profileResult.data?.data || profileResult.data?.user || profileResult.data || profileResult;
  return data as MemorialProfileData;
}

export function adaptMediaData(mediaResult: any): MemorialGalleryItem[] {
  if (!mediaResult) return [];

  let mediaData: any[] = [];
  if (mediaResult.data?.data?.files) {
    mediaData = mediaResult.data.data.files;
  } else if (mediaResult.data?.files) {
    mediaData = mediaResult.data.files;
  } else if (mediaResult.data?.data) {
    mediaData = mediaResult.data.data;
  } else if (mediaResult.data?.media) {
    mediaData = mediaResult.data.media;
  } else if (Array.isArray(mediaResult.data)) {
    mediaData = mediaResult.data;
  }

  return Array.isArray(mediaData) ? mediaData : [];
}

export function adaptTimelineData(timelineResult: any): MemorialTimelineItem[] {
  if (!timelineResult?.data) return [];

  let timeline: any[] = [];
  if (timelineResult.data.success && timelineResult.data.data?.moments) {
    timeline = timelineResult.data.data.moments;
  } else if (timelineResult.data.data?.moments) {
    timeline = timelineResult.data.data.moments;
  } else if (timelineResult.data.success && timelineResult.data.data) {
    timeline = timelineResult.data.data;
  } else if (Array.isArray(timelineResult.data)) {
    timeline = timelineResult.data;
  } else if (timelineResult.data.timeline) {
    timeline = timelineResult.data.timeline;
  } else if (timelineResult.data.data) {
    timeline = timelineResult.data.data;
  }

  return Array.isArray(timeline) ? timeline : [];
}

export function adaptSlideshowData(contentResult: any): MemorialSlideshowData | null {
  if (!contentResult?.data) return null;

  let content: any[] = [];
  if (contentResult.data.success && contentResult.data.data?.content) {
    content = contentResult.data.data.content;
  } else if (contentResult.data.data?.content) {
    content = contentResult.data.data.content;
  } else if (contentResult.data.success && contentResult.data.data) {
    content = contentResult.data.data;
  } else if (Array.isArray(contentResult.data)) {
    content = contentResult.data;
  } else if (contentResult.data.content) {
    content = contentResult.data.content;
  } else if (contentResult.data.data) {
    content = contentResult.data.data;
  }

  const processedContent = Array.isArray(content) ? content : [content].filter(Boolean);

  // Find slideshow content or return first item
  const slideshow = processedContent.find((c: any) => c?.type === 'slideshow') || processedContent[0];
  if (!slideshow) return null;

  return {
    _id: slideshow._id,
    type: slideshow.type,
    title: slideshow.title || '',
    description: slideshow.description || '',
    mediaIds: slideshow.mediaIds || [],
    slideShowMetaData: slideshow.slideShowMetaData || slideshow.slideshowMetaData || {},
  };
}

export function adaptObituaryData(obituaryResult: any): {
  obituaries: MemorialObituaryItem[];
  uniqueTypes: string[];
  typeCounts: Record<string, number>;
} {
  if (!obituaryResult?.data) return { obituaries: [], uniqueTypes: [], typeCounts: {} };

  let obituaryList: any[] = [];
  let uniqueTypes: string[] = [];
  let typeCounts: Record<string, number> = {};

  if (obituaryResult.data.success && obituaryResult.data.data) {
    obituaryList = obituaryResult.data.data.obituaries || [];
    uniqueTypes = obituaryResult.data.data.uniqueTypes || [];
    typeCounts = obituaryResult.data.data.typeCounts || {};
  } else if (obituaryResult.data.obituaries) {
    obituaryList = obituaryResult.data.obituaries;
    uniqueTypes = obituaryResult.data.uniqueTypes || [];
    typeCounts = obituaryResult.data.typeCounts || {};
  } else if (Array.isArray(obituaryResult.data)) {
    obituaryList = obituaryResult.data;
    uniqueTypes = [...new Set(obituaryList.map((o: any) => o.type))];
    typeCounts = obituaryList.reduce((acc: Record<string, number>, o: any) => {
      acc[o.type] = (acc[o.type] || 0) + 1;
      return acc;
    }, {});
  }

  return { obituaries: obituaryList, uniqueTypes, typeCounts };
}

export function adaptMemorialMessages(messagesRes: any, profileId: string): MemorialMessage[] {
  const validMessages = Array.isArray(messagesRes) ? messagesRes.map((msg: any) => ({
    _id: msg._id || Math.random().toString(),
    profileId: msg.profileId || profileId,
    name: msg.name || 'Anonymous',
    message: msg.message || '',
    isApproved: msg.isApproved,
    isVisible: msg.isVisible,
    createdAt: msg.createdAt,
    formattedDate: msg.formattedDate || (msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'Unknown date')
  })) : [];

  return validMessages;
}
