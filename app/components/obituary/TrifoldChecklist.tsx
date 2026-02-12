'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  Sparkles,
  PartyPopper,
  X,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ChecklistItem {
  id: string;
  label: string;
  panel: string;
  required: boolean;
  check: (data: any, customData?: any, isCustom?: boolean) => boolean;
}

interface TrifoldChecklistProps {
  trifoldData: any;
  customTemplateData?: any;
  isCustomTemplate?: boolean;
  onItemClick?: (itemId: string, panel: string) => void;
}

// ---------------------------------------------------------------------------
// Checklist definitions
// ---------------------------------------------------------------------------

const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Front Cover  (page1.section3)
  {
    id: 'fullName',
    label: 'Full Name',
    panel: 'Front Cover',
    required: true,
    check: (d) => {
      const val = d?.page1?.section3?.name;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },
  {
    id: 'birthDate',
    label: 'Birth Date',
    panel: 'Front Cover',
    required: false,
    check: (d) => {
      const val = d?.page1?.section3?.DOB;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },
  {
    id: 'deathDate',
    label: 'Death Date',
    panel: 'Front Cover',
    required: false,
    check: (d) => {
      const val = d?.page1?.section3?.DOD;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },
  {
    id: 'coverPhoto',
    label: 'Cover Photo',
    panel: 'Front Cover',
    required: true,
    check: (d) => {
      const val = d?.page1?.section3?.bgImg;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },

  // Order of Service  (page1.section2)
  {
    id: 'serviceDetails',
    label: 'Service Details',
    panel: 'Order of Service',
    required: true,
    check: (d) => {
      const s = d?.page1?.section2;
      if (!s) return false;
      const hasLocation = typeof s.location === 'string' && s.location.trim().length > 0;
      const hasDate = typeof s.date === 'string' && s.date.trim().length > 0;
      const hasService = typeof s.service === 'string' && s.service.trim().length > 0;
      return hasLocation || hasDate || hasService;
    },
  },
  {
    id: 'serviceTime',
    label: 'Service Time',
    panel: 'Order of Service',
    required: false,
    check: (d) => {
      const val = d?.page1?.section2?.visitation;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },

  // Obituary  (page2.section1)
  {
    id: 'obituaryText',
    label: 'Obituary Text',
    panel: 'Obituary',
    required: true,
    check: (d) => {
      const val = d?.page2?.section1?.description;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },
  {
    id: 'lifeStoryPhoto',
    label: 'Life Story Photo',
    panel: 'Obituary',
    required: false,
    check: (d) => {
      const img1 = d?.page2?.section1?.bgImg1;
      const img2 = d?.page2?.section1?.bgImg2;
      const has1 = typeof img1 === 'string' && img1.trim().length > 0;
      const has2 = typeof img2 === 'string' && img2.trim().length > 0;
      return has1 || has2;
    },
  },

  // Poem / Scripture  (page2.section3)
  {
    id: 'poemScripture',
    label: 'Poem or Scripture',
    panel: 'Poem / Scripture',
    required: false,
    check: (d) => {
      const val = d?.page2?.section3?.content;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },

  // Family Acknowledgments  (page2.section2)
  {
    id: 'familyMessage',
    label: 'Family Message',
    panel: 'Acknowledgments',
    required: false,
    check: (d) => {
      const val = d?.page2?.section2?.description;
      return typeof val === 'string' && val.trim().length > 0;
    },
  },
];

// ---------------------------------------------------------------------------
// Panel ordering and colour mapping
// ---------------------------------------------------------------------------

const PANEL_ORDER = [
  'Front Cover',
  'Order of Service',
  'Obituary',
  'Poem / Scripture',
  'Acknowledgments',
];

const PANEL_COLOR: Record<string, string> = {
  'Front Cover': 'bg-indigo-50 text-indigo-600',
  'Order of Service': 'bg-purple-50 text-purple-600',
  Obituary: 'bg-violet-50 text-violet-600',
  'Poem / Scripture': 'bg-fuchsia-50 text-fuchsia-600',
  Acknowledgments: 'bg-pink-50 text-pink-600',
};

// ---------------------------------------------------------------------------
// Circular Progress Ring (SVG)
// ---------------------------------------------------------------------------

function ProgressRing({
  completed,
  total,
  size = 44,
  strokeWidth = 3.5,
}: {
  completed: number;
  total: number;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? completed / total : 0;
  const offset = circumference * (1 - progress);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="transform -rotate-90"
    >
      {/* Background track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-gray-200"
      />
      {/* Progress arc */}
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        className={progress >= 1 ? 'text-emerald-500' : 'text-indigo-500'}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function TrifoldChecklist({
  trifoldData,
  customTemplateData,
  isCustomTemplate = false,
  onItemClick,
}: TrifoldChecklistProps) {
  // Restore expanded/collapsed state from sessionStorage
  const [isExpanded, setIsExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('trifold-checklist-expanded') === 'true';
    }
    return false;
  });

  // Track recently-completed items for the green flash animation
  const [recentlyCompleted, setRecentlyCompleted] = useState<Set<string>>(
    new Set()
  );
  const prevCompletedRef = React.useRef<Set<string>>(new Set());

  // Persist expanded/collapsed state
  useEffect(() => {
    sessionStorage.setItem(
      'trifold-checklist-expanded',
      String(isExpanded)
    );
  }, [isExpanded]);

  // ---------------------------------------------------------------------------
  // Derived completion data
  // ---------------------------------------------------------------------------

  const itemStatuses = useMemo(() => {
    return CHECKLIST_ITEMS.map((item) => ({
      ...item,
      completed: item.check(trifoldData, customTemplateData, isCustomTemplate),
    }));
  }, [trifoldData, customTemplateData, isCustomTemplate]);

  const completedCount = useMemo(
    () => itemStatuses.filter((i) => i.completed).length,
    [itemStatuses]
  );

  const totalCount = CHECKLIST_ITEMS.length;
  const allDone = completedCount === totalCount;

  // Detect newly-completed items and trigger flash
  useEffect(() => {
    const currentSet = new Set(
      itemStatuses.filter((i) => i.completed).map((i) => i.id)
    );
    const newlyDone: string[] = [];
    currentSet.forEach((id) => {
      if (!prevCompletedRef.current.has(id)) {
        newlyDone.push(id);
      }
    });

    if (newlyDone.length > 0) {
      setRecentlyCompleted(new Set(newlyDone));
      const timer = setTimeout(() => setRecentlyCompleted(new Set()), 1200);
      return () => clearTimeout(timer);
    }
    prevCompletedRef.current = currentSet;
  }, [itemStatuses]);

  // Group items by panel
  const groupedItems = useMemo(() => {
    const map = new Map<string, typeof itemStatuses>();
    for (const item of itemStatuses) {
      const list = map.get(item.panel) ?? [];
      list.push(item);
      map.set(item.panel, list);
    }
    return PANEL_ORDER.filter((p) => map.has(p)).map((panel) => ({
      panel,
      items: map.get(panel)!,
    }));
  }, [itemStatuses]);

  const handleItemClick = useCallback(
    (id: string, panel: string) => {
      onItemClick?.(id, panel);
    },
    [onItemClick]
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start">
      {/* Expanded checklist panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="checklist-panel"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="mb-3 w-[280px] rounded-2xl bg-white shadow-xl border border-gray-100 overflow-hidden"
          >
            {/* --- Header with overall progress bar --- */}
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-800 tracking-tight">
                  Completeness
                </h3>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="p-0.5 rounded-md hover:bg-gray-100 transition-colors"
                  aria-label="Close checklist"
                >
                  <X size={14} className="text-gray-400" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="relative w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                <motion.div
                  className={`absolute inset-y-0 left-0 rounded-full ${
                    allDone
                      ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                      : 'bg-gradient-to-r from-indigo-400 to-purple-500'
                  }`}
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(completedCount / totalCount) * 100}%`,
                  }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                />
              </div>

              <p className="mt-1.5 text-xs text-gray-500">
                {allDone ? (
                  <span className="text-emerald-600 font-medium">
                    All done!
                  </span>
                ) : (
                  <>
                    <span className="font-medium text-gray-700">
                      {completedCount}/{totalCount}
                    </span>{' '}
                    items completed
                  </>
                )}
              </p>
            </div>

            {/* --- All-done celebration --- */}
            <AnimatePresence>
              {allDone && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-4 pb-2 overflow-hidden"
                >
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
                    <PartyPopper
                      size={18}
                      className="text-emerald-500 flex-shrink-0"
                    />
                    <p className="text-xs text-emerald-700 leading-snug">
                      Your trifold obituary is complete. Great job!
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* --- Grouped checklist items --- */}
            <div className="px-3 pb-3 max-h-[340px] overflow-y-auto custom-scrollbar">
              {groupedItems.map(({ panel, items }) => (
                <div key={panel} className="mt-2 first:mt-0">
                  {/* Panel label */}
                  <span
                    className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md mb-1 ${
                      PANEL_COLOR[panel] ?? 'bg-gray-50 text-gray-500'
                    }`}
                  >
                    {panel}
                  </span>

                  {items.map((item) => {
                    const isFlashing = recentlyCompleted.has(item.id);
                    return (
                      <motion.button
                        key={item.id}
                        onClick={() => handleItemClick(item.id, item.panel)}
                        className={`
                          w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left
                          transition-colors hover:bg-gray-50 group
                          ${isFlashing ? 'bg-emerald-50' : ''}
                        `}
                        layout
                      >
                        {/* Icon */}
                        <span className="flex-shrink-0">
                          {item.completed ? (
                            <motion.span
                              initial={isFlashing ? { scale: 0.5 } : false}
                              animate={{ scale: 1 }}
                              transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 15,
                              }}
                            >
                              <CheckCircle2
                                size={16}
                                className={`${
                                  isFlashing
                                    ? 'text-emerald-500'
                                    : 'text-emerald-400'
                                }`}
                              />
                            </motion.span>
                          ) : (
                            <Circle
                              size={16}
                              className="text-gray-300 group-hover:text-indigo-300 transition-colors"
                            />
                          )}
                        </span>

                        {/* Label */}
                        <span
                          className={`text-xs leading-tight ${
                            item.completed
                              ? 'text-gray-400 line-through decoration-gray-300'
                              : 'text-gray-700 font-medium'
                          }`}
                        >
                          {item.label}
                          {item.required && !item.completed && (
                            <span className="text-red-400 ml-0.5">*</span>
                          )}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------
          Floating circular button
      ------------------------------------------------------------------ */}
      <motion.button
        onClick={() => setIsExpanded((prev) => !prev)}
        className={`
          relative flex items-center justify-center
          w-12 h-12 rounded-full shadow-lg border
          transition-colors
          ${
            allDone
              ? 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
              : 'bg-white border-gray-200 hover:bg-gray-50'
          }
        `}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        aria-label={
          isExpanded ? 'Collapse checklist' : 'Expand checklist'
        }
      >
        {/* Progress ring */}
        <span className="absolute inset-0 flex items-center justify-center">
          <ProgressRing completed={completedCount} total={totalCount} />
        </span>

        {/* Center content */}
        <span className="relative z-10 flex items-center justify-center">
          {allDone ? (
            <Sparkles size={16} className="text-emerald-500" />
          ) : isExpanded ? (
            <ChevronDown size={14} className="text-gray-500" />
          ) : (
            <span className="text-[10px] font-bold text-indigo-600 leading-none">
              {completedCount}/{totalCount}
            </span>
          )}
        </span>

        {/* Gentle pulse when incomplete */}
        {!allDone && !isExpanded && (
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-indigo-300"
            initial={{ opacity: 0.6, scale: 1 }}
            animate={{ opacity: 0, scale: 1.4 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        )}
      </motion.button>
    </div>
  );
}
