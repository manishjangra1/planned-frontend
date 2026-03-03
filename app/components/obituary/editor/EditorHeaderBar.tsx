'use client';

import React from 'react';
import {
  Save, Eye, Undo2, Redo2, Maximize2, Minimize2, HelpCircle, Check, Loader2,
} from 'lucide-react';
import { EDITOR_CONFIGS, type ObituaryEditorType } from './editorConfig';

interface EditorHeaderBarProps {
  type: ObituaryEditorType;
  isSaving: boolean;
  saveStatus: 'saved' | 'saving' | 'unsaved';
  onSave: () => void;
  onPreview: () => void;
  /** When provided, overrides the preview button label (e.g. "Editor" when already on preview). Default: "Preview" */
  previewButtonLabel?: string;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
  onHelp?: () => void;
  badge?: React.ReactNode;
  headerActions?: React.ReactNode;
}

export const EditorHeaderBar: React.FC<EditorHeaderBarProps> = ({
  type,
  isSaving,
  saveStatus,
  onSave,
  onPreview,
  previewButtonLabel = 'Preview',
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isFullScreen,
  onToggleFullScreen,
  onHelp,
  badge,
  headerActions,
}) => {
  const config = EDITOR_CONFIGS[type];
  const { accentColor } = config;

  return (
    <div className="relative z-10 bg-gradient-to-r from-stone-50 via-white to-stone-50 border-b border-stone-200/80 px-3 sm:px-5 py-1.5 "style={{ zIndex: 0 }}>
      {/* Accent line at top */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${accentColor.line}`} />

      <div className="flex items-center justify-between gap-3">
        {/* Left: Title + badge */}
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-stone-800 tracking-tight leading-none whitespace-nowrap">
            {config.title}
          </h1>
          {badge}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          {/* Undo/Redo (only if handlers provided) */}
          {onUndo && (
            <button
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo (Ctrl+Z)"
              className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${
                !canUndo
                  ? 'text-stone-300 cursor-not-allowed'
                  : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'
              }`}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onRedo && (
            <button
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo (Ctrl+Y)"
              className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${
                !canRedo
                  ? 'text-stone-300 cursor-not-allowed'
                  : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'
              }`}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Fullscreen toggle */}
          {onToggleFullScreen && (
            <button
              onClick={onToggleFullScreen}
              aria-label={isFullScreen ? 'Exit full screen' : 'Enter full screen'}
              className="flex items-center justify-center w-7 h-7 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-md transition-all"
              title={isFullScreen ? 'Exit Full Screen' : 'Full Screen'}
            >
              {isFullScreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          {(onUndo || onToggleFullScreen) && headerActions && (
            <div className="w-px h-4 bg-stone-200 mx-0.5 hidden sm:block" role="separator" aria-orientation="vertical" />
          )}

          {/* Type-specific header actions slot */}
          {headerActions}

          {/* Save button (state shown on button: Save | Saving... | Saved) */}
          <button
            onClick={onSave}
            disabled={isSaving}
            aria-label={isSaving ? 'Saving...' : saveStatus === 'saved' ? 'All changes saved' : 'Save (Ctrl+S)'}
            aria-busy={isSaving}
            data-tour="save-button"
            className={`relative flex items-center gap-1 px-3 py-1.5 bg-gradient-to-b ${accentColor.gradient} text-white rounded-md ${accentColor.hoverGradient} active:opacity-90 transition-all text-xs font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none`}
          >
            {isSaving ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : saveStatus === 'saved' ? (
              <Check className="w-3 h-3" />
            ) : (
              <Save className="w-3 h-3" />
            )}
            {isSaving ? 'Saving...' : saveStatus === 'saved' ? 'Saved' : 'Save'}
          </button>

          {/* Preview / Editor toggle button */}
          <button
            onClick={onPreview}
            aria-label={`${previewButtonLabel} (Ctrl+P)`}
            className="flex items-center gap-1 px-2 py-1.5 bg-stone-100 text-stone-600 rounded-md hover:bg-stone-200 hover:text-stone-800 transition-all text-xs font-medium border border-stone-200/80"
          >
            <Eye className="w-3 h-3" />
            <span className="hidden sm:inline">{previewButtonLabel}</span>
          </button>

          {/* Help button */}
          {onHelp && (
            <button
              onClick={onHelp}
              aria-label="Help and keyboard shortcuts"
              className="flex items-center justify-center w-7 h-7 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-md transition-all"
              title="Help & Keyboard Shortcuts (?)"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditorHeaderBar;
