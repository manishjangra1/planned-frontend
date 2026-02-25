'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Save, Loader2, Pencil, Eye, Maximize, Minimize } from 'lucide-react';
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
  const [isFullScreen, setIsFullScreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFullScreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().then(() => setIsFullScreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullScreen(false)).catch(() => {});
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
    const servicePage = bookletData.pages[0]; // Only page is the service page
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
        toast.success('Booklet service page saved. It will appear in all booklets (custom and default).');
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

  // Allow adding elements on the service page (admin-only editor)
  const addElement = useCallback(
    (type: BookletElement['type']) => {
      if (!bookletData) return;
      const currentPage = bookletData.pages[currentPageIndex];
      if (!currentPage) return;

      const pageSizeConfig = PAGE_SIZES[bookletData.pageSize];
      const elementId = `element-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const maxZIndex = currentPage.elements.reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);

      let newElement: BookletElement;
      switch (type) {
        case 'text':
          newElement = {
            id: elementId,
            type: 'text',
            content: 'Double-click to edit text',
            position: { x: 80, y: 100 },
            size: { width: pageSizeConfig.pixelWidth - 160, height: 80 },
            style: { fontSize: 16, color: '#334155' },
            pageIndex: currentPageIndex,
            zIndex: maxZIndex + 1,
          };
          break;
        case 'heading':
          newElement = {
            id: elementId,
            type: 'heading',
            content: 'Heading',
            position: { x: 80, y: 80 },
            size: { width: 400, height: 40 },
            style: { fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
            pageIndex: currentPageIndex,
            zIndex: maxZIndex + 1,
          };
          break;
        case 'image':
          newElement = {
            id: elementId,
            type: 'image',
            content: '',
            position: { x: 100, y: 120 },
            size: { width: 200, height: 150 },
            pageIndex: currentPageIndex,
            zIndex: maxZIndex + 1,
          };
          break;
        case 'graphic':
          newElement = {
            id: elementId,
            type: 'graphic',
            content: '',
            position: { x: 100, y: 120 },
            size: { width: 120, height: 120 },
            pageIndex: currentPageIndex,
            zIndex: maxZIndex + 1,
          };
          break;
        default:
          newElement = {
            id: elementId,
            type: 'text',
            content: 'New text',
            position: { x: 80, y: 100 },
            size: { width: 300, height: 40 },
            style: { fontSize: 14, color: '#334155' },
            pageIndex: currentPageIndex,
            zIndex: maxZIndex + 1,
          };
      }

      const updatedPages = bookletData.pages.map((page, idx) =>
        idx === currentPageIndex
          ? { ...page, elements: [...page.elements, newElement] }
          : page
      );
      setBookletData({ ...bookletData, pages: updatedPages });
      setSelectedElementId(elementId);
    },
    [bookletData, currentPageIndex]
  );

  const handleSelectGraphic = useCallback(
    (url: string) => {
      if (!bookletData) return;
      const currentPage = bookletData.pages[currentPageIndex];
      const maxZIndex = currentPage.elements.reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);
      const elementId = `element-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const newElement: BookletElement = {
        id: elementId,
        type: 'graphic',
        content: url,
        position: { x: 100, y: 120 },
        size: { width: 120, height: 120 },
        pageIndex: currentPageIndex,
        zIndex: maxZIndex + 1,
      };
      const updatedPages = bookletData.pages.map((page, idx) =>
        idx === currentPageIndex
          ? { ...page, elements: [...page.elements, newElement] }
          : page
      );
      setBookletData({ ...bookletData, pages: updatedPages });
      setSelectedElementId(elementId);
    },
    [bookletData, currentPageIndex]
  );

  const handlePageSizeChange = useCallback(
    (size: 'A4' | 'A5') => {
      if (!bookletData) return;
      const servicePage = bookletData.pages[0];
      if (!servicePage) return;
      setBookletData(buildServicePageOnlyData(servicePage, size));
    },
    [bookletData]
  );

  const servicePage = bookletData?.pages[0];
  const positionInBooklet = (servicePage as { positionInBooklet?: number } | undefined)?.positionInBooklet ?? 2;

  const setPositionInBooklet = useCallback(
    (position: number) => {
      if (!bookletData) return;
      const updatedPages = bookletData.pages.map((p) =>
        ({ ...p, positionInBooklet: position } as BookletPage & { positionInBooklet?: number })
      );
      setBookletData({ ...bookletData, pages: updatedPages });
    },
    [bookletData]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-[#425586] animate-spin" />
          <p className="text-[#64748B]">Loading service page...</p>
        </div>
      </div>
    );
  }

  if (!bookletData) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-[#E2E8F0]">
        <p className="text-red-600">Failed to load service page.</p>
        <button
          type="button"
          onClick={loadServicePage}
          className="mt-4 px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354970] transition"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-[#F8FAFC] rounded-2xl border-2 border-[#E2E8F0] overflow-hidden ${isFullScreen ? 'fixed inset-0 z-[100] h-screen rounded-none' : 'h-[calc(100vh-220px)] min-h-[560px]'}`}
    >
      {/* Top row: Edit mode, Full screen, Position, Save */}
      <div className="flex items-center justify-between gap-4 px-4 py-2 bg-white border-b border-[#E2E8F0] shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditMode(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${isEditMode ? 'bg-[#425586] text-white' : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'}`}
            title="Edit mode"
          >
            <Pencil className="w-4 h-4" />
            Edit mode
          </button>
          <button
            type="button"
            onClick={() => setIsEditMode(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${!isEditMode ? 'bg-[#425586] text-white' : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'}`}
            title="Preview"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <button
            type="button"
            onClick={toggleFullScreen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] transition"
            title={isFullScreen ? 'Exit full screen' : 'Full screen'}
          >
            {isFullScreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            {isFullScreen ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#425586] text-white rounded-xl font-medium hover:bg-[#354970] disabled:opacity-60 transition shrink-0"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Toolbar on top: A4, A5, elements, Save - only in edit mode */}
      {isEditMode && (
        <div className="shrink-0 border-b border-[#E2E8F0] bg-white">
          <BookletFloatingToolbar
            data={bookletData}
            onChange={setBookletData}
            selectedElementId={selectedElementId}
            currentPageIndex={currentPageIndex}
            onAddElement={addElement}
            onAddGraphic={handleSelectGraphic}
            onPageSizeChange={handlePageSizeChange}
            onSave={handleSave}
            isSaving={saving}
            mode="floating"
            isAdmin={true}
            templateType="booklet"
          />
        </div>
      )}

      {/* Canvas: service page only (read-only in preview mode) */}
      <div className="flex-1 overflow-hidden min-h-0">
        <EditableBookletTemplate
          data={bookletData}
          onChange={isEditMode ? setBookletData : () => {}}
          selectedElementId={isEditMode ? selectedElementId : null}
          onSelectElement={isEditMode ? setSelectedElementId : () => {}}
          currentPageIndex={currentPageIndex}
          onPageChange={() => {}}
          allowEditServicePage={isEditMode}
        />
      </div>
    </div>
  );
}
