'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Lightbulb,
  Sparkles,
  Save,
  Image,
  Undo2,
  Eye,
  Palette,
  X,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TipTriggerEvent =
  | 'first-edit'
  | 'first-image-click'
  | 'template-change'
  | 'first-save'
  | 'inactivity';

interface TrifoldTip {
  id: string;
  icon: string;
  title: string;
  description: string;
  trigger:
    | 'first-edit'
    | 'first-image-click'
    | 'inactivity'
    | 'template-change'
    | 'first-save'
    | 'mount';
  delay?: number;
  showOnce?: boolean;
}

export interface UseTrifoldTips {
  showTip: (tipId: string) => void;
  dismissTip: (tipId: string) => void;
  triggerEvent: (event: TipTriggerEvent) => void;
  dismissAll: () => void;
}

interface TrifoldTipsProviderProps {
  children: React.ReactNode;
  enabled?: boolean;
}

// ---------------------------------------------------------------------------
// Icon map — maps string names to lucide-react components
// ---------------------------------------------------------------------------

const ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Lightbulb,
  Sparkles,
  Save,
  Image,
  Undo2,
  Eye,
  Palette,
};

// ---------------------------------------------------------------------------
// Predefined tips
// ---------------------------------------------------------------------------

const PREDEFINED_TIPS: TrifoldTip[] = [
  {
    id: 'welcome-tip',
    icon: 'Lightbulb',
    title: 'Welcome to the Editor',
    description:
      'Click any text field to start editing. Use the toolbar above for formatting options.',
    trigger: 'mount',
    delay: 5000,
    showOnce: true,
  },
  {
    id: 'text-edit',
    icon: 'Sparkles',
    title: 'Great start!',
    description:
      'You can change the font, size, and color using the Text tool in the toolbar.',
    trigger: 'first-edit',
    delay: 500,
    showOnce: true,
  },
  {
    id: 'image-hint',
    icon: 'Image',
    title: 'Add a Personal Touch',
    description:
      'Click the Images tool to add photos of your loved one. A photo makes the memorial special.',
    trigger: 'inactivity',
    delay: 30000,
    showOnce: true,
  },
  {
    id: 'save-reminder',
    icon: 'Save',
    title: "Don't Forget to Save",
    description:
      'Click the Save button (or press Ctrl+S) to keep your changes safe.',
    trigger: 'inactivity',
    delay: 120000,
    showOnce: false,
  },
  {
    id: 'template-tip',
    icon: 'Palette',
    title: 'Looking Different!',
    description:
      'Your content is preserved when you switch templates. Feel free to explore different designs.',
    trigger: 'template-change',
    delay: 300,
    showOnce: true,
  },
  {
    id: 'undo-tip',
    icon: 'Undo2',
    title: 'Made a Mistake?',
    description:
      'No worries! Click Undo in the toolbar or press Ctrl+Z to reverse any change.',
    trigger: 'first-edit',
    delay: 15000,
    showOnce: true,
  },
  {
    id: 'preview-tip',
    icon: 'Eye',
    title: 'Ready to Preview?',
    description:
      'Click the Preview button to see how your trifold will look when printed.',
    trigger: 'first-save',
    delay: 1500,
    showOnce: true,
  },
];

// ---------------------------------------------------------------------------
// localStorage helpers
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'trifold_tips_dismissed';

