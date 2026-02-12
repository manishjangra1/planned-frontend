'use client';

import React from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PanelSectionHeaderProps {
  type: 'outside' | 'inside';
}

export interface PanelLabelProps {
  panelName: string;
  description?: string;
  position: 'left' | 'center' | 'right';
}

export interface FoldIndicatorProps {
  orientation?: 'vertical';
}

export interface TrifoldPanelLabelsProps {
  section: 'outside' | 'inside';
  showFoldLines?: boolean;
  children: React.ReactNode;
}

// ---------------------------------------------------------------------------
// Section meta — keeps label data in one place
// ---------------------------------------------------------------------------

const SECTION_META: Record<
  'outside' | 'inside',
  {
    title: string;
    subtitle: string;
    panels: { name: string; description: string }[];
  }
> = {
  outside: {
    title: 'Outside',
    subtitle: 'What people see first',
    panels: [
      { name: 'Back Cover', description: 'Final resting place & reception' },
      { name: 'Order of Service', description: 'Service details & program' },
      { name: 'Front Cover', description: 'The first thing people see' },
    ],
  },
  inside: {
    title: 'Inside',
    subtitle: 'Opens to reveal',
    panels: [
      { name: 'Obituary', description: 'Life story & memories' },
      { name: 'Poem / Scripture', description: 'A meaningful reflection' },
      { name: 'Acknowledgments', description: 'Gratitude & family' },
    ],
  },
};

// ---------------------------------------------------------------------------
// PanelSectionHeader
// ---------------------------------------------------------------------------

export const PanelSectionHeader: React.FC<PanelSectionHeaderProps> = ({ type }) => {
  const meta = SECTION_META[type];
  const isOutside = type === 'outside';

  return (
    <div className="mb-3">
      <div className="flex items-center gap-2">
        {/* Icon badge */}
        <span
          className="flex items-center justify-center w-6 h-6 rounded-md bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/40 shrink-0"
          aria-hidden="true"
        >
          {isOutside ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3.5 h-3.5 text-amber-500"
            >
              <path
                fillRule="evenodd"
                d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3.5 h-3.5 text-amber-500"
            >
              <path d="M10.75 16.82A7.462 7.462 0 0115 15.5c.71 0 1.396.098 2.046.282A.75.75 0 0018 15.06v-11a.75.75 0 00-.546-.721A9.006 9.006 0 0015 3a8.963 8.963 0 00-4.25 1.065V16.82zM9.25 4.065A8.963 8.963 0 005 3c-.85 0-1.673.118-2.454.339A.75.75 0 002 4.06v11a.75.75 0 00.954.721A7.506 7.506 0 015 15.5c1.579 0 3.042.487 4.25 1.32V4.065z" />
            </svg>
          )}
        </span>

        <span className="text-xs font-semibold tracking-wide uppercase text-stone-500 select-none">
          {meta.title}
        </span>

        <span className="text-[11px] text-stone-400 select-none hidden sm:inline">
          &mdash; {meta.subtitle}
        </span>
      </div>

      {/* Thin warm divider */}
      <div className="mt-2 h-px bg-gradient-to-r from-amber-200/40 via-stone-200/60 to-transparent" />
    </div>
  );
};

// ---------------------------------------------------------------------------
// PanelLabel
// ---------------------------------------------------------------------------

