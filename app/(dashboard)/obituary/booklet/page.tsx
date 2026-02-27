'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import appServiceInstance from '@/app/services/AppServices';
import { useObituaryMutation } from '@/app/hooks/obituary/useObituaryMutation';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import { Save, Eye, ArrowLeft, Layout, Plus, Trash2, FileText, Sparkles, BookOpen, X, ArrowRight, Lock, HelpCircle } from 'lucide-react';
import { ObituaryEditorShell } from '@/app/components/obituary/editor';
import { useUndoRedo } from '@/app/hooks/obituary/useUndoRedo';
import { useObituaryKeyboardShortcuts } from '@/app/hooks/obituary/useObituaryKeyboardShortcuts';
import BookletWelcomeGuideWrapper from '@/app/components/obituary/BookletWelcomeGuide';
import { BookletTipsProvider, useBookletTips } from '@/app/components/obituary/BookletTips';
import BookletHelpPanel from '@/app/components/obituary/BookletHelpPanel';
import { toast } from 'sonner';
import type {
  BookletTemplateData,
  BookletElement,
  BookletPage,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';
import { PAGE_SIZES } from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';

const EditableBookletTemplate = dynamic(() => import('@/app/components/obituary/templates/booklet/EditableBookletTemplate'), { ssr: false });
const BookletFloatingToolbar = dynamic(() => import('@/app/components/obituary/templates/booklet/BookletFloatingToolbar'), { ssr: false });
const PageManager = dynamic(() => import('@/app/components/obituary/templates/booklet/PageManager'), { ssr: false });
const GraphicsLibrary = dynamic(() => import('@/app/components/obituary/templates/booklet/GraphicsLibrary'), { ssr: false });
const OrderOfServiceEditor = dynamic(() => import('@/app/components/obituary/templates/booklet/OrderOfServiceEditor'), { ssr: false });
import { migrateBookletData, isOldFormat, isTemplateFormat } from '@/app/utils/bookletMigration';
import { urlService } from '@/app/utils/urlService';
import { getDefaultBookletServicePage as getInitialServicePage } from '@/app/utils/bookletServicePageDefault';

// Dynamically import BookletView to avoid SSR issues
const BookletView = dynamic(() => import('@/app/components/obituary/BookletView'), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading booklet preview...</p>
      </div>
    </div>
  ),
});

