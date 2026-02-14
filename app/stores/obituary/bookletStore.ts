'use client';

import React, { createContext, useContext, useRef } from 'react';
import { createStore, useStore, type StoreApi } from 'zustand';
import type {
  BookletTemplateData,
  BookletElement,
  BookletPage,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';
import { PAGE_SIZES } from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';

// ─── State Shape ─────────────────────────────────────────────────────────────

export interface BookletEditorState {
  // Core data
  bookletData: BookletTemplateData;

  // Selection & navigation
  selectedElementId: string | null;
  currentPageIndex: number;

  // UI state
  showPreview: boolean;
  showTemplateModal: boolean;
  showHelpPanel: boolean;

  // Templates
  templates: any[]; // local templates from localStorage
  adminTemplates: any[];
  templateTab: 'admin' | 'local';
  currentTemplateId: string | null;

  // Save status
  saveStatus: 'saved' | 'saving' | 'unsaved';
  lastSavedTime: Date | null;

  // Persistence flags
  obituaryId: string | null;
  isSaving: boolean;
  isLoading: boolean;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export interface BookletEditorActions {
  // Data
  setBookletData: (data: BookletTemplateData | ((prev: BookletTemplateData) => BookletTemplateData)) => void;

  // Selection
  setSelectedElementId: (id: string | null) => void;
  setCurrentPageIndex: (index: number) => void;

  // UI
  setShowPreview: (show: boolean) => void;
  setShowTemplateModal: (show: boolean) => void;
  setShowHelpPanel: (show: boolean) => void;

  // Templates
  setTemplates: (templates: any[]) => void;
  setAdminTemplates: (templates: any[]) => void;
  setTemplateTab: (tab: 'admin' | 'local') => void;
  setCurrentTemplateId: (id: string | null) => void;

  // Save status
  setSaveStatus: (status: 'saved' | 'saving' | 'unsaved') => void;
  setLastSavedTime: (time: Date | null) => void;

  // Persistence
  setObituaryId: (id: string | null) => void;
  setIsSaving: (saving: boolean) => void;
  setIsLoading: (loading: boolean) => void;

  // ─── Element CRUD ────────────────────────────────────────────────────

  /**
   * Add an element to the current page.
   */
  addElement: (element: BookletElement) => void;

  /**
   * Update a specific element by ID.
   */
  updateElement: (elementId: string, updates: Partial<BookletElement>) => void;

  /**
   * Delete an element by ID from the current page.
   */
  deleteElement: (elementId: string) => void;

  /**
   * Duplicate an element on the same page (offset position slightly).
   */
  duplicateElement: (elementId: string) => void;

  /**
   * Move an element's z-index up or down.
   */
  moveElementZIndex: (elementId: string, direction: 'up' | 'down') => void;

  // ─── Page CRUD ──────────────────────────────────────────────────────

  /**
   * Add a new content page after the current page.
   */
  addPage: () => void;

  /**
   * Delete a page by index (prevents deleting the last page).
   */
  deletePage: (pageIndex: number) => void;

  /**
   * Reorder pages (swap pageIndex with targetIndex).
   */
  reorderPages: (fromIndex: number, toIndex: number) => void;

  // ─── Compound Actions ───────────────────────────────────────────────

  /**
   * Hydrate the store from API response data.
   */
  hydrateFromApi: (record: any) => void;

  /**
   * Build the save payload for the API.
   */
  buildSavePayload: () => { type: string; content: BookletTemplateData };

  /**
   * Save current design to local templates in localStorage.
   */
  saveToLocalTemplates: () => void;
}

export type BookletEditorStore = BookletEditorState & BookletEditorActions;

// ─── Default Booklet Data ────────────────────────────────────────────────────

function getDefaultBookletData(): BookletTemplateData {
  return {
    pages: [
      {
        id: 'page-cover',
        type: 'cover',
        elements: [],
        backgroundColor: '#FFFFFF',
      },
      {
        id: 'page-content-1',
        type: 'content',
        elements: [],
        backgroundColor: '#FFFFFF',
        pageNumber: 2,
      },
      {
        id: 'page-back',
        type: 'back',
        elements: [],
        backgroundColor: '#FFFFFF',
      },
    ],
    pageSize: 'A4',
    showPageNumbers: true,
  };
}

// ─── Store Factory ───────────────────────────────────────────────────────────

export function createBookletEditorStore(initialState?: Partial<BookletEditorState>) {
  return createStore<BookletEditorStore>((set, get) => ({
    // Default state
    bookletData: getDefaultBookletData(),
    selectedElementId: null,
    currentPageIndex: 0,
    showPreview: false,
    showTemplateModal: false,
    showHelpPanel: false,
    templates: [],
    adminTemplates: [],
    templateTab: 'admin',
    currentTemplateId: null,
    saveStatus: 'saved',
    lastSavedTime: null,
    obituaryId: null,
    isSaving: false,
    isLoading: false,
    ...initialState,

    // Simple setters
    setBookletData: (data) =>
      set((state) => ({
        bookletData: typeof data === 'function' ? data(state.bookletData) : data,
      })),
    setSelectedElementId: (id) => set({ selectedElementId: id }),
    setCurrentPageIndex: (index) => set({ currentPageIndex: index }),
    setShowPreview: (show) => set({ showPreview: show }),
    setShowTemplateModal: (show) => set({ showTemplateModal: show }),
    setShowHelpPanel: (show) => set({ showHelpPanel: show }),
    setTemplates: (templates) => set({ templates }),
    setAdminTemplates: (templates) => set({ adminTemplates: templates }),
    setTemplateTab: (tab) => set({ templateTab: tab }),
    setCurrentTemplateId: (id) => set({ currentTemplateId: id }),
    setSaveStatus: (status) => set({ saveStatus: status }),
    setLastSavedTime: (time) => set({ lastSavedTime: time }),
    setObituaryId: (id) => set({ obituaryId: id }),
    setIsSaving: (saving) => set({ isSaving: saving }),
    setIsLoading: (loading) => set({ isLoading: loading }),

    // Element CRUD
    addElement: (element) => {
      set((state) => {
        const updatedPages = state.bookletData.pages.map((page, idx) => {
          if (idx === state.currentPageIndex) {
            return { ...page, elements: [...page.elements, element] };
          }
          return page;
        });
        return {
          bookletData: { ...state.bookletData, pages: updatedPages },
          selectedElementId: element.id,
        };
      });
    },

    updateElement: (elementId, updates) => {
      set((state) => {
        const updatedPages = state.bookletData.pages.map((page, idx) => {
          if (idx === state.currentPageIndex) {
            return {
              ...page,
              elements: page.elements.map((el) =>
                el.id === elementId ? { ...el, ...updates } : el
              ),
            };
          }
          return page;
        });
        return { bookletData: { ...state.bookletData, pages: updatedPages } };
      });
    },

    deleteElement: (elementId) => {
      set((state) => {
        const updatedPages = state.bookletData.pages.map((page, idx) => {
          if (idx === state.currentPageIndex) {
            return {
              ...page,
              elements: page.elements.filter((el) => el.id !== elementId),
            };
          }
          return page;
        });
        return {
          bookletData: { ...state.bookletData, pages: updatedPages },
          selectedElementId:
            state.selectedElementId === elementId ? null : state.selectedElementId,
        };
      });
    },

    duplicateElement: (elementId) => {
      set((state) => {
        const page = state.bookletData.pages[state.currentPageIndex];
        const element = page?.elements.find((el) => el.id === elementId);
        if (!element) return state;

        const maxZIndex = page.elements.reduce(
          (max, el) => Math.max(max, el.zIndex ?? 0),
          0
        );
        const duplicate: BookletElement = {
          ...JSON.parse(JSON.stringify(element)),
          id: `element-${Date.now()}-${Math.random()}`,
          position: {
            x: element.position.x + 20,
            y: element.position.y + 20,
          },
          zIndex: maxZIndex + 1,
        };

        const updatedPages = state.bookletData.pages.map((p, idx) => {
          if (idx === state.currentPageIndex) {
            return { ...p, elements: [...p.elements, duplicate] };
          }
          return p;
        });

        return {
          bookletData: { ...state.bookletData, pages: updatedPages },
          selectedElementId: duplicate.id,
        };
      });
    },

    moveElementZIndex: (elementId, direction) => {
      set((state) => {
        const page = state.bookletData.pages[state.currentPageIndex];
        const element = page?.elements.find((el) => el.id === elementId);
        if (!element) return state;

        const newZIndex =
          direction === 'up'
            ? Math.min(element.zIndex + 1, 999)
            : Math.max(element.zIndex - 1, 0);

        const updatedPages = state.bookletData.pages.map((p, idx) => {
          if (idx === state.currentPageIndex) {
            return {
              ...p,
              elements: p.elements.map((el) =>
                el.id === elementId ? { ...el, zIndex: newZIndex } : el
              ),
            };
          }
          return p;
        });

        return { bookletData: { ...state.bookletData, pages: updatedPages } };
      });
    },

    // Page CRUD
    addPage: () => {
      set((state) => {
        const newPage: BookletPage = {
          id: `page-content-${Date.now()}`,
          type: 'content',
          elements: [],
          backgroundColor: '#FFFFFF',
          pageNumber: state.bookletData.pages.length + 1,
        };
        const pages = [...state.bookletData.pages];
        // Insert after current page
        pages.splice(state.currentPageIndex + 1, 0, newPage);
        return {
          bookletData: { ...state.bookletData, pages },
          currentPageIndex: state.currentPageIndex + 1,
        };
      });
    },

    deletePage: (pageIndex) => {
      set((state) => {
        if (state.bookletData.pages.length <= 1) return state;
        const pages = state.bookletData.pages.filter((_, idx) => idx !== pageIndex);
        const newIndex = Math.min(state.currentPageIndex, pages.length - 1);
        return {
          bookletData: { ...state.bookletData, pages },
          currentPageIndex: newIndex,
          selectedElementId: null,
        };
      });
    },

    reorderPages: (fromIndex, toIndex) => {
      set((state) => {
        const pages = [...state.bookletData.pages];
        const [moved] = pages.splice(fromIndex, 1);
        pages.splice(toIndex, 0, moved);
        return {
          bookletData: { ...state.bookletData, pages },
          currentPageIndex: toIndex,
        };
      });
    },

    // Compound actions
    hydrateFromApi: (record) => {
      if (!record?.content) return;

      const updates: Partial<BookletEditorState> = {
        obituaryId: record._id,
      };

      const loadedData = record.content;
      // Attach publicSlug & type
      loadedData.publicSlug = record.publicSlug || '';
      loadedData.type = record.type || 'booklet';

      updates.bookletData = loadedData;

      if (loadedData.sourceTemplateId) {
        updates.currentTemplateId = loadedData.sourceTemplateId;
      }

      set(updates);
    },

    buildSavePayload: () => {
      const state = get();
      return {
        type: 'booklet',
        content: state.bookletData,
      };
    },

    saveToLocalTemplates: () => {
      const state = get();
      try {
        const savedTemplates = localStorage.getItem('bookletTemplates');
        const templatesList = savedTemplates ? JSON.parse(savedTemplates) : [];

        const existingIndex = templatesList.findIndex(
          (t: any) => t.name === 'My Current Design'
        );
        const templateToSave = {
          name: 'My Current Design',
          data: state.bookletData,
          timestamp: new Date().toISOString(),
        };

        if (existingIndex >= 0) {
          templatesList[existingIndex] = templateToSave;
        } else {
          templatesList.unshift(templateToSave);
        }

        localStorage.setItem('bookletTemplates', JSON.stringify(templatesList));
        set({ templates: templatesList });
      } catch (error) {
        console.error('Error saving to local templates:', error);
      }
    },
  }));
}

// ─── React Context ───────────────────────────────────────────────────────────

const BookletEditorContext = createContext<StoreApi<BookletEditorStore> | null>(null);

/**
 * Provider that creates a component-scoped Zustand store instance.
 */
export function BookletEditorProvider({
  children,
  initialState,
}: {
  children: React.ReactNode;
  initialState?: Partial<BookletEditorState>;
}) {
  const storeRef = useRef<StoreApi<BookletEditorStore> | null>(null);
  if (!storeRef.current) {
    storeRef.current = createBookletEditorStore(initialState);
  }

  return React.createElement(
    BookletEditorContext.Provider,
    { value: storeRef.current },
    children
  );
}

/**
 * Hook to access booklet editor store with selector.
 *
 * Usage:
 *   const bookletData = useBookletEditor(s => s.bookletData);
 *   const addElement = useBookletEditor(s => s.addElement);
 */
export function useBookletEditor<T>(selector: (state: BookletEditorStore) => T): T {
  const store = useContext(BookletEditorContext);
  if (!store) {
    throw new Error('useBookletEditor must be used within BookletEditorProvider');
  }
  return useStore(store, selector);
}