export const PanelLabel: React.FC<PanelLabelProps> = ({
  panelName,
  description,
  position,
}) => {
  const alignmentClass =
    position === 'left'
      ? 'text-left'
      : position === 'right'
        ? 'text-right'
        : 'text-center';

  return (
    <div className={`${alignmentClass} px-1 pb-1.5 select-none min-w-0`}>
      <p className="text-[11px] sm:text-xs font-medium text-gray-400 leading-tight truncate">
        {panelName}
      </p>
      {description && (
        <p className="text-[9px] sm:text-[10px] text-gray-300 leading-tight mt-0.5 truncate hidden sm:block">
          {description}
        </p>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// FoldIndicator
// ---------------------------------------------------------------------------

export const FoldIndicator: React.FC<FoldIndicatorProps> = ({
  orientation = 'vertical',
}) => {
  if (orientation !== 'vertical') return null;

  return (
    <div className="relative flex flex-col items-center justify-center self-stretch select-none pointer-events-none mx-px">
      {/* Dashed fold line */}
      <div
        className="w-px flex-1"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent, transparent 4px, #d1d5db 4px, #d1d5db 10px)',
        }}
      />

      {/* Fold label chip */}
      <div className="my-1 shrink-0">
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gray-50 border border-gray-200 text-[8px] sm:text-[9px] font-medium text-gray-400 uppercase tracking-wider whitespace-nowrap">
          {/* Scissors / fold icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="w-2.5 h-2.5"
            aria-hidden="true"
          >
            <path d="M2 3a1 1 0 011-1h10a1 1 0 011 1v1H2V3zm0 3h12v1H2V6zm0 4a1 1 0 011-1h10a1 1 0 011 1v1H2v-1z" />
          </svg>
          fold
        </span>
      </div>

      {/* Dashed fold line (continued) */}
      <div
        className="w-px flex-1"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent, transparent 4px, #d1d5db 4px, #d1d5db 10px)',
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// TrifoldPanelLabels — main wrapper
// ---------------------------------------------------------------------------

const TrifoldPanelLabels: React.FC<TrifoldPanelLabelsProps> = ({
  section,
  showFoldLines = true,
  children,
}) => {
  const meta = SECTION_META[section];
  const [left, center, right] = meta.panels;

  return (
    <div className="w-full">
      {/* Section header */}
      <PanelSectionHeader type={section} />

      {/* Panel labels row */}
      <div className="grid grid-cols-3 gap-0 mb-1">
        <PanelLabel
          panelName={left.name}
          description={left.description}
          position="left"
        />
        <PanelLabel
          panelName={center.name}
          description={center.description}
          position="center"
        />
        <PanelLabel
          panelName={right.name}
          description={right.description}
          position="right"
        />
      </div>

      {/* Panels container — renders children with optional fold indicators */}
      {showFoldLines ? (
        <div className="relative">
          {/* The actual panel content */}
          <div className="relative">{children}</div>

          {/* Fold indicators overlaid at the 1/3 and 2/3 marks */}
          <div
            className="absolute inset-0 pointer-events-none z-10 grid grid-cols-3"
            aria-hidden="true"
          >
            {/* Left column — only right border */}
            <div className="relative">
              <div className="absolute top-0 right-0 bottom-0 flex flex-col items-center">
                <FoldLineOverlay />
              </div>
            </div>

            {/* Center column — only right border */}
            <div className="relative">
              <div className="absolute top-0 right-0 bottom-0 flex flex-col items-center">
                <FoldLineOverlay />
              </div>
            </div>

            {/* Right column — no border */}
            <div />
          </div>
        </div>
      ) : (
        <div>{children}</div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// FoldLineOverlay — lightweight overlay variant used inside the wrapper
// ---------------------------------------------------------------------------

const FoldLineOverlay: React.FC = () => (
  <div className="flex flex-col items-center h-full w-4 -translate-x-1/2 select-none">
    {/* Top dashed line */}
    <div
      className="w-px flex-1 opacity-40"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent, transparent 3px, #9ca3af 3px, #9ca3af 8px)',
      }}
    />

    {/* Fold badge */}
    <div className="my-1.5 shrink-0">
      <span className="inline-flex items-center px-1 py-px rounded bg-white/80 border border-gray-200/60 text-[7px] font-medium text-gray-400 uppercase tracking-wider shadow-sm backdrop-blur-sm">
        fold
      </span>
    </div>

    {/* Bottom dashed line */}
    <div
      className="w-px flex-1 opacity-40"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent, transparent 3px, #9ca3af 3px, #9ca3af 8px)',
      }}
    />
  </div>
);

export default TrifoldPanelLabels;
