/**
 * Shared type definitions for the obituary editor system.
 * Consolidates types that were previously duplicated across trifold, booklet, video, and voice editors.
 */

// ─── Enums & Literal Types ───────────────────────────────────────────────────

export type ObituaryType = 'trifold' | 'booklet' | 'video' | 'audio' | 'death-notice';

export type ContentStatus = 'draft' | 'pending' | 'published' | 'rejected';

export type ReleaseTrigger = 'manual' | 'date' | 'death_certificate';

/** Image frame shapes for trifold editor */
export type TrifoldImageFrameType = 'square' | 'rectangle' | 'oval' | 'circle';

// Re-export booklet ImageFrameType from its canonical source
export type {
  ImageFrameType as BookletImageFrameType,
  BookletElement,
  BookletPage,
  BookletTemplateData,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';

// ─── Trifold Types ───────────────────────────────────────────────────────────

export interface TrifoldData {
  template?: string; // TrifoldTemplateType or custom template ID
  backgroundColor?: string;
  page1: {
    section1: {
      intermentTitle: string;
      intermentLocationName: string;
      intermentAddress: string;
      receptionDetails: string;
      finalMessage: string;
    };
    section2: {
      heading: string;
      date: string;
      visitation: string;
      service: string;
      location: string;
      eventList: { label: string; description: string }[];
      survivedBy: string;
      precededBy: string;
      acknowledgement: string;
      pallbearers: string[];
    };
    section3: {
      name: string;
      bibleVerse: string;
      bibleVerseReference: string;
      bgImg: string;
      DOB: string;
      DOD: string;
    };
  };
  page2: {
    section1: {
      heading: string;
      description: string;
      bgImg1: string;
      bgImg2: string;
    };
    section2: {
      heading: string;
      description: string;
      bgImg: string;
    };
    section3: {
      title: string;
      content: string;
      author: string;
    };
  };
  graphics?: GraphicPlacement[];
}

export interface GraphicPlacement {
  id: string;
  name: string;
  url: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  page: 'page1' | 'page2';
  rotation?: number;
  templateId?: string;
}

export interface TrifoldFormatting {
  [fieldPath: string]: {
    fontFamily?: string;
    fontSize?: string;
    fontColor?: string;
    backgroundColor?: string;
    lineHeight?: string;
    letterSpacing?: string;
  };
}

// ─── Video Types ─────────────────────────────────────────────────────────────

export interface VideoSegment {
  id: string;
  type: 'intro' | 'photo' | 'video' | 'message' | 'outro';
  title: string;
  content: string;
  duration?: number;
  mediaUrl?: string;
  text?: string;
  transition?: 'fade' | 'slide' | 'zoom';
  edits?: {
    graphics?: Array<{
      id: string;
      url: string;
      startTime: number;
      endTime: number;
      x: number;
      y: number;
      width: number;
      height: number;
      rotation: number;
      scale: number;
    }>;
    frames?: Array<{
      id: string;
      frameShape: string;
      startTime: number;
      endTime: number;
    }>;
    backgrounds?: Array<{
      id: string;
      backgroundScreen: string;
      startTime: number;
      endTime: number;
    }>;
    mediaTransform?: {
      scale: number;
      positionX: number;
      positionY: number;
    };
  };
}

/** Which audio to play: recorded video sound, background music, or both. Saved with obituary so it applies everywhere (editor, preview, public). */
export type VideoObituaryAudioMode = 'video' | 'music' | 'both';

export interface VideoObituary {
  title: string;
  subtitle: string;
  segments: VideoSegment[];
  backgroundMusic?: string;
  /** When to play video segment sound vs background music. Default 'music' for backward compatibility. */
  audioMode?: VideoObituaryAudioMode;
  /** 0–1, used when audioMode is 'both'. Default 0.7. */
  musicVolume?: number;
  /** 0–1, used when audioMode is 'video' or 'both'. Default 1. */
  videoVolume?: number;
  totalDuration?: number;
  createdBy?: string;
  theme?: 'classic' | 'modern' | 'warm' | 'celebration' | 'serene' | 'twilight' | 'midnight' | 'rose' | 'ocean' | 'emerald' | 'royal' | 'ethereal';
  publicSlug?: string;
  type?: string;
  description?: string;
  selectedMedia?: { downloadUrl?: string } | string;
}

// ─── Voice Types ─────────────────────────────────────────────────────────────

export interface VoiceContent {
  selectedMedia: any;
  bio: string;
  description: string;
  profileImage: string | null | { downloadUrl?: string };
}

// ─── Shared API Types ────────────────────────────────────────────────────────

export interface ObituaryRecord {
  _id: string;
  type: ObituaryType;
  content: any;
  publicSlug?: string;
  status?: ContentStatus;
  releaseTrigger?: ReleaseTrigger;
  createdAt?: string;
  updatedAt?: string;
}

export interface ObituaryMutationResult {
  obituaryId: string;
  publicSlug?: string;
  isNew: boolean;
  response: any;
}

// ─── Trifold Character Limits ────────────────────────────────────────────────

export const TRIFOLD_CHAR_LIMITS = {
  MAX_HEADING_LENGTH: 50,
  MAX_DESCRIPTION_LENGTH: 800,
  MAX_NAME_LENGTH: 50,
  MAX_BIBLE_VERSE_LENGTH: 300,
  MAX_BIBLE_REFERENCE_LENGTH: 50,
  MAX_INTERMENT_TITLE_LENGTH: 50,
  MAX_INTERMENT_LOCATION_LENGTH: 100,
  MAX_INTERMENT_ADDRESS_LENGTH: 200,
  MAX_RECEPTION_DETAILS_LENGTH: 200,
  MAX_FINAL_MESSAGE_LENGTH: 200,
  MAX_POEM_TITLE_LENGTH: 50,
  MAX_POEM_CONTENT_LENGTH: 1000,
  MAX_POEM_AUTHOR_LENGTH: 100,
} as const;

// ─── Shared Utilities ────────────────────────────────────────────────────────

/**
 * Returns a Tailwind color class based on how close `count` is to `maxLength`.
 * Used for character limit counters in the trifold editor.
 */
export function getCounterColor(count: number, maxLength: number): string {
  if (count < maxLength * 0.5) return 'text-green-500';
  if (count < maxLength * 0.8) return 'text-yellow-500';
  if (count < maxLength) return 'text-orange-500';
  return 'text-red-600 font-bold animate-pulse';
}

/**
 * Default initial trifold data for new obituaries.
 */
export function getDefaultTrifoldData(): TrifoldData {
  return {
    template: undefined,
    backgroundColor: undefined,
    page1: {
      section1: {
        intermentTitle: 'Final Resting Place',
        intermentLocationName: '',
        intermentAddress: '',
        receptionDetails: '',
        finalMessage: '',
      },
      section2: {
        heading: 'Order of Service',
        date: '',
        visitation: '',
        service: '',
        location: '',
        eventList: [{ label: '', description: '' }],
        pallbearers: [],
        survivedBy: '',
        precededBy: '',
        acknowledgement: '',
      },
      section3: {
        name: '',
        bibleVerse: '',
        bibleVerseReference: '',
        bgImg: '',
        DOB: '',
        DOD: '',
      },
    },
    page2: {
      section1: {
        heading: 'Obituary',
        description: '',
        bgImg1: '',
        bgImg2: '',
      },
      section2: {
        heading: 'Acknowledgments',
        description: '',
        bgImg: '',
      },
      section3: {
        title: 'A Life Well Lived',
        content: '',
        author: '',
      },
    },
  };
}

/**
 * Default initial video obituary data.
 */
export function getDefaultVideoObituary(): VideoObituary {
  return {
    title: 'In Loving Memory',
    subtitle: 'A Life Well Lived',
    segments: [
      {
        id: '1',
        type: 'intro',
        title: 'Opening',
        content: 'A beautiful life remembered',
        duration: 5,
        transition: 'fade',
      },
    ],
    backgroundMusic: '',
    createdBy: '',
    theme: 'classic',
  };
}

/**
 * Extract obituary ID from various API response structures.
 */
export function getObituaryIdFromResponse(response: any): string | null {
  return (
    response?.data?.data?.obituary?._id ||
    response?.data?.obituary?._id ||
    response?.data?.data?._id ||
    response?.data?._id ||
    null
  );
}
