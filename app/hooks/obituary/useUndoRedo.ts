'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface UseUndoRedoOptions<T> {
  maxHistory?: number;
  debounceMs?: number;
  isEqual?: (a: T, b: T) => boolean;
}

/**
 * Generic history management hook for undo/redo.
 *
 * Replaces ~97 lines of manual history management in trifold/page.tsx.
 * Uses refs for the history stack to avoid re-render feedback loops.
 */
export function useUndoRedo<T>(options?: UseUndoRedoOptions<T>) {
  const {
    maxHistory = 50,
    debounceMs = 500,
    isEqual = (a: T, b: T) => {
      try {
        return JSON.stringify(a) === JSON.stringify(b);
      } catch {
        return a === b;
      }
    },
  } = options || {};

  const historyRef = useRef<T[]>([]);
  const historyIndexRef = useRef(-1);
  const isInternalChangeRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const updateFlags = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  /**
   * Record a state snapshot to history (debounced).
   * Ignores calls triggered by undo/redo operations.
   */
  const record = useCallback(
    (state: T) => {
      if (isInternalChangeRef.current) return;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        const currentSlice = historyRef.current.slice(
          0,
          historyIndexRef.current + 1
        );
        const lastState = currentSlice[currentSlice.length - 1];

        if (lastState && isEqual(lastState, state)) return;

        let newHistory = [
          ...currentSlice,
          structuredClone(state),
        ];

        if (newHistory.length > maxHistory) {
          newHistory = newHistory.slice(newHistory.length - maxHistory);
        }

        historyRef.current = newHistory;
        historyIndexRef.current = newHistory.length - 1;
        updateFlags();
      }, debounceMs);
    },
    [maxHistory, debounceMs, isEqual, updateFlags]
  );

  /**
   * Record a state snapshot immediately (no debounce).
   */
  const recordImmediate = useCallback(
    (state: T) => {
      if (isInternalChangeRef.current) return;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      const currentSlice = historyRef.current.slice(
        0,
        historyIndexRef.current + 1
      );
      const lastState = currentSlice[currentSlice.length - 1];

      if (lastState && isEqual(lastState, state)) return;

      let newHistory = [
        ...currentSlice,
        structuredClone(state),
      ];

      if (newHistory.length > maxHistory) {
        newHistory = newHistory.slice(newHistory.length - maxHistory);
      }

      historyRef.current = newHistory;
      historyIndexRef.current = newHistory.length - 1;
      updateFlags();
    },
    [maxHistory, isEqual, updateFlags]
  );

  /**
   * Undo: returns the previous state, or null if at the beginning.
   */
  const undo = useCallback((): T | null => {
    if (historyIndexRef.current <= 0) return null;

    isInternalChangeRef.current = true;
    historyIndexRef.current -= 1;
    const prevState = structuredClone(historyRef.current[historyIndexRef.current]);
    updateFlags();
    // Release the internal flag asynchronously to avoid blocking the next record
    setTimeout(() => {
      isInternalChangeRef.current = false;
    }, 0);

    return prevState;
  }, [updateFlags]);

  /**
   * Redo: returns the next state, or null if at the end.
   */
  const redo = useCallback((): T | null => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return null;

    isInternalChangeRef.current = true;
    historyIndexRef.current += 1;
    const nextState = structuredClone(historyRef.current[historyIndexRef.current]);
    updateFlags();
    setTimeout(() => {
      isInternalChangeRef.current = false;
    }, 0);

    return nextState;
  }, [updateFlags]);

  /**
   * Reset history with a new initial state.
   */
  const reset = useCallback(
    (initialState: T) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      historyRef.current = [structuredClone(initialState)];
      historyIndexRef.current = 0;
      isInternalChangeRef.current = false;
      updateFlags();
    },
    [updateFlags]
  );

  // Clean up debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    canUndo,
    canRedo,
    undo,
    redo,
    record,
    recordImmediate,
    reset,
    /** Guard flag: true while an undo/redo is being applied */
    isInternalChange: isInternalChangeRef,
    historyLength: historyRef.current.length,
    historyIndex: historyIndexRef.current,
  };
}

export default useUndoRedo;
