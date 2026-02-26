'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { Layout, X, Check, Trash2 } from 'lucide-react';
import { SLIDE_TEMPLATES } from './slideTemplates';
import TemplatePreviewThumbnail from './TemplatePreviewThumbnail';
import { SlideTemplateId } from '../types/slideshow.types';

interface SlideTemplatePickerProps {
  currentTemplateId?: SlideTemplateId;
  onSelectTemplate: (id: SlideTemplateId) => void;
  onRemoveTemplate?: () => void;
  onApplyToAll?: (id: SlideTemplateId) => void;
  onClose: () => void;
}

const SlideTemplatePicker: React.FC<SlideTemplatePickerProps> = ({
  currentTemplateId,
  onSelectTemplate,
  onRemoveTemplate,
  onApplyToAll,
  onClose,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside the panel
  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [handleClickOutside]);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Slide Layout"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 380,
        maxHeight: 480,
        background: '#FFFFFF',
        borderRadius: 16,
        border: '1px solid rgba(66, 85, 134, 0.12)',
        boxShadow: '0 10px 50px rgba(66, 85, 134, 0.25)',
        zIndex: 250,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 16px 10px',
          borderBottom: '1px solid rgba(66, 85, 134, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Layout size={16} color="#425586" />
          <span
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#3D3B40',
              fontFamily: "'Playfair Display', serif",
            }}
          >
            Slide Layout
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close layout picker"
          className="flex items-center justify-center w-7 h-7 rounded-lg border-none bg-transparent cursor-pointer text-[#9B959F] transition-all duration-150 hover:bg-[rgba(66,85,134,0.08)] hover:text-[#3D3B40]"
        >
          <X size={16} />
        </button>
      </div>

      {/* ── Template Grid ──────────────────────────────────────────────── */}
      <div
        style={{
          overflowY: 'auto',
          padding: '12px 14px',
          flex: 1,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
          }}
        >
          {SLIDE_TEMPLATES.map((template) => {
            const selected = template.id === currentTemplateId;

            return (
              <button
                key={template.id}
                onClick={() => {
                  if (selected && onRemoveTemplate) {
                    onRemoveTemplate();
                  } else {
                    onSelectTemplate(template.id);
                  }
                }}
                aria-pressed={selected}
                className={`relative flex flex-col gap-1.5 p-2 rounded-xl cursor-pointer text-left transition-all duration-150 ${selected
                  ? 'border-[1.5px] border-[#425586] bg-[rgba(66,85,134,0.06)]'
                  : 'border-[1.5px] border-transparent bg-transparent hover:bg-[rgba(66,85,134,0.06)] hover:border-[rgba(66,85,134,0.2)]'
                  }`}
              >
                {/* Selected badge */}
                {selected && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: '#425586',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 2,
                    }}
                  >
                    <Check size={12} color="#fff" strokeWidth={3} />
                  </div>
                )}

                {/* Thumbnail */}
                <TemplatePreviewThumbnail
                  template={template}
                  isSelected={selected}
                  size="md"
                />

                {/* Name */}
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: selected ? '#425586' : '#3D3B40',
                    lineHeight: 1.2,
                    fontFamily: "'Playfair Display', serif",
                  }}
                >
                  {template.name}
                </span>

                {/* Description */}
                <span
                  style={{
                    fontSize: 11,
                    color: '#6B6570',
                    lineHeight: 1.3,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {template.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Footer Actions ────────────────────────────────────────────── */}
      {currentTemplateId && (
        <div
          style={{
            padding: '10px 14px 14px',
            borderTop: '1px solid rgba(66, 85, 134, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {/* Remove Layout */}
          {onRemoveTemplate && (
            <button
              onClick={() => {
                onRemoveTemplate();
              }}
              className="w-full py-2.5 rounded-[10px] border-[1.5px] border-[rgba(220,38,38,0.25)] bg-[rgba(220,38,38,0.04)] text-[#dc2626] text-[13px] font-semibold cursor-pointer transition-all duration-150 hover:bg-[rgba(220,38,38,0.1)] hover:border-[rgba(220,38,38,0.4)] flex items-center justify-center gap-2"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              <Trash2 size={14} />
              Remove Layout
            </button>
          )}

          {/* Apply to All */}
          {onApplyToAll && (
            <button
              onClick={() => onApplyToAll(currentTemplateId)}
              className="w-full py-2.5 rounded-[10px] border-[1.5px] border-[rgba(66,85,134,0.25)] bg-[rgba(66,85,134,0.06)] text-[#425586] text-[13px] font-semibold cursor-pointer transition-all duration-150 hover:bg-[rgba(66,85,134,0.12)] hover:border-[rgba(66,85,134,0.4)]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Apply to all slides
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SlideTemplatePicker;
