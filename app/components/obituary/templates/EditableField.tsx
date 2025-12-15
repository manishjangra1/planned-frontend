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
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLTextAreaElement>(null);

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
          // Auto-resize textarea on focus
          if (inputRef.current instanceof HTMLTextAreaElement) {
            inputRef.current.style.height = 'auto';
            inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
            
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
        }
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [isFocused, multiline]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFocused(true);
    onFocus?.();
    // Place cursor for immediate typing
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        // Auto-resize textarea
        if (inputRef.current instanceof HTMLTextAreaElement) {
          inputRef.current.style.height = 'auto';
          inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
        }
        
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
    setIsFocused(false);
    onChange(localValue);
    onBlur?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setLocalValue(e.target.value);
    // Auto-resize textarea as user types
    if (e.target instanceof HTMLTextAreaElement) {
      e.target.style.height = 'auto';
      e.target.style.height = `${e.target.scrollHeight}px`;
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

  const mergedStyle: React.CSSProperties = {
    ...styleWithoutBorders,
    ...borderStyle,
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
    minHeight: multiline ? '60px' : (style.minHeight || 'auto'),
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
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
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
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={localValue}
          onChange={(e) => {
            handleChange(e);
            // Auto-resize textarea
            if (inputRef.current) {
              inputRef.current.style.height = 'auto';
              inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
            }
          }}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={{
            ...mergedStyle,
            resize: 'none',
            overflow: 'hidden',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
            minHeight: 'auto',
            height: 'auto',
            maxHeight: '200px',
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
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={mergedStyle}
      className={`${className} relative group`}
      title="Click to edit"
    >
      <span style={{ 
        display: 'block', 
        width: '100%', 
        paddingRight: isHovered && !isFocused ? '28px' : '0', 
        transition: 'padding-right 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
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
            top: '4px',
            right: '4px',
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

