'use client';

import React, { useState, useEffect, useRef, memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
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

const DraggableField: React.FC<DraggableFieldProps> = memo(({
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
  const [isFieldFocused, setIsFieldFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id,
    disabled: readOnly || isFieldFocused, // Disable dragging when field is focused
  });

  // Use a combined ref that sets both the sortable ref and our container ref
  const combinedRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    containerRef.current = node;
  };

  // Detect when any input/textarea inside the container is focused (for children case)
  useEffect(() => {
    if (!containerRef.current) return;

    const checkFocus = () => {
      const activeElement = document.activeElement;
      if (containerRef.current && activeElement) {
        const isInputFocused = containerRef.current.contains(activeElement) && 
          (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA');
        setIsFieldFocused(isInputFocused);
      }
    };

    // Check on focus events
    const handleFocusIn = (e: FocusEvent) => {
      if (containerRef.current && containerRef.current.contains(e.target as Node)) {
        setIsFieldFocused(true);
      }
    };

    const handleFocusOut = (e: FocusEvent) => {
      // Use setTimeout to check if focus moved outside after event completes
      setTimeout(() => {
        if (containerRef.current) {
          const activeElement = document.activeElement;
          const isStillFocused = containerRef.current.contains(activeElement) && 
            (activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA');
          setIsFieldFocused(isStillFocused);
        }
      }, 0);
    };

    containerRef.current.addEventListener('focusin', handleFocusIn);
    containerRef.current.addEventListener('focusout', handleFocusOut);
    
    // Initial check
    checkFocus();

    return () => {
      if (containerRef.current) {
        containerRef.current.removeEventListener('focusin', handleFocusIn);
        containerRef.current.removeEventListener('focusout', handleFocusOut);
      }
    };
  }, []);

  // Convert transform to translate3d for hardware acceleration
  const getTransform = () => {
    if (!transform) return 'translate3d(0, 0, 0)';
    const { x = 0, y = 0 } = transform;
    return `translate3d(${x}px, ${y}px, 0)`;
  };

  const dragStyle: React.CSSProperties = {
    transform: getTransform(),
    // Only apply transition when not dragging to prevent layout shifts
    transition: isDragging ? 'none' : transition,
    // Keep opacity at 1 during drag to prevent image shrinking appearance
    opacity: 1,
    cursor: readOnly || isFieldFocused ? 'default' : isDragging ? 'grabbing' : 'grab',
    // Enable hardware acceleration - set willChange early for better performance (Canva-like)
    willChange: isDragging || isHovered ? 'transform' : 'auto',
    transformOrigin: 'center center',
    // Force GPU acceleration for buttery smooth dragging
    backfaceVisibility: 'hidden',
    perspective: 1000,
    // Additional GPU optimizations
    WebkitTransform: getTransform(), // Safari optimization
    WebkitBackfaceVisibility: 'hidden',
    // Ensure smooth rendering
    imageRendering: 'auto',
  };

  // Separate style for the field content (without drag-related styles)
  const fieldStyle: React.CSSProperties = {
    ...style,
    marginBottom: 0, // Remove marginBottom from field style since container handles it
  };

  // Determine if this is a container with children (needs padding to separate borders)
  const hasChildren = !!children;
  
  const containerStyle: React.CSSProperties = {
    ...dragStyle,
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-start',
    ...style,
    marginBottom: style.marginBottom || '0',
    userSelect: readOnly || isFieldFocused ? 'auto' : 'none', // Allow text selection when field is focused
    backgroundColor: !readOnly && (isHovered || isDragging) && !isFieldFocused ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
    borderRadius: !readOnly && (isHovered || isDragging) && !isFieldFocused ? '4px' : '0',
    // Add border box on hover for better drag-and-drop UX (use longhand to avoid mixing with shorthand from style prop)
    borderTop: !readOnly && (isHovered || isDragging) && !isFieldFocused
      ? '2px dashed rgba(59, 130, 246, 0.6)'
      : '2px solid transparent',
    borderRight: !readOnly && (isHovered || isDragging) && !isFieldFocused
      ? '2px dashed rgba(59, 130, 246, 0.6)'
      : '2px solid transparent',
    borderBottom: !readOnly && (isHovered || isDragging) && !isFieldFocused
      ? '2px dashed rgba(59, 130, 246, 0.6)'
      : '2px solid transparent',
    borderLeft: !readOnly && (isHovered || isDragging) && !isFieldFocused
      ? '2px dashed rgba(59, 130, 246, 0.6)'
      : '2px solid transparent',
    boxSizing: 'border-box', // Ensure border doesn't shift content
    // Add padding when hovered (but not during drag) and has children to separate outer border from inner borders
    // During drag, keep padding stable to prevent image/content shrinking
    padding: !readOnly && isHovered && !isDragging && !isFieldFocused && hasChildren
      ? '8px' 
      : (!readOnly && isDragging && hasChildren ? '8px' : '0'), // Maintain padding during drag if it was set
    // Add subtle shadow when hovering (but not during drag to prevent layout shifts)
    boxShadow: !readOnly && isHovered && !isDragging && !isFieldFocused 
      ? '0 2px 8px rgba(59, 130, 246, 0.15)' 
      : 'none',
    // Disable transitions during drag to prevent image/content shrinking
    // Use transform-only transitions for smoother performance
    transition: isDragging 
      ? 'none' 
      : 'background-color 0.2s ease, border-radius 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, padding 0.2s ease',
    // Additional performance optimizations (Canva-level smoothness)
    contain: 'layout style paint',
    isolation: 'isolate',
    // Prevent text selection during drag for smoother experience
    WebkitUserSelect: readOnly || isFieldFocused ? 'auto' : 'none',
    MozUserSelect: readOnly || isFieldFocused ? 'auto' : 'none',
    // @ts-ignore - msUserSelect type definition is incomplete
    msUserSelect: readOnly || isFieldFocused ? 'text' : 'none',
    // Optimize compositing layer
    transformStyle: 'preserve-3d',
  };

  const handleFieldFocus = () => {
    setIsFieldFocused(true);
    onFocus?.();
  };

  const handleFieldBlur = () => {
    setIsFieldFocused(false);
    onBlur?.();
  };

  // If children are provided, use them instead of EditableField
  if (children) {
    return (
      <div
        ref={combinedRef}
        {...(!readOnly && !isFieldFocused ? { ...attributes, ...listeners } : {})}
        style={containerStyle}
        className={`draggable-field ${className} ${isDragging ? 'dragging' : ''}`}
        onMouseEnter={() => {
          if (!readOnly && !isDragging && !isFieldFocused) {
            setIsHovered(true);
          }
        }}
        onMouseLeave={() => {
          if (!readOnly && !isDragging) {
            setIsHovered(false);
          }
        }}
        title={!readOnly && !isFieldFocused ? 'Drag to reorder' : undefined}
        onKeyDown={(e) => {
          // Prevent drag handlers from interfering with text input
          if (isFieldFocused && e.key !== 'Escape') {
            e.stopPropagation();
          }
        }}
      >
        <div style={{ 
          flex: 1, 
          minWidth: 0, 
          minHeight: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          // Prevent content from shrinking during drag
          ...(isDragging ? { minHeight: 'auto' } : {}),
          // Ensure images maintain their aspect ratio and size
          position: 'relative',
        }}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={combinedRef}
      {...(!readOnly && !isFieldFocused ? { ...attributes, ...listeners } : {})}
      style={containerStyle}
      className={`draggable-field group ${className} ${isDragging ? 'dragging' : ''}`}
      onMouseEnter={() => {
        if (!readOnly && !isDragging && !isFieldFocused) {
          setIsHovered(true);
        }
      }}
      onMouseLeave={() => {
        if (!readOnly && !isDragging) {
          setIsHovered(false);
        }
      }}
      title={!readOnly && !isFieldFocused ? 'Drag to reorder' : undefined}
      onKeyDown={(e) => {
        // Prevent drag handlers from interfering with text input
        if (isFieldFocused && e.key !== 'Escape') {
          e.stopPropagation();
        }
      }}
    >
      <div style={{ 
        flex: 1, 
        minWidth: 0, 
        width: '100%',
        // Prevent content from shrinking during drag
        minHeight: isDragging ? 'auto' : undefined,
      }}>
        <EditableField
          value={value}
          onChange={onChange}
          onFocus={handleFieldFocus}
          onBlur={handleFieldBlur}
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
});

DraggableField.displayName = 'DraggableField';

export default DraggableField;

