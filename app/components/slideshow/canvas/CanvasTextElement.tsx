'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface CanvasTextElementProps {
  content: string;
  fontSize?: number;
  fontFamily?: string;
  fontColor?: string;
  textAlign?: string;
  isEditing: boolean;
  onStartEdit: () => void;
  onContentChange: (content: string) => void;
  onStopEdit: () => void;
}

const CanvasTextElement: React.FC<CanvasTextElementProps> = ({
  content,
  fontSize = 24,
  fontFamily = "'Playfair Display', serif",
  fontColor = '#ffffff',
  textAlign = 'left',
  isEditing,
  onStartEdit,
  onContentChange,
  onStopEdit,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editableRef = useRef<HTMLDivElement>(null);
  const [adjustedFontSize, setAdjustedFontSize] = useState(fontSize);

  // Auto-size: shrink font until text fits within the container bounds
  const adjustFontToFit = useCallback(() => {
    const container = containerRef.current;
    if (!container || isEditing) return;

    const minFontSize = 12;
    let currentSize = fontSize;

    // Temporarily apply the font size to measure overflow
    container.style.fontSize = `${currentSize}px`;

    // Shrink until text fits or we hit the minimum
    while (
      currentSize > minFontSize &&
      (container.scrollHeight > container.clientHeight + 2 ||
        container.scrollWidth > container.clientWidth + 2)
    ) {
      currentSize -= 1;
      container.style.fontSize = `${currentSize}px`;
    }

    setAdjustedFontSize(currentSize);
  }, [fontSize, isEditing]);

  // Re-measure whenever content or fontSize prop changes
  useEffect(() => {
    adjustFontToFit();
  }, [content, fontSize, adjustFontToFit]);

  // Re-measure when container resizes (e.g. element is resized by the user)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      adjustFontToFit();
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [adjustFontToFit]);

  // Auto-focus the editable div when entering edit mode
  useEffect(() => {
    if (isEditing && editableRef.current) {
      editableRef.current.focus();

      // Place cursor at end of content
      const range = document.createRange();
      const sel = window.getSelection();
      if (sel && editableRef.current.childNodes.length > 0) {
        range.selectNodeContents(editableRef.current);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }, [isEditing]);

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      onStartEdit();
    },
    [onStartEdit],
  );

  const handleBlur = useCallback(() => {
    onStopEdit();
  }, [onStopEdit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onStopEdit();
      }
    },
    [onStopEdit],
  );

  const handleInput = useCallback(
    (e: React.FormEvent<HTMLDivElement>) => {
      const newContent = (e.target as HTMLDivElement).innerText;
      onContentChange(newContent);
    },
    [onContentChange],
  );

  // Prevent mousedown from bubbling up to the drag handler while editing
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isEditing) {
        e.stopPropagation();
      }
    },
    [isEditing],
  );

  const baseStyles: React.CSSProperties = {
    width: '100%',
    height: '100%',
    fontFamily,
    color: fontColor,
    textAlign: textAlign as React.CSSProperties['textAlign'],
    lineHeight: 1.4,
    wordBreak: 'break-word',
    overflow: 'hidden',
    whiteSpace: 'pre-wrap',
  };

  if (isEditing) {
    return (
      <div
        ref={editableRef}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        onMouseDown={handleMouseDown}
        style={{
          ...baseStyles,
          fontSize: `${fontSize}px`,
          outline: 'none',
          border: '2px dashed rgba(255, 155, 133, 0.5)',
          borderRadius: 4,
          cursor: 'text',
          padding: 4,
          boxSizing: 'border-box',
          overflow: 'auto',
        }}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onDoubleClick={handleDoubleClick}
      style={{
        ...baseStyles,
        fontSize: `${adjustedFontSize}px`,
        cursor: 'default',
        userSelect: 'none',
        padding: 4,
        boxSizing: 'border-box',
      }}
    >
      {content || '\u00A0'}
    </div>
  );
};

export default CanvasTextElement;
