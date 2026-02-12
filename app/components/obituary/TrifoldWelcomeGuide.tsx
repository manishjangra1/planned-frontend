'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutTemplate,
  MousePointerClick,
  Palette,
  Save,
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Heart,
  BookOpen,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TourStep {
  targetSelector: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

export interface TrifoldWelcomeGuideProps {
  onClose: () => void;
  onStartTour?: () => void;
  isOpen: boolean;
}

export interface GuidedTourProps {
  isActive: boolean;
  onComplete: () => void;
  onSkip: () => void;
  steps: TourStep[];
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const LOCALSTORAGE_KEY = 'trifold_welcome_shown';

const DEFAULT_TOUR_STEPS: TourStep[] = [
  {
    targetSelector: '[data-tour="toolbar"]',
    title: 'Your Editing Sidebar',
    description:
      'This sidebar on the left has all the editing tools you need — templates, fonts, colors, and more. Click any tab to get started.',
    position: 'right',
  },
  {
    targetSelector: '[data-tour="text-field"]',
    title: 'Edit Text Directly',
    description:
      'Click on any text field to start typing. You can personalize every word of the memorial.',
    position: 'bottom',
  },
  {
    targetSelector: '[data-tour="toolbar"]',
    title: 'Choose a Template',
    description:
      'Use the Layouts and Custom tabs in the sidebar to change the overall design and layout.',
    position: 'right',
  },
  {
    targetSelector: '[data-tour="save-button"]',
    title: 'Save Your Work',
    description:
      "Don't forget to save! Your progress is important — click Save whenever you're ready.",
    position: 'bottom',
  },
];

// ---------------------------------------------------------------------------
// Quick-tip items for the welcome modal
// ---------------------------------------------------------------------------

interface QuickTip {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const QUICK_TIPS: QuickTip[] = [
  {
    icon: <LayoutTemplate className="w-5 h-5" />,
    title: 'Choose a Template',
    description: 'Pick from our pre-designed layouts to get started quickly.',
  },
  {
    icon: <MousePointerClick className="w-5 h-5" />,
    title: 'Add Your Content',
    description: 'Click any text field to edit it with your own words.',
  },
  {
    icon: <Palette className="w-5 h-5" />,
    title: 'Customize Design',
    description: 'Change colors, fonts, and images to make it personal.',
  },
  {
    icon: <Save className="w-5 h-5" />,
    title: 'Preview & Save',
    description: 'See your finished trifold and save your work at any time.',
  },
];

// ---------------------------------------------------------------------------
// Trifold Diagram — visual representation of the 6-panel layout
// ---------------------------------------------------------------------------

function TrifoldDiagram() {
  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      {/* Outside panels */}
      <div>
        <p className="text-xs uppercase tracking-wider text-gray-400 mb-2 text-center font-medium">
          Outside (when folded flat)
        </p>
        <div className="flex rounded-xl overflow-hidden border border-gray-700 shadow-lg">
          {[
            {
              label: 'Back Cover',
              sublabel: 'Final Resting Place',
              gradient: 'from-amber-900/30 to-amber-800/20',
            },
            {
              label: 'Order of Service',
              sublabel: 'Ceremony Details',
              gradient: 'from-slate-800/40 to-slate-700/30',
            },
            {
              label: 'Front Cover',
              sublabel: 'Name & Portrait',
              gradient: 'from-amber-900/30 to-amber-800/20',
            },
          ].map((panel, i) => (
            <div
              key={panel.label}
              className={`flex-1 bg-gradient-to-b ${panel.gradient} px-3 py-5 flex flex-col items-center justify-center text-center ${
                i < 2 ? 'border-r border-dashed border-gray-600' : ''
              }`}
            >
              <span className="text-sm font-semibold text-white/90 leading-tight">
                {panel.label}
              </span>
              <span className="text-[10px] text-gray-400 mt-1 leading-tight">
                {panel.sublabel}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Fold indicator */}
      <div className="flex items-center justify-center gap-3 text-gray-500">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-600 to-transparent" />
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <BookOpen className="w-3.5 h-3.5" />
          <span>fold lines</span>
        </div>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-600 to-transparent" />
      </div>

      {/* Inside panels */}
      <div>
        <p className="text-xs uppercase tracking-wider text-gray-400 mb-2 text-center font-medium">
          Inside (when opened)
        </p>
        <div className="flex rounded-xl overflow-hidden border border-gray-700 shadow-lg">
          {[
            {
              label: 'Obituary',
              sublabel: 'Life Story',
              gradient: 'from-slate-800/40 to-slate-700/30',
            },
            {
              label: 'Poem / Scripture',
              sublabel: 'Meaningful Verse',
              gradient: 'from-amber-900/30 to-amber-800/20',
            },
            {
              label: 'Acknowledgments',
              sublabel: 'Family & Thanks',
              gradient: 'from-slate-800/40 to-slate-700/30',
            },
          ].map((panel, i) => (
            <div
              key={panel.label}
              className={`flex-1 bg-gradient-to-b ${panel.gradient} px-3 py-5 flex flex-col items-center justify-center text-center ${
                i < 2 ? 'border-r border-dashed border-gray-600' : ''
              }`}
            >
              <span className="text-sm font-semibold text-white/90 leading-tight">
                {panel.label}
              </span>
              <span className="text-[10px] text-gray-400 mt-1 leading-tight">
                {panel.sublabel}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Welcome Modal
// ---------------------------------------------------------------------------

export function TrifoldWelcomeGuide({
  onClose,
  onStartTour,
  isOpen,
}: TrifoldWelcomeGuideProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleClose = useCallback(() => {
    if (dontShowAgain) {
      try {
        localStorage.setItem(LOCALSTORAGE_KEY, 'true');
      } catch {
        // localStorage may not be available in all environments
      }
    }
    onClose();
  }, [dontShowAgain, onClose]);

  const handleStartTour = useCallback(() => {
    // Always persist the flag when the user opts into the tour
    try {
      localStorage.setItem(LOCALSTORAGE_KEY, 'true');
    } catch {
      // localStorage may not be available
    }
    onClose();
    onStartTour?.();
  }, [onClose, onStartTour]);

  // Dismiss on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal panel */}
          <motion.div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome to the Trifold Obituary Editor"
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors z-10"
              aria-label="Close welcome guide"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-8">
              {/* ---------- Header ---------- */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-900/30 border border-amber-700/40 mb-4">
                  <Heart className="w-6 h-6 text-amber-400" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-2">
                  Create a Beautiful Memorial Trifold
                </h2>
                <p className="text-gray-400 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
                  A trifold is a folded document with six panels &mdash; three
                  on the outside and three on the inside. Here&apos;s how it
                  works:
                </p>
              </div>

              {/* ---------- Diagram ---------- */}
              <div className="mb-8">
                <TrifoldDiagram />
              </div>

              {/* ---------- Quick Tips ---------- */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                {QUICK_TIPS.map((tip) => (
                  <div
                    key={tip.title}
                    className="flex items-start gap-3 p-3 rounded-xl bg-gray-800/60 border border-gray-700/50"
                  >
                    <div className="flex-shrink-0 mt-0.5 p-2 rounded-lg bg-amber-900/30 text-amber-400">
                      {tip.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-white mb-0.5">
                        {tip.title}
                      </h3>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        {tip.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* ---------- Actions ---------- */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Don't show again checkbox */}
                <label className="flex items-center gap-2 cursor-pointer select-none order-2 sm:order-1">
                  <input
                    type="checkbox"
                    checked={dontShowAgain}
                    onChange={(e) => setDontShowAgain(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-amber-500 focus:ring-amber-500 focus:ring-offset-gray-900 focus:ring-2 cursor-pointer"
                  />
                  <span className="text-sm text-gray-400">
                    Don&apos;t show this again
                  </span>
                </label>

                <div className="flex items-center gap-3 order-1 sm:order-2">
                  {onStartTour && (
                    <button
                      onClick={handleStartTour}
                      className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-300 bg-gray-800 border border-gray-600 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      Take a Tour
                    </button>
                  )}
                  <button
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-xl text-sm font-medium text-gray-900 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 transition-all shadow-lg shadow-amber-500/20"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Get Started
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Guided Tour — spotlight overlay with step-by-step highlights
// ---------------------------------------------------------------------------

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function getElementRect(selector: string): SpotlightRect | null {
  if (typeof document === 'undefined') return null;
  const el = document.querySelector(selector);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  };
}

function computeTooltipStyle(
  rect: SpotlightRect,
  position: TourStep['position']
): React.CSSProperties {
  const GAP = 16;
  const styles: React.CSSProperties = { position: 'fixed' };

  switch (position) {
    case 'top':
      styles.bottom = `${window.innerHeight - rect.top + GAP}px`;
      styles.left = `${rect.left + rect.width / 2}px`;
      styles.transform = 'translateX(-50%)';
      break;
    case 'bottom':
      styles.top = `${rect.top + rect.height + GAP}px`;
      styles.left = `${rect.left + rect.width / 2}px`;
      styles.transform = 'translateX(-50%)';
      break;
    case 'left':
      styles.top = `${rect.top + rect.height / 2}px`;
      styles.right = `${window.innerWidth - rect.left + GAP}px`;
      styles.transform = 'translateY(-50%)';
      break;
    case 'right':
      styles.top = `${rect.top + rect.height / 2}px`;
      styles.left = `${rect.left + rect.width + GAP}px`;
      styles.transform = 'translateY(-50%)';
      break;
  }

  return styles;
}

/** Shared tooltip card rendered both for found and not-found target elements. */
function TourTooltipContent({
  step,
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onSkip,
}: {
  step: TourStep;
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
}) {
  return (
    <>
      {/* Step counter */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-amber-400">
          Step {currentStep + 1} of {totalSteps}
        </span>
        <button
          onClick={onSkip}
          className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          Skip Tour
        </button>
      </div>

      {/* Content */}
      <h3 className="text-base font-semibold text-white mb-1.5">
        {step.title}
      </h3>
      <p className="text-sm text-gray-400 leading-relaxed mb-4">
        {step.description}
      </p>

      {/* Progress dots */}
      <div className="flex items-center justify-center gap-1.5 mb-4">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === currentStep
                ? 'w-6 bg-amber-400'
                : i < currentStep
                ? 'w-1.5 bg-amber-600'
                : 'w-1.5 bg-gray-600'
            }`}
          />
        ))}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onPrev}
          disabled={currentStep === 0}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
            currentStep === 0
              ? 'text-gray-600 cursor-not-allowed'
              : 'text-gray-300 hover:text-white hover:bg-gray-800'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <button
          onClick={onNext}
          className="flex items-center gap-1 px-4 py-1.5 rounded-lg text-sm font-medium bg-amber-500 text-gray-900 hover:bg-amber-400 transition-colors"
        >
          {currentStep < totalSteps - 1 ? (
            <>
              Next
              <ChevronRight className="w-4 h-4" />
            </>
          ) : (
            'Finish'
          )}
        </button>
      </div>
    </>
  );
}

export function GuidedTour({
  isActive,
  onComplete,
  onSkip,
  steps,
}: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(
    null
  );
  const rafRef = useRef<number | null>(null);

  const step = steps[currentStep];

  // Continuously track the target element position via rAF
  const updateSpotlight = useCallback(() => {
    if (!step) return;
    const rect = getElementRect(step.targetSelector);
    setSpotlightRect(rect);
    rafRef.current = requestAnimationFrame(updateSpotlight);
  }, [step]);

  useEffect(() => {
    if (!isActive) return;
    updateSpotlight();
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isActive, updateSpotlight]);

  // Reset to step 0 whenever the tour starts
  useEffect(() => {
    if (isActive) setCurrentStep(0);
  }, [isActive]);

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      onComplete();
    }
  }, [currentStep, steps.length, onComplete]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  }, [currentStep]);

  // Keyboard: Escape to skip, Right/Enter to advance, Left to go back
  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
      if (e.key === 'ArrowRight' || e.key === 'Enter') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, handleNext, handlePrev, onSkip]);

  if (!isActive || !step) return null;

  const PADDING = 8;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[10000]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Dark overlay with a spotlight cutout using an SVG mask */}
        <svg
          className="absolute inset-0 w-full h-full"
          style={{ pointerEvents: 'none' }}
        >
          <defs>
            <mask id="trifold-tour-spotlight-mask">
              <rect width="100%" height="100%" fill="white" />
              {spotlightRect && (
                <rect
                  x={spotlightRect.left - PADDING}
                  y={spotlightRect.top - PADDING}
                  width={spotlightRect.width + PADDING * 2}
                  height={spotlightRect.height + PADDING * 2}
                  rx={12}
                  fill="black"
                />
              )}
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.75)"
            mask="url(#trifold-tour-spotlight-mask)"
          />
        </svg>

        {/* Animated ring around the spotlighted element */}
        {spotlightRect && (
          <motion.div
            className="absolute border-2 border-amber-400/60 rounded-xl pointer-events-none"
            style={{
              top: spotlightRect.top - PADDING,
              left: spotlightRect.left - PADDING,
              width: spotlightRect.width + PADDING * 2,
              height: spotlightRect.height + PADDING * 2,
            }}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="absolute inset-0 rounded-xl border border-amber-400/20 animate-pulse" />
          </motion.div>
        )}

        {/* Click-away backdrop to dismiss the tour */}
        <div
          className="absolute inset-0"
          onClick={onSkip}
          style={{ pointerEvents: 'auto' }}
        />

        {/* Positioned tooltip when target element is found */}
        {spotlightRect && (
          <motion.div
            key={`tour-step-${currentStep}`}
            className="w-80 max-w-[calc(100vw-2rem)] bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-5"
            style={{
              ...computeTooltipStyle(spotlightRect, step.position),
              pointerEvents: 'auto',
              zIndex: 10001,
            }}
            initial={{
              opacity: 0,
              y:
                step.position === 'top'
                  ? 10
                  : step.position === 'bottom'
                  ? -10
                  : 0,
              x:
                step.position === 'left'
                  ? 10
                  : step.position === 'right'
                  ? -10
                  : 0,
            }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <TourTooltipContent
              step={step}
              currentStep={currentStep}
              totalSteps={steps.length}
              onNext={handleNext}
              onPrev={handlePrev}
              onSkip={onSkip}
            />
          </motion.div>
        )}

        {/* Centered fallback tooltip when the target element is not in the DOM */}
        {!spotlightRect && (
          <motion.div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-5"
            style={{ pointerEvents: 'auto', zIndex: 10001 }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <TourTooltipContent
              step={step}
              currentStep={currentStep}
              totalSteps={steps.length}
              onNext={handleNext}
              onPrev={handlePrev}
              onSkip={onSkip}
            />
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Hook — manages welcome modal + tour state, including localStorage check
// ---------------------------------------------------------------------------

export function useTrifoldWelcomeGuide() {
  const [showWelcome, setShowWelcome] = useState(false);
  const [showTour, setShowTour] = useState(false);

  // On mount, check whether the user has already seen the welcome guide
  useEffect(() => {
    try {
      const hasSeenWelcome = localStorage.getItem(LOCALSTORAGE_KEY);
      if (!hasSeenWelcome) {
        // Brief delay so the editor has time to render behind the modal
        const timer = setTimeout(() => setShowWelcome(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // localStorage unavailable — silently skip
    }
  }, []);

  const closeWelcome = useCallback(() => setShowWelcome(false), []);

  const startTour = useCallback(() => {
    setShowWelcome(false);
    // Let the modal exit animation finish before launching the tour
    setTimeout(() => setShowTour(true), 350);
  }, []);

  const completeTour = useCallback(() => setShowTour(false), []);
  const skipTour = useCallback(() => setShowTour(false), []);

  /** Manually reset so the welcome guide appears again (useful for testing). */
  const resetWelcome = useCallback(() => {
    try {
      localStorage.removeItem(LOCALSTORAGE_KEY);
    } catch {
      // ignore
    }
    setShowWelcome(true);
  }, []);

  return {
    showWelcome,
    showTour,
    closeWelcome,
    startTour,
    completeTour,
    skipTour,
    resetWelcome,
    tourSteps: DEFAULT_TOUR_STEPS,
  };
}

// ---------------------------------------------------------------------------
// Convenience wrapper — renders both the Welcome Modal and the Guided Tour.
// Drop this component into the trifold editor page for a zero-config setup.
//
// Usage:
//   import TrifoldWelcomeGuideWrapper from '.../TrifoldWelcomeGuide';
//   <TrifoldWelcomeGuideWrapper />
//
// Or use the named exports individually for more control:
//   import { TrifoldWelcomeGuide, GuidedTour, useTrifoldWelcomeGuide } from '.../TrifoldWelcomeGuide';
// ---------------------------------------------------------------------------

function TrifoldWelcomeGuideWrapper() {
  const {
    showWelcome,
    showTour,
    closeWelcome,
    startTour,
    completeTour,
    skipTour,
    tourSteps,
  } = useTrifoldWelcomeGuide();

  return (
    <>
      <TrifoldWelcomeGuide
        isOpen={showWelcome}
        onClose={closeWelcome}
        onStartTour={startTour}
      />
      <GuidedTour
        isActive={showTour}
        onComplete={completeTour}
        onSkip={skipTour}
        steps={tourSteps}
      />
    </>
  );
}

export default TrifoldWelcomeGuideWrapper;
