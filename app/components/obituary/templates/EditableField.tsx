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
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const originalDimensionsRef = useRef<{ width: number; height: number } | null>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Inject keyframes on mount for professional animation
  useEffect(() => {
    const styleId = 'editable-field-keyframes';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes editableFieldFadeIn {
          from {
            opacity: 0;
            transform: scale(0.88);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  useEffect(() => {
    if (isFocused && inputRef.current) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          // Set textarea to match original dimensions - no auto-resize
          if (inputRef.current instanceof HTMLTextAreaElement && originalDimensionsRef.current) {
            inputRef.current.style.height = `${originalDimensionsRef.current.height}px`;
            inputRef.current.style.minHeight = `${originalDimensionsRef.current.height}px`;
            inputRef.current.style.maxHeight = `${originalDimensionsRef.current.height}px`;
          } else if (inputRef.current instanceof HTMLTextAreaElement) {
            // Fallback: auto-resize if no original dimensions
            inputRef.current.style.height = 'auto';
            inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
          }
          
          if (!multiline) {
            // For single-line, select all for immediate replacement
            const length = inputRef.current.value.length;
            if (length > 0) {
              inputRef.current.select();
            }
          } else {
            // For multiline textarea, place cursor at end
            const length = inputRef.current.value.length;
            inputRef.current.setSelectionRange(length, length);
          }
        }
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [isFocused, multiline]);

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
          // Reset all height-related styles and blur the input
          if (inputRef.current) {
            inputRef.current.style.height = '';
            inputRef.current.style.minHeight = '';
            inputRef.current.style.maxHeight = '';
          }
          // Blur the input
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
    if (containerRef.current && !isFocused) {
      const rect = containerRef.current.getBoundingClientRect();
      originalDimensionsRef.current = {
        width: rect.width,
        height: rect.height,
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
    // Reset all height-related styles and blur the input
    if (inputRef.current) {
      inputRef.current.style.height = '';
      inputRef.current.style.minHeight = '';
      inputRef.current.style.maxHeight = '';
    }
    
    setIsFocused(false);
    onChange(localValue);
    onBlur?.();
    
    // Keep dimensions ref so span can restore original size
    // Only clear it after component has fully re-rendered
    setTimeout(() => {
      // Don't clear immediately - keep it for the span to use
      // It will be cleared when a new field is focused
    }, 0);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setLocalValue(e.target.value);
    // Keep size fixed - no auto-resize to preserve original dimensions
    // The textarea will maintain the original height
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

  // Apply original dimensions when not focused to preserve original shape
  const dimensionStyle: React.CSSProperties = {};
  if (!isFocused && originalDimensionsRef.current) {
    dimensionStyle.height = `${originalDimensionsRef.current.height}px`;
    dimensionStyle.minHeight = `${originalDimensionsRef.current.height}px`;
    dimensionStyle.maxHeight = `${originalDimensionsRef.current.height}px`;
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
    transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
    padding: isFocused ? '2px 6px' : (style.padding || '0'),
    minHeight: isFocused ? (multiline ? '60px' : 'auto') : (originalDimensionsRef.current ? `${originalDimensionsRef.current.height}px` : (style.minHeight || 'auto')),
    position: 'relative',
    display: 'inline-block',
    width: '100%',
    wordWrap: 'break-word',
    wordBreak: 'break-word',
    whiteSpace: multiline ? 'pre-wrap' : (isFocused ? 'normal' : 'pre-wrap'),
    overflowWrap: 'break-word',
  };

  if (isFocused || isEditing) {
    if (multiline) {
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
            resize: 'vertical',
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            wordBreak: 'break-word',
          }}
          className={className}
          placeholder={placeholder}
          rows={4}
        />
      );
    } else {
      // Use textarea for single-line inputs too, but with auto-height to allow wrapping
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
            resize: 'none',
            overflow: originalDimensionsRef.current ? 'auto' : 'hidden',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
            lineHeight: formatting.lineHeight || style.lineHeight || '1.5',
          }}
          className={className}
          placeholder={placeholder}
          rows={1}
        />
      );
    }
  }

  return (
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
  );
};

export default EditableField;