const BookletObituaryPage = () => {
  usePageAccess();

  const router = useRouter();
  const searchParams = useSearchParams();
  const initialObituaryId = searchParams.get('id');
  const mutation = useObituaryMutation({ type: 'booklet', initialObituaryId, silentToasts: true });
  const { obituaryId, editingUserId } = mutation;

  const [showPreview, setShowPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [adminTemplates, setAdminTemplates] = useState<any[]>([]);
  const [adminServicePage, setAdminServicePage] = useState<BookletPage | null>(null); // Admin-defined service page (used in all booklets)
  const [templateTab, setTemplateTab] = useState<'admin' | 'local'>('admin');
  const [showHelpPanel, setShowHelpPanel] = useState(false);
  const [currentTemplateId, setCurrentTemplateId] = useState<string | null>(null); // Track applied template
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(null);
  const savedSnapshotRef = useRef<string | null>(null);

  const getServicePageToUse = useCallback((pageSize: 'A4' | 'A5') => {
    return adminServicePage ?? getInitialServicePage(pageSize);
  }, [adminServicePage]);

  // Tips bridge ref (to trigger tip events from outside the provider)
  const tipsRef = useRef<{ triggerEvent: (e: any) => void } | null>(null);

  // Initialize with default template data
  const [bookletData, setBookletData] = useState<BookletTemplateData>({
    pages: [
      // Cover page
      {
        id: 'page-cover',
        type: 'cover',
        elements: [],
        backgroundColor: '#FFFFFF',
      },
      // First content page
      {
        id: 'page-content-1',
        type: 'content',
        elements: [],
        backgroundColor: '#FFFFFF',
        pageNumber: 2,
      },
      // Fixed Service Page
      getInitialServicePage('A4'),
      // Back page
      {
        id: 'page-back',
        type: 'back',
        elements: [],
        backgroundColor: '#FFFFFF',
      },
    ],
    pageSize: 'A4',
    showPageNumbers: true,
  });

  // Undo/redo history management
  const {
    canUndo,
    canRedo,
    undo: undoRaw,
    redo: redoRaw,
    record: recordHistory,
    isInternalChange: isInternalStateChange,
  } = useUndoRedo<BookletTemplateData>({ debounceMs: 800 });

  const undo = useCallback(() => {
    const prevState = undoRaw();
    if (prevState) {
      setBookletData(prevState);
    }
  }, [undoRaw]);

  const redo = useCallback(() => {
    const nextState = redoRaw();
    if (nextState) {
      setBookletData(nextState);
    }
  }, [redoRaw]);

  // Record history whenever booklet data changes
  useEffect(() => {
    if (!isInternalStateChange.current && bookletData?.pages) {
      recordHistory(bookletData);
    }
  }, [bookletData, recordHistory, isInternalStateChange]);

  // Mark unsaved when booklet data changes after initial load
  useEffect(() => {
    const current = JSON.stringify(bookletData);
    if (savedSnapshotRef.current === null) {
      savedSnapshotRef.current = current;
      return;
    }
    if (current !== savedSnapshotRef.current && saveStatus !== 'saving') {
      setSaveStatus('unsaved');
    }
  }, [bookletData]);

  // Keyboard shortcuts
  useObituaryKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onSave: () => { saveBooklet(); },
    onPreview: () => setShowPreview(true),
    onHelp: () => setShowHelpPanel(prev => !prev),
    onDelete: selectedElementId ? () => {
      const currentPage = bookletData.pages[currentPageIndex];
      if (currentPage.type === 'service') {
        toast.error('Cannot modify service page content');
        return;
      }
      const updatedPages = bookletData.pages.map((page, idx) => {
        if (idx === currentPageIndex) {
          return { ...page, elements: page.elements.filter(el => el.id !== selectedElementId) };
        }
        return page;
      });
      setBookletData({ ...bookletData, pages: updatedPages });
      setSelectedElementId(null);
    } : undefined,
    enabled: !showHelpPanel,
  });

  // Fetch existing booklet data (adminServicePageArg = admin-defined service page from API, used when injecting service page)
  const fetchData = async (adminServicePageArg?: BookletPage | null) => {
    try {
      setIsLoading(true);

      if (!appServiceInstance || !appServiceInstance.getObituaryContent) {
        console.error('AppService instance not properly initialized');
        return;
      }

      let response;
      if (editingUserId) {
        response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
      } else {
        response = await appServiceInstance.getObituaryContent('booklet');
      }

      if (response?.status === 200) {
        const obituaries = response?.data?.data?.obituaries;
        const booklet = editingUserId
          ? obituaries?.filter((obit: any) => obit.type === 'booklet')
          : obituaries;

        if (booklet && booklet.length > 0) {
          // If we have an initial ID from URL, try to find that specific one first
          let selectedBooklet = booklet[0];
          if (initialObituaryId) {
            const found = booklet.find((b: any) => b._id === initialObituaryId);
            if (found) selectedBooklet = found;
          }

          if (selectedBooklet?.content) {
            const loadedData = selectedBooklet.content;

            // Check if data needs migration
            let resolvedData: BookletTemplateData;
            if (isOldFormat(loadedData)) {
              const migratedData = migrateBookletData(loadedData);
              migratedData.publicSlug = selectedBooklet.publicSlug || '';
              migratedData.type = selectedBooklet.type || 'booklet';
              resolvedData = migratedData;
              toast.info('Your booklet has been upgraded to the new template editor!');
            } else {
              resolvedData = {
                ...loadedData,
                publicSlug: selectedBooklet.publicSlug || '',
                type: selectedBooklet.type || 'booklet',
              };
            }

            // Ensure service page exists and use admin-defined content (or default); same for all templates
            const servicePageToInject = adminServicePageArg ?? getInitialServicePage(resolvedData.pageSize || 'A4');
            const hasServicePage = resolvedData.pages.some(p => p.type === 'service');
            if (!hasServicePage) {
              const newPages = [...resolvedData.pages];
              const backPageIndex = newPages.findIndex(p => p.type === 'back');
              if (backPageIndex !== -1) {
                newPages.splice(backPageIndex, 0, servicePageToInject);
              } else {
                newPages.push(servicePageToInject);
              }
              resolvedData.pages = newPages;
            } else {
              // Replace existing service page with admin-defined content (user cannot edit)
              resolvedData.pages = resolvedData.pages.map((p) =>
                p.type === 'service' ? servicePageToInject : p
              );
            }

            setBookletData(resolvedData);

            if (loadedData.sourceTemplateId) {
              setCurrentTemplateId(loadedData.sourceTemplateId);
            }
            savedSnapshotRef.current = JSON.stringify(resolvedData);

            mutation.setObituaryId(selectedBooklet._id);
          }
        }
      }
    } catch (err: any) {
      if (err?.response?.status === 404) {
      } else if (err?.response) {
        console.warn('Error fetching booklet:', err?.response?.status, err?.response?.data?.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch admin-created booklet templates
  const fetchAdminTemplates = async () => {
    try {
      // Use active custom templates for users
      const response = await appServiceInstance.getActiveCustomTemplates();
      if (response?.status === 200) {
        const allTemplates = response.data?.data?.customTemplates || response.data?.customTemplates || [];

        // Filter for booklets (containing templateData or BOOKLET_DATA_MARKER or type 'booklet')
        const booklets = allTemplates.filter((temp: any) => {
          if (temp.type === 'booklet' || temp.templateData) return true;
          if (temp.panels?.backCover?.elements?.some((el: any) => el.id === 'BOOKLET_DATA_MARKER')) return true;
          return false;
        });

        setAdminTemplates(booklets);
      }
    } catch (error) {
      console.error('Error fetching admin templates:', error);
    }
  };

  // Fetch admin-defined booklet service page (used in all booklets; users cannot edit it)
  const fetchBookletServicePage = useCallback(async (): Promise<BookletPage | null> => {
    try {
      const response = await appServiceInstance.getBookletServicePage();
      const data = response?.data?.data ?? response?.data;
      if (response?.status === 200 && data?.bookletServicePage) return data.bookletServicePage as BookletPage;
      return null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadAll = async () => {
      const servicePage = await fetchBookletServicePage();
      setAdminServicePage(servicePage);
      await fetchData(servicePage);
      if (!cancelled) await fetchAdminTemplates();
    };
    loadAll();
    return () => { cancelled = true; };
  }, [fetchBookletServicePage]);

  // When admin service page loads and user has no saved booklet, replace initial default service page with admin content
  useEffect(() => {
    if (!adminServicePage || !bookletData?.pages?.some(p => p.type === 'service')) return;
    setBookletData((prev) => ({
      ...prev,
      pages: prev.pages.map((p) => (p.type === 'service' ? adminServicePage : p)),
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminServicePage]);

  // Load local templates from localStorage
  useEffect(() => {
    const savedTemplates = localStorage.getItem('bookletTemplates');
    if (savedTemplates) {
      try {
        setTemplates(JSON.parse(savedTemplates));
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    }
  }, []);

  // Ensure pages array has the admin-defined service page (before back page); users cannot edit it
  const injectServicePage = useCallback((data: BookletTemplateData): BookletTemplateData => {
    const servicePage = getServicePageToUse(data.pageSize || 'A4');
    const hasService = data.pages.some(p => p.type === 'service');
    let pages = data.pages;
    if (!hasService) {
      const backIdx = pages.findIndex(p => p.type === 'back');
      if (backIdx !== -1) pages = [...pages.slice(0, backIdx), servicePage, ...pages.slice(backIdx)];
      else pages = [...pages, servicePage];
    } else {
      pages = pages.map(p => (p.type === 'service' ? servicePage : p));
    }
    return { ...data, pages };
  }, [getServicePageToUse]);

  // Apply a template (admin or local)
  const applyTemplate = (template: any, isLocal: boolean = false) => {
    try {
      if (isLocal) {
        const localData = injectServicePage(JSON.parse(JSON.stringify(template.data)));
        setBookletData(localData);

        // Restore the source template ID if it was originally from an admin template
        if (localData.sourceTemplateId) {
          setCurrentTemplateId(localData.sourceTemplateId);
        } else {
          setCurrentTemplateId(null);
        }

        setShowTemplateModal(false);
        toast.success(`Template "${template.name}" applied!`);
        return;
      }

      // Handle Admin Template
      let extractedData: BookletTemplateData | null = null;
      if (template.templateData) {
        extractedData = typeof template.templateData === 'string'
          ? JSON.parse(template.templateData)
          : template.templateData;
      } else if (template.panels?.backCover?.elements) {
        const marker = template.panels.backCover.elements.find((el: any) => el.id === 'BOOKLET_DATA_MARKER');
        if (marker && marker.content) {
          try { extractedData = JSON.parse(marker.content); } catch (e) { console.error('Failed to parse marker content:', e); }
        }
      }

      if (extractedData) {
        const templateId = template._id || template.id || null;
        const dataWithServicePage = injectServicePage({
          ...extractedData,
          sourceTemplateId: templateId,
        });
        setBookletData(dataWithServicePage);
        setCurrentTemplateId(templateId);
        setShowTemplateModal(false);
        toast.success(`Professional template "${template.name}" applied!`);
      } else {
        toast.error('This template format is not supported');
      }
    } catch (error) {
      console.error('Error applying template:', error);
      toast.error('Failed to apply template');
    }
  };

  // Save current design to local templates for easy access
  const saveToLocalTemplates = () => {
    try {
      const savedTemplates = localStorage.getItem('bookletTemplates');
      const templatesList = savedTemplates ? JSON.parse(savedTemplates) : [];

      // Check if "My Current Design" already exists
      const existingIndex = templatesList.findIndex((t: any) => t.name === 'My Current Design');

      const templateToSave = {
        name: 'My Current Design',
        data: bookletData,
        timestamp: new Date().toISOString()
      };

      if (existingIndex >= 0) {
        // Update existing
        templatesList[existingIndex] = templateToSave;
      } else {
        // Add new at the beginning
        templatesList.unshift(templateToSave);
      }

      localStorage.setItem('bookletTemplates', JSON.stringify(templatesList));
      setTemplates(templatesList);
    } catch (error) {
      console.error('Error saving to local templates:', error);
    }
  };

  // Save booklet (ensure service page is always included in export for user booklets)
  const saveBooklet = async (silent: boolean = false) => {
    try {
      if (!silent) {
        setIsSaving(true);
      }
      setSaveStatus('saving');

      const dataToSave = {
        ...bookletData,
        pages: bookletData.pages.map((p) =>
          p.type === 'service' ? { ...p, includeInExport: true } : p
        ),
      };
      const result = await mutation.save(dataToSave);

      if (result) {
        setSaveStatus('saved');
        savedSnapshotRef.current = JSON.stringify(dataToSave);
        setLastSavedTime(new Date());

        if (!silent) {
          toast.success(result.isNew ? 'Booklet created successfully!' : 'Booklet updated successfully!');
          saveToLocalTemplates();
        }

        tipsRef.current?.triggerEvent('first-save');

        if (result.isNew && result.publicSlug) {
          setBookletData(prev => ({
            ...prev,
            publicSlug: result.publicSlug,
            type: 'booklet',
          }));
        }
      } else {
        setSaveStatus('unsaved');
        if (!silent) {
          toast.error('Failed to save booklet');
        }
      }
    } catch (err: any) {
      console.error('Error saving booklet:', err);
      toast.error('Failed to save booklet');
    } finally {
      setIsSaving(false);
    }
  };

  // Add element to current page
  const addElement = (type: BookletElement['type']) => {
    const pageSize = PAGE_SIZES[bookletData.pageSize];
    const currentPage = bookletData.pages[currentPageIndex];

    if (currentPage.type === 'service') {
      toast.error('Cannot add elements to service page');
      return;
    }

    if (currentPage.type === 'order_of_service') {
      toast.error('Use the Order of Service form to edit this page');
      return;
    }

    let newElement: BookletElement;
    const elementId = `element-${Date.now()}-${Math.random()}`;
    const maxZIndex = currentPage.elements.reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);

    switch (type) {
      case 'text':
        newElement = {
          id: elementId,
          type: 'text',
          content: 'Double-click to edit text',
          position: { x: 100, y: 100 },
          size: { width: 400, height: 100 },
          style: {
            fontSize: 16,
            color: '#000000',
            textAlign: 'left',
            padding: '10px',
          },
          pageIndex: currentPageIndex,
          zIndex: maxZIndex + 1,
        };
        break;

      case 'heading':
        newElement = {
          id: elementId,
          type: 'heading',
          content: 'Heading Text',
          position: { x: 100, y: 50 },
          size: { width: pageSize.pixelWidth - 200, height: 80 },
          style: {
            fontSize: 32,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'center',
          },
          pageIndex: currentPageIndex,
          zIndex: maxZIndex + 1,
        };
        break;

      case 'image':
        newElement = {
          id: elementId,
          type: 'image',
          content: '/img/placeholder.png',
          position: { x: pageSize.pixelWidth / 2 - 150, y: 200 },
          size: { width: 300, height: 300 },
          style: {
            border: '1px solid #ddd',
          },
          pageIndex: currentPageIndex,
          zIndex: maxZIndex + 1,
        };
        break;

      case 'graphic':
        // No longer using modal
        return;

      case 'qrcode': {
        const defaultQrUrl =
          bookletData.publicSlug && bookletData.type
            ? urlService.getObituaryUrl(bookletData.publicSlug, bookletData.type)
            : (typeof window !== 'undefined' ? window.location.origin : '') + '/public/obituary?type=booklet';
        const qrSize = 120;
        newElement = {
          id: elementId,
          type: 'qrcode',
          content: defaultQrUrl,
          position: { x: pageSize.pixelWidth / 2 - qrSize / 2, y: pageSize.pixelHeight - 180 },
          size: { width: qrSize, height: qrSize },
          style: {},
          pageIndex: currentPageIndex,
          zIndex: maxZIndex + 1,
        };
        break;
      }

      default:
        return;
    }

    const updatedPages = bookletData.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: [...page.elements, newElement],
        };
      }
      return page;
    });

    setBookletData({ ...bookletData, pages: updatedPages });
    setSelectedElementId(newElement.id);
    toast.success('Element added');
    tipsRef.current?.triggerEvent('first-edit');
  };

  // Handle graphic selection from library
  const handleSelectGraphic = (url: string) => {
    const pageSize = PAGE_SIZES[bookletData.pageSize];
    const currentPage = bookletData.pages[currentPageIndex];

    if (currentPage.type === 'service') {
      toast.error('Cannot add graphics to service page');
      return;
    }

    if (currentPage.type === 'order_of_service') {
      toast.error('Use the Order of Service form to edit this page');
      return;
    }

    const maxZIndex = currentPage.elements.reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);

    const newElement: BookletElement = {
      id: `element-${Date.now()}-${Math.random()}`,
      type: 'graphic',
      content: url,
      position: { x: pageSize.pixelWidth / 2 - 100, y: 200 },
      size: { width: 200, height: 200 },
      style: {},
      pageIndex: currentPageIndex,
      zIndex: maxZIndex + 1,
    };

    const updatedPages = bookletData.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: [...page.elements, newElement],
        };
      }
      return page;
    });

    setBookletData({ ...bookletData, pages: updatedPages });
    setSelectedElementId(newElement.id);
    toast.success('Graphic added');
  };

  // Handle page size change with content scaling
  const handlePageSizeChange = (size: 'A4' | 'A5') => {
    if (size === bookletData.pageSize) return;

    // Calculate scaling ratio
    const fromWidth = PAGE_SIZES[bookletData.pageSize].pixelWidth;
    const toWidth = PAGE_SIZES[size].pixelWidth;
    const ratio = toWidth / fromWidth;

    // Scale all elements across all pages
    const scaledPages = bookletData.pages.map(page => ({
      ...page,
      elements: page.elements.map(el => ({
        ...el,
        position: {
          x: Math.round(el.position.x * ratio),
          y: Math.round(el.position.y * ratio),
        },
        size: {
          width: Math.round(el.size.width * ratio),
          height: Math.round(el.size.height * ratio),
        },
        style: el.style ? {
          ...el.style,
          fontSize: el.style.fontSize ? Math.round(el.style.fontSize * ratio * 10) / 10 : el.style.fontSize,
        } : el.style,
      })),
    }));

    setBookletData({
      ...bookletData,
      pageSize: size,
      pages: scaledPages
    });

    toast.success(`Page size changed to ${size} and content scaled to fit!`);
  };

  // Bridge component to connect tips context to parent ref
  function TipsBridge() {
    const tips = useBookletTips();
    useEffect(() => {
      tipsRef.current = tips;
    }, [tips]);
    return null;
  }

  if (isLoading) {
    return (
      <div className="w-full flex justify-center items-center mt-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#00AFE5]"></div>
      </div>
    );
  }

  // Show preview if requested
  if (showPreview) {
    return (
      <BookletView
        bookletData={bookletData}
        obituaryId={obituaryId || 'temp'}
        publicSlug={bookletData.publicSlug}
        type={bookletData.type}
        onBack={() => setShowPreview(false)}
        onChange={setBookletData}
      />
    );
  }

  return (
    <BookletTipsProvider>
      <TipsBridge />
      <ObituaryEditorShell
        type="booklet"
        isSaving={isSaving}
        saveStatus={saveStatus}
        onSave={() => saveBooklet()}
        onPreview={() => setShowPreview(true)}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onHelp={() => setShowHelpPanel(prev => !prev)}
        headerActions={
          <button
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center gap-1 px-2 py-1 text-stone-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all text-xs font-medium"
            title="Browse templates"
          >
            <Layout className="w-3 h-3" />
            <span className="hidden sm:inline">Templates</span>
          </button>
        }
        toolbar={
          <BookletFloatingToolbar
            data={bookletData}
            onChange={setBookletData}
            selectedElementId={selectedElementId}
            currentPageIndex={currentPageIndex}
            onAddElement={addElement}
            onAddGraphic={handleSelectGraphic}
            onPageSizeChange={handlePageSizeChange}
            onSave={saveBooklet}
            onPreview={() => setShowPreview(true)}
            onOpenTemplates={() => setShowTemplateModal(true)}
            isSaving={isSaving}
          />
        }
      >
        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden h-full">
          {/* Page Manager Sidebar */}
          <PageManager
            data={bookletData}
            onChange={setBookletData}
            currentPageIndex={currentPageIndex}
            onPageChange={setCurrentPageIndex}
            showAddServicePageOption={false}
            lockServicePageForUser={true}
          />

          {/* Canvas Area */}
          <div className="flex-1 overflow-hidden">
            {bookletData.pages[currentPageIndex]?.type === 'order_of_service' ? (
              <OrderOfServiceEditor
                page={bookletData.pages[currentPageIndex]}
                data={bookletData}
                onChange={setBookletData}
                currentPageIndex={currentPageIndex}
              />
            ) : (
              <EditableBookletTemplate
                data={bookletData}
                onChange={setBookletData}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                currentPageIndex={currentPageIndex}
                onPageChange={setCurrentPageIndex}
              />
            )}
          </div>
        </div>

        {/* Graphics Library Modal Removed */}

        {/* Template Management Modal - Studio UI */}
        {showTemplateModal && (
          <div className="fixed inset-0 bg-[#405280]/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 transition duration-300 animate-in fade-in">
            <div className="bg-white rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.25)] max-w-6xl w-full h-[85vh] overflow-hidden flex flex-col border border-white/20 animate-in zoom-in-95 duration-300">

              {/* Split View Layout */}
              <div className="flex-1 flex overflow-hidden">

                {/* Left Navigation Sidebar */}
                <div className="w-64 bg-slate-50 border-r border-slate-100 flex flex-col p-6">
                  <div className="mb-10">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center shadow-lg mb-4">
                      <Layout className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-xl font-black text-[#425586] tracking-tight leading-tight">Studio<br />Library</h2>
                  </div>

                  <nav className="space-y-2 flex-1">
                    <button
                      onClick={() => setTemplateTab('admin')}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition ${templateTab === 'admin'
                        ? 'bg-white text-[#4A90E2] shadow-sm ring-1 ring-slate-200'
                        : 'text-slate-500 hover:bg-slate-100'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <Sparkles className={`w-4 h-4 ${templateTab === 'admin' ? 'text-[#4A90E2]' : 'text-slate-400'}`} />
                        Professional
                      </div>
                      <span className="text-[10px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full">{adminTemplates.length}</span>
                    </button>

                    <button
                      onClick={() => setTemplateTab('local')}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition ${templateTab === 'local'
                        ? 'bg-white text-[#425586] shadow-sm ring-1 ring-slate-200'
                        : 'text-slate-500 hover:bg-slate-100'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className={`w-4 h-4 ${templateTab === 'local' ? 'text-[#425586]' : 'text-slate-400'}`} />
                        My Library
                      </div>
                      <span className="text-[10px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full">{templates.length}</span>
                    </button>
                  </nav>

                  <div className="pt-6 border-t border-slate-200">
                    <button
                      onClick={() => setShowTemplateModal(false)}
                      className="w-full px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition font-bold text-xs"
                    >
                      Close Studio
                    </button>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col bg-white overflow-hidden">
                  {/* Header with Search & Global Save */}
                  <div className="px-10 py-6 flex items-center justify-between border-b border-slate-50">
                    <div>
                      <h3 className="text-2xl font-bold text-[#425586]">
                        {templateTab === 'admin' ? 'Featured Layouts' : 'Your Saved Creations'}
                      </h3>
                      <p className="text-sm text-slate-400">Select a design to start or continue editing</p>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Search Bar Placeholder */}
                      <div className="hidden md:flex items-center bg-slate-100 rounded-xl px-4 py-2 w-64 border border-transparent focus-within:border-blue-200 focus-within:bg-white transition">
                        <svg className="w-4 h-4 text-slate-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" placeholder="Search templates..." className="bg-transparent border-none text-sm focus:ring-0 w-full placeholder:text-slate-400" />
                      </div>

                      <button
                        onClick={() => {
                          const templateName = prompt('Name your current design:');
                          if (templateName) {
                            const newTemplate = {
                              id: `template-${Date.now()}`,
                              name: templateName,
                              data: JSON.parse(JSON.stringify(bookletData)),
                              createdAt: new Date().toISOString(),
                              thumbnail: null,
                            };
                            const updated = [...templates, newTemplate];
                            setTemplates(updated);
                            localStorage.setItem('bookletTemplates', JSON.stringify(updated));
                            setTemplateTab('local');
                            toast.success('Design saved to library');
                          }
                        }}
                        className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-xl hover:shadow-lg hover:scale-[1.02] active:scale-95 transition text-sm font-bold"
                      >
                        <Plus className="w-4 h-4" />
                        Save Current
                      </button>
                    </div>
                  </div>

                  {/* Templates Grid Container */}
                  <div className="flex-1 overflow-y-auto px-10 py-8 custom-scrollbar">
                    {templateTab === 'admin' ? (
                      adminTemplates.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                          <Layout className="w-16 h-16 text-slate-100 mb-4" />
                          <h4 className="text-xl font-bold text-slate-300">No professional layouts available</h4>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                          {adminTemplates.map((template) => (
                            <div key={template.id || template._id} className="group flex flex-col">
                              <div className="relative aspect-[3/4] bg-slate-50 rounded-2xl border-2 border-slate-100 overflow-hidden group-hover:border-[#4A90E2] group-hover:shadow-[0_20px_40px_rgba(66,144,226,0.15)] transition duration-500 cursor-pointer">
                                {template.previewImage ? (
                                  <img src={template.previewImage} alt={template.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                ) : (
                                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                    <BookOpen className="w-10 h-10 text-[#4A90E2]/20 mb-3" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">Master Template</span>
                                  </div>
                                )}

                                {/* Hover Actions Overlay */}
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                                  <button
                                    onClick={() => applyTemplate(template)}
                                    className="w-full py-3 bg-white text-[#425586] rounded-xl font-bold text-sm shadow-xl hover:bg-[#4A90E2] hover:text-white transition transform translate-y-4 group-hover:translate-y-0 duration-300"
                                  >
                                    Use Layout
                                  </button>
                                </div>
                              </div>
                              <h4 className="mt-4 font-bold text-[#425586] truncate px-1">{template.name}</h4>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1 mt-1">Professional</p>
                            </div>
                          ))}
                        </div>
                      )
                    ) : (
                      templates.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                            <Save className="w-8 h-8 text-slate-200" />
                          </div>
                          <h4 className="text-xl font-bold text-slate-700 mb-2">Your library is empty</h4>
                          <p className="text-sm text-slate-400 max-w-xs">Save your current progress to reuse it later as a custom template.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                          {templates.map((template) => (
                            <div key={template.id} className="group flex flex-col">
                              <div className="relative aspect-[3/4] bg-slate-50 rounded-2xl border-2 border-slate-100 overflow-hidden group-hover:border-[#425586] group-hover:shadow-[0_20px_40px_rgba(66,85,134,0.15)] transition duration-500 cursor-pointer">
                                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                  <BookOpen className="w-10 h-10 text-[#425586]/20 mb-3" />
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">Your Work</span>
                                </div>

                                {/* Hover Actions Overlay */}
                                <div className="absolute inset-0 bg-[#425586]/80 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 p-6">
                                  <button
                                    onClick={() => applyTemplate(template, true)}
                                    className="w-full py-3 bg-white text-[#425586] rounded-xl font-bold text-sm shadow-xl hover:bg-[#4A90E2] hover:text-white transition"
                                  >
                                    Open Design
                                  </button>
                                  {template.id !== 'builtin-default' ? (
                                    <button
                                      onClick={() => {
                                        if (confirm(`Delete "${template.name}"?`)) {
                                          const updatedTemplates = templates.filter(t => t.id !== template.id && t.id !== 'builtin-default');
                                          setTemplates([templates.find(t => t.id === 'builtin-default'), ...updatedTemplates]);
                                          localStorage.setItem('bookletTemplates', JSON.stringify(updatedTemplates));
                                          toast.success('Design removed');
                                        }
                                      }}
                                      className="flex items-center gap-2 text-white/70 hover:text-white text-xs font-bold transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      Delete Design
                                    </button>
                                  ) : (
                                    <div className="flex items-center gap-2 text-white/50 text-xs font-bold cursor-not-allowed">
                                      <Lock className="w-3.5 h-3.5" />
                                      Studio Default
                                    </div>
                                  )}
                                </div>
                              </div>
                              <h4 className="mt-4 font-bold text-[#425586] truncate px-1">{template.name}</h4>
                              <p className="text-[10px] text-[#4A90E2] font-black uppercase tracking-widest px-1 mt-1">
                                {new Date(template.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer - Minimal Branding */}
              <div className="px-10 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">
                  Design Library &copy; 2026 Studio Engine
                </p>
                <div className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Library System Active</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Welcome Guide + Tour */}
        <BookletWelcomeGuideWrapper />

        {/* Help Panel */}
        <BookletHelpPanel isOpen={showHelpPanel} onClose={() => setShowHelpPanel(false)} />
      </ObituaryEditorShell>
    </BookletTipsProvider>
  );
};

export default BookletObituaryPage;