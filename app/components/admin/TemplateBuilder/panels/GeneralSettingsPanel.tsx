'use client';

import React from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';

const GeneralSettingsPanel: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const { template } = state;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-[#64748B] uppercase">Template Name *</label>
        <input 
          type="text" 
          value={template.name}
          onChange={(e) => actions.setTemplateName(e.target.value)}
          placeholder="e.g. Victorian Serenity"
          className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition-all"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-[#64748B] uppercase">Category *</label>
        <select 
          value={template.category}
          onChange={(e) => actions.setTemplateCategory(e.target.value as any)}
          className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition-all"
        >
          <option value="design">Design Template</option>
          <option value="graphics">Graphics Template</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-[#64748B] uppercase">Description</label>
        <textarea 
          value={template.description}
          onChange={(e) => actions.setTemplateDescription(e.target.value)}
          rows={4}
          placeholder="Brief description of the design style and purpose..."
          className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition-all resize-none"
        />
      </div>

      <div className="pt-4 border-t border-[#E2E8F0]">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-[#1E293B]">Template Status</h4>
            <p className="text-[10px] text-[#64748B] mt-0.5">Make this template available to users</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              checked={template.isActive}
              onChange={(e) => actions.loadTemplate({ ...template, isActive: e.target.checked })}
              className="sr-only peer" 
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#425586]/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#425586]"></div>
          </label>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettingsPanel;
