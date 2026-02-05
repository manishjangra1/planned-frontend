'use client';

import React from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';
import { 
  Type, 
  Image as ImageIcon, 
  Square, 
  Minus, 
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline
} from 'lucide-react';
import { TemplateElement } from '../types';

const ElementsPanel: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const { activePanel, template } = state;
  const currentPanel = template.panels[activePanel];

  const handleAddElement = (type: TemplateElement['type']) => {
    const newElement: TemplateElement = {
      id: `element-${Date.now()}`,
      type,
      label: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      position: {
        x: 50,
        y: 50,
        width: type === 'text' ? 200 : type === 'image' ? 150 : 100,
        height: type === 'text' ? 40 : type === 'image' ? 150 : 2,
      },
      styles: {
        fontSize: type === 'text' ? '16px' : undefined,
        fontFamily: type === 'text' ? template.fonts.body : undefined,
        color: type === 'text' ? template.colorScheme.text : undefined,
        backgroundColor: type === 'shape' ? template.colorScheme.accent : undefined,
        textAlign: type === 'text' ? 'left' : undefined,
      },
      content: type === 'text' ? 'Enter text here' : undefined,
    };

    actions.addElement(activePanel, newElement);
    actions.selectElement(newElement.id);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-[#E2E8F0]">
        <h2 className="text-sm font-bold text-[#1E293B] uppercase tracking-wider">Add Elements</h2>
        <p className="text-[10px] text-[#64748B] mt-1">Click to add to canvas</p>
      </div>

      {/* Element Types */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <button
          onClick={() => handleAddElement('text')}
          className="w-full p-4 border-2 border-[#E2E8F0] rounded-xl hover:border-[#425586] hover:bg-[#425586]/5 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <Type className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-[#1E293B]">Text Field</div>
              <div className="text-[10px] text-[#64748B]">Add editable text</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => handleAddElement('image')}
          className="w-full p-4 border-2 border-[#E2E8F0] rounded-xl hover:border-[#425586] hover:bg-[#425586]/5 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-[#1E293B]">Image Placeholder</div>
              <div className="text-[10px] text-[#64748B]">Add image area</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => handleAddElement('shape')}
          className="w-full p-4 border-2 border-[#E2E8F0] rounded-xl hover:border-[#425586] hover:bg-[#425586]/5 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <Square className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-[#1E293B]">Shape</div>
              <div className="text-[10px] text-[#64748B]">Add decorative box</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => handleAddElement('divider')}
          className="w-full p-4 border-2 border-[#E2E8F0] rounded-xl hover:border-[#425586] hover:bg-[#425586]/5 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-50 text-gray-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <Minus className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-[#1E293B]">Divider</div>
              <div className="text-[10px] text-[#64748B]">Add separator line</div>
            </div>
          </div>
        </button>
      </div>

      {/* Current Panel Elements */}
      <div className="border-t border-[#E2E8F0] p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#1E293B] uppercase">Panel Elements</h3>
          <span className="text-[10px] text-[#64748B] bg-[#F1F5F9] px-2 py-1 rounded-full">
            {currentPanel.elements.length}
          </span>
        </div>

        {currentPanel.elements.length === 0 ? (
          <div className="text-center py-6 text-[10px] text-[#94A3B8]">
            No elements yet
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {currentPanel.elements.map((element) => (
              <button
                key={element.id}
                onClick={() => actions.selectElement(element.id)}
                className={`w-full p-2 rounded-lg border transition-all text-left ${
                  state.selectedElement === element.id
                    ? 'border-[#425586] bg-[#425586]/5'
                    : 'border-transparent hover:border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] ${
                    element.type === 'text' ? 'bg-purple-50 text-purple-600' :
                    element.type === 'image' ? 'bg-blue-50 text-blue-600' :
                    element.type === 'shape' ? 'bg-orange-50 text-orange-600' :
                    'bg-gray-50 text-gray-600'
                  }`}>
                    {element.type === 'text' ? <Type className="w-3 h-3" /> :
                     element.type === 'image' ? <ImageIcon className="w-3 h-3" /> :
                     element.type === 'shape' ? <Square className="w-3 h-3" /> :
                     <Minus className="w-3 h-3" />}
                  </div>
                  <span className="text-[10px] font-medium text-[#1E293B] truncate flex-1">
                    {element.label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ElementsPanel;
