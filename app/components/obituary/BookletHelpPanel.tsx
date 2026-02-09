'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Keyboard, HelpCircle, ChevronDown, Lightbulb, MessageCircleQuestion } from 'lucide-react';

interface BookletHelpPanelProps {
  isOpen: boolean;
  onClose: () => void;
  isMac?: boolean;
}

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'How do I add a new page?',
    answer:
      'Use the Page Manager on the left side. Click the Add Page button at the bottom to insert a new content page.',
  },
  {
    question: 'How do I add a photo?',
    answer:
      'First add an Image element from the Elements tab. Then click it and use the Images tab to choose a photo from your gallery.',
  },
  {
    question: 'Can I change the page size?',
    answer:
      'Yes! Use the Page tab in the sidebar to switch between A4 and A5 sizes. All elements will adapt automatically.',
  },
  {
    question: 'How do I download my booklet?',
    answer:
      'Click Preview & Export to see your finished booklet, then use the download button to save it as a PDF.',
  },
  {
    question: 'Can I use a template?',
    answer:
      'Yes! Click the Templates button in the header to browse professional layouts and your saved designs.',
  },
];

function KeyCap({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex items-center justify-center min-w-[28px] h-7 px-1.5 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.08)] font-mono">
      {children}
    </kbd>
  );
}

function ShortcutRow({
  keys,
  description,
}: {
  keys: React.ReactNode;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5 px-1 border-b border-gray-100 last:border-b-0">
      <span className="text-sm text-gray-600 pr-4">{description}</span>
      <div className="flex items-center gap-1 shrink-0">{keys}</div>
    </div>
  );
}

function FAQAccordion({ item }: { item: FAQItem }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="text-sm font-medium text-gray-800 pr-2">
          {item.question}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-500 shrink-0 transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-200 ${
          isExpanded ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <p className="px-3 pb-3 text-sm text-gray-600 leading-relaxed">
          {item.answer}
        </p>
      </div>
    </div>
  );
}

export default function BookletHelpPanel({
  isOpen,
  onClose,
  isMac,
}: BookletHelpPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [detectedMac, setDetectedMac] = useState(false);

  useEffect(() => {
    if (isMac === undefined && typeof navigator !== 'undefined') {
      setDetectedMac(
        /Mac|iPod|iPhone|iPad/.test(navigator.platform || '') ||
          (navigator as any).userAgentData?.platform === 'macOS'
      );
    }
  }, [isMac]);

  const useMac = isMac ?? detectedMac;
  const modSymbol = useMac ? '\u2318' : 'Ctrl';
  const modLabel = useMac ? 'Cmd' : 'Ctrl';

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Build modifier key cap
  const ModKey = () => (
    <KeyCap>{useMac ? '\u2318' : 'Ctrl'}</KeyCap>
  );

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-[9998] bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Booklet Editor Help"
        className={`fixed top-0 right-0 z-[9999] h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <HelpCircle className="w-4.5 h-4.5 text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Editor Help
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close help panel"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-8">
          {/* Keyboard Shortcuts Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Keyboard className="w-4.5 h-4.5 text-gray-700" />
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Keyboard Shortcuts
              </h3>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <ShortcutRow
                description="Undo"
                keys={
                  <>
                    <ModKey /> <span className="text-gray-400 text-xs">+</span>{' '}
                    <KeyCap>Z</KeyCap>
                  </>
                }
              />
              <ShortcutRow
                description="Redo"
                keys={
                  <>
                    <ModKey /> <span className="text-gray-400 text-xs">+</span>{' '}
                    <KeyCap>Y</KeyCap>
                  </>
                }
              />
              <ShortcutRow
                description="Redo (alt)"
                keys={
                  <>
                    <ModKey /> <span className="text-gray-400 text-xs">+</span>{' '}
                    <KeyCap>Shift</KeyCap>{' '}
                    <span className="text-gray-400 text-xs">+</span>{' '}
                    <KeyCap>Z</KeyCap>
                  </>
                }
              />
              <ShortcutRow
                description="Save"
                keys={
                  <>
                    <ModKey /> <span className="text-gray-400 text-xs">+</span>{' '}
                    <KeyCap>S</KeyCap>
                  </>
                }
              />
              <ShortcutRow
                description="Preview"
                keys={
                  <>
                    <ModKey /> <span className="text-gray-400 text-xs">+</span>{' '}
                    <KeyCap>P</KeyCap>
                  </>
                }
              />
              <ShortcutRow
                description="Toggle Help"
                keys={
                  <>
                    <KeyCap>?</KeyCap>{' '}
                    <span className="text-gray-400 text-xs">or</span>{' '}
                    <KeyCap>F1</KeyCap>
                  </>
                }
              />
            </div>

            <p className="mt-2.5 text-xs text-gray-400 leading-relaxed">
              Shortcuts using {modLabel} work with{' '}
              {useMac ? (
                <>
                  the <KeyCap>{'\u2318'}</KeyCap> (Command) key
                </>
              ) : (
                <>
                  the <KeyCap>Ctrl</KeyCap> key
                </>
              )}
              . The <KeyCap>?</KeyCap> shortcut only works when you are not
              typing in a text field.
            </p>
          </section>

          {/* Quick Tips Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4.5 h-4.5 text-amber-600" />
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Quick Tips
              </h3>
            </div>

            <ul className="space-y-3">
              {[
                'Click any element on the canvas to select it.',
                'Double-click text elements to edit content directly.',
                'Drag elements to reposition them on the page.',
                'Use the sidebar tabs to add, format, and style elements.',
                'Save your work with ' + modLabel + '+S or the Save button.',
                'Switch between pages using the Page Manager on the left.',
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-semibold shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-gray-600 leading-relaxed">
                    {tip}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQ Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <MessageCircleQuestion className="w-4.5 h-4.5 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Frequently Asked Questions
              </h3>
            </div>

            <div className="space-y-2">
              {FAQ_ITEMS.map((item, i) => (
                <FAQAccordion key={i} item={item} />
              ))}
            </div>
          </section>

          {/* Footer hint */}
          <div className="text-center pb-4">
            <p className="text-xs text-gray-400">
              Press <KeyCap>Esc</KeyCap> to close this panel
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
