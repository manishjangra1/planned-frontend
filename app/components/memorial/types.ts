export interface MemorialProfileData {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  dateOfBirth?: string;
  dateOfDeath?: string;
  location?: string;
  address?: string;
  description?: string;
  quote?: string;
  profileImage?: {
    downloadUrl?: string;
  };
  backgroundImages?: Array<{
    downloadUrl?: string;
  }>;
  profile?: {
    bio?: string;
    avatar?: string;
  };
  publicProfileSlug?: string;
  likeCount?: number;
  viewCount?: number;
  isLikedByCurrentUser?: boolean;
}

export interface MemorialTimelineItem {
  _id?: string;
  year?: number;
  title?: string;
  heading?: string;
  description?: string;
  content?: string;
  location?: string;
  isHighlight?: boolean;
  images?: Array<{ url: string; originalName?: string }>;
  media?: Array<{
    mediaId?: {
      _id?: string;
      downloadUrl?: string;
      filePath?: string;
      fileType?: string;
      originalName?: string;
    };
  }>;
  video?: string | { downloadUrl?: string; url?: string };
}

export interface MemorialGalleryItem {
  _id?: string;
  fileType?: string;
  downloadUrl?: string;
  filePath?: string;
  location?: string;
  url?: string;
  title?: string;
  name?: string;
  fileName?: string;
  description?: string;
  textContent?: string;
  date?: string;
  duration?: string;
  fileSize?: number;
  image?: string;
}

export interface MemorialSlideshowData {
  _id?: string;
  type?: string;
  title?: string;
  description?: string;
  mediaIds?: any[];
  slideShowMetaData?: {
    backgroundMusic?: any[];
    [key: string]: any;
  };
}

export interface MemorialObituaryItem {
  _id?: string;
  type?: string;
  publicSlug?: string;
  content?: {
    section1?: {
      heading?: string;
    };
    [key: string]: any;
  };
  createdAt?: string;
}

export interface MemorialMessage {
  _id?: string;
  profileId?: string;
  name?: string;
  message?: string;
  isApproved?: boolean;
  isVisible?: boolean;
  createdAt?: string;
  formattedDate?: string;
}

export interface MemorialTabConfig {
  id: string;
  label: string;
  position?: string;
}

export interface PopupState {
  isOpen: boolean;
  mediaType: "video" | "image" | null;
  mediaItems: { url: string; type: "video" | "image" }[];
  initialIndex: number;
}

export interface MemorialViewProps {
  profileData: MemorialProfileData;
  timelineData: MemorialTimelineItem[];
  galleryData: MemorialGalleryItem[];
  slideshowData: MemorialSlideshowData | null;
  obituariesData: MemorialObituaryItem[];
  memorialMessages: MemorialMessage[];
  loading: boolean;
  loadingMessages?: boolean;

  // Feature toggles
  enableLikes?: boolean;
  enableTributes?: boolean;
  showQRCode?: boolean;

  // Like state (managed by parent)
  likeCount?: number;
  isLiked?: boolean;
  onLike?: () => void;

  // Tribute callbacks
  onTributeSubmit?: (data: { name: string; message: string }) => Promise<void>;
  onTributeModalSubmit?: (data: { name: string; message: string }) => Promise<void>;
}