function getDismissedTips(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function persistDismissedTip(tipId: string) {
  if (typeof window === 'undefined') return;
  try {
    const dismissed = getDismissedTips();
    if (!dismissed.includes(tipId)) {
      dismissed.push(tipId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dismissed));
    }
  } catch {
    // Silently ignore storage errors
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const TrifoldTipsContext = createContext<UseTrifoldTips | null>(null);

export function useTrifoldTips(): UseTrifoldTips {
  const ctx = useContext(TrifoldTipsContext);
  if (!ctx) {
    // Return a no-op implementation when used outside the provider so the
    // parent page can safely call hooks without a hard crash.
    return {
      showTip: () => {},
      dismissTip: () => {},
      triggerEvent: () => {},
      dismissAll: () => {},
    };
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Tip Toast (the visual notification)
// ---------------------------------------------------------------------------

const AUTO_DISMISS_MS = 8000;

interface TipToastProps {
  tip: TrifoldTip;
  onDismiss: (id: string) => void;
}

function TipToast({ tip, onDismiss }: TipToastProps) {
  const IconComponent = ICON_MAP[tip.icon] ?? Lightbulb;
  const [progress, setProgress] = useState(100);
  const startTimeRef = useRef(Date.now());
  const rafRef = useRef<number | undefined>(undefined);

  // Auto-dismiss countdown with smooth progress bar
  useEffect(() => {
    const start = Date.now();
    startTimeRef.current = start;

    const tick = () => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / AUTO_DISMISS_MS) * 100);
      setProgress(remaining);

      if (remaining <= 0) {
        onDismiss(tip.id);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [tip.id, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
      className="pointer-events-auto w-[320px] rounded-xl bg-white shadow-lg border border-indigo-100 overflow-hidden"
      role="status"
      aria-live="polite"
    >
      {/* Content */}
      <div className="flex items-start gap-3 p-4">
        {/* Icon */}
        <div className="flex-shrink-0 mt-0.5 flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50">
          <IconComponent className="w-4 h-4 text-indigo-500" />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800 leading-snug">
            {tip.title}
          </p>
          <p className="mt-1 text-xs text-gray-500 leading-relaxed">
            {tip.description}
          </p>
        </div>

        {/* Dismiss button */}
        <button
          onClick={() => onDismiss(tip.id)}
          className="flex-shrink-0 -mt-1 -mr-1 p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Dismiss tip"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* "Got it" button row */}
      <div className="px-4 pb-3 flex justify-end">
        <button
          onClick={() => onDismiss(tip.id)}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1 rounded-md transition-colors"
        >
          Got it
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-[3px] w-full bg-indigo-50">
        <motion.div
          className="h-full bg-indigo-400 origin-left"
          style={{ width: `${progress}%` }}
          transition={{ duration: 0 }}
        />
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function TrifoldTipsProvider({
  children,
  enabled = true,
}: TrifoldTipsProviderProps) {
  // Currently visible tip (max 1)
  const [activeTip, setActiveTip] = useState<TrifoldTip | null>(null);

  // Track which tips have been shown this session (prevents duplicates)
  const shownThisSession = useRef<Set<string>>(new Set());

  // Track fired trigger events this session
  const firedEvents = useRef<Set<string>>(new Set());

  // Pending tip queue — we only show 1 at a time; extras queue up
  const queue = useRef<TrifoldTip[]>([]);

  // Timers so we can clean up on unmount
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  // Edit-activity tracking refs (for inactivity-based tips)
  const hasEditedRef = useRef(false);
  const hasSavedRef = useRef(false);
  const hasImageRef = useRef(false);
  const editStartTimeRef = useRef<number | null>(null);

  // --------------------------------------------------
  // Core: enqueue & dequeue
  // --------------------------------------------------

  const enqueue = useCallback(
    (tip: TrifoldTip) => {
      if (!enabled) return;

      // If showOnce and already dismissed in localStorage, skip
      if (tip.showOnce && getDismissedTips().includes(tip.id)) return;

      // If already shown this session, skip
      if (shownThisSession.current.has(tip.id)) return;

      // Mark as shown
      shownThisSession.current.add(tip.id);

      // If nothing is currently visible, show immediately
      if (!activeTip) {
        setActiveTip(tip);
      } else {
        // Otherwise queue it
        queue.current.push(tip);
      }
    },
    [enabled, activeTip],
  );

  const showNext = useCallback(() => {
    if (queue.current.length > 0) {
      const next = queue.current.shift()!;
      setActiveTip(next);
    } else {
      setActiveTip(null);
    }
  }, []);

  // --------------------------------------------------
  // Dismiss handlers
  // --------------------------------------------------

  const dismissTip = useCallback(
    (tipId: string) => {
      const tip = PREDEFINED_TIPS.find((t) => t.id === tipId);
      if (tip?.showOnce) {
        persistDismissedTip(tipId);
      }

      if (activeTip?.id === tipId) {
        // Small delay before showing next to avoid jarring transitions
        const t = setTimeout(() => showNext(), 300);
        timers.current.add(t);
        setActiveTip(null);
      }
    },
    [activeTip, showNext],
  );

  const dismissAll = useCallback(() => {
    queue.current = [];
    if (activeTip) {
      const tip = PREDEFINED_TIPS.find((t) => t.id === activeTip.id);
      if (tip?.showOnce) persistDismissedTip(activeTip.id);
    }
    setActiveTip(null);
  }, [activeTip]);

  // --------------------------------------------------
  // Show a specific tip by ID
  // --------------------------------------------------

  const showTip = useCallback(
    (tipId: string) => {
      const tip = PREDEFINED_TIPS.find((t) => t.id === tipId);
      if (!tip) return;

      const delay = tip.delay ?? 0;
      const t = setTimeout(() => enqueue(tip), delay);
      timers.current.add(t);
    },
    [enqueue],
  );

  // --------------------------------------------------
  // Event-based trigger
  // --------------------------------------------------

  const triggerEvent = useCallback(
    (event: TipTriggerEvent) => {
      if (!enabled) return;

      // Track activity
      if (event === 'first-edit') {
        hasEditedRef.current = true;
        if (!editStartTimeRef.current) editStartTimeRef.current = Date.now();
      }
      if (event === 'first-save') hasSavedRef.current = true;
      if (event === 'first-image-click') hasImageRef.current = true;

      // Prevent the same event from re-triggering tips
      if (firedEvents.current.has(event)) return;
      firedEvents.current.add(event);

      // Find all tips matching this trigger and schedule them
      const matching = PREDEFINED_TIPS.filter((t) => t.trigger === event);
      matching.forEach((tip) => {
        const delay = tip.delay ?? 0;
        const t = setTimeout(() => enqueue(tip), delay);
        timers.current.add(t);
      });
    },
    [enabled, enqueue],
  );

  // --------------------------------------------------
  // Mount-based tips
  // --------------------------------------------------

  useEffect(() => {
    if (!enabled) return;

    const mountTips = PREDEFINED_TIPS.filter((t) => t.trigger === 'mount');
    mountTips.forEach((tip) => {
      const delay = tip.delay ?? 0;
      const t = setTimeout(() => enqueue(tip), delay);
      timers.current.add(t);
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  // --------------------------------------------------
  // Inactivity-based tips (image hint at 30s, save reminder at 2 min)
  // --------------------------------------------------

  useEffect(() => {
    if (!enabled) return;

    // Image hint: after 30s of mount, if no image has been added
    const imageTimer = setTimeout(() => {
      if (!hasImageRef.current) {
        const tip = PREDEFINED_TIPS.find((t) => t.id === 'image-hint');
        if (tip) enqueue(tip);
      }
    }, 30000);
    timers.current.add(imageTimer);

    // Save reminder: after 2 min of mount, if user has edited but not saved
    const saveTimer = setTimeout(() => {
      if (hasEditedRef.current && !hasSavedRef.current) {
        // Reset the firedEvents guard for this so it can re-fire
        const tip = PREDEFINED_TIPS.find((t) => t.id === 'save-reminder');
        if (tip) {
          // save-reminder is showOnce: false, so force-show by clearing session tracking
          shownThisSession.current.delete('save-reminder');
          enqueue(tip);
        }
      }
    }, 120000);
    timers.current.add(saveTimer);

    return () => {
      // Cleanup only the timers we created here
      clearTimeout(imageTimer);
      clearTimeout(saveTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  // --------------------------------------------------
  // Cleanup all timers on unmount
  // --------------------------------------------------

  useEffect(() => {
    const captured = timers.current;
    return () => {
      captured.forEach(clearTimeout);
    };
  }, []);

  // --------------------------------------------------
  // Context value (stable via useCallback above)
  // --------------------------------------------------

  const contextValue: UseTrifoldTips = {
    showTip,
    dismissTip,
    triggerEvent,
    dismissAll,
  };

  return (
    <TrifoldTipsContext.Provider value={contextValue}>
      {children}

      {/* Tip toast layer — fixed, bottom-right, above typical footers */}
      <div className="fixed bottom-6 right-6 z-[9999] pointer-events-none flex flex-col items-end gap-3">
        <AnimatePresence mode="wait">
          {activeTip && (
            <TipToast
              key={activeTip.id}
              tip={activeTip}
              onDismiss={dismissTip}
            />
          )}
        </AnimatePresence>
      </div>
    </TrifoldTipsContext.Provider>
  );
}

export default TrifoldTipsProvider;
