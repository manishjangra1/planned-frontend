import { BookOpen, Film, Mic, FileText } from 'lucide-react';

export type ObituaryEditorType = 'trifold' | 'booklet' | 'video' | 'voice';

export interface EditorConfig {
  type: ObituaryEditorType;
  title: string;
  subtitle: string;
  icon: typeof FileText;
  accentColor: {
    gradient: string;
    hoverGradient: string;
    bg: string;
    text: string;
    border: string;
    ring: string;
    line: string;
  };
  previewUrl: string;
  toolbarPosition: 'left' | 'top' | 'none';
}

export const EDITOR_CONFIGS: Record<ObituaryEditorType, EditorConfig> = {
  trifold: {
    type: 'trifold',
    title: 'Trifold Editor',
    subtitle: 'Design a printable trifold memorial',
    icon: FileText,
    accentColor: {
      gradient: 'from-amber-500 to-amber-600',
      hoverGradient: 'hover:from-amber-600 hover:to-amber-700',
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200/60',
      ring: 'ring-amber-200',
      line: 'from-amber-300/0 via-amber-400/60 to-amber-300/0',
    },
    previewUrl: '/my-preview/obituary?type=trifold',
    toolbarPosition: 'left',
  },
  booklet: {
    type: 'booklet',
    title: 'Booklet Editor',
    subtitle: 'Create a multi-page memorial booklet',
    icon: BookOpen,
    accentColor: {
      gradient: 'from-blue-500 to-blue-600',
      hoverGradient: 'hover:from-blue-600 hover:to-blue-700',
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200/60',
      ring: 'ring-blue-200',
      line: 'from-blue-300/0 via-blue-400/60 to-blue-300/0',
    },
    previewUrl: '/my-preview/obituary?type=booklet',
    toolbarPosition: 'top',
  },
  video: {
    type: 'video',
    title: 'Video Memorial',
    subtitle: 'Create an inspiring video tribute',
    icon: Film,
    accentColor: {
      gradient: 'from-indigo-500 to-indigo-600',
      hoverGradient: 'hover:from-indigo-600 hover:to-indigo-700',
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      border: 'border-indigo-200/60',
      ring: 'ring-indigo-200',
      line: 'from-indigo-300/0 via-indigo-400/60 to-indigo-300/0',
    },
    previewUrl: '/my-preview/obituary?type=video',
    toolbarPosition: 'none',
  },
  voice: {
    type: 'voice',
    title: 'Voice Obituary',
    subtitle: 'Record a heartfelt audio tribute',
    icon: Mic,
    accentColor: {
      gradient: 'from-purple-500 to-purple-600',
      hoverGradient: 'hover:from-purple-600 hover:to-purple-700',
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      border: 'border-purple-200/60',
      ring: 'ring-purple-200',
      line: 'from-purple-300/0 via-purple-400/60 to-purple-300/0',
    },
    previewUrl: '/my-preview/obituary?type=audio',
    toolbarPosition: 'none',
  },
};
