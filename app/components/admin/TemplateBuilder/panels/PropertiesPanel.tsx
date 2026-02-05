'use client';

import React from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';
import { Trash2, Lock, Unlock, Copy } from 'lucide-react';

const PropertiesPanel: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const { activePanel, selectedElement, template } = state;
  const currentPanel = template.panels[activePanel];
  const element = currentPanel.elements.find((el) => el.id === selectedElement);

  if (!element) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white p-6 text-center">
        <div className="w-16 h-16 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-[#94A3B8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
        </div>
        <h3 className="text-sm font-bold text-[#1E293B] mb-1">No Element Selected</h3>
        <p className="text-xs text-[#64748B]">Select an element to edit its properties</p>
      </div>
    );
  }

  const handleUpdateElement = (updates: Partial<typeof element>) => {
    actions.updateElement(activePanel, element.id, updates);
  };

  const handleDeleteElement = () => {
    if (confirm('Are you sure you want to delete this element?')) {
      actions.deleteElement(activePanel, element.id);
    }
  };

  const handleDuplicateElement = () => {
    const duplicatedElement = {
      ...element,
      id: `element-${Date.now()}`,
      label: `${element.label} (Copy)`,
      position: {
        ...element.position,
        x: element.position.x + 20,
        y: element.position.y + 20,
      },
    };
    actions.addElement(activePanel, duplicatedElement);
  };

  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-[#E2E8F0] sticky top-0 bg-white z-10">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-[#1E293B] uppercase tracking-wider">Properties</h2>
          <div className="flex items-center gap-1">
            <button
              onClick={handleDuplicateElement}
              className="p-1.5 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] transition-all"
              title="Duplicate"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleUpdateElement({ locked: !element.locked })}
              className="p-1.5 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] transition-all"
              title={element.locked ? 'Unlock' : 'Lock'}
            >
              {element.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>
            <button
              onClick={handleDeleteElement}
              className="p-1.5 hover:bg-red-50 rounded-lg text-red-600 transition-all"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        <input
          type="text"
          value={element.label}
          onChange={(e) => handleUpdateElement({ label: e.target.value })}
          className="w-full px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs font-medium"
          placeholder="Element name"
        />
      </div>

      {/* Properties */}
      <div className="flex-1 p-4 space-y-6">
        {/* Position & Size */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#64748B] uppercase">Position & Size</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">X Position</label>
              <input
                type="number"
                value={element.position.x}
                onChange={(e) => handleUpdateElement({ 
                  position: { ...element.position, x: Number(e.target.value) } 
                })}
                className="w-full px-2 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">Y Position</label>
              <input
                type="number"
                value={element.position.y}
                onChange={(e) => handleUpdateElement({ 
                  position: { ...element.position, y: Number(e.target.value) } 
                })}
                className="w-full px-2 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">Width</label>
              <input
                type="number"
                value={element.position.width}
                onChange={(e) => handleUpdateElement({ 
                  position: { ...element.position, width: Number(e.target.value) } 
                })}
                className="w-full px-2 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">Height</label>
              <input
                type="number"
                value={element.position.height}
                onChange={(e) => handleUpdateElement({ 
                  position: { ...element.position, height: Number(e.target.value) } 
                })}
                className="w-full px-2 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
              />
            </div>
          </div>
        </div>

        {/* Text Content */}
        {element.type === 'text' && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#64748B] uppercase">Text Content</h3>
            <textarea
              value={element.content || ''}
              onChange={(e) => handleUpdateElement({ content: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs resize-none"
              placeholder="Enter text content"
            />
          </div>
        )}

        {/* Typography (for text elements) */}
        {element.type === 'text' && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#64748B] uppercase">Typography</h3>
            
            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">Font Family</label>
              <select
                value={element.styles.fontFamily || template.fonts.body}
                onChange={(e) => handleUpdateElement({ 
                  styles: { ...element.styles, fontFamily: e.target.value } 
                })}
                className="w-full px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
              >
                <option value="'Playfair Display', serif">Playfair Display</option>
                <option value="'Lato', sans-serif">Lato</option>
                <option value="'Cormorant Garamond', serif">Cormorant Garamond</option>
                <option value="'Lora', serif">Lora</option>
                <option value="'Montserrat', sans-serif">Montserrat</option>
                <option value="'Inter', sans-serif">Inter</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-[#64748B] mb-1 block">Font Size</label>
                <input
                  type="text"
                  value={element.styles.fontSize || '16px'}
                  onChange={(e) => handleUpdateElement({ 
                    styles: { ...element.styles, fontSize: e.target.value } 
                  })}
                  className="w-full px-2 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
                  placeholder="16px"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#64748B] mb-1 block">Font Weight</label>
                <select
                  value={element.styles.fontWeight || 'normal'}
                  onChange={(e) => handleUpdateElement({ 
                    styles: { ...element.styles, fontWeight: e.target.value } 
                  })}
                  className="w-full px-2 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
                >
                  <option value="normal">Normal</option>
                  <option value="bold">Bold</option>
                  <option value="600">Semi-Bold</option>
                  <option value="300">Light</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">Text Align</label>
              <div className="flex gap-1">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() => handleUpdateElement({ 
                      styles: { ...element.styles, textAlign: align } 
                    })}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      element.styles.textAlign === align
                        ? 'bg-[#425586] text-white'
                        : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {align.charAt(0).toUpperCase() + align.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Colors */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#64748B] uppercase">Colors</h3>
          
          {element.type === 'text' && (
            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">Text Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={element.styles.color || template.colorScheme.text}
                  onChange={(e) => handleUpdateElement({ 
                    styles: { ...element.styles, color: e.target.value } 
                  })}
                  className="w-10 h-10 rounded-lg border border-[#E2E8F0] cursor-pointer"
                />
                <input
                  type="text"
                  value={element.styles.color || template.colorScheme.text}
                  onChange={(e) => handleUpdateElement({ 
                    styles: { ...element.styles, color: e.target.value } 
                  })}
                  className="flex-1 px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
                />
              </div>
            </div>
          )}

          {(element.type === 'shape' || element.type === 'divider') && (
            <div>
              <label className="text-[10px] text-[#64748B] mb-1 block">Background Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={element.styles.backgroundColor || template.colorScheme.accent}
                  onChange={(e) => handleUpdateElement({ 
                    styles: { ...element.styles, backgroundColor: e.target.value } 
                  })}
                  className="w-10 h-10 rounded-lg border border-[#E2E8F0] cursor-pointer"
                />
                <input
                  type="text"
                  value={element.styles.backgroundColor || template.colorScheme.accent}
                  onChange={(e) => handleUpdateElement({ 
                    styles: { ...element.styles, backgroundColor: e.target.value } 
                  })}
                  className="flex-1 px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
                />
              </div>
            </div>
          )}
        </div>

        {/* Border & Spacing */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#64748B] uppercase">Border & Spacing</h3>
          
          <div>
            <label className="text-[10px] text-[#64748B] mb-1 block">Border Radius</label>
            <input
              type="text"
              value={element.styles.borderRadius || '0px'}
              onChange={(e) => handleUpdateElement({ 
                styles: { ...element.styles, borderRadius: e.target.value } 
              })}
              className="w-full px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
              placeholder="0px"
            />
          </div>

          <div>
            <label className="text-[10px] text-[#64748B] mb-1 block">Padding</label>
            <input
              type="text"
              value={element.styles.padding || '0px'}
              onChange={(e) => handleUpdateElement({ 
                styles: { ...element.styles, padding: e.target.value } 
              })}
              className="w-full px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs"
              placeholder="0px"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertiesPanel;
