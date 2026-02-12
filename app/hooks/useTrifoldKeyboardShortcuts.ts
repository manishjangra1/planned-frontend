'use client';

import { useEffect, useMemo } from 'react';

interface UseTrifoldKeyboardShortcutsProps {
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onPreview?: () => void;
  onHelp?: () => void;
  enabled?: boolean;
}

/**
 * Custom hook that provides keyboard shortcuts for the trifold obituary editor.
 *
 * Shortcuts:
 * - Ctrl/Cmd + Z       → Undo
 * - Ctrl/Cmd + Y       → Redo
 * - Ctrl/Cmd + Shift+Z → Redo (alternative)
 * - Ctrl/Cmd + S       → Save (prevents browser save dialog)
 * - Ctrl/Cmd + P       → Preview (prevents browser print dialog)
 * - ? or F1            → Toggle help panel (only outside text inputs)
 */
export function useTrifoldKeyboardShortcuts({
  onUndo,
  onRedo,
  onSave,
  onPreview,
  onHelp,
  enabled = true,
}: UseTrifoldKeyboardShortcutsProps) {
  const isMac = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return /Mac|iPod|iPhone|iPad/.test(navigator.platform || '') ||
      (navigator as any).userAgentData?.platform === 'macOS';
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const isTextInput = (target: EventTarget | null): boolean => {
      if (!target || !(target instanceof HTMLElement)) return false;

      const tagName = target.tagName.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return true;
      }

      if (target.isContentEditable || target.getAttribute('contenteditable') === 'true') {
        return true;
      }

      // Walk up a few parents to catch contentEditable wrappers
      let parent = target.parentElement;
      let depth = 0;
      while (parent && depth < 3) {
        if (parent.isContentEditable || parent.getAttribute('contenteditable') === 'true') {
          return true;
        }
        parent = parent.parentElement;
        depth++;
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
    };

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [enabled, isMac, onUndo, onRedo, onSave, onPreview, onHelp]);

  return { isMac };
}

export default useTrifoldKeyboardShortcuts;
