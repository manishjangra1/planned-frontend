'use client';

import React, { useState } from 'react';
import {
  Plus, Minus, Trash2, Clock, Calendar, User, Users,
  ChevronDown, ChevronUp, GripVertical, Type, Palette,
  AlignLeft, AlignCenter, AlignRight, Image as ImageIcon
} from 'lucide-react';
import type {
  OrderOfServiceData,
  OrderOfServiceEvent,
  OrderOfServicePallbearer,
  OrderOfServiceTextStyle,
  BookletPage,
  BookletTemplateData,
  BookletElement,
} from './EditableBookletTemplate';
import EditableBookletTemplate from './EditableBookletTemplate';
import { PAGE_SIZES } from './EditableBookletTemplate';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';

const OS_FONT_OPTIONS: { label: string; value: string }[] = [
  { label: 'Playfair Display', value: 'var(--font-playfair-display), Georgia, serif' },
  { label: 'Cormorant Garamond', value: 'var(--font-cormorant-garamond), Garamond, serif' },
  { label: 'Playpen Sans', value: 'var(--font-playpen-sans), cursive' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif" },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Garamond', value: 'Garamond, serif' },
  { label: 'Palatino', value: "'Palatino Linotype', Palatino, serif" },
  { label: 'Courier New', value: "'Courier New', Courier, monospace" },
  { label: 'Brush Script', value: "'Brush Script MT', cursive" },
  { label: 'Impact', value: 'Impact, sans-serif' },
];

const OS_FONT_SIZES = [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48];

const OS_PRESET_COLORS = [
  '#000000', '#333333', '#555555', '#777777', '#999999',
  '#1a1a2e', '#16213e', '#0f3460', '#533483', '#2c3e50',
  '#8B0000', '#B22222', '#DC143C', '#C71585', '#8B008B',
  '#006400', '#228B22', '#2E8B57', '#20B2AA', '#008080',
  '#FF8C00', '#DAA520', '#B8860B', '#CD853F', '#D2691E',
  '#4169E1', '#1E90FF', '#4682B4', '#5F9EA0', '#6495ED',
];

interface OrderOfServiceEditorProps {
  page: BookletPage;
  data: BookletTemplateData;
  onChange: (data: BookletTemplateData) => void;
  currentPageIndex: number;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
}

const defaultOrderOfServiceData: OrderOfServiceData = {
  name: '',
  serviceName: '',
  location: '',
  serviceDate: '',
  serviceTime: '',
  visitation: '',
  events: [],
  pallbearers: [],
  image: '',
};

const OrderOfServiceEditor: React.FC<OrderOfServiceEditorProps> = ({
  page,
  data,
  onChange,
  currentPageIndex,
  selectedElementId,
  onSelectElement,
}) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('image');
  const [showImageSelector, setShowImageSelector] = useState(false);
  const osData = page.orderOfServiceData || defaultOrderOfServiceData;
  const pageSize = PAGE_SIZES[data.pageSize || 'A4'];

  const updateOSData = (updates: Partial<OrderOfServiceData>) => {
    const updatedPages = data.pages.map((p, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...p,
          orderOfServiceData: { ...osData, ...updates },
        };
      }
      return p;
    });
    onChange({ ...data, pages: updatedPages });
  };

  const addEvent = () => {
    const newEvent: OrderOfServiceEvent = {
      id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      time: '',
      description: '',
    };
    updateOSData({ events: [...osData.events, newEvent] });
  };

  const updateEvent = (eventId: string, updates: Partial<OrderOfServiceEvent>) => {
    updateOSData({
      events: osData.events.map((e) => (e.id === eventId ? { ...e, ...updates } : e)),
    });
  };

  const removeEvent = (eventId: string) => {
    updateOSData({ events: osData.events.filter((e) => e.id !== eventId) });
  };

  const addPallbearer = () => {
    const newPallbearer: OrderOfServicePallbearer = {
      id: `pb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      role: '',
    };
    updateOSData({ pallbearers: [...osData.pallbearers, newPallbearer] });
  };

  const updatePallbearer = (pbId: string, updates: Partial<OrderOfServicePallbearer>) => {
    updateOSData({
      pallbearers: osData.pallbearers.map((p) => (p.id === pbId ? { ...p, ...updates } : p)),
    });
  };

  const removePallbearer = (pbId: string) => {
    updateOSData({ pallbearers: osData.pallbearers.filter((p) => p.id !== pbId) });
  };

  const updateTextStyle = (updates: Partial<OrderOfServiceTextStyle>) => {
    updateOSData({
      textStyle: { ...osData.textStyle, ...updates },
    });
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Left: Form Panel */}
      <div className="w-[380px] min-w-[380px] bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-5">
          <h2 className="text-lg font-bold text-gray-800 mb-1">Order of Service</h2>
          <p className="text-sm text-gray-500 mb-5">Fill in the details for the ceremony program</p>

          {/* Service Details Section */}
          <div className="mb-3 rounded-xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => toggleSection('details')}
              className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition"
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-sm text-gray-800">Service Details</span>
              </div>
              {expandedSection === 'details' ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </button>
            {expandedSection === 'details' && (
              <div className="p-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
                  <input
                    type="text"
                    value={osData.name}
                    onChange={(e) => updateOSData({ name: e.target.value })}
                    placeholder="Full name of the deceased"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Service</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={osData.serviceName}
                    onChange={(e) => updateOSData({ serviceName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Alignment</label>
                  <div className="flex bg-gray-100 p-1 rounded-lg w-fit">
                    <button
                      onClick={() => updateOSData({ detailsAlignment: 'left' })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${osData.detailsAlignment === 'left' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                      Left
                    </button>
                    <button
                      onClick={() => updateOSData({ detailsAlignment: 'center' })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${(!osData.detailsAlignment || osData.detailsAlignment === 'center') ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                      Center
                    </button>
                    <button
                      onClick={() => updateOSData({ detailsAlignment: 'right' })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${osData.detailsAlignment === 'right' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                      Right
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Events Section */}
          <div className="mb-3 rounded-xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => toggleSection('events')}
              className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 transition"
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <span className="font-semibold text-sm text-gray-800">Events</span>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                  {osData.events.length}
                </span>
              </div>
              {expandedSection === 'events' ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </button>
            {expandedSection === 'events' && (
              <div className="p-4">
                <div className="mb-4">
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Section Alignment</label>
                  <div className="flex bg-gray-100 p-1 rounded-lg w-fit">
                    <button
                      onClick={() => updateOSData({ eventsAlignment: 'left' })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${(!osData.eventsAlignment || osData.eventsAlignment === 'left') ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                      Left
                    </button>
                    <button
                      onClick={() => updateOSData({ eventsAlignment: 'center' })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${osData.eventsAlignment === 'center' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                      Center
                    </button>
                    <button
                      onClick={() => updateOSData({ eventsAlignment: 'right' })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${osData.eventsAlignment === 'right' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                      Right
                    </button>
                  </div>
                </div>

                {osData.events.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-3 italic">
                    No events added yet
                  </p>
                )}
                <div className="space-y-3">
                  {osData.events.map((event, idx) => (
                    <div
                      key={event.id}
                      className="bg-gray-50 rounded-lg p-3 border border-gray-100 relative group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <GripVertical className="w-3.5 h-3.5 text-gray-300" />
                          <span className="text-xs font-semibold text-amber-600">Event {idx + 1}</span>
                        </div>
                        <button
                          onClick={() => removeEvent(event.id)}
                          className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                          title="Remove event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={event.name}
                          onChange={(e) => updateEvent(event.id, { name: e.target.value })}
                          placeholder="Event name (e.g. Opening Prayer)"
                          className="w-full px-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-white"
                        />
                        <input
                          type="text"
                          value={event.description || ''}
                          onChange={(e) => updateEvent(event.id, { description: e.target.value })}
                          placeholder="Description (optional, e.g. Pastor John Smith)"
                          className="w-full px-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={addEvent}
                  className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition shadow-sm text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Event
                </button>
              </div>
            )}
          </div>

          {/* Pallbearers Section */}
          <div className="mb-3 rounded-xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => toggleSection('pallbearers')}
              className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-50 to-violet-50 hover:from-purple-100 hover:to-violet-100 transition"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                <span className="font-semibold text-sm text-gray-800">Pallbearers</span>
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                  {osData.pallbearers.length}
                </span>
              </div>
              {expandedSection === 'pallbearers' ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </button>
            {expandedSection === 'pallbearers' && (
              <div className="p-4">
                {osData.pallbearers.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-3 italic">
                    No pallbearers added yet
                  </p>
                )}
                <div className="space-y-2">
                  {osData.pallbearers.map((pb, idx) => (
                    <div
                      key={pb.id}
                      className="bg-gray-50 rounded-lg p-3 border border-gray-100 group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-[10px] font-bold text-purple-600">{idx + 1}</span>
                          </div>
                          <span className="text-xs font-semibold text-purple-600">Pallbearer {idx + 1}</span>
                        </div>
                        <button
                          onClick={() => removePallbearer(pb.id)}
                          className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                          title="Remove pallbearer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={pb.name}
                          onChange={(e) => updatePallbearer(pb.id, { name: e.target.value })}
                          placeholder="Pallbearer name"
                          className="w-full px-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition bg-white"
                        />
                        <input
                          type="text"
                          value={pb.role || ''}
                          onChange={(e) => updatePallbearer(pb.id, { role: e.target.value })}
                          placeholder="Role (optional)"
                          className="w-full px-3 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={addPallbearer}
                  className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-lg hover:from-purple-600 hover:to-violet-600 transition shadow-sm text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Pallbearer
                </button>
              </div>
            )}
          </div>

          {/* Text Formatting Section */}
          <div className="mb-3 rounded-xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => toggleSection('formatting')}
              className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-teal-50 to-cyan-50 hover:from-teal-100 hover:to-cyan-100 transition"
            >
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-teal-600" />
                <span className="font-semibold text-sm text-gray-800">Text Formatting</span>
              </div>
              {expandedSection === 'formatting' ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </button>
            {expandedSection === 'formatting' && (
              <div className="p-4 space-y-4">
                {/* Heading Text Styles */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Heading Style</p>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Font Family</label>
                      <select
                        value={osData.textStyle?.headingFontFamily || ''}
                        onChange={(e) => updateTextStyle({ headingFontFamily: e.target.value || undefined })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition bg-white"
                      >
                        <option value="">Default (Serif)</option>
                        {OS_FONT_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Font Size</label>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateTextStyle({ headingFontSize: Math.max(8, (osData.textStyle?.headingFontSize || 32) - 1) })}
                            disabled={(osData.textStyle?.headingFontSize || 32) <= 8}
                            className="w-8 h-[38px] flex items-center justify-center rounded-l-lg border border-gray-300 bg-gray-50 text-gray-600 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            title="Decrease heading size"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <select
                            value={osData.textStyle?.headingFontSize || ''}
                            onChange={(e) => updateTextStyle({ headingFontSize: e.target.value ? Number(e.target.value) : undefined })}
                            className="flex-1 min-w-0 px-1 py-2 border-y border-gray-300 text-sm text-center focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition bg-white"
                          >
                            <option value="">Default</option>
                            {OS_FONT_SIZES.map((s) => (
                              <option key={s} value={s}>{s}px</option>
                            ))}
                          </select>
                          <button
                            onClick={() => updateTextStyle({ headingFontSize: Math.min(48, (osData.textStyle?.headingFontSize || 32) + 1) })}
                            disabled={(osData.textStyle?.headingFontSize || 32) >= 48}
                            className="w-8 h-[38px] flex items-center justify-center rounded-r-lg border border-gray-300 bg-gray-50 text-gray-600 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            title="Increase heading size"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={osData.textStyle?.headingColor || '#1f2937'}
                            onChange={(e) => updateTextStyle({ headingColor: e.target.value })}
                            className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0"
                          />
                          <input
                            type="text"
                            value={osData.textStyle?.headingColor || ''}
                            onChange={(e) => updateTextStyle({ headingColor: e.target.value || undefined })}
                            placeholder="#1f2937"
                            className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition bg-white font-mono"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {OS_PRESET_COLORS.slice(0, 15).map((c) => (
                        <button
                          key={`h-${c}`}
                          onClick={() => updateTextStyle({ headingColor: c })}
                          className={`w-5 h-5 rounded-full border-2 transition hover:scale-110 ${osData.textStyle?.headingColor === c ? 'border-teal-500 ring-2 ring-teal-200' : 'border-gray-200'}`}
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="h-px bg-gray-200" />

                {/* Body Text Styles */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Body Text Style</p>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Font Family</label>
                      <select
                        value={osData.textStyle?.fontFamily || ''}
                        onChange={(e) => updateTextStyle({ fontFamily: e.target.value || undefined })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition bg-white"
                      >
                        <option value="">Default (Sans-serif)</option>
                        {OS_FONT_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Font Size</label>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateTextStyle({ fontSize: Math.max(8, (osData.textStyle?.fontSize || 14) - 1) })}
                            disabled={(osData.textStyle?.fontSize || 14) <= 8}
                            className="w-8 h-[38px] flex items-center justify-center rounded-l-lg border border-gray-300 bg-gray-50 text-gray-600 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            title="Decrease body text size"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <select
                            value={osData.textStyle?.fontSize || ''}
                            onChange={(e) => updateTextStyle({ fontSize: e.target.value ? Number(e.target.value) : undefined })}
                            className="flex-1 min-w-0 px-1 py-2 border-y border-gray-300 text-sm text-center focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition bg-white"
                          >
                            <option value="">Default</option>
                            {OS_FONT_SIZES.map((s) => (
                              <option key={s} value={s}>{s}px</option>
                            ))}
                          </select>
                          <button
                            onClick={() => updateTextStyle({ fontSize: Math.min(48, (osData.textStyle?.fontSize || 14) + 1) })}
                            disabled={(osData.textStyle?.fontSize || 14) >= 48}
                            className="w-8 h-[38px] flex items-center justify-center rounded-r-lg border border-gray-300 bg-gray-50 text-gray-600 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            title="Increase body text size"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={osData.textStyle?.color || '#374151'}
                            onChange={(e) => updateTextStyle({ color: e.target.value })}
                            className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0"
                          />
                          <input
                            type="text"
                            value={osData.textStyle?.color || ''}
                            onChange={(e) => updateTextStyle({ color: e.target.value || undefined })}
                            placeholder="#374151"
                            className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition bg-white font-mono"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {OS_PRESET_COLORS.slice(0, 15).map((c) => (
                        <button
                          key={`b-${c}`}
                          onClick={() => updateTextStyle({ color: c })}
                          className={`w-5 h-5 rounded-full border-2 transition hover:scale-110 ${osData.textStyle?.color === c ? 'border-teal-500 ring-2 ring-teal-200' : 'border-gray-200'}`}
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reset Button */}
                <button
                  onClick={() => updateOSData({ textStyle: undefined })}
                  className="w-full mt-2 px-3 py-2 text-xs text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                >
                  Reset to Default Styles
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Live Preview */}
      <div className="flex-1 h-full overflow-hidden">
        <EditableBookletTemplate
          data={data}
          onChange={onChange}
          selectedElementId={selectedElementId}
          onSelectElement={onSelectElement}
          currentPageIndex={currentPageIndex}
          onPageChange={() => { }} // Switched by parent
          onOpenImageSelector={() => setShowImageSelector(true)}
        >
          <div className="pointer-events-none h-full w-full">
            <OrderOfServicePageContent 
              osData={osData} 
              pageWidth={pageSize.pixelWidth} 
              onPlaceholderClick={() => setShowImageSelector(true)}
            />
          </div>
        </EditableBookletTemplate>
      </div>

      {showImageSelector && (
        <SimpleImageSelector
          open={showImageSelector}
          onImageSelect={(url) => {
            updateOSData({ image: url });
            setShowImageSelector(false);
          }}
          onClose={() => setShowImageSelector(false)}
        />
      )}
    </div>
  );
};

export const OrderOfServicePageContent: React.FC<{
  osData: OrderOfServiceData;
  pageWidth: number;
  scale?: number;
  onPlaceholderClick?: () => void;
}> = ({ osData, pageWidth, scale = 1, onPlaceholderClick }) => {
  const isCompact = pageWidth < 600;
  const ts = osData.textStyle;

  const bodyFontSize = ts?.fontSize || (isCompact ? 14 : 14);
  const bodyFontFamily = ts?.fontFamily || undefined;
  const bodyColor = ts?.color || undefined;

  const headingFontFamily = ts?.headingFontFamily || bodyFontFamily || undefined;
  const headingColor = ts?.headingColor || bodyColor || undefined;
  const headingFontSize = ts?.headingFontSize || undefined;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    try {
      const [h, m] = timeStr.split(':');
      const hour = parseInt(h, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${m} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  return (
    <div
      className="relative z-10 h-full flex flex-col"
      style={{
        padding: isCompact ? '32px 28px' : '48px 56px',
        fontSize: `${bodyFontSize * scale}px`,
        fontFamily: bodyFontFamily,
        color: bodyColor,
      }}
    >
      {/* Decorative top border */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
        <div className="w-2 h-2 rounded-full bg-gray-300" />
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
      </div>

      {/* Title */}
      <div className="mb-6" style={{ textAlign: osData.detailsAlignment || 'center' }}>
        <h2
          className="tracking-wider uppercase"
          style={{
            fontSize: `${(headingFontSize ? headingFontSize * 0.4 : (isCompact ? 10 : 12)) * scale}px`,
            letterSpacing: '0.2em',
            fontFamily: headingFontFamily,
            color: headingColor || '#9ca3af',
          }}
        >
          Order of Service
        </h2>
        {osData.name && (
          <h1
            className="mt-2 leading-tight"
            style={{
              fontSize: `${(headingFontSize || (isCompact ? 26 : 32)) * scale}px`,
              fontFamily: headingFontFamily,
              color: headingColor || '#1f2937',
            }}
          >
            {osData.name}
          </h1>
        )}
        {osData.serviceName && (
          <p
            className="mt-1 italic"
            style={{
              fontSize: `${(bodyFontSize * 1.07) * scale}px`,
              fontFamily: bodyFontFamily,
              color: bodyColor || '#6b7280',
            }}
          >
            {formatDate(osData.serviceName)}
          </p>
        )}
      </div>


      {/* Decorative divider */}
      <div className="flex items-center gap-2 mb-5">
        <div className="flex-1 h-px bg-gray-200" />
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-300 flex-shrink-0">
          <path d="M8 1L10 6H15L11 9.5L12.5 15L8 11.5L3.5 15L5 9.5L1 6H6L8 1Z" fill="currentColor" />
        </svg>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Events */}
      {osData.events.length > 0 && (
        <div className="mb-6">
          <h3
            className={`mb-3 flex items-center gap-2 ${osData.eventsAlignment === 'center' ? 'justify-center' : osData.eventsAlignment === 'right' ? 'justify-end' : 'justify-start'}`}
            style={{
              fontSize: `${(headingFontSize ? headingFontSize * 0.6 : (isCompact ? 15 : 18)) * scale}px`,
              fontFamily: headingFontFamily,
              color: headingColor || '#374151',
            }}
          >
            {osData.eventsAlignment === 'right' ? (
              <>
                Program
                <span className="w-8 h-px bg-gray-300" />
              </>
            ) : osData.eventsAlignment === 'center' ? (
              <>
                <span className="w-8 h-px bg-gray-300" />
                Program
                <span className="w-8 h-px bg-gray-300" />
              </>
            ) : (
              <>
                <span className="w-8 h-px bg-gray-300" />
                Program
              </>
            )}
          </h3>
          <div className="space-y-1">
            {osData.events.map((event, idx) => (
              <div
                key={event.id}
                className="flex items-start gap-3 py-2 px-3 rounded-md hover:bg-gray-50/50 transition group"
              >

                <div 
                  className="flex-1 min-w-0"
                  style={{ textAlign: osData.eventsAlignment || 'left' }}
                >
                  <div className={`flex items-baseline gap-2 ${osData.eventsAlignment === 'center' ? 'justify-center' : osData.eventsAlignment === 'right' ? 'justify-end' : 'justify-between'}`}>
                    <p
                      className="font-medium truncate"
                      style={{
                        fontSize: `${(bodyFontSize * 0.93) * scale}px`,
                        fontFamily: bodyFontFamily,
                        color: bodyColor || '#1f2937',
                      }}
                    >
                      {event.name || <span className="text-gray-300 italic">Untitled Event</span>}
                    </p>
                  </div>
                  {event.description && (
                    <p
                      className="mt-0.5"
                      style={{
                        fontSize: `${(bodyFontSize * 0.79) * scale}px`,
                        fontFamily: bodyFontFamily,
                        color: bodyColor ? `${bodyColor}99` : '#6b7280',
                      }}
                    >
                      {event.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pallbearers */}
      {osData.pallbearers.length > 0 && (
        <div className="mt-auto">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex-1 h-px bg-gray-200" />
            <h3
              className="flex-shrink-0"
              style={{
                fontSize: `${(headingFontSize ? headingFontSize * 0.6 : (isCompact ? 15 : 18)) * scale}px`,
                fontFamily: headingFontFamily,
                color: headingColor || '#374151',
              }}
            >
              Pallbearers
            </h3>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          <div
            className="grid gap-2"
            style={{
              gridTemplateColumns: osData.pallbearers.length <= 4
                ? `repeat(${Math.min(osData.pallbearers.length, 2)}, 1fr)`
                : 'repeat(3, 1fr)',
            }}
          >
            {osData.pallbearers.map((pb) => (
              <div
                key={pb.id}
                className="text-center bg-purple-50/50 rounded-lg py-2.5 px-2 border border-purple-100"
              >
                <div className="flex items-center justify-center gap-1.5 mb-0.5">

                  <p
                    className="font-medium truncate"
                    style={{
                      fontSize: `${(bodyFontSize * 0.86) * scale}px`,
                      fontFamily: bodyFontFamily,
                      color: bodyColor || '#1f2937',
                    }}
                  >
                    {pb.name || <span className="text-gray-300 italic">Name</span>}
                  </p>
                </div>
                {pb.role && (
                  <p
                    className="truncate"
                    style={{
                      fontSize: `${(bodyFontSize * 0.71) * scale}px`,
                      fontFamily: bodyFontFamily,
                      color: bodyColor ? `${bodyColor}88` : '#9ca3af',
                    }}
                  >
                    {pb.role}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Decorative bottom border */}
      <div className="flex items-center gap-3 mt-6">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
        <div className="w-2 h-2 rounded-full bg-gray-300" />
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
      </div>

      {/* Empty state */}
      {!osData.name && osData.events.length === 0 && osData.pallbearers.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
              <Calendar className="w-8 h-8 text-blue-300" />
            </div>
            <p className="text-gray-400 text-lg font-medium">Order of Service</p>
            <p className="text-gray-300 text-sm mt-1">Fill in the form on the left to preview</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderOfServiceEditor;
