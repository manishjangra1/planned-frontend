'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Pencil } from 'lucide-react';

interface EditableFieldProps {
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: React.CSSProperties;
  className?: string;
  placeholder?: string;
  formatting?: {
    fontFamily?: string;
    fontSize?: string;
    fontColor?: string;
    lineHeight?: string;
    letterSpacing?: string;
  };
  isEditing?: boolean;
  multiline?: boolean;
  readOnly?: boolean;
  /** When true, single-line field keeps minimal height (one line) when focused instead of expanding to 40px */
  compactSingleLine?: boolean;
  /** When true, multiline field keeps height close to content when focused instead of a large minimum (e.g. 100px) */
  compactMultiline?: boolean;
}

const EditableField: React.FC<EditableFieldProps> = ({
  value,
  onChange,
  onFocus,
  onBlur,
  style = {},
  className = '',
  placeholder = 'Click to edit',
  formatting = {},
  isEditing = false,
  multiline = false,
  readOnly = false,
  compactSingleLine = false,
  compactMultiline = false,
}) => {
  const singleLineMinHeight = compactSingleLine ? 22 : 40;
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const originalDimensionsRef = useRef<{ width: number; height: number } | null>(null);
  const hiddenMeasureRef = useRef<HTMLDivElement>(null); // For measuring content size

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Recalculate height when value changes (e.g., data loads) and we're not focused
  useEffect(() => {
    if (!isFocused && containerRef.current && hiddenMeasureRef.current && originalDimensionsRef.current) {
      const timer = setTimeout(() => {
        if (containerRef.current && hiddenMeasureRef.current && originalDimensionsRef.current) {
          const measureEl = hiddenMeasureRef.current;
          const computedStyle = window.getComputedStyle(containerRef.current);
          const widthFromStyle = style.width || '100%';
          const rect = containerRef.current.getBoundingClientRect();
          const measuredWidth = typeof widthFromStyle === 'string' && widthFromStyle.includes('%')
            ? rect.width
            : (typeof widthFromStyle === 'string' && widthFromStyle.includes('px')
              ? parseInt(widthFromStyle) || rect.width
              : rect.width);

          // Copy styles to measurement element
          measureEl.style.fontFamily = computedStyle.fontFamily;
          measureEl.style.fontSize = computedStyle.fontSize;
          measureEl.style.fontWeight = computedStyle.fontWeight;
          measureEl.style.lineHeight = computedStyle.lineHeight;
          measureEl.style.letterSpacing = computedStyle.letterSpacing;
          measureEl.style.padding = computedStyle.padding;
          measureEl.style.border = computedStyle.border;
          measureEl.style.boxSizing = computedStyle.boxSizing;
          const widthValue = typeof measuredWidth === 'number'
            ? `${measuredWidth}px`
            : (typeof widthFromStyle === 'string'
              ? widthFromStyle
              : typeof widthFromStyle === 'number'
                ? `${widthFromStyle}px`
                : '100%');
          measureEl.style.width = widthValue;
          measureEl.style.whiteSpace = multiline ? 'pre-wrap' : 'pre-wrap';
          measureEl.style.wordWrap = 'break-word';
          measureEl.style.wordBreak = 'break-word';
          measureEl.style.overflowWrap = 'break-word';
          measureEl.style.display = 'block';
          measureEl.style.visibility = 'hidden';
          measureEl.style.position = 'absolute';
          measureEl.style.top = '-9999px';
          measureEl.style.left = '-9999px';

          measureEl.textContent = value || placeholder || ' ';
          measureEl.offsetHeight;

          const contentHeight = measureEl.scrollHeight;
          const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
          const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;
          const borderTop = parseFloat(computedStyle.borderTopWidth) || 0;
          const borderBottom = parseFloat(computedStyle.borderBottomWidth) || 0;
          const totalHeight = contentHeight + paddingTop + paddingBottom + borderTop + borderBottom;

          originalDimensionsRef.current.height = Math.max(totalHeight, 20);
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [value, isFocused, style.width, placeholder, multiline]);

  // Auto-resize textarea height when content changes during editing (no scrollbars)
  useEffect(() => {
    if (isFocused && inputRef.current && originalDimensionsRef.current) {
      inputRef.current.style.height = 'auto';
      const scrollHeight = inputRef.current.scrollHeight;
      const minHeight = multiline
        ? (compactMultiline ? Math.max(originalDimensionsRef.current.height, 24) : 100)
        : singleLineMinHeight;
      let newHeight = Math.max(scrollHeight, minHeight);
      // compactSingleLine: keep height fixed so card doesn't grow when typing
      if (compactSingleLine) {
        newHeight = Math.min(newHeight, originalDimensionsRef.current.height);
      }
      inputRef.current.style.height = `${newHeight}px`;
      inputRef.current.style.overflow = 'hidden';
    }
  }, [localValue, isFocused, multiline, singleLineMinHeight, compactSingleLine, compactMultiline]);

  // Capture initial dimensions on mount if not already set
  // CRITICAL: Width always comes from style prop (universal width), only store height
  // On initial load, measure the actual content height, not the rendered span height
  useEffect(() => {
    if (!originalDimensionsRef.current && !isFocused) {
      // Use a small delay to ensure DOM is fully rendered
      const timer = setTimeout(() => {
        if (containerRef.current && hiddenMeasureRef.current) {
          const widthFromStyle = style.width || '100%'; // Always use width from style prop

          // Measure width from container
          const rect = containerRef.current.getBoundingClientRect();
          const measuredWidth = typeof widthFromStyle === 'string' && widthFromStyle.includes('%')
            ? rect.width // Store measured width if style is percentage (for calculations)
            : (typeof widthFromStyle === 'string' && widthFromStyle.includes('px')
              ? parseInt(widthFromStyle) || rect.width
              : rect.width);

          // Measure actual content height using hidden element (like we do on blur)
          const measureEl = hiddenMeasureRef.current;
          const computedStyle = window.getComputedStyle(containerRef.current);

          // Copy all relevant styles to measurement element
          measureEl.style.fontFamily = computedStyle.fontFamily;
          measureEl.style.fontSize = computedStyle.fontSize;
          measureEl.style.fontWeight = computedStyle.fontWeight;
          measureEl.style.lineHeight = computedStyle.lineHeight;
          measureEl.style.letterSpacing = computedStyle.letterSpacing;
          measureEl.style.padding = computedStyle.padding;
          measureEl.style.border = computedStyle.border;
          measureEl.style.boxSizing = computedStyle.boxSizing;
          const widthValue = typeof measuredWidth === 'number'
            ? `${measuredWidth}px`
            : (typeof widthFromStyle === 'string'
              ? widthFromStyle
              : typeof widthFromStyle === 'number'
                ? `${widthFromStyle}px`
                : '100%');
          measureEl.style.width = widthValue;
          measureEl.style.whiteSpace = multiline ? 'pre-wrap' : 'pre-wrap';
          measureEl.style.wordWrap = 'break-word';
          measureEl.style.wordBreak = 'break-word';
          measureEl.style.overflowWrap = 'break-word';
          measureEl.style.display = 'block';
          measureEl.style.visibility = 'hidden';
          measureEl.style.position = 'absolute';
          measureEl.style.top = '-9999px';
          measureEl.style.left = '-9999px';

          // Set content and measure
          measureEl.textContent = value || placeholder || ' ';

          // Force a reflow to ensure measurement is accurate
          measureEl.offsetHeight;

          // Get measured content height
          const contentHeight = measureEl.scrollHeight;

          // Get padding and borders from computed style
          const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
          const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;
          const borderTop = parseFloat(computedStyle.borderTopWidth) || 0;
          const borderBottom = parseFloat(computedStyle.borderBottomWidth) || 0;

          // Calculate total height: content + padding + borders
          let totalHeight = contentHeight + paddingTop + paddingBottom + borderTop + borderBottom;
          totalHeight = Math.max(totalHeight, 20); // Minimum height
          // For single-line: cap so event name / DOB / DOD don't get oversized initial height
          if (!multiline) {
            const maxSingleLine = singleLineMinHeight + paddingTop + paddingBottom + borderTop + borderBottom + 4;
            totalHeight = Math.min(totalHeight, maxSingleLine);
          }

          // Store initial dimensions with accurate content height
          originalDimensionsRef.current = {
            width: measuredWidth,
            height: totalHeight,
          };
        }
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [isFocused, style.width, value, placeholder, multiline, singleLineMinHeight]);

  // editableFieldFadeIn keyframes are now defined in globals.css

  useEffect(() => {
    if (isFocused && inputRef.current && originalDimensionsRef.current) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        if (inputRef.current && originalDimensionsRef.current) {
          inputRef.current.focus();

          // Canva behavior: Expand for comfortable editing, then measure content on blur
          // compactSingleLine / compactMultiline: keep height close to content
          const expandedWidth = Math.max(originalDimensionsRef.current.width, 200); // Minimum 200px for editing
          const expandedHeight = compactSingleLine
            ? originalDimensionsRef.current.height
            : multiline
              ? (compactMultiline ? Math.max(originalDimensionsRef.current.height, 24) : Math.max(originalDimensionsRef.current.height, 100))
              : Math.max(originalDimensionsRef.current.height, singleLineMinHeight);

          // Set expanded dimensions during editing (Canva behavior)
          const widthFromStyle = style.width || '100%';
          const styleWidthValue = typeof widthFromStyle === 'string' && widthFromStyle.includes('%')
            ? Math.max(originalDimensionsRef.current.width, 200)
            : (typeof widthFromStyle === 'string' && widthFromStyle.includes('px')
              ? Math.max(parseInt(widthFromStyle) || 200, 200)
              : Math.max(originalDimensionsRef.current.width, 200));

          inputRef.current.style.width = `${styleWidthValue}px`;
          inputRef.current.style.minWidth = `${styleWidthValue}px`;
          inputRef.current.style.maxWidth = 'none';
          inputRef.current.style.resize = 'none';
          inputRef.current.style.overflow = 'hidden';
          // Height: fit content, with compact minimum for compactMultiline
          inputRef.current.style.height = 'auto';
          const scrollHeight = inputRef.current.scrollHeight;
          inputRef.current.style.height = `${Math.max(scrollHeight, expandedHeight)}px`;
          inputRef.current.style.minHeight = `${expandedHeight}px`;

          if (!multiline) {
            const length = inputRef.current.value.length;
            if (length > 0) {
              inputRef.current.select();
            }
          } else {
            const length = inputRef.current.value.length;
            inputRef.current.setSelectionRange(length, length);
          }
        }
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [isFocused, multiline, compactSingleLine, compactMultiline]);

  // Clear dimensions ref when a different field is focused (not this one)
  // We keep it when this field is not focused so it can restore its original size
  useEffect(() => {
    // Only clear if we're focused (meaning we're switching to edit mode)
    // This ensures the ref persists when we blur, allowing the span to use it
    if (isFocused) {
      // When focusing, clear any previous dimensions after a delay
      // This allows the blur transition to complete first
      return () => {
        // Keep dimensions during focus for proper restoration
      };
    }
  }, [isFocused]);

  // Handle click outside to blur the field
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isFocused && containerRef.current && inputRef.current) {
        const target = event.target as Node;
        // Check if click is outside the container
        if (!containerRef.current.contains(target)) {
          // Don't reset styles - let handleBlur capture the current expanded height first
          // Just blur the input - handleBlur will preserve the dimensions
          inputRef.current.blur();
        }
      }
    };

    if (isFocused) {
      // Add event listener with a small delay to avoid immediate blur on the same click
      const timer = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 100);

      return () => {
        clearTimeout(timer);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isFocused]);

  const handleClick = (e: React.MouseEvent) => {
    if (readOnly) {
      return; // Don't allow editing in read-only mode
    }

    e.preventDefault();
    e.stopPropagation();

    // Store original dimensions before switching to textarea
    // CRITICAL: Width comes from style prop (universal width), only store height
    if (containerRef.current && !isFocused) {
      const rect = containerRef.current.getBoundingClientRect();
      const widthFromStyle = style.width || '100%'; // Always use width from style prop
      // For single-line: cap height so we never preserve a blown-up value (fixes growth on each focus)
      const maxSingleLine = singleLineMinHeight + 12;
      const height = !multiline && rect.height > maxSingleLine ? maxSingleLine : rect.height;
      originalDimensionsRef.current = {
        width: typeof widthFromStyle === 'string' && widthFromStyle.includes('%')
          ? rect.width // Store measured width if style is percentage (for calculations)
          : (typeof widthFromStyle === 'string' && widthFromStyle.includes('px')
              ? parseInt(widthFromStyle) || rect.width
              : rect.width),
        height,
      };
    }

    setIsFocused(true);
    onFocus?.();

    // Place cursor for immediate typing
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();

        // For single-line, select all so user can immediately type to replace
        if (!multiline && inputRef.current instanceof HTMLTextAreaElement) {
          inputRef.current.select();
        } else if (multiline && inputRef.current instanceof HTMLTextAreaElement) {
          // For textarea, place cursor at end for natural editing flow
          const length = inputRef.current.value.length;
          inputRef.current.setSelectionRange(length, length);
        }
      }
    }, 10);
  };

  const handleBlur = () => {
    // Preserve the current expanded dimensions exactly as they are - like Canva
    // CRITICAL: Capture height BEFORE any state changes that might cause re-render
    if (inputRef.current && originalDimensionsRef.current) {
      // Get scrollHeight (content height) - this is what the textarea expanded to fit
      const contentHeight = inputRef.current.scrollHeight;

      // Get computed styles to check current padding
      const computedStyle = window.getComputedStyle(inputRef.current);
      const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
      const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;
      const borderTop = parseFloat(computedStyle.borderTopWidth) || 0;
      const borderBottom = parseFloat(computedStyle.borderBottomWidth) || 0;

      // Calculate total height: content + padding + borders
      // When not focused, padding will be 0 (from style.padding || '0'), so we need to preserve
      // the total height including the padding that will be removed
      let totalHeight = contentHeight + paddingTop + paddingBottom + borderTop + borderBottom;

      // For single-line fields: cap stored height to prevent growth on each focus/blur cycle.
      // scrollHeight can reflect the full set height, so without a cap the value would increase every time.
      const maxSingleLineHeight = singleLineMinHeight + paddingTop + paddingBottom + borderTop + borderBottom + 4;
      if (!multiline && totalHeight > maxSingleLineHeight) {
        totalHeight = maxSingleLineHeight;
      } else if (!multiline) {
        totalHeight = Math.max(totalHeight, 20); // minimum for single-line
      } else {
        totalHeight += 2; // small buffer for multiline only
      }

      // Update dimensions with the total height to maintain exact layout
      originalDimensionsRef.current.height = multiline ? Math.max(totalHeight, 20) : totalHeight;
      // CRITICAL: Never update width - always use width from style prop (universal width)
      // Width should always come from the style prop, not from measurements
      // This ensures consistent width across all fields after refresh
    }

    // Don't reset styles - preserve everything as is (Canva behavior)
    // The component will switch from textarea to span, and the span will use
    // the preserved dimensions from originalDimensionsRef.current.height

    setIsFocused(false);
    onChange(localValue);
    onBlur?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setLocalValue(e.target.value);
    // Canva behavior: Auto-expand to fit all content - no scrollbars
    // CRITICAL: Never change width - always preserve width from style prop (universal width)
    if (inputRef.current && originalDimensionsRef.current) {
      inputRef.current.style.height = 'auto';
      const scrollHeight = inputRef.current.scrollHeight;
      const minHeight = multiline ? 100 : singleLineMinHeight;
      let newHeight = Math.max(scrollHeight, minHeight);
      // compactSingleLine: keep height fixed so card doesn't grow when typing
      if (compactSingleLine) {
        newHeight = Math.min(newHeight, originalDimensionsRef.current.height);
      }
      inputRef.current.style.height = `${newHeight}px`;
      inputRef.current.style.overflow = 'hidden';
      const widthFromStyle = style.width || '100%';
      if (typeof widthFromStyle === 'string' && widthFromStyle.includes('%')) {
        // If percentage, maintain it
        inputRef.current.style.width = widthFromStyle;
      } else {
        // If pixel value, ensure minimum
        const widthValue = typeof widthFromStyle === 'string' && widthFromStyle.includes('px')
          ? parseInt(widthFromStyle) || 200
          : Math.max(originalDimensionsRef.current.width, 200);
        inputRef.current.style.width = `${widthValue}px`;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !multiline && !e.shiftKey) {
      e.preventDefault();
      handleBlur();
    } else if (e.key === 'Escape') {
      setLocalValue(value);
      handleBlur();
    }
  };

  // Extract border properties from style to avoid conflicts
  const {
    border,
    borderTop,
    borderRight,
    borderBottom,
    borderLeft,
    ...styleWithoutBorders
  } = style;

  // Build border style - preserve original when not focused, use focus style when focused
  const borderStyle: React.CSSProperties = {};
  if (isFocused) {
    // When focused, use our focus border style
    borderStyle.border = '1px solid #6366f1';
  } else {
    // When not focused, preserve original border properties
    if (borderTop || borderRight || borderBottom || borderLeft) {
      // Use individual border properties if they exist
      if (borderTop) borderStyle.borderTop = borderTop;
      if (borderRight) borderStyle.borderRight = borderRight;
      if (borderBottom) borderStyle.borderBottom = borderBottom;
      if (borderLeft) borderStyle.borderLeft = borderLeft;
    } else if (border) {
      // Use shorthand border if provided
      borderStyle.border = border;
    } else {
      // Default transparent border
      borderStyle.border = '1px solid transparent';
    }
  }

  // Apply dimensions based on content (Canva behavior)
  // CRITICAL: Width always comes from style prop (UNIVERSAL_FIELD_WIDTH), never from measurements
  const dimensionStyle: React.CSSProperties = {};
  const widthFromStyle = style.width || '100%'; // Always use width from style prop (universal width)

  if (!isFocused && originalDimensionsRef.current) {
    // After blur, use the updated height (which reflects actual content size)
    // But ALWAYS use width from style prop, not measured width
    dimensionStyle.width = widthFromStyle;
    dimensionStyle.minWidth = widthFromStyle;
    dimensionStyle.maxWidth = widthFromStyle;
    dimensionStyle.boxSizing = 'border-box';
    if (multiline) {
      // Multiline: allow content to wrap and grow in height; don't clip
      dimensionStyle.minHeight = `${originalDimensionsRef.current.height}px`;
      dimensionStyle.height = 'auto';
      dimensionStyle.overflow = 'visible';
    } else {
      // Single-line: preserve exact size, prevent scrollbars
      dimensionStyle.minHeight = `${originalDimensionsRef.current.height}px`;
      dimensionStyle.height = `${originalDimensionsRef.current.height}px`;
      dimensionStyle.maxHeight = `${originalDimensionsRef.current.height + 8}px`;
      dimensionStyle.overflow = 'hidden';
    }
  } else if (isFocused && originalDimensionsRef.current) {
    // During editing, expand for comfortable editing (Canva behavior)
    // For compactSingleLine: use stored height only so card stays same size when focused
    const styleWidthValue = typeof widthFromStyle === 'string' && widthFromStyle.includes('%')
      ? widthFromStyle // Keep percentage
      : (typeof widthFromStyle === 'string' && widthFromStyle.includes('px')
        ? parseInt(widthFromStyle) || 200
        : 200);
    const expandedWidth = typeof styleWidthValue === 'number'
      ? Math.max(styleWidthValue, 200)
      : widthFromStyle;
    const expandedHeight = compactSingleLine
      ? originalDimensionsRef.current.height
      : multiline
        ? (compactMultiline ? Math.max(originalDimensionsRef.current.height, 24) : Math.max(originalDimensionsRef.current.height, 100))
        : Math.max(originalDimensionsRef.current.height, singleLineMinHeight);

    dimensionStyle.width = typeof expandedWidth === 'number' ? `${expandedWidth}px` : expandedWidth;
    dimensionStyle.minWidth = typeof expandedWidth === 'number' ? `${expandedWidth}px` : expandedWidth;
    dimensionStyle.minHeight = `${expandedHeight}px`;
    dimensionStyle.height = compactSingleLine ? `${expandedHeight}px` : undefined; // Lock height when compact so card doesn't grow
    // Allow growth during editing (except for compactSingleLine, height is locked above)
    dimensionStyle.maxWidth = 'none';
    dimensionStyle.maxHeight = compactSingleLine ? `${expandedHeight}px` : 'none';
  }

  const mergedStyle: React.CSSProperties = {
    ...styleWithoutBorders,
    ...borderStyle,
    ...dimensionStyle,
    fontFamily: formatting.fontFamily || style.fontFamily,
    fontSize: formatting.fontSize || style.fontSize,
    color: formatting.fontColor || style.color,
    lineHeight: formatting.lineHeight || style.lineHeight,
    letterSpacing: formatting.letterSpacing || style.letterSpacing,
    cursor: isFocused ? 'text' : 'pointer',
    outline: isFocused ? '1px solid #6366f1' : 'none',
    outlineOffset: isFocused ? '1px' : '0',
    borderRadius: isFocused ? '4px' : (style.borderRadius || '0'),
    backgroundColor: isFocused
      ? 'rgba(99, 102, 241, 0.04)'
      : (isHovered
        ? 'rgba(99, 102, 241, 0.015)'
        : (style.backgroundColor || 'transparent')),
    transition: isFocused
      ? 'height 0.15s cubic-bezier(0.4, 0, 0.2, 1), width 0.15s cubic-bezier(0.4, 0, 0.2, 1)' // Smooth expansion when entering edit mode
      : 'height 0.2s cubic-bezier(0.4, 0, 0.2, 1), width 0.2s cubic-bezier(0.4, 0, 0.2, 1)', // Smooth size change after blur (Canva behavior)
    padding: isFocused ? (style.padding ?? '2px 6px') : (style.padding || '0'),
    position: 'relative',
    display: 'inline-block',
    // ALWAYS use width from style prop (universal width) - never from measured dimensions
    width: widthFromStyle,
    wordWrap: 'break-word',
    wordBreak: 'break-word',
    whiteSpace: multiline ? 'pre-wrap' : (isFocused ? 'normal' : 'pre-wrap'),
    overflowWrap: 'break-word',
  };

  if (isFocused || isEditing) {
    if (multiline) {
      const multilineMinHeight = compactMultiline && originalDimensionsRef.current
        ? `${Math.max(originalDimensionsRef.current.height, 24)}px`
        : '100px';
      return (
        <textarea
          ref={(node) => {
            inputRef.current = node;
            containerRef.current = node;
          }}
          value={localValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={{
            ...mergedStyle,
            resize: 'none', // Prevent manual resizing
            overflow: 'hidden', // No scrollbars - auto-expand to fit content
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            wordBreak: 'break-word',
            height: 'auto', // Allow auto-growth during editing
            minHeight: multilineMinHeight, // compactMultiline: hug content; else 100px
          }}
          className={className}
          placeholder={placeholder}
          rows={compactMultiline ? 1 : 4}
        />
      );
    } else {
      // Use textarea for single-line inputs too, but with auto-height to allow wrapping
      // compactSingleLine: use stored height so card height doesn't increase when focused
      const singleLineMin = compactSingleLine && originalDimensionsRef.current
        ? originalDimensionsRef.current.height
        : 40;
      return (
        <textarea
          ref={(node) => {
            inputRef.current = node;
            containerRef.current = node;
          }}
          value={localValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={{
            ...mergedStyle,
            resize: 'none', // Prevent manual resizing
            overflow: 'hidden', // No scrollbars - auto-expand to fit content
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
            lineHeight: formatting.lineHeight || style.lineHeight || '1.5',
            height: 'auto', // Allow auto-growth during editing
            minHeight: `${singleLineMin}px`, // compactSingleLine: same as stored height so card doesn't grow
          }}
          className={className}
          placeholder={placeholder}
          rows={1}
        />
      );
    }
  }

  return (
    <>
      {/* Hidden measurement element for calculating content size (Canva approach) */}
      <div
        ref={hiddenMeasureRef}
        style={{
          visibility: 'hidden',
          position: 'absolute',
          top: '-9999px',
          left: '-9999px',
          pointerEvents: 'none',
          whiteSpace: multiline ? 'pre-wrap' : 'pre-wrap',
          wordWrap: 'break-word',
          wordBreak: 'break-word',
        }}
        aria-hidden="true"
      />
      <span
        ref={containerRef}
        onClick={handleClick}
        onMouseEnter={() => !readOnly && setIsHovered(true)}
        onMouseLeave={() => !readOnly && setIsHovered(false)}
        style={mergedStyle}
        className={`${className} relative group`}
        title={readOnly ? undefined : "Click to edit"}
      >
        <span style={{
          display: 'block',
          width: '100%',
          wordWrap: 'break-word',
          wordBreak: 'break-word',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'break-word',
        }}>
          {value || <span style={{ opacity: 0.5, fontStyle: 'italic' }}>{placeholder}</span>}
        </span>
        {isHovered && !isFocused && (
          <span
            style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#6366f1',
              borderRadius: '6px',
              padding: '5px',
              pointerEvents: 'none',
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3), 0 1px 3px rgba(0, 0, 0, 0.12)',
              transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              animation: 'editableFieldFadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards',
            }}
          >
            <Pencil size={11} color="white" strokeWidth={2.5} />
          </span>
        )}
      </span>
    </>
  );
};

export default EditableField;

