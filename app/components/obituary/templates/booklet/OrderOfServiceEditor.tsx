'use client';

import React, { useState } from 'react';
import {
  Plus, Trash2, MapPin, Clock, Calendar, User, Users,
  ChevronDown, ChevronUp, GripVertical
} from 'lucide-react';
import type {
  OrderOfServiceData,
  OrderOfServiceEvent,
  OrderOfServicePallbearer,
  BookletPage,
  BookletTemplateData,
} from './EditableBookletTemplate';
import { PAGE_SIZES } from './EditableBookletTemplate';

interface OrderOfServiceEditorProps {
  page: BookletPage;
  data: BookletTemplateData;
  onChange: (data: BookletTemplateData) => void;
  currentPageIndex: number;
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
};

const OrderOfServiceEditor: React.FC<OrderOfServiceEditorProps> = ({
  page,
  data,
  onChange,
  currentPageIndex,
}) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('details');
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
                  <label className="block text-xs font-medium text-gray-600 mb-1">Location</label>
                  <input
                    type="text"
                    value={osData.location}
                    onChange={(e) => updateOSData({ location: e.target.value })}
                    placeholder="Church, funeral home, or venue"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Visitation</label>
                  <input
                    type="text"
                    value={osData.visitation}
                    onChange={(e) => updateOSData({ visitation: e.target.value })}
                    placeholder="e.g. Friday, 6:00 PM - 8:00 PM at Grace Chapel"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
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
                          type="date"
                          min={new Date().toISOString().split('T')[0]}
                          value={event.time}
                          onChange={(e) => updateEvent(event.id, { time: e.target.value })}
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
        </div>
      </div>

      {/* Right: Live Preview */}
      <div className="flex-1 overflow-auto bg-gradient-to-br from-gray-50 to-gray-100 p-8 flex items-start justify-center">
        <div
          className="bg-white shadow-2xl rounded-sm relative"
          style={{
            width: `${pageSize.pixelWidth}px`,
            height: `${pageSize.pixelHeight}px`,
            backgroundColor: page.backgroundColor || '#FFFFFF',
          }}
        >
          {page.backgroundImage && (
            <img
              src={page.backgroundImage}
              alt="Background"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              style={{ zIndex: 0 }}
            />
          )}
          <OrderOfServicePageContent osData={osData} pageWidth={pageSize.pixelWidth} />
        </div>
      </div>
    </div>
  );
};

export const OrderOfServicePageContent: React.FC<{
  osData: OrderOfServiceData;
  pageWidth: number;
  scale?: number;
}> = ({ osData, pageWidth, scale = 1 }) => {
  const isCompact = pageWidth < 600;
  const baseFontSize = isCompact ? 12 : 14;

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
      style={{ padding: isCompact ? '32px 28px' : '48px 56px', fontSize: `${baseFontSize * scale}px` }}
    >
      {/* Decorative top border */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
        <div className="w-2 h-2 rounded-full bg-gray-300" />
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
      </div>

      {/* Title */}
      <div className="text-center mb-6">
        <h2
          className="font-serif tracking-wider text-gray-400 uppercase"
          style={{ fontSize: `${(isCompact ? 10 : 12) * scale}px`, letterSpacing: '0.2em' }}
        >
          Order of Service
        </h2>
        {osData.name && (
          <h1
            className="font-serif text-gray-800 mt-2 leading-tight"
            style={{ fontSize: `${(isCompact ? 26 : 32) * scale}px` }}
          >
            {osData.name}
          </h1>
        )}
        {osData.serviceName && (
          <p
            className="text-gray-500 mt-1 italic"
            style={{ fontSize: `${(isCompact ? 13 : 15) * scale}px` }}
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

      {/* Service info cards */}
      {(osData.location || osData.visitation) && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {osData.location && (
            <div className="flex items-start gap-2.5 bg-gray-50 rounded-lg p-3">
              <MapPin className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" style={{ width: `${16 * scale}px`, height: `${16 * scale}px` }} />
              <div>
                <p className="text-gray-400 uppercase tracking-wide" style={{ fontSize: `${9 * scale}px` }}>Location</p>
                <p className="text-gray-700 font-medium" style={{ fontSize: `${(isCompact ? 11 : 12) * scale}px` }}>
                  {osData.location}
                </p>
              </div>
            </div>
          )}
          {osData.visitation && (
            <div className="flex items-start gap-2.5 bg-gray-50 rounded-lg p-3 col-span-2">
              <Clock className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" style={{ width: `${16 * scale}px`, height: `${16 * scale}px` }} />
              <div>
                <p className="text-gray-400 uppercase tracking-wide" style={{ fontSize: `${9 * scale}px` }}>Visitation</p>
                <p className="text-gray-700 font-medium" style={{ fontSize: `${(isCompact ? 11 : 12) * scale}px` }}>
                  {osData.visitation}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Events */}
      {osData.events.length > 0 && (
        <div className="mb-6">
          <h3
            className="font-serif text-gray-700 mb-3 flex items-center gap-2"
            style={{ fontSize: `${(isCompact ? 15 : 18) * scale}px` }}
          >
            <span className="w-8 h-px bg-gray-300" />
            Program
          </h3>
          <div className="space-y-1">
            {osData.events.map((event, idx) => (
              <div
                key={event.id}
                className="flex items-start gap-3 py-2 px-3 rounded-md hover:bg-gray-50/50 transition group"
              >
                <div
                  className="w-6 h-6 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ width: `${24 * scale}px`, height: `${24 * scale}px` }}
                >
                  <span className="text-blue-600 font-bold" style={{ fontSize: `${10 * scale}px` }}>{idx + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-gray-800 font-medium truncate" style={{ fontSize: `${(isCompact ? 12 : 13) * scale}px` }}>
                      {event.name || <span className="text-gray-300 italic">Untitled Event</span>}
                    </p>
                    {event.time && (
                      <span className="text-gray-400 flex-shrink-0" style={{ fontSize: `${(isCompact ? 10 : 11) * scale}px` }}>
                        {formatDate(event.time)}
                      </span>
                    )}
                  </div>
                  {event.description && (
                    <p className="text-gray-500 mt-0.5" style={{ fontSize: `${(isCompact ? 10 : 11) * scale}px` }}>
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
              className="font-serif text-gray-700 flex-shrink-0"
              style={{ fontSize: `${(isCompact ? 15 : 18) * scale}px` }}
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
                  <User className="w-3 h-3 text-purple-400" style={{ width: `${12 * scale}px`, height: `${12 * scale}px` }} />
                  <p className="text-gray-800 font-medium truncate" style={{ fontSize: `${(isCompact ? 11 : 12) * scale}px` }}>
                    {pb.name || <span className="text-gray-300 italic">Name</span>}
                  </p>
                </div>
                {pb.role && (
                  <p className="text-gray-400 truncate" style={{ fontSize: `${(isCompact ? 9 : 10) * scale}px` }}>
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
