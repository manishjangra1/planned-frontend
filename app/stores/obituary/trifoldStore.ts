'use client';

import React, { createContext, useContext, useRef } from 'react';
import { createStore, useStore, type StoreApi } from 'zustand';
import type { TrifoldData, TrifoldFormatting, TrifoldImageFrameType, GraphicPlacement } from '@/app/types/obituary.types';
import { getDefaultTrifoldData } from '@/app/types/obituary.types';
import type { TrifoldTemplateType, TrifoldTemplateCategory } from '@/app/components/obituary/templates/trifoldTemplates';
import { DEFAULT_TEMPLATE } from '@/app/components/obituary/templates/trifoldTemplates';
import type { FieldOrder } from '@/app/utils/trifoldFieldOrder';
import { getDefaultFieldOrder } from '@/app/utils/trifoldFieldOrder';
import { isCustomTemplate } from '@/app/utils/templateConverter';
import type { CustomTemplateData } from '@/app/components/admin/TemplateBuilder/types';

// ─── State Shape ─────────────────────────────────────────────────────────────

export interface TrifoldEditorState {
  // Core data
  trifoldData: TrifoldData;
  selectedTemplate: string; // TrifoldTemplateType or custom template ID
  templateCategory: TrifoldTemplateCategory;
  customTemplateData: CustomTemplateData | null;
  formatting: TrifoldFormatting;
  fieldOrder: FieldOrder;
  imageFrame: TrifoldImageFrameType;

  // UI state
  activeField: string | null;
  activeTool: string;
  previewView: 'both' | 'outside' | 'inside';
  activePanel: 'editor' | 'preview';
  isFullScreen: boolean;
  showHelpPanel: boolean;
  showDragInstruction: boolean;
  showResetConfirm: boolean;
  hasUnsavedFieldOrder: boolean;

  // Image selector state
  openGalleryDialog: boolean;
  currentImageField: string;

