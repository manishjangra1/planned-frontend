'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import appServiceInstance from '@/app/services/AppServices';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import { Save, Eye, ArrowLeft, Layout, Plus, Trash2, FileText, Sparkles, BookOpen, X, ArrowRight, Undo2, Redo2, Maximize2, Minimize2, HelpCircle } from 'lucide-react';
import BookletWelcomeGuideWrapper from '@/app/components/obituary/BookletWelcomeGuide';
import { BookletTipsProvider, useBookletTips } from '@/app/components/obituary/BookletTips';
import BookletHelpPanel from '@/app/components/obituary/BookletHelpPanel';
import { toast } from 'sonner';
import EditableBookletTemplate, {
  BookletTemplateData,
  BookletElement,
  BookletPage,
  PAGE_SIZES,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';
import BookletFloatingToolbar from '@/app/components/obituary/templates/booklet/BookletFloatingToolbar';
import PageManager from '@/app/components/obituary/templates/booklet/PageManager';
import GraphicsLibrary from '@/app/components/obituary/templates/booklet/GraphicsLibrary';
import { migrateBookletData, isOldFormat, isTemplateFormat } from '@/app/utils/bookletMigration';

// Dynamically import BookletView to avoid SSR issues
const BookletView = dynamic(() => import('./BookletView'), {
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
  const editingUserId = searchParams.get('userId');
  const initialObituaryId = searchParams.get('id');

  const [obituaryId, setObituaryId] = useState<string | null>(initialObituaryId);
  const [showPreview, setShowPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [adminTemplates, setAdminTemplates] = useState<any[]>([]);
  const [templateTab, setTemplateTab] = useState<'admin' | 'local'>('admin');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [showHelpPanel, setShowHelpPanel] = useState(false);
  const [currentTemplateId, setCurrentTemplateId] = useState<string | null>(null); // Track applied template
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(null);

  // Tips bridge ref (to trigger tip events from outside the provider)
  const tipsRef = useRef<{ triggerEvent: (e: any) => void } | null>(null);

  // Undo/Redo history management
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isInternalStateChange = useRef(false);
  const saveTimerRef = useRef<number | undefined>(undefined);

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

  // Fetch existing booklet data
  const fetchData = async () => {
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
            if (isOldFormat(loadedData)) {
              const migratedData = migrateBookletData(loadedData);
              migratedData.publicSlug = selectedBooklet.publicSlug || '';
              migratedData.type = selectedBooklet.type || 'booklet';
              setBookletData(migratedData);
              toast.info('Your booklet has been upgraded to the new template editor!');
            } else if (isTemplateFormat(loadedData)) {
              setBookletData({
                ...loadedData,
                publicSlug: selectedBooklet.publicSlug || '',
                type: selectedBooklet.type || 'booklet',
              });
              // Restore template ID if it was saved
              if (loadedData.sourceTemplateId) {
                setCurrentTemplateId(loadedData.sourceTemplateId);
              }
            }

            setObituaryId(selectedBooklet._id);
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

  useEffect(() => {
    let cancelled = false;
    const loadAll = async () => {
      await Promise.all([fetchData(), fetchAdminTemplates()]);
    };
    loadAll();
    return () => { cancelled = true; };
  }, []);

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

  // ── URL ID Sync ──
  useEffect(() => {
    if (obituaryId && typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.get('id') !== obituaryId) {
        url.searchParams.set('id', obituaryId);
        window.history.replaceState({}, '', url.toString());
      }
    }
  }, [obituaryId]);

  // ── Undo/Redo History ──
  const updateHistoryFlags = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  const saveToHistory = useCallback((data: BookletTemplateData) => {
    if (isInternalStateChange.current) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = window.setTimeout(() => {
      const serialized = JSON.stringify(data);
      // Don't save if identical to current history entry
      if (historyRef.current[historyIndexRef.current] === serialized) return;

      // Trim any forward history
      historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
      historyRef.current.push(serialized);

      // Limit history to 50 entries
      if (historyRef.current.length > 50) {
        historyRef.current = historyRef.current.slice(-50);
      }
      historyIndexRef.current = historyRef.current.length - 1;
      updateHistoryFlags();
    }, 500);
  }, [updateHistoryFlags]);

  // Track bookletData changes for history
  useEffect(() => {
    saveToHistory(bookletData);
  }, [bookletData, saveToHistory]);

  // ── Auto-save to Database ──
  const autoSaveTimerRef = useRef<number | undefined>(undefined);
  const isInitialLoadRef = useRef(true);

  useEffect(() => {
    // Skip auto-save on initial load
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      return;
    }

    // Skip auto-save during internal state changes (undo/redo)
    if (isInternalStateChange.current) return;

    // Mark as unsaved
    setSaveStatus('unsaved');

    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    // Set new timer for auto-save (2 seconds after user stops editing)
    autoSaveTimerRef.current = window.setTimeout(() => {
      saveBooklet(true); // true = silent auto-save
    }, 2000);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [bookletData]);

  const undo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    isInternalStateChange.current = true;
    try {
      const data = JSON.parse(historyRef.current[historyIndexRef.current]);
      setBookletData(data);
      toast.success('Undo');
    } catch { }
    updateHistoryFlags();
    setTimeout(() => { isInternalStateChange.current = false; }, 100);
  }, [updateHistoryFlags]);

  const redo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    isInternalStateChange.current = true;
    try {
      const data = JSON.parse(historyRef.current[historyIndexRef.current]);
      setBookletData(data);
      toast.success('Redo');
    } catch { }
    updateHistoryFlags();
    setTimeout(() => { isInternalStateChange.current = false; }, 100);
  }, [updateHistoryFlags]);

  // ── Keyboard Shortcuts ──
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;

      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (mod && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      } else if (mod && e.key === 's') {
        e.preventDefault();
        if (!isSaving) saveBooklet();
      } else if (mod && e.key === 'p') {
        e.preventDefault();
        setShowPreview(true);
      } else if (e.key === '?' || e.key === 'F1') {
        e.preventDefault();
        setShowHelpPanel((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, isSaving]);

  // Apply a template (admin or local)
  const applyTemplate = (template: any, isLocal: boolean = false) => {
    try {
      if (isLocal) {
        const localData = JSON.parse(JSON.stringify(template.data));
        setBookletData(localData);

        // Restore the source template ID if it was originally from an admin template
        // This allows graphics to load properly
        if (localData.sourceTemplateId) {
          setCurrentTemplateId(localData.sourceTemplateId);
        } else {
          // If no source template ID, clear it (user created from scratch)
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
        setBookletData({
          ...extractedData,
          sourceTemplateId: templateId // Persist template ID in the data itself
        });
        // Track the template ID so we can fetch its graphics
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

  // Save booklet
  const saveBooklet = async (silent: boolean = false) => {
    try {
      if (!silent) {
        setIsSaving(true);
      }
      setSaveStatus('saving');

      const payload = { type: 'booklet', content: bookletData };

      let response;
      if (editingUserId) {
        if (obituaryId) {
          response = await appServiceInstance.updateObituaryByTrustee(editingUserId, obituaryId, payload);
        } else {
          response = await appServiceInstance.createObituaryByTrustee(editingUserId, payload);
        }
      } else {
        if (obituaryId) {
          response = await appServiceInstance.updateObituary(obituaryId, payload);
        } else {
          response = await appServiceInstance.createObituary(payload);
        }
      }

      if (response?.status === 200 || response?.status === 201) {
        setSaveStatus('saved');
        setLastSavedTime(new Date());

        if (!silent) {
          toast.success(obituaryId ? 'Booklet updated successfully!' : 'Booklet created successfully!');
          // Save to local templates only on manual save
          saveToLocalTemplates();
        }

        tipsRef.current?.triggerEvent('first-save');
        if (!obituaryId && response?.data?.data?.obituary?._id) {
          setObituaryId(response.data.data.obituary._id);

          // Update booklet data with publicSlug and type from response
          if (response.data.data.obituary.publicSlug) {
            setBookletData(prev => ({
              ...prev,
              publicSlug: response.data.data.obituary.publicSlug,
              type: response.data.data.obituary.type || 'booklet',
            }));
          }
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

  // Handle page size change
  const handlePageSizeChange = (size: 'A4' | 'A5') => {
    setBookletData({ ...bookletData, pageSize: size });
    toast.success(`Page size changed to ${size}`);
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
      <div className={`${isFullScreen ? 'fixed inset-0 z-[50] w-screen h-screen' : 'h-screen min-h-screen relative'} flex flex-col bg-gradient-to-b from-stone-50 to-stone-100/80 transition-all duration-300`}>
        {/* Header */}
        {!isFullScreen && (
          <div className="relative z-10 bg-gradient-to-r from-stone-50 via-white to-stone-50 border-b border-stone-200/80 px-3 sm:px-5 py-1.5">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300/0 via-amber-400/60 to-amber-300/0" />
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-sm sm:text-base font-semibold text-stone-800 tracking-tight leading-none whitespace-nowrap">Booklet Editor</h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/60 rounded-md px-1.5 py-0.5">{bookletData.pageSize}</span>
              </div>

              {/* Save Status Indicator */}
              <div className="flex items-center gap-1.5 text-[11px] font-medium">
                {saveStatus === 'saved' && lastSavedTime && (
                  <>
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                    <span className="text-green-700">Saved</span>
                    <span className="text-stone-400">·</span>
                    <span className="text-stone-500">
                      {new Date(lastSavedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </>
                )}
                {saveStatus === 'saving' && (
                  <>
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                    <span className="text-blue-700">Saving...</span>
                  </>
                )}
                {saveStatus === 'unsaved' && (
                  <>
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                    <span className="text-amber-700">Unsaved changes</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1">
                {/* Undo/Redo */}
                <button onClick={undo} disabled={!canUndo} className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${!canUndo ? 'text-stone-300 cursor-not-allowed' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'}`} title="Undo (Ctrl+Z)">
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={redo} disabled={!canRedo} className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${!canRedo ? 'text-stone-300 cursor-not-allowed' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'}`} title="Redo (Ctrl+Y)">
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-4 bg-stone-200 mx-0.5" />
                <button onClick={() => setShowTemplateModal(true)} className="flex items-center justify-center w-7 h-7 rounded-md text-purple-600 hover:bg-purple-50 transition-all" title="Templates"><Layout className="w-3.5 h-3.5" /></button>
                <button data-tour="booklet-save" onClick={() => saveBooklet(false)} disabled={isSaving} className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${isSaving ? 'text-stone-300 cursor-not-allowed' : 'bg-gradient-to-b from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 shadow-sm shadow-amber-200/50'}`} title={isSaving ? 'Saving...' : 'Save (Ctrl+S)'}>
                  {isSaving ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => setShowPreview(true)} className="flex items-center justify-center w-7 h-7 rounded-md text-green-600 hover:bg-green-50 transition-all" title="Preview & Export (Ctrl+P)"><Eye className="w-3.5 h-3.5" /></button>
                <div className="w-px h-4 bg-stone-200 mx-0.5" />
                <button onClick={() => setShowHelpPanel(true)} className="flex items-center justify-center w-7 h-7 rounded-md text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-all" title="Help (? or F1)">
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setIsFullScreen(true)} className="flex items-center justify-center w-7 h-7 rounded-md text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-all" title="Fullscreen">
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Fullscreen floating action strip */}
        {isFullScreen && (
          <div className="fixed top-3 right-3 z-[60] flex items-center gap-1 bg-white/90 backdrop-blur-md rounded-xl px-2 py-1 shadow-lg shadow-stone-200/50 border border-stone-200/80">
            <button onClick={undo} disabled={!canUndo} className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${!canUndo ? 'text-stone-300' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'}`} title="Undo"><Undo2 className="w-3.5 h-3.5" /></button>
            <button onClick={redo} disabled={!canRedo} className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${!canRedo ? 'text-stone-300' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'}`} title="Redo"><Redo2 className="w-3.5 h-3.5" /></button>
            <div className="w-px h-4 bg-stone-200 mx-0.5" />
            <button onClick={() => saveBooklet(false)} disabled={isSaving} className={`flex items-center justify-center w-7 h-7 rounded-md transition-all ${isSaving ? 'text-stone-300' : 'bg-gradient-to-b from-amber-500 to-amber-600 text-white shadow-sm shadow-amber-200/50'}`} title="Save">
              {isSaving ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            </button>
            <button onClick={() => setIsFullScreen(false)} className="flex items-center justify-center w-7 h-7 rounded-md text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-all" title="Exit Fullscreen">
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Sidebar + Canvas flex layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Sidebar Toolbar */}
          <div data-tour="booklet-toolbar" className="shrink-0 z-40 h-full">
            <BookletFloatingToolbar
              mode="sidebar"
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
              templateId={currentTemplateId || undefined}
              templateType="booklet"
            />
          </div>

          {/* Page Manager + Canvas */}
          <div className="flex-1 flex overflow-hidden">
            <div data-tour="booklet-pages">
              <PageManager
                data={bookletData}
                onChange={setBookletData}
                currentPageIndex={currentPageIndex}
                onPageChange={setCurrentPageIndex}
              />
            </div>
            <div data-tour="booklet-canvas" className="flex-1 overflow-hidden pb-20 md:pb-0">
              <EditableBookletTemplate
                data={bookletData}
                onChange={setBookletData}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                currentPageIndex={currentPageIndex}
                onPageChange={setCurrentPageIndex}
              />
            </div>
          </div>
        </div>

        {/* Graphics Library Modal Removed */}

        {/* Template Management Modal - Studio UI */}
        {showTemplateModal && (
          <div className="fixed inset-0 bg-[#405280]/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 transition-all duration-300 animate-in fade-in">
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
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${templateTab === 'admin'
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
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${templateTab === 'local'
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
                      className="w-full px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all font-bold text-xs"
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
                      <div className="hidden md:flex items-center bg-slate-100 rounded-xl px-4 py-2 w-64 border border-transparent focus-within:border-blue-200 focus-within:bg-white transition-all">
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
                        className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-xl hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all text-sm font-bold"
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
                          {adminTemplates.map((template) => {
                            const isActive = currentTemplateId && (template._id === currentTemplateId || template.id === currentTemplateId);
                            return (
                              <div key={template.id || template._id} className="group flex flex-col">
                                <div className={`relative aspect-[3/4] bg-slate-50 rounded-2xl border-2 overflow-hidden transition-all duration-500 cursor-pointer ${isActive
                                  ? 'border-green-500 shadow-[0_20px_40px_rgba(34,197,94,0.25)]'
                                  : 'border-slate-100 group-hover:border-[#4A90E2] group-hover:shadow-[0_20px_40px_rgba(66,144,226,0.15)]'
                                  }`}>
                                  {template.previewImage ? (
                                    <img src={template.previewImage} alt={template.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                  ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                      <BookOpen className="w-10 h-10 text-[#4A90E2]/20 mb-3" />
                                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">Master Template</span>
                                    </div>
                                  )}

                                  {/* Active Template Badge */}
                                  {isActive && (
                                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-green-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg">
                                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                      ACTIVE
                                    </div>
                                  )}

                                  {/* Hover Actions Overlay */}
                                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                                    <button
                                      onClick={() => applyTemplate(template)}
                                      className="w-full py-3 bg-white text-[#425586] rounded-xl font-bold text-sm shadow-xl hover:bg-[#4A90E2] hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-300"
                                    >
                                      Use Layout
                                    </button>
                                  </div>
                                </div>
                                <h4 className="mt-4 font-bold text-[#425586] truncate px-1">{template.name}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1 mt-1">
                                  {isActive ? 'Active Template' : 'Professional'}
                                </p>
                              </div>
                            );
                          })}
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
                          {templates.map((template, index) => {
                            const isActive = currentTemplateId && template.data?.sourceTemplateId === currentTemplateId;
                            return (
                              <div key={template.timestamp || `template-${index}`} className="group flex flex-col">
                                <div className={`relative aspect-[3/4] bg-slate-50 rounded-2xl border-2 overflow-hidden transition-all duration-500 cursor-pointer ${isActive
                                  ? 'border-green-500 shadow-[0_20px_40px_rgba(34,197,94,0.25)]'
                                  : 'border-slate-100 group-hover:border-[#425586] group-hover:shadow-[0_20px_40px_rgba(66,85,134,0.15)]'
                                  }`}>
                                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                    <BookOpen className="w-10 h-10 text-[#425586]/20 mb-3" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">Your Work</span>
                                  </div>

                                  {/* Active Template Badge */}
                                  {isActive && (
                                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-green-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg">
                                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                      ACTIVE
                                    </div>
                                  )}

                                  {/* Hover Actions Overlay */}
                                  <div className="absolute inset-0 bg-[#425586]/80 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 p-6">
                                    <button
                                      onClick={() => applyTemplate(template, true)}
                                      className="w-full py-3 bg-white text-[#425586] rounded-xl font-bold text-sm shadow-xl hover:bg-[#4A90E2] hover:text-white transition-all"
                                    >
                                      Open Design
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (confirm(`Delete "${template.name}"?`)) {
                                          const updatedTemplates = templates.filter(t => t.timestamp !== template.timestamp);
                                          setTemplates(updatedTemplates);
                                          localStorage.setItem('bookletTemplates', JSON.stringify(updatedTemplates));
                                          toast.success('Design removed');
                                        }
                                      }}
                                      className="flex items-center gap-2 text-white/70 hover:text-white text-xs font-bold transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      Delete Design
                                    </button>
                                  </div>
                                </div>
                                <h4 className="mt-4 font-bold text-[#425586] truncate px-1">{template.name}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1 mt-1">
                                  {isActive ? 'Active Template' : `Saved ${new Date(template.timestamp).toLocaleDateString()}`}
                                </p>
                              </div>
                            );
                          })}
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
      </div>
    </BookletTipsProvider>
  );
};

export default BookletObituaryPage;