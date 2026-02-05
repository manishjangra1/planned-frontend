'use client';

import React from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';

const ColorSettingsPanel: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const { template } = state;

  const colorFields = [
    { key: 'primary', label: 'Primary Color', description: 'Main headings and accents' },
    { key: 'secondary', label: 'Secondary Color', description: 'Subheadings and secondary text' },
    { key: 'accent', label: 'Accent Color', description: 'Decorative elements and highlights' },
    { key: 'background', label: 'Background Color', description: 'Page background' },
    { key: 'text', label: 'Text Color', description: 'Body text and content' },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
        <h4 className="text-xs font-bold text-[#1E293B] mb-2">Color Scheme Preview</h4>
        <div className="flex gap-2">
          {Object.values(template.colorScheme).map((color, index) => (
            <div
              key={index}
              className="flex-1 h-12 rounded-lg border border-[#E2E8F0] shadow-sm"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {colorFields.map(({ key, label, description }) => (
        <div key={key} className="space-y-2">
          <div>
            <label className="text-xs font-bold text-[#64748B] uppercase">{label}</label>
            <p className="text-[10px] text-[#94A3B8] mt-0.5">{description}</p>
          </div>
          <div className="flex gap-2">
            <input
              type="color"
              value={template.colorScheme[key]}
              onChange={(e) => actions.setColorScheme({ [key]: e.target.value })}
              className="w-12 h-12 rounded-xl border border-[#E2E8F0] cursor-pointer"
            />
            <input 
              type="text" 
              value={template.colorScheme[key]}
              onChange={(e) => actions.setColorScheme({ [key]: e.target.value })}
              className="flex-1 px-4 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm font-mono uppercase"
              placeholder="#000000"
            />
          </div>
        </div>
      ))}

      <div className="pt-4 border-t border-[#E2E8F0]">
        <button
          onClick={() => {
            actions.setColorScheme({
              primary: '#425586',
              secondary: '#4A90E2',
              accent: '#D4AF37',
              background: '#FFFFFF',
              text: '#1F2937',
            });
          }}
          className="w-full px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#425586] font-semibold rounded-xl transition-all text-sm"
        >
          Reset to Default Colors
        </button>
      </div>
    </div>
  );
};

export default ColorSettingsPanel;
