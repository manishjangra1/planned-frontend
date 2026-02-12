'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { Layout, X, Check } from 'lucide-react';
import { SLIDE_TEMPLATES } from './slideTemplates';
import TemplatePreviewThumbnail from './TemplatePreviewThumbnail';
import { SlideTemplateId } from '../types/slideshow.types';

interface SlideTemplatePickerProps {
  currentTemplateId?: SlideTemplateId;
  onSelectTemplate: (id: SlideTemplateId) => void;
  onApplyToAll?: (id: SlideTemplateId) => void;
  onClose: () => void;
}

const SlideTemplatePicker: React.FC<SlideTemplatePickerProps> = ({
  currentTemplateId,
  onSelectTemplate,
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
        bottom: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        marginBottom: 12,
        width: 380,
        maxHeight: 480,
        background: '#FFFEFB',
        borderRadius: 16,
        border: '1px solid rgba(255, 155, 133, 0.12)',
        boxShadow: '0 10px 50px rgba(255, 155, 133, 0.15)',
        zIndex: 50,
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
          borderBottom: '1px solid rgba(255, 155, 133, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Layout size={16} color="#FF9B85" />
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
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 8,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: '#9B959F',
            transition: 'background 150ms, color 150ms',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              'rgba(255, 155, 133, 0.08)';
            (e.currentTarget as HTMLButtonElement).style.color = '#3D3B40';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              'transparent';
            (e.currentTarget as HTMLButtonElement).style.color = '#9B959F';
          }}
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
                onClick={() => onSelectTemplate(template.id)}
                aria-pressed={selected}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  padding: 8,
                  borderRadius: 12,
                  border: selected
                    ? '1.5px solid #FF9B85'
                    : '1.5px solid transparent',
                  background: selected
                    ? 'rgba(255, 155, 133, 0.06)'
                    : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 150ms, border-color 150ms',
                }}
                onMouseEnter={(e) => {
                  if (!selected) {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      'rgba(255, 155, 133, 0.06)';
                    (
                      e.currentTarget as HTMLButtonElement
                    ).style.borderColor = 'rgba(255, 155, 133, 0.2)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!selected) {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      'transparent';
                    (
                      e.currentTarget as HTMLButtonElement
                    ).style.borderColor = 'transparent';
                  }
                }}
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
                      background: '#FF9B85',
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
                    color: selected ? '#FF9B85' : '#3D3B40',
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

      {/* ── Apply to All ───────────────────────────────────────────────── */}
      {onApplyToAll && currentTemplateId && (
        <div
          style={{
            padding: '10px 14px 14px',
            borderTop: '1px solid rgba(255, 155, 133, 0.08)',
          }}
        >
          <button
            onClick={() => onApplyToAll(currentTemplateId)}
            style={{
              width: '100%',
              padding: '10px 0',
              borderRadius: 10,
              border: '1.5px solid rgba(255, 155, 133, 0.25)',
              background: 'rgba(255, 155, 133, 0.06)',
              color: '#FF9B85',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Playfair Display', serif",
              transition: 'background 150ms, border-color 150ms',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                'rgba(255, 155, 133, 0.12)';
              (e.currentTarget as HTMLButtonElement).style.borderColor =
                'rgba(255, 155, 133, 0.4)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                'rgba(255, 155, 133, 0.06)';
              (e.currentTarget as HTMLButtonElement).style.borderColor =
                'rgba(255, 155, 133, 0.25)';
            }}
          >
            Apply to all slides
          </button>
        </div>
      )}
    </div>
  );
};

export default SlideTemplatePicker;
