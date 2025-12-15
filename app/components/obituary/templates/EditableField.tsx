'use client';

import React, { useState, useRef, useEffect } from 'react';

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
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLInputElement || inputRef.current instanceof HTMLTextAreaElement) {
        inputRef.current.select();
      }
    }
  }, [isFocused]);

  const handleClick = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onChange(localValue);
    onBlur?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setLocalValue(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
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
    borderStyle.border = '1px dashed #3b82f6';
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
    cursor: isFocused ? 'text' : 'pointer',
    outline: isFocused ? '2px solid #3b82f6' : 'none',
    outlineOffset: isFocused ? '2px' : '0',
    borderRadius: isFocused ? '4px' : (style.borderRadius || '0'),
    backgroundColor: isFocused ? 'rgba(59, 130, 246, 0.05)' : (style.backgroundColor || 'transparent'),
    transition: 'all 0.2s ease',
    padding: isFocused ? '2px 4px' : (style.padding || '0'),
    minHeight: multiline ? '60px' : (style.minHeight || 'auto'),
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
          style={mergedStyle}
          className={className}
          placeholder={placeholder}
          rows={4}
        />
      );
    } else {
      return (
        <input
          ref={inputRef as React.RefObject<HTMLInputElement>}
          type="text"
          value={localValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={mergedStyle}
          className={className}
          placeholder={placeholder}
        />
      );
    }
  }

  return (
    <span
      onClick={handleClick}
      style={mergedStyle}
      className={className}
      title="Click to edit"
    >
      {value || <span style={{ opacity: 0.5, fontStyle: 'italic' }}>{placeholder}</span>}
    </span>
  );
};

export default EditableField;

