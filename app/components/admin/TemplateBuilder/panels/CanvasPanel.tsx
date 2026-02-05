'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';
import { TemplateElement } from '../types';
import { Move, Maximize2, Trash2 } from 'lucide-react';

interface DragState {
  isDragging: boolean;
  isResizing: boolean;
  elementId: string | null;
  sourcePanel: string | null;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  startElementX: number;
  startElementY: number;
  resizeHandle: 'nw' | 'ne' | 'sw' | 'se' | null;
  currentPanel: string | null;
}

const CanvasPanel: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const { template, zoom, showGrid, selectedElement } = state;
  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-fit effect
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.offsetWidth;
      const padding = 64; // p-8 = 32px each side
      const availableWidth = containerWidth - padding;
      
      // Calculate zoom to fit 1100px width
      if (availableWidth < 1100) {
        const fitZoom = Math.floor((availableWidth / 1100) * 100);
        // Only auto-zoom if it's currently at 100 or higher
        if (state.zoom >= 100 || state.zoom > fitZoom) {
          actions.setZoom(Math.max(25, fitZoom));
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [actions, state.zoom]); // We include state.zoom to allow manual override but initial fit

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    isResizing: false,
    elementId: null,
    sourcePanel: null,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
    startElementX: 0,
    startElementY: 0,
    resizeHandle: null,
    currentPanel: null,
  });

  // Get panel key from element ID
  const findElementPanel = (elementId: string): string | null => {
    for (const [panelKey, panel] of Object.entries(template.panels)) {
      if (panel.elements.some(el => el.id === elementId)) {
        return panelKey;
      }
    }
    return null;
  };

  // Handle element drag start
  const handleElementMouseDown = (panelKey: string, element: TemplateElement, e: React.MouseEvent) => {
    if (element.locked) {
      e.stopPropagation();
      actions.selectElement(element.id);
      return;
    }
    
    e.stopPropagation();
    e.preventDefault();
    actions.selectElement(element.id);

    setDragState({
      isDragging: true,
      isResizing: false,
      elementId: element.id,
      sourcePanel: panelKey,
      currentPanel: panelKey,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: element.position.width,
      startHeight: element.position.height,
      startElementX: element.position.x,
      startElementY: element.position.y,
      resizeHandle: null,
    });
  };

  // Handle resize handle mouse down
  const handleResizeMouseDown = (
    panelKey: string,
    element: TemplateElement,
    handle: 'nw' | 'ne' | 'sw' | 'se',
    e: React.MouseEvent
  ) => {
    if (element.locked) return;
    
    e.stopPropagation();
    e.preventDefault();
    actions.selectElement(element.id);

    setDragState({
      isDragging: false,
      isResizing: true,
      elementId: element.id,
      sourcePanel: panelKey,
      currentPanel: panelKey,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: element.position.width,
      startHeight: element.position.height,
      startElementX: element.position.x,
      startElementY: element.position.y,
      resizeHandle: handle,
    });
  };

  // Detect which panel the mouse is over
  const getPanelUnderMouse = (clientX: number, clientY: number): string | null => {
    const panels = document.querySelectorAll('[data-panel-key]');
    for (const panel of Array.from(panels)) {
      const rect = panel.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return panel.getAttribute('data-panel-key');
      }
    }
    return null;
  };

  // Handle mouse move for dragging and resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragState.elementId || (!dragState.isDragging && !dragState.isResizing)) return;

      const sourcePanel = dragState.sourcePanel || findElementPanel(dragState.elementId);
      if (!sourcePanel) return;

      const element = template.panels[sourcePanel as keyof typeof template.panels].elements.find(
        el => el.id === dragState.elementId
      );
      if (!element) return;

      const scale = zoom / 100;
      const deltaX = (e.clientX - dragState.startX) / scale;
      const deltaY = (e.clientY - dragState.startY) / scale;

      if (dragState.isDragging) {
        // Check if we're over a different panel
        const targetPanel = getPanelUnderMouse(e.clientX, e.clientY);
        
        if (targetPanel && targetPanel !== dragState.currentPanel) {
          // Move element to new panel
          const panelElement = document.querySelector(`[data-panel-key="${targetPanel}"]`);
          if (panelElement) {
            const rect = panelElement.getBoundingClientRect();
            const relativeX = ((e.clientX - rect.left) / scale) - (element.position.width / 2);
            const relativeY = ((e.clientY - rect.top) / scale) - (element.position.height / 2);

            // Atomic move to target panel
            if (dragState.currentPanel && dragState.currentPanel !== targetPanel) {
              const movedElement = {
                ...element,
                position: {
                  ...element.position,
                  x: Math.max(0, Math.min(366 - element.position.width, relativeX)),
                  y: Math.max(0, Math.min(850 - element.position.height, relativeY)),
                }
              };
              
              actions.moveElement(dragState.currentPanel as any, targetPanel as any, movedElement);
              setDragState(prev => ({ ...prev, currentPanel: targetPanel, sourcePanel: targetPanel }));
            }
          }
        } else if (dragState.currentPanel) {
          // Dragging within same panel
          const newX = Math.max(0, Math.min(366 - element.position.width, dragState.startElementX + deltaX));
          const newY = Math.max(0, Math.min(850 - element.position.height, dragState.startElementY + deltaY));

          const snapSize = showGrid ? 24 : 1;
          const snappedX = Math.round(newX / snapSize) * snapSize;
          const snappedY = Math.round(newY / snapSize) * snapSize;

          actions.updateElement(dragState.currentPanel as any, element.id, {
            position: {
              ...element.position,
              x: snappedX,
              y: snappedY,
            },
          });
        }
      } else if (dragState.isResizing && dragState.currentPanel) {
        // Resizing logic
        let newWidth = dragState.startWidth;
        let newHeight = dragState.startHeight;
        let newX = dragState.startElementX;
        let newY = dragState.startElementY;

        switch (dragState.resizeHandle) {
          case 'se':
            newWidth = Math.max(20, dragState.startWidth + deltaX);
            newHeight = Math.max(20, dragState.startHeight + deltaY);
            break;
          case 'sw':
            newWidth = Math.max(20, dragState.startWidth - deltaX);
            newHeight = Math.max(20, dragState.startHeight + deltaY);
            newX = dragState.startElementX + deltaX;
            break;
          case 'ne':
            newWidth = Math.max(20, dragState.startWidth + deltaX);
            newHeight = Math.max(20, dragState.startHeight - deltaY);
            newY = dragState.startElementY + deltaY;
            break;
          case 'nw':
            newWidth = Math.max(20, dragState.startWidth - deltaX);
            newHeight = Math.max(20, dragState.startHeight - deltaY);
            newX = dragState.startElementX + deltaX;
            newY = dragState.startElementY + deltaY;
            break;
        }

        if (newX < 0) {
          newWidth += newX;
          newX = 0;
        }
        if (newY < 0) {
          newHeight += newY;
          newY = 0;
        }
        if (newX + newWidth > 366) {
          newWidth = 366 - newX;
        }
        if (newY + newHeight > 850) {
          newHeight = 850 - newY;
        }

        actions.updateElement(dragState.currentPanel as any, element.id, {
          position: {
            x: Math.round(newX),
            y: Math.round(newY),
            width: Math.round(newWidth),
            height: Math.round(newHeight),
          },
        });
      }
    };

    const handleMouseUp = () => {
      setDragState({
        isDragging: false,
        isResizing: false,
        elementId: null,
        sourcePanel: null,
        currentPanel: null,
        startX: 0,
        startY: 0,
        startWidth: 0,
        startHeight: 0,
        startElementX: 0,
        startElementY: 0,
        resizeHandle: null,
      });
    };

    if (dragState.isDragging || dragState.isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = dragState.isDragging ? 'move' : 'nwse-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [dragState, template.panels, actions, zoom, showGrid]);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('panel-container')) {
      actions.selectElement(null);
    }
  };

  const renderElement = (panelKey: string, element: TemplateElement) => {
    const isSelected = selectedElement === element.id;
    const isDraggingThis = dragState.isDragging && dragState.elementId === element.id;
    const isResizingThis = dragState.isResizing && dragState.elementId === element.id;

    const elementStyles = element.styles || {};

    const elementStyle: React.CSSProperties = {
      position: 'absolute',
      left: `${element.position.x}px`,
      top: `${element.position.y}px`,
      width: `${element.position.width || 100}px`,
      height: `${element.position.height || 40}px`,
      cursor: element.locked ? 'not-allowed' : (isDraggingThis ? 'grabbing' : 'grab'),
      opacity: (elementStyles.opacity ?? 1) * (element.locked ? 0.6 : 1),
      transition: isDraggingThis || isResizingThis ? 'none' : 'all 0.1s ease',
      zIndex: isSelected ? 50 : (elementStyles.transform ? 20 : 10),
      transform: elementStyles.transform,
    };

    return (
      <div
        key={`${panelKey}-${element.id}`}
        onMouseDown={(e) => handleElementMouseDown(panelKey, element, e)}
        style={elementStyle}
        className={`group ${isSelected ? 'ring-2 ring-[#4F46E5] ring-offset-2' : ''} ${
          element.locked ? '' : 'hover:ring-2 hover:ring-[#4F46E5]/30'
        }`}
      >
        {/* Element Content */}
        {element.type === 'text' && (
          <div 
            style={{
              fontSize: elementStyles.fontSize,
              fontFamily: elementStyles.fontFamily,
              fontWeight: elementStyles.fontWeight,
              fontStyle: elementStyles.fontStyle,
              letterSpacing: elementStyles.letterSpacing,
              lineHeight: elementStyles.lineHeight,
              color: elementStyles.color || '#000000',
              textAlign: elementStyles.textAlign,
              padding: elementStyles.padding,
              backgroundColor: elementStyles.backgroundColor,
              borderRadius: elementStyles.borderRadius,
              border: elementStyles.border,
              boxShadow: elementStyles.boxShadow,
            }}
            className="w-full h-full overflow-hidden pointer-events-none whitespace-pre-wrap flex flex-col justify-center"
          >
            {element.content || 'Text'}
          </div>
        )}

        {element.type === 'image' && (
          <div 
            className={`w-full h-full rounded flex items-center justify-center pointer-events-none relative overflow-hidden ${element.content ? '' : 'bg-[#F3F4F6] border-2 border-dashed border-[#D1D5DB]'}`}
            style={{
              borderRadius: elementStyles.borderRadius,
              border: elementStyles.border,
              backgroundColor: elementStyles.backgroundColor,
              maskImage: elementStyles.maskImage,
              WebkitMaskImage: elementStyles.WebkitMaskImage,
              maskSize: elementStyles.maskSize,
              WebkitMaskSize: elementStyles.WebkitMaskSize,
              maskRepeat: elementStyles.maskRepeat,
              WebkitMaskRepeat: elementStyles.WebkitMaskRepeat,
            }}
          >
            {element.content ? (
              <img 
                src={element.content} 
                className="w-full h-full object-contain" 
                alt={element.label}
              />
            ) : (
              <svg className="w-8 h-8 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            )}
          </div>
        )}

        {element.type === 'shape' && (
          <div 
            className="w-full h-full pointer-events-none"
            style={{
              backgroundColor: elementStyles.backgroundColor,
              borderRadius: elementStyles.borderRadius,
              border: elementStyles.border,
              clipPath: elementStyles.clipPath,
              boxShadow: elementStyles.boxShadow,
              maskImage: elementStyles.maskImage,
              WebkitMaskImage: elementStyles.WebkitMaskImage,
            }}
          />
        )}

        {element.type === 'divider' && (
          <div 
            className="w-full pointer-events-none"
            style={{
              height: '2px',
              backgroundColor: elementStyles.backgroundColor || '#E5E7EB',
            }}
          />
        )}

        {/* Resize Handles */}
        {isSelected && !element.locked && (
          <>
            <div 
              onMouseDown={(e) => handleResizeMouseDown(panelKey, element, 'nw', e)}
              className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#4F46E5] rounded-full cursor-nwse-resize hover:scale-125 transition-transform z-10"
            />
            <div 
              onMouseDown={(e) => handleResizeMouseDown(panelKey, element, 'ne', e)}
              className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#4F46E5] rounded-full cursor-nesw-resize hover:scale-125 transition-transform z-10"
            />
            <div 
              onMouseDown={(e) => handleResizeMouseDown(panelKey, element, 'sw', e)}
              className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#4F46E5] rounded-full cursor-nesw-resize hover:scale-125 transition-transform z-10"
            />
            <div 
              onMouseDown={(e) => handleResizeMouseDown(panelKey, element, 'se', e)}
              className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#4F46E5] rounded-full cursor-nwse-resize hover:scale-125 transition-transform z-10"
            />

            {/* Delete button on element */}
            <button
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                actions.deleteElement(panelKey as any, element.id);
                actions.selectElement(null);
              }}
              className="absolute -top-8 right-0 bg-red-500 text-white p-1.5 rounded-lg shadow-lg hover:bg-red-600 transition-all flex items-center justify-center z-[60]"
              title="Delete Element"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}


        {/* Position indicator when dragging */}
        {isDraggingThis && (
          <div className="absolute -bottom-6 left-0 bg-[#1F2937] text-white px-2 py-0.5 rounded text-[10px] font-mono pointer-events-none whitespace-nowrap">
            X: {Math.round(element.position.x)} Y: {Math.round(element.position.y)}
          </div>
        )}
      </div>
    );
  };

  const renderPanel = (panelKey: string, panelTitle: string, panelData: any) => {
    const panelStyle: React.CSSProperties = {
      borderRight: panelData.styles?.border || (panelKey !== 'frontCover' && panelKey !== 'poemScripture' ? '1px dashed rgba(0,0,0,0.1)' : 'none'),
      padding: panelData.styles?.padding,
    };

    if (panelData.styles?.background) {
      panelStyle.background = panelData.styles.background;
    } else {
      panelStyle.backgroundColor = panelData.styles?.backgroundColor || template.colorScheme.background || '#ffffff';
    }

    return (
      <div 
        data-panel-key={panelKey}
        className={`w-1/3 h-full relative transition-all ${
          state.activePanel === panelKey ? 'z-10' : 'z-0'
        }`}
        style={panelStyle}
      >
        <div className="absolute inset-0 p-6 panel-container" style={{ padding: panelData.styles?.padding }}>
          {panelData.elements.map((el: TemplateElement) => renderElement(panelKey, el))}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            actions.setActivePanel(panelKey as any);
          }}
          className={`absolute top-3 left-1/2 -translate-x-1/2 z-20 transition-all text-xs font-semibold px-3 py-1.5 rounded-lg ${
            state.activePanel === panelKey
              ? 'bg-[#4F46E5] text-white shadow-lg'
              : 'bg-white/90 text-[#6B7280] hover:bg-[#4F46E5] hover:text-white border border-[#E5E7EB]'
          }`}
        >
          {panelTitle}
        </button>
        {panelData.elements.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center opacity-30">
              <p className="text-xs text-[#9CA3AF]">Drop elements here</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      ref={containerRef}
      className="flex-1 relative overflow-auto bg-[#F3F4F6] p-4 md:p-8 custom-scrollbar"
    >
      <div 
        className="mx-auto transition-all duration-300 relative"
        style={{ 
          width: `${1100 * (zoom / 100)}px`,
          height: `${(template.panels ? 1750 : 850) * (zoom / 100)}px`,
          minHeight: `${(850 * 2 + 50) * (zoom / 100)}px`
        }}
      >
        <div 
          ref={canvasRef}
          className="bg-transparent relative"
          style={{ 
            width: '1100px',
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top left',
          }}
        >
        {/* Outside View (Front) */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-[#111827] bg-white px-3 py-1.5 rounded-lg shadow-sm border border-[#E5E7EB]">
              Outside View (Front)
            </h3>
            <div className="text-xs text-[#6B7280] bg-white px-3 py-1 rounded-lg border border-[#E5E7EB]">
              What people see when folded
            </div>
          </div>
          
          <div 
            className="bg-white shadow-xl rounded-lg overflow-hidden relative border-2 border-[#E5E7EB]"
            style={{ width: '1100px', height: '850px' }}
            onClick={handleCanvasClick}
          >
            {showGrid && (
              <div 
                className="absolute inset-0 opacity-[0.04] pointer-events-none z-0" 
                style={{ 
                  backgroundImage: 'radial-gradient(#000 0.5px, transparent 0.5px)', 
                  backgroundSize: '24px 24px' 
                }} 
              />
            )}

            <div className="h-full w-full flex relative">
              {renderPanel('backCover', 'Back Cover', template.panels.backCover)}
              {renderPanel('orderOfService', 'Order of Service', template.panels.orderOfService)}
              {renderPanel('frontCover', 'Front Cover', template.panels.frontCover)}
            </div>
          </div>
        </div>

        {/* Inside View (Back) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-[#111827] bg-white px-3 py-1.5 rounded-lg shadow-sm border border-[#E5E7EB]">
              Inside View (Back)
            </h3>
            <div className="text-xs text-[#6B7280] bg-white px-3 py-1 rounded-lg border border-[#E5E7EB]">
              Content inside when opened
            </div>
          </div>
          
          <div 
            className="shadow-2xl rounded-lg overflow-hidden relative"
            style={{ 
              width: '1100px', 
              height: '850px',
              backgroundColor: template.colorScheme.background || '#ffffff'
            }}
            onClick={handleCanvasClick}
          >
            {showGrid && (
              <div 
                className="absolute inset-0 opacity-[0.04] pointer-events-none z-0" 
                style={{ 
                  backgroundImage: 'radial-gradient(#000 0.5px, transparent 0.5px)', 
                  backgroundSize: '24px 24px' 
                }} 
              />
            )}

            <div className="h-full w-full flex relative">
              {renderPanel('obituary', 'Obituary', template.panels.obituary)}
              {renderPanel('familyAcknowledgments', 'Acknowledgments', template.panels.familyAcknowledgments)}
              {renderPanel('poemScripture', 'Poem/Scripture', template.panels.poemScripture)}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasPanel;
