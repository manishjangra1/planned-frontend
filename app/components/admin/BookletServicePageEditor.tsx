'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Save, Loader2, Pencil, Eye, Maximize, Minimize, Sparkles } from 'lucide-react';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import { getDefaultBookletServicePage } from '@/app/utils/bookletServicePageDefault';
import type {
  BookletPage,
  BookletElement,
  BookletTemplateData,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';
import { PAGE_SIZES } from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';

const EditableBookletTemplate = dynamic(
  () => import('@/app/components/obituary/templates/booklet/EditableBookletTemplate'),
  { ssr: false }
);
const BookletFloatingToolbar = dynamic(
  () => import('@/app/components/obituary/templates/booklet/BookletFloatingToolbar'),
  { ssr: false }
);

function buildServicePageOnlyData(servicePage: BookletPage, pageSize: 'A4' | 'A5'): BookletTemplateData {
  return {
    pages: [{ ...servicePage }],
    pageSize,
    showPageNumbers: true,
  };
}

export default function BookletServicePageEditor() {
  const [bookletData, setBookletData] = useState<BookletTemplateData | null>(null);
  const currentPageIndex = 0; // Only one page: service page
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFullScreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().then(() => setIsFullScreen(true)).catch(() => { });
    } else {
      document.exitFullscreen?.().then(() => setIsFullScreen(false)).catch(() => { });
    }
  }, []);

  useEffect(() => {
    const onFullScreenChange = () => setIsFullScreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullScreenChange);
  }, []);

  const loadServicePage = useCallback(async () => {
    try {
      setLoading(true);
      const response = await appServiceInstance.getBookletServicePage();
      const data = response?.data?.data ?? response?.data;
      let servicePage: BookletPage;
      let pageSize: 'A4' | 'A5' = 'A4';
      if (response?.status === 200 && data?.bookletServicePage) {
        servicePage = data.bookletServicePage as BookletPage;
        if (data.pageSize === 'A5') pageSize = 'A5';
      } else {
        servicePage = getDefaultBookletServicePage('A4');
      }
      setBookletData(buildServicePageOnlyData(servicePage, pageSize));
    } catch (e) {
      console.error('Failed to load booklet service page:', e);
      setBookletData(buildServicePageOnlyData(getDefaultBookletServicePage('A4'), 'A4'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServicePage();
  }, [loadServicePage]);

  const handleSave = useCallback(async () => {
    if (!bookletData) return;
    const servicePage = bookletData.pages[0];
    if (!servicePage) {
      toast.error('Service page not found');
      return;
    }
    try {
      setSaving(true);
      const response = await appServiceInstance.updateBookletServicePage({
        page: servicePage,
        pageSize: bookletData.pageSize,
      });
      if (response?.status === 200) {
        toast.success('Booklet service page saved successfully.');
      } else {
        toast.error(response?.data?.message || 'Failed to save');
      }
    } catch (e) {
      console.error('Save failed:', e);
      toast.error('Failed to save booklet service page');
    } finally {
      setSaving(false);
    }
  }, [bookletData]);

  const addElement = useCallback(
    (type: BookletElement['type']) => {
      if (!bookletData) return;
      const currentPage = bookletData.pages[0];
      const elementId = `element-${Date.now()}`;
      const maxZIndex = currentPage.elements.reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);

      const newElement: BookletElement = {
        id: elementId,
        type: type,
        content: type === 'heading' ? 'New Heading' : type === 'text' ? 'New text content...' : '',
        position: { x: 100, y: 100 },
        size: { width: 300, height: type === 'heading' ? 50 : 100 },
        style: { fontSize: type === 'heading' ? 24 : 14, color: '#1E293B' },
        pageIndex: 0,
        zIndex: maxZIndex + 1,
      };

      const updatedPages = bookletData.pages.map((page, idx) =>
        idx === 0 ? { ...page, elements: [...page.elements, newElement] } : page
      );
      setBookletData({ ...bookletData, pages: updatedPages });
      setSelectedElementId(elementId);
    },
    [bookletData]
  );

  const handleSelectGraphic = useCallback((url: string) => {
    if (!bookletData) return;
    const elementId = `element-${Date.now()}`;
    const maxZIndex = bookletData.pages[0].elements.reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);
    const newElement: BookletElement = {
      id: elementId,
      type: 'graphic',
      content: url,
      position: { x: 100, y: 100 },
      size: { width: 150, height: 150 },
      pageIndex: 0,
      zIndex: maxZIndex + 1,
    };
    setBookletData({
      ...bookletData,
      pages: [{ ...bookletData.pages[0], elements: [...bookletData.pages[0].elements, newElement] }]
    });
    setSelectedElementId(elementId);
  }, [bookletData]);

  if (loading) {
    return (
      <div className="flex h-[600px] items-center justify-center bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Loading Premium Service Editor...</p>
        </div>
      </div>
    );
  }

  if (!bookletData) return null;

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-slate-50 overflow-hidden border border-slate-200 shadow-xl transition-all duration-300 ${isFullScreen ? 'fixed inset-0 z-[100] h-screen w-screen rounded-none' : 'h-[calc(100vh-220px)] min-h-[650px] rounded-2xl'
        }`}
    >
      {/* High-End Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500" />
              Service Page Editor
            </h1>
            <p className="text-xs text-slate-400 font-medium">Customize the global premium services page</p>
          </div>

          <div className="h-8 w-px bg-slate-100 hidden md:block" />

          <div className="flex items-center bg-slate-50 p-1 rounded-xl border border-slate-100">
            <button
              onClick={() => setIsEditMode(true)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${isEditMode ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-100' : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              <Pencil className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={() => setIsEditMode(false)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${!isEditMode ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-100' : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleFullScreen}
            className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-100"
            title={isFullScreen ? 'Exit Full Screen' : 'Full Screen'}
          >
            {isFullScreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl font-bold hover:from-blue-700 hover:to-indigo-800 shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Publish Changes'}
          </button>
        </div>
      </div>

      {/* Modern Sub-Toolbar */}
      {isEditMode && (
        <div className="bg-white border-b border-slate-100 px-6 py-2 shrink-0 z-10 shadow-sm overflow-x-auto no-scrollbar">
          <BookletFloatingToolbar
            data={bookletData}
            onChange={setBookletData}
            selectedElementId={selectedElementId}
            currentPageIndex={0}
            onAddElement={addElement}
            onAddGraphic={handleSelectGraphic}
            onPageSizeChange={(size) => setBookletData({ ...bookletData, pageSize: size })}
            isAdmin={true}
            templateType="booklet"
            mode="floating"
          />
        </div>
      )}

      {/* Editor Main Area */}
      <div className="flex-1 relative flex overflow-hidden">
        {/* Main Canvas Container */}
        <div className="flex-1 relative flex flex-col overflow-hidden bg-slate-100/50">
          <div className="flex-1 relative overflow-auto p-8 flex justify-center custom-scrollbar">
            <div className="h-fit">
              <EditableBookletTemplate
                data={bookletData}
                onChange={isEditMode ? setBookletData : () => { }}
                selectedElementId={isEditMode ? selectedElementId : null}
                onSelectElement={isEditMode ? setSelectedElementId : () => { }}
                currentPageIndex={0}
                onPageChange={() => { }}
                allowEditServicePage={isEditMode}
                zoom={zoom}
              />
            </div>
          </div>

          {/* Canvas Floating Tools */}
          <div className="absolute bottom-8 right-8 flex items-center gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl shadow-2xl border border-white/50 z-30">
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
              className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-600 transition-colors font-bold"
            >
              -
            </button>
            <div className="px-3 min-w-[60px] text-center">
              <span className="text-xs font-black text-slate-700">{Math.round(zoom * 100)}%</span>
            </div>
            <button
              onClick={() => setZoom(Math.min(2, zoom + 0.1))}
              className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-600 transition-colors font-bold"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
