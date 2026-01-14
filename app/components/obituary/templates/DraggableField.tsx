'use client';

import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import EditableField from './EditableField';

interface DraggableFieldProps {
  id: string;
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
  readOnly?: boolean;
  multiline?: boolean;
  children?: React.ReactNode; // For custom field rendering
}

const DraggableField: React.FC<DraggableFieldProps> = ({
  id,
  value,
  onChange,
  onFocus,
  onBlur,
  style = {},
  className = '',
  placeholder,
  formatting,
  isEditing = false,
  readOnly = false,
  multiline = false,
  children,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id,
    disabled: readOnly,
  });

  const dragStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: readOnly ? 'default' : isDragging ? 'grabbing' : 'grab',
  };

  // Separate style for the field content (without drag-related styles)
  const fieldStyle: React.CSSProperties = {
    ...style,
    marginBottom: 0, // Remove marginBottom from field style since container handles it
  };

  const containerStyle: React.CSSProperties = {
    ...dragStyle,
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    marginBottom: style.marginBottom || '0',
    userSelect: readOnly ? 'auto' : 'none',
    backgroundColor: !readOnly && (isHovered || isDragging) ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
    borderRadius: !readOnly && (isHovered || isDragging) ? '4px' : '0',
    padding: !readOnly && (isHovered || isDragging) ? '4px' : '0',
    transition: 'background-color 0.2s ease, padding 0.2s ease, border-radius 0.2s ease',
  };

  // If children are provided, use them instead of EditableField
  if (children) {
    return (
      <div
        ref={setNodeRef}
        {...(!readOnly ? { ...attributes, ...listeners } : {})}
        style={containerStyle}
        className={`draggable-field ${className} ${isDragging ? 'dragging' : ''}`}
        onMouseEnter={() => {
          if (!readOnly && !isDragging) {
            setIsHovered(true);
          }
        }}
        onMouseLeave={() => {
          if (!readOnly && !isDragging) {
            setIsHovered(false);
          }
        }}
        title={!readOnly ? 'Drag to reorder' : undefined}
      >
        {!readOnly && (isHovered || isDragging) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px',
              cursor: isDragging ? 'grabbing' : 'grab',
              color: '#6B7280',
              flexShrink: 0,
            }}
            title="Drag to reorder"
          >
            <GripVertical size={16} />
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      {...(!readOnly ? { ...attributes, ...listeners } : {})}
      style={containerStyle}
      className={`draggable-field group ${className} ${isDragging ? 'dragging' : ''}`}
      onMouseEnter={() => {
        if (!readOnly && !isDragging) {
          setIsHovered(true);
        }
      }}
      onMouseLeave={() => {
        if (!readOnly && !isDragging) {
          setIsHovered(false);
        }
      }}
      title={!readOnly ? 'Drag to reorder' : undefined}
    >
      {!readOnly && (isHovered || isDragging) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px',
            cursor: isDragging ? 'grabbing' : 'grab',
            color: '#6B7280',
            flexShrink: 0,
          }}
          title="Drag to reorder"
        >
          <GripVertical size={16} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
        <EditableField
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          style={fieldStyle}
          className={className}
          placeholder={placeholder}
          formatting={formatting}
          isEditing={isEditing}
          readOnly={readOnly}
          multiline={multiline}
        />
      </div>
    </div>
  );
};

export default DraggableField;

