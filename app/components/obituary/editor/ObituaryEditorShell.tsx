'use client';

import React from 'react';
import { EditorHeaderBar } from './EditorHeaderBar';
import { UnifiedToolbar } from './UnifiedToolbar';
import { EDITOR_CONFIGS, type ObituaryEditorType } from './editorConfig';

interface ObituaryEditorShellProps {
  type: ObituaryEditorType;
  isSaving: boolean;
  saveStatus: 'saved' | 'saving' | 'unsaved';
  onSave: () => void;
  onPreview: () => void;
  /** Override preview button label (e.g. "Editor" when on preview step). Default: "Preview" */
  previewButtonLabel?: string;

  // Optional undo/redo
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;

  // Optional fullscreen
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;

  // Optional help
  onHelp?: () => void;

  // Slots
  badge?: React.ReactNode;
  headerActions?: React.ReactNode;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
}

export const ObituaryEditorShell: React.FC<ObituaryEditorShellProps> = ({
  type,
  isSaving,
  saveStatus,
  onSave,
  onPreview,
  previewButtonLabel,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isFullScreen,
  onToggleFullScreen,
  onHelp,
  badge,
  headerActions,
  toolbar,
  children,
}) => {
  const config = EDITOR_CONFIGS[type];

  return (
    <div
      className={`${
        isFullScreen
          ? 'fixed inset-0 z-[50] w-screen h-[100dvh]'
          : 'relative'
      } bg-gray-50 transition duration-300`}
      role={isFullScreen ? 'dialog' : undefined}
      aria-modal={isFullScreen || undefined}
    >
      <div className="flex flex-col overflow-hidden h-full relative" role="main">
        {/* Header Bar (hidden in fullscreen) */}
        {!isFullScreen && (
          <EditorHeaderBar
            type={type}
            isSaving={isSaving}
            saveStatus={saveStatus}
            onSave={onSave}
            onPreview={onPreview}
            previewButtonLabel={previewButtonLabel}
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={onUndo}
            onRedo={onRedo}
            isFullScreen={isFullScreen}
            onToggleFullScreen={onToggleFullScreen}
            onHelp={onHelp}
            badge={badge}
            headerActions={headerActions}
          />
        )}

        {/* Top toolbar (booklet style) */}
        {config.toolbarPosition === 'top' && toolbar && (
          <UnifiedToolbar position="top">{toolbar}</UnifiedToolbar>
        )}

        {/* Sidebar + Canvas layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left sidebar toolbar (trifold style) */}
          {config.toolbarPosition === 'left' && toolbar && (
            <UnifiedToolbar position="left">{toolbar}</UnifiedToolbar>
          )}

          {/* Canvas / main content area */}
          <div className={`flex-1 ${config.toolbarPosition === 'none' ? 'overflow-auto' : 'overflow-hidden'}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ObituaryEditorShell;
