'use client';

import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  SlideElement,
  SlideTemplateConfig,
  SlideTemplateElement,
  SlideTemplateId,
} from '../types/slideshow.types';
import { SlideGraphic } from '@/app/types/slideshow.types';
import { getTemplateById } from '../templates/slideTemplates';
import CanvasElement from './CanvasElement';
import DraggableGraphic from './DraggableGraphic';

interface SlideCanvasProps {
  templateId?: SlideTemplateId;
  elements?: SlideElement[];
  isFullscreen?: boolean;
  graphics?: SlideGraphic[];
  slideImageUrl?: string;
  slideText?: string;
  textBackgroundColor?: string;
  backgroundColor?: string;
  isPlaying?: boolean;
  onUpdateElements?: (elements: SlideElement[]) => void;
  onUpdateGraphic?: (graphic: SlideGraphic) => void;
  onDeleteGraphic?: (id: string) => void;
  selectedGraphicId?: string | null;
  onSelectGraphic?: (id: string) => void;
  children?: React.ReactNode;
}

/**
 * Convert a SlideTemplateElement into a default SlideElement.
 * This is used when there is no saved element matching the template element id.
 */
function templateElementToSlideElement(
  tplEl: SlideTemplateElement,
): SlideElement {
  return {
    id: tplEl.id,
    type: tplEl.type,
    position: { ...tplEl.position },
    content: tplEl.defaultContent ?? '',
    fontSize: tplEl.fontSize,
    fontFamily: tplEl.fontFamily,
    fontColor: tplEl.fontColor,
    textAlign: tplEl.textAlign,
    frameShape: tplEl.frameShape,
  };
}

/**
 * Merge template elements with any user-saved element overrides.
 *
 * 1. For every element in the template, check if there is a matching saved
 *    element (by id). If found, use the saved version. Otherwise, create a
 *    default from the template definition.
 * 2. Append any saved elements whose ids are NOT in the template (user-added).
 * 3. Also include decorative elements from the template config.
 */
function mergeElements(
  template: SlideTemplateConfig,
  savedElements?: SlideElement[],
): { merged: SlideElement[]; templateIds: Set<string> } {
  const savedMap = new Map<string, SlideElement>();
  if (savedElements) {
    for (const el of savedElements) {
      savedMap.set(el.id, el);
    }
  }

  // Template elements (normal + decorative)
  const allTemplateElements: SlideTemplateElement[] = [
    ...template.elements,
    ...(template.decorativeElements ?? []),
  ];

  const templateIds = new Set(allTemplateElements.map((t) => t.id));

  // Build merged array from template order
  const merged: SlideElement[] = allTemplateElements.map((tplEl) => {
    const saved = savedMap.get(tplEl.id);
    if (saved) {
      return saved;
    }
    return templateElementToSlideElement(tplEl);
  });

  // Append user-added elements not present in the template
  if (savedElements) {
    for (const el of savedElements) {
      if (!templateIds.has(el.id)) {
        merged.push(el);
      }
    }
  }

  return { merged, templateIds };
}