  // Persistence flags
  obituaryId: string | null;
  isSaving: boolean;
  isLoading: boolean;
  isTemplateSaving: boolean;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export interface TrifoldEditorActions {
  // Data setters
  setTrifoldData: (data: TrifoldData | ((prev: TrifoldData) => TrifoldData)) => void;
  setSelectedTemplate: (template: string) => void;
  setTemplateCategory: (category: TrifoldTemplateCategory) => void;
  setCustomTemplateData: (data: CustomTemplateData | null | ((prev: CustomTemplateData | null) => CustomTemplateData | null)) => void;
  setFormatting: (formatting: TrifoldFormatting | ((prev: TrifoldFormatting) => TrifoldFormatting)) => void;
  setFieldOrder: (order: FieldOrder | ((prev: FieldOrder) => FieldOrder)) => void;
  setImageFrame: (frame: TrifoldImageFrameType) => void;

  // UI setters
  setActiveField: (field: string | null) => void;
  setActiveTool: (tool: string) => void;
  setPreviewView: (view: 'both' | 'outside' | 'inside') => void;
  setActivePanel: (panel: 'editor' | 'preview') => void;
  setIsFullScreen: (fullScreen: boolean) => void;
  setShowHelpPanel: (show: boolean | ((prev: boolean) => boolean)) => void;
  setShowDragInstruction: (show: boolean) => void;
  setShowResetConfirm: (show: boolean) => void;
  setHasUnsavedFieldOrder: (has: boolean) => void;

  // Image selector
  openImageSelector: (fieldPath: string) => void;
  closeImageSelector: () => void;

  // Persistence
  setObituaryId: (id: string | null) => void;
  setIsSaving: (saving: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setIsTemplateSaving: (saving: boolean) => void;

  /**
   * Update a deeply nested field in trifoldData using a dot-path string.
   * Example: updateTrifoldField('page1.section3.name', 'John Doe')
   */
  updateTrifoldField: (path: string, value: any) => void;

  /**
   * Hydrate the store from API response data.
   */
  hydrateFromApi: (data: any) => void;

  /**
   * Build the save payload for the API.
   */
  buildSavePayload: () => any;
}

export type TrifoldEditorStore = TrifoldEditorState & TrifoldEditorActions;

// ─── Store Factory ───────────────────────────────────────────────────────────

function setNestedValue(obj: any, path: string, value: any): any {
  const keys = path.split('.');
  const result = JSON.parse(JSON.stringify(obj));
  let current = result;
  for (let i = 0; i < keys.length - 1; i++) {
    if (current[keys[i]] === undefined) {
      current[keys[i]] = {};
    }
    current = current[keys[i]];
  }
  current[keys[keys.length - 1]] = value;
  return result;
}

export function createTrifoldEditorStore(initialState?: Partial<TrifoldEditorState>) {
  const defaultTemplate = initialState?.selectedTemplate || DEFAULT_TEMPLATE;

  return createStore<TrifoldEditorStore>((set, get) => ({
    // Default state
    trifoldData: getDefaultTrifoldData(),
    selectedTemplate: defaultTemplate,
    templateCategory: 'design',
    customTemplateData: null,
    formatting: {},
    fieldOrder: isCustomTemplate(defaultTemplate)
      ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
      : getDefaultFieldOrder(defaultTemplate as TrifoldTemplateType),
    imageFrame: 'rectangle',
    activeField: null,
    activeTool: '',
    previewView: 'both',
    activePanel: 'editor',
    isFullScreen: false,
    showHelpPanel: false,
    showDragInstruction: true,
    showResetConfirm: false,
    hasUnsavedFieldOrder: false,
    openGalleryDialog: false,
    currentImageField: '',
    obituaryId: null,
    isSaving: false,
    isLoading: false,
    isTemplateSaving: false,
    // Merge any initial overrides
    ...initialState,

    // Actions
    setTrifoldData: (data) =>
      set((state) => ({
        trifoldData: typeof data === 'function' ? data(state.trifoldData) : data,
      })),

    setSelectedTemplate: (template) => set({ selectedTemplate: template }),
    setTemplateCategory: (category) => set({ templateCategory: category }),

    setCustomTemplateData: (data) =>
      set((state) => ({
        customTemplateData: typeof data === 'function' ? data(state.customTemplateData) : data,
      })),

    setFormatting: (formatting) =>
      set((state) => ({
        formatting: typeof formatting === 'function' ? formatting(state.formatting) : formatting,
      })),

    setFieldOrder: (order) =>
      set((state) => ({
        fieldOrder: typeof order === 'function' ? order(state.fieldOrder) : order,
      })),

    setImageFrame: (frame) => set({ imageFrame: frame }),
    setActiveField: (field) => set({ activeField: field }),
    setActiveTool: (tool) => set({ activeTool: tool }),
    setPreviewView: (view) => set({ previewView: view }),
    setActivePanel: (panel) => set({ activePanel: panel }),
    setIsFullScreen: (fullScreen) => set({ isFullScreen: fullScreen }),
    setShowHelpPanel: (show) =>
      set((state) => ({
        showHelpPanel: typeof show === 'function' ? show(state.showHelpPanel) : show,
      })),
    setShowDragInstruction: (show) => set({ showDragInstruction: show }),
    setShowResetConfirm: (show) => set({ showResetConfirm: show }),
    setHasUnsavedFieldOrder: (has) => set({ hasUnsavedFieldOrder: has }),

    openImageSelector: (fieldPath) =>
      set({ openGalleryDialog: true, currentImageField: fieldPath }),
    closeImageSelector: () =>
      set({ openGalleryDialog: false, currentImageField: '' }),

    setObituaryId: (id) => set({ obituaryId: id }),
    setIsSaving: (saving) => set({ isSaving: saving }),
    setIsLoading: (loading) => set({ isLoading: loading }),
    setIsTemplateSaving: (saving) => set({ isTemplateSaving: saving }),

    updateTrifoldField: (path, value) =>
      set((state) => ({
        trifoldData: setNestedValue(state.trifoldData, path, value),
      })),

    hydrateFromApi: (loadedData) => {
      const state = get();
      // Ensure critical fields exist
      if (!loadedData.page1?.section2?.pallbearers) {
        loadedData.page1 = loadedData.page1 || {};
        loadedData.page1.section2 = loadedData.page1.section2 || {};
        loadedData.page1.section2.pallbearers = [''];
      }
      if (!loadedData.page1?.section2?.acknowledgement) {
        loadedData.page1.section2.acknowledgement = '';
      }
      if (!loadedData.page1?.section2?.precededBy) {
        loadedData.page1.section2.precededBy = '';
      }
      // Remove old fields
      delete loadedData.page1?.section2?.tagline;
      // Ensure Back Cover fields
      if (!loadedData.page1?.section1) {
        loadedData.page1.section1 = {};
      }
      if (!loadedData.page1.section1.intermentTitle) {
        loadedData.page1.section1.intermentTitle = loadedData.page1.section1.intermentTitle || 'Final Resting Place';
      }
      if (!loadedData.page1.section1.intermentLocationName) {
        loadedData.page1.section1.intermentLocationName = loadedData.page1.section1.intermentVenue || '';
      }
      if (!loadedData.page1.section1.intermentAddress) {
        loadedData.page1.section1.intermentAddress = '';
      }
      if (!loadedData.page1.section1.receptionDetails) {
        loadedData.page1.section1.receptionDetails = loadedData.page1.section1.intermentDate || '';
      }
      if (!loadedData.page1.section1.finalMessage) {
        loadedData.page1.section1.finalMessage = '';
      }
      // Remove old fields
      delete loadedData.page1.section1.bgImg;
      delete loadedData.page1.section1.tagQuote;
      delete loadedData.page1.section1.intermentTribute;
      delete loadedData.page1.section1.intermentQuote;
      delete loadedData.page1.section1.intermentQuoteAuthor;
      delete loadedData.page1.section1.intermentVenue;
      delete loadedData.page1.section1.intermentDate;
      // Ensure page2 sections
      if (!loadedData.page2?.section2) {
        loadedData.page2.section2 = {};
      }
      if (!loadedData.page2.section2.heading) {
        loadedData.page2.section2.heading = 'Acknowledgments';
      }
      if (!loadedData.page2.section2.description) {
        loadedData.page2.section2.description = '';
      }
      if (!loadedData.page2.section2.bgImg) {
        loadedData.page2.section2.bgImg = '';
      }
      if (!loadedData.page2?.section3) {
        loadedData.page2.section3 = {};
      }
      if (!loadedData.page2.section3.title) {
        loadedData.page2.section3.title = 'A Life Well Lived';
      }
      if (!loadedData.page2.section3.content) {
        loadedData.page2.section3.content = '';
      }
      if (!loadedData.page2.section3.author) {
        loadedData.page2.section3.author = '';
      }

      const updates: Partial<TrifoldEditorState> = {
        trifoldData: loadedData,
      };

      // Restore formatting if saved
      if (loadedData.formatting) {
        updates.formatting = loadedData.formatting;
      }
      // Restore template
      if (loadedData.template) {
        updates.selectedTemplate = loadedData.template;
      }
      // Restore image frame
      if (loadedData.imageFrame) {
        updates.imageFrame = loadedData.imageFrame;
      }
      // Restore field order
      if (loadedData.fieldOrder) {
        updates.fieldOrder = loadedData.fieldOrder;
      }
      // Restore custom template data
      if (loadedData.customTemplateData) {
        updates.customTemplateData = loadedData.customTemplateData;
      }
      // Restore background color
      if (loadedData.backgroundColor) {
        updates.trifoldData = { ...loadedData, backgroundColor: loadedData.backgroundColor };
      }

      set(updates);
    },

    buildSavePayload: () => {
      const state = get();
      return {
        ...state.trifoldData,
        template: state.selectedTemplate,
        backgroundColor: state.trifoldData.backgroundColor,
        formatting: state.formatting,
        fieldOrder: state.fieldOrder || (isCustomTemplate(state.selectedTemplate)
          ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
          : getDefaultFieldOrder(state.selectedTemplate as TrifoldTemplateType)),
        imageFrame: state.imageFrame,
        customTemplateData: isCustomTemplate(state.selectedTemplate) ? state.customTemplateData : undefined,
      };
    },
  }));
}

// ─── React Context ───────────────────────────────────────────────────────────

const TrifoldEditorContext = createContext<StoreApi<TrifoldEditorStore> | null>(null);

/**
 * Provider that creates a component-scoped Zustand store instance.
 * Wrap each editor page with this to ensure independent state.
 */
export function TrifoldEditorProvider({
  children,
  initialState,
}: {
  children: React.ReactNode;
  initialState?: Partial<TrifoldEditorState>;
}) {
  const storeRef = useRef<StoreApi<TrifoldEditorStore> | null>(null);
  if (!storeRef.current) {
    storeRef.current = createTrifoldEditorStore(initialState);
  }

  return React.createElement(
    TrifoldEditorContext.Provider,
    { value: storeRef.current },
    children
  );
}

/**
 * Hook to access trifold editor store with selector.
 *
 * Usage:
 *   const trifoldData = useTrifoldEditor(s => s.trifoldData);
 *   const setActiveField = useTrifoldEditor(s => s.setActiveField);
 */
export function useTrifoldEditor<T>(selector: (state: TrifoldEditorStore) => T): T {
  const store = useContext(TrifoldEditorContext);
  if (!store) {
    throw new Error('useTrifoldEditor must be used within TrifoldEditorProvider');
  }
  return useStore(store, selector);
}
