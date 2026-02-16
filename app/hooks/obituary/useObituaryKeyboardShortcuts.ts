'use client';

import { useEffect, useMemo } from 'react';

interface UseObituaryKeyboardShortcutsProps {
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onPreview?: () => void;
  onHelp?: () => void;
  onDelete?: () => void;
  enabled?: boolean;
}

/**
 * Keyboard shortcuts for obituary editors.
 *
 * Generalizes the trifold-only hook to work across all editor types.
 * Adds optional onDelete handler (for booklet element deletion via Delete key).
 *
 * Shortcuts:
 * - Ctrl/Cmd + Z       → Undo
 * - Ctrl/Cmd + Y       → Redo
 * - Ctrl/Cmd + Shift+Z → Redo (alternative)
 * - Ctrl/Cmd + S       → Save (prevents browser save dialog)
 * - Ctrl/Cmd + P       → Preview (prevents browser print dialog)
 * - ? or F1            → Toggle help panel (only outside text inputs)
 * - Delete/Backspace   → Delete selected element (only outside text inputs)
 */
export function useObituaryKeyboardShortcuts({
  onUndo,
  onRedo,
  onSave,
  onPreview,
  onHelp,
  onDelete,
  enabled = true,
}: UseObituaryKeyboardShortcutsProps) {
  const isMac = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    return (
      /Mac|iPod|iPhone|iPad/.test(navigator.platform || '') ||
      nav.userAgentData?.platform === 'macOS'
    );
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const isTextInput = (target: EventTarget | null): boolean => {
      if (!target || !(target instanceof HTMLElement)) return false;

      const tagName = target.tagName.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return true;
      }

      // Check for contenteditable (any truthy value, not just 'true')
      if (target.isContentEditable) {
        return true;
      }

      // Check for rich text editor data attributes (TipTap, Slate, ProseMirror)
      if (
        target.closest('[contenteditable="true"]') ||
        target.closest('[contenteditable="plaintext-only"]') ||
        target.closest('[data-slate-editor]') ||
        target.closest('.ProseMirror') ||
        target.closest('.tiptap')
      ) {
        return true;
      }

      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const modKey = isMac ? e.metaKey : e.ctrlKey;
      const key = e.key.toLowerCase();

      // Ctrl/Cmd + S → Save
      if (modKey && key === 's' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        onSave();
        return;
      }

      // Ctrl/Cmd + Shift + Z → Redo
      if (modKey && key === 'z' && e.shiftKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        onRedo();
        return;
      }

      // Ctrl/Cmd + Z → Undo
      if (modKey && key === 'z' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        onUndo();
        return;
      }

      // Ctrl/Cmd + Y → Redo
      if (modKey && key === 'y' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        onRedo();
        return;
      }

      // Ctrl/Cmd + P → Preview
      if (modKey && key === 'p' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        onPreview?.();
        return;
      }

      // ? → Toggle help (only when not in a text input)
      if (key === '?' && !modKey && !e.altKey && !isTextInput(e.target)) {
        e.preventDefault();
        onHelp?.();
        return;
      }

      // F1 → Toggle help
      if (e.key === 'F1' && !modKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        onHelp?.();
        return;
      }

      // Delete/Backspace → Delete selected element (only when not in text input)
      if (
        onDelete &&
        (e.key === 'Delete' || e.key === 'Backspace') &&
        !modKey &&
        !e.shiftKey &&
        !e.altKey &&
        !isTextInput(e.target)
      ) {
        e.preventDefault();
        onDelete();
        return;
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [enabled, isMac, onUndo, onRedo, onSave, onPreview, onHelp, onDelete]);

  return { isMac };
}

// Backward compatibility re-export
export { useObituaryKeyboardShortcuts as useTrifoldKeyboardShortcuts };

export default useObituaryKeyboardShortcuts;
