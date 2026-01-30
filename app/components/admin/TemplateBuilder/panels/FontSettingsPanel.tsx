'use client';

import React from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';

const FontSettingsPanel: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const { template } = state;

  const fontOptions = [
    { value: "'Playfair Display', serif", label: 'Playfair Display', category: 'Serif' },
    { value: "'Cormorant Garamond', serif", label: 'Cormorant Garamond', category: 'Serif' },
    { value: "'Lora', serif", label: 'Lora', category: 'Serif' },
    { value: "'Crimson Text', serif", label: 'Crimson Text', category: 'Serif' },
    { value: "'Lato', sans-serif", label: 'Lato', category: 'Sans-Serif' },
    { value: "'Inter', sans-serif", label: 'Inter', category: 'Sans-Serif' },
    { value: "'Montserrat', sans-serif", label: 'Montserrat', category: 'Sans-Serif' },
    { value: "'Open Sans', sans-serif", label: 'Open Sans', category: 'Sans-Serif' },
    { value: "'Dancing Script', cursive", label: 'Dancing Script', category: 'Cursive' },
    { value: "'Great Vibes', cursive", label: 'Great Vibes', category: 'Cursive' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
        <h4 className="text-xs font-bold text-[#1E293B] mb-3">Typography Preview</h4>
        <div className="space-y-3">
          <div 
            style={{ fontFamily: template.fonts.heading }}
            className="text-2xl font-bold text-[#1E293B]"
          >
            Sample Heading Text
          </div>
          <div 
            style={{ fontFamily: template.fonts.body }}
            className="text-sm text-[#64748B]"
          >
            This is how the body text will appear in your template. It should be easy to read and complement the heading font.
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <label className="text-xs font-bold text-[#64748B] uppercase">Heading Font</label>
          <p className="text-[10px] text-[#94A3B8] mt-0.5">Used for names, titles, and main headings</p>
        </div>
        <select
          value={template.fonts.heading}
          onChange={(e) => actions.setFonts({ heading: e.target.value })}
          className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition-all"
        >
          {fontOptions.map((font) => (
            <option key={font.value} value={font.value}>
              {font.label} ({font.category})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <div>
          <label className="text-xs font-bold text-[#64748B] uppercase">Body Font</label>
          <p className="text-[10px] text-[#94A3B8] mt-0.5">Used for paragraphs and general content</p>
        </div>
        <select
          value={template.fonts.body}
          onChange={(e) => actions.setFonts({ body: e.target.value })}
          className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition-all"
        >
          {fontOptions.map((font) => (
            <option key={font.value} value={font.value}>
              {font.label} ({font.category})
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
        <h4 className="text-xs font-bold text-[#64748B] uppercase">Font Pairing Suggestions</h4>
        <div className="space-y-2">
          {[
            { heading: "'Playfair Display', serif", body: "'Lato', sans-serif", name: 'Classic Elegance' },
            { heading: "'Cormorant Garamond', serif", body: "'Lora', serif", name: 'Refined Serif' },
            { heading: "'Montserrat', sans-serif", body: "'Inter', sans-serif", name: 'Modern Clean' },
            { heading: "'Dancing Script', cursive", body: "'Crimson Text', serif", name: 'Elegant Script' },
          ].map((pairing, index) => (
            <button
              key={index}
              onClick={() => actions.setFonts({ heading: pairing.heading, body: pairing.body })}
              className="w-full p-3 bg-white border border-[#E2E8F0] rounded-xl hover:border-[#425586] hover:bg-[#425586]/5 transition-all text-left"
            >
              <div className="text-xs font-bold text-[#1E293B] mb-1">{pairing.name}</div>
              <div className="text-[10px] text-[#64748B]">
                {pairing.heading.split("'")[1]} + {pairing.body.split("'")[1]}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FontSettingsPanel;