const SlideCanvas: React.FC<SlideCanvasProps> = ({
  templateId,
  elements,
  isFullscreen = false,
  slideImageUrl,
  slideText,
  isPlaying = false,
  backgroundColor,
  onUpdateElements,
  graphics,
  onUpdateGraphic,
  onDeleteGraphic,
  selectedGraphicId,
  onSelectGraphic,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );

  // ── Look up template config ──────────────────────────────────────────
  const template: SlideTemplateConfig | undefined = useMemo(() => {
    if (!templateId) return undefined;
    return getTemplateById(templateId);
  }, [templateId]);

  // ── Merge template + saved elements ──────────────────────────────────
  const { mergedElements, lockedIds } = useMemo(() => {
    if (!template) return { mergedElements: elements ?? [], lockedIds: new Set<string>() };
    const { merged, templateIds } = mergeElements(template, elements);

    let textInjected = false;

    const final = merged.map((el) => {
      // Inject the slide's image URL into every image element that has no
      // content yet — this fills all image slots in multi-image layouts
      // (e.g. Photo Collage) with the slide's photo by default.
      if (slideImageUrl && el.type === 'image' && !el.content) {
        return { ...el, content: slideImageUrl };
      }
      // Inject slideText into the first text element that has no custom content
      // or still has the template's default placeholder text.
      if (!textInjected && slideText && el.type === 'text' && (!el.content || el.content === (template.elements.find((t) => t.id === el.id)?.defaultContent ?? ''))) {
        textInjected = true;
        return { ...el, content: slideText };
      }
      return el;
    });

    return { mergedElements: final, lockedIds: templateIds };
  }, [template, elements, slideImageUrl, slideText]);

  // ── Deselect on background click ─────────────────────────────────────
  const handleBackgroundClick = useCallback(() => {
    setSelectedElementId(null);
    if (onSelectGraphic) onSelectGraphic(null);
  }, [onSelectGraphic]);

  // ── Select an element ────────────────────────────────────────────────
  const handleSelect = useCallback((id: string) => {
    setSelectedElementId(id);
  }, []);

  // ── Update a single element in the array ─────────────────────────────
  const handleUpdate = useCallback(
    (updatedElement: SlideElement) => {
      if (!onUpdateElements) return;
      const updated = mergedElements.map((el) =>
        el.id === updatedElement.id ? updatedElement : el,
      );
      onUpdateElements(updated);
    },
    [mergedElements, onUpdateElements],
  );

  // ── Delete an element ────────────────────────────────────────────────
  const handleDelete = useCallback(
    (id: string) => {
      if (!onUpdateElements) return;
      const filtered = mergedElements.filter((el) => el.id !== id);
      onUpdateElements(filtered);
      if (selectedElementId === id) {
        setSelectedElementId(null);
      }
    },
    [mergedElements, onUpdateElements, selectedElementId],
  );

  // ── Background style from template ──────────────────────────────────
  const backgroundStyle: React.CSSProperties = useMemo(() => {
    if (!template) return {};
    const styles: React.CSSProperties = {};
    if (template.backgroundGradient) {
      styles.background = template.backgroundGradient;
    }
    if (template.backgroundStyle) {
      Object.assign(styles, template.backgroundStyle);
    }
    if (backgroundColor) {
      styles.background = backgroundColor;
    }
    return styles;
  }, [template, backgroundColor]);

  // ── Legacy mode: no templateId, render children directly ─────────────
  if (!templateId || !template) {
    return (
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          width: isFullscreen ? '100%' : '100%',
          height: isFullscreen ? '100%' : '100%',
          overflow: 'hidden',
          background: backgroundColor || 'transparent',
        }}
      >
        {children}

        {/* Render Graphics */}
        {graphics?.map((g) => (
          <DraggableGraphic
            key={g.id}
            graphic={g}
            onUpdate={onUpdateGraphic || (() => { })}
            onDelete={onDeleteGraphic || (() => { })}
            isSelected={selectedGraphicId === g.id}
            onSelect={onSelectGraphic || (() => { })}
            parentRef={containerRef as React.RefObject<HTMLDivElement>}
            disabled={isFullscreen}
          />
        ))}
      </div>
    );
  }

  // ── Template mode: render interactive canvas elements ────────────────
  return (
    <div
      ref={containerRef}
      onClick={handleBackgroundClick}
      style={{
        position: 'relative',
        width: isFullscreen ? '100%' : '100%',
        height: isFullscreen ? '100%' : '100%',
        overflow: 'hidden',
        ...backgroundStyle,
      }}
    >
      {mergedElements.map((el) => (
        <CanvasElement
          key={el.id}
          element={el}
          isSelected={selectedElementId === el.id}
          onSelect={handleSelect}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          parentRef={containerRef as React.RefObject<HTMLDivElement>}
          isPlaying={isPlaying}
          isTemplateLocked={lockedIds.has(el.id)}
        />
      ))}

      {/* Render Graphics */}
      {graphics?.map((g) => (
        <DraggableGraphic
          key={g.id}
          graphic={g}
          onUpdate={onUpdateGraphic || (() => { })}
          onDelete={onDeleteGraphic || (() => { })}
          isSelected={selectedGraphicId === g.id}
          onSelect={onSelectGraphic || (() => { })}
          parentRef={containerRef as React.RefObject<HTMLDivElement>}
          disabled={isFullscreen}
        />
      ))}
    </div>
  );
};

export default SlideCanvas;
