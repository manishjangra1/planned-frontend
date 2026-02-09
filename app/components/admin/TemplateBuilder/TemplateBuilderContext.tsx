'use client';

import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { CustomTemplateData, TemplateBuilderState, TemplateElement } from './types';
import { TrifoldTemplateCategory } from '@/app/components/obituary/templates/trifoldTemplates';

// Initial template state
const createInitialTemplate = (): CustomTemplateData => ({
  name: '',
  description: '',
  category: 'design' as TrifoldTemplateCategory,
  colorScheme: {
    primary: '#425586',
    secondary: '#4A90E2',
    accent: '#D4AF37',
    background: '#FFFFFF',
    text: '#1F2937',
  },
  fonts: {
    heading: "'Playfair Display', serif",
    body: "'Lato', sans-serif",
  },
  panels: {
    backCover: { id: 'backCover', name: 'Back Cover', elements: [] },
    orderOfService: { id: 'orderOfService', name: 'Order of Service', elements: [] },
    frontCover: { id: 'frontCover', name: 'Front Cover', elements: [] },
    obituary: { id: 'obituary', name: 'Obituary', elements: [] },
    familyAcknowledgments: { id: 'familyAcknowledgments', name: 'Family Acknowledgments', elements: [] },
    poemScripture: { id: 'poemScripture', name: 'Poem/Scripture', elements: [] },
  },
  isActive: true,
});

const initialState: TemplateBuilderState = {
  template: createInitialTemplate(),
  activePanel: 'frontCover',
  selectedElement: null,
  zoom: 100,
  showGrid: true,
  showRulers: true,
  history: [createInitialTemplate()],
  historyIndex: 0,
  editorMode: 'builder',
  sampleContent: undefined,
};

// Action types
type TemplateAction =
  | { type: 'SET_TEMPLATE_NAME'; payload: string }
  | { type: 'SET_TEMPLATE_DESCRIPTION'; payload: string }
  | { type: 'SET_TEMPLATE_CATEGORY'; payload: TrifoldTemplateCategory }
  | { type: 'SET_COLOR_SCHEME'; payload: Partial<CustomTemplateData['colorScheme']> }
  | { type: 'SET_FONTS'; payload: Partial<CustomTemplateData['fonts']> }
  | { type: 'SET_ACTIVE_PANEL'; payload: keyof CustomTemplateData['panels'] }
  | { type: 'ADD_ELEMENT'; payload: { panelId: keyof CustomTemplateData['panels']; element: TemplateElement } }
  | { type: 'UPDATE_ELEMENT'; payload: { panelId: keyof CustomTemplateData['panels']; elementId: string; updates: Partial<TemplateElement> } }
  | { type: 'DELETE_ELEMENT'; payload: { panelId: keyof CustomTemplateData['panels']; elementId: string } }
  | { type: 'SELECT_ELEMENT'; payload: string | null }
  | { type: 'BRING_TO_FRONT'; payload: { panelId: keyof CustomTemplateData['panels']; elementId: string } }
  | { type: 'SEND_TO_BACK'; payload: { panelId: keyof CustomTemplateData['panels']; elementId: string } }
  | { type: 'BRING_FORWARD'; payload: { panelId: keyof CustomTemplateData['panels']; elementId: string } }
  | { type: 'SEND_BACKWARD'; payload: { panelId: keyof CustomTemplateData['panels']; elementId: string } }
  | { type: 'MOVE_ELEMENT'; payload: { sourcePanelId: keyof CustomTemplateData['panels']; targetPanelId: keyof CustomTemplateData['panels']; element: TemplateElement } }
  | { type: 'SET_ZOOM'; payload: number }
  | { type: 'TOGGLE_GRID' }
  | { type: 'TOGGLE_RULERS' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'LOAD_TEMPLATE'; payload: CustomTemplateData }
  | { type: 'RESET_TEMPLATE' }
  | { type: 'SET_EDITOR_MODE'; payload: 'builder' | 'editor' }
  | { type: 'SET_SAMPLE_CONTENT'; payload: any }
  | { type: 'UPDATE_PANEL_STYLES'; payload: { panelId: keyof CustomTemplateData['panels']; styles: any } };

// Reducer
const templateReducer = (state: TemplateBuilderState, action: TemplateAction): TemplateBuilderState => {
  switch (action.type) {
    case 'BRING_TO_FRONT': {
      const panel = state.template.panels[action.payload.panelId];
      const elements = [...panel.elements];
      const index = elements.findIndex((el) => el.id === action.payload.elementId);

      if (index === -1 || index === elements.length - 1) return state;

      const [element] = elements.splice(index, 1);
      elements.push(element);

      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: { ...panel, elements },
        },
      };

      return {
        ...state,
        template: newTemplate,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'SEND_TO_BACK': {
      const panel = state.template.panels[action.payload.panelId];
      const elements = [...panel.elements];
      const index = elements.findIndex((el) => el.id === action.payload.elementId);

      if (index === -1 || index === 0) return state;

      const [element] = elements.splice(index, 1);
      elements.unshift(element);

      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: { ...panel, elements },
        },
      };

      return {
        ...state,
        template: newTemplate,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'BRING_FORWARD': {
      const panel = state.template.panels[action.payload.panelId];
      const elements = [...panel.elements];
      const index = elements.findIndex((el) => el.id === action.payload.elementId);

      if (index === -1 || index === elements.length - 1) return state;

      [elements[index], elements[index + 1]] = [elements[index + 1], elements[index]];

      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: { ...panel, elements },
        },
      };

      return {
        ...state,
        template: newTemplate,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'SEND_BACKWARD': {
      const panel = state.template.panels[action.payload.panelId];
      const elements = [...panel.elements];
      const index = elements.findIndex((el) => el.id === action.payload.elementId);

      if (index === -1 || index === 0) return state;

      [elements[index], elements[index - 1]] = [elements[index - 1], elements[index]];

      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: { ...panel, elements },
        },
      };

      return {
        ...state,
        template: newTemplate,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'SET_TEMPLATE_NAME':
      return {
        ...state,
        template: { ...state.template, name: action.payload },
      };

    case 'SET_TEMPLATE_DESCRIPTION':
      return {
        ...state,
        template: { ...state.template, description: action.payload },
      };

    case 'SET_TEMPLATE_CATEGORY':
      return {
        ...state,
        template: { ...state.template, category: action.payload },
      };

    case 'SET_COLOR_SCHEME':
      return {
        ...state,
        template: {
          ...state.template,
          colorScheme: { ...state.template.colorScheme, ...action.payload },
        },
      };

    case 'SET_FONTS':
      return {
        ...state,
        template: {
          ...state.template,
          fonts: { ...state.template.fonts, ...action.payload },
        },
      };

    case 'SET_ACTIVE_PANEL':
      return {
        ...state,
        activePanel: action.payload,
        selectedElement: null,
      };

    case 'ADD_ELEMENT': {
      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: {
            ...state.template.panels[action.payload.panelId],
            elements: [...state.template.panels[action.payload.panelId].elements, action.payload.element],
          },
        },
      };
      return {
        ...state,
        template: newTemplate,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'UPDATE_ELEMENT': {
      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: {
            ...state.template.panels[action.payload.panelId],
            elements: state.template.panels[action.payload.panelId].elements.map((el) =>
              el.id === action.payload.elementId ? { ...el, ...action.payload.updates } : el
            ),
          },
        },
      };
      return {
        ...state,
        template: newTemplate,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'DELETE_ELEMENT': {
      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: {
            ...state.template.panels[action.payload.panelId],
            elements: state.template.panels[action.payload.panelId].elements.filter(
              (el) => el.id !== action.payload.elementId
            ),
          },
        },
      };
      return {
        ...state,
        template: newTemplate,
        selectedElement: state.selectedElement === action.payload.elementId ? null : state.selectedElement,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'MOVE_ELEMENT': {
      const { sourcePanelId, targetPanelId, element } = action.payload;
      
      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [sourcePanelId]: {
            ...state.template.panels[sourcePanelId],
            elements: state.template.panels[sourcePanelId].elements.filter(el => el.id !== element.id),
          },
          [targetPanelId]: {
            ...state.template.panels[targetPanelId],
            elements: [...state.template.panels[targetPanelId].elements.filter(el => el.id !== element.id), element],
          },
        },
      };

      // Preserve element selection and update active panel if element was selected
      const shouldUpdatePanel = state.selectedElement === element.id;
      
      return {
        ...state,
        template: newTemplate,
        // Keep element selected and switch to target panel if it was selected
        selectedElement: shouldUpdatePanel ? element.id : state.selectedElement,
        activePanel: shouldUpdatePanel ? targetPanelId : state.activePanel,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    case 'SELECT_ELEMENT':
      return {
        ...state,
        selectedElement: action.payload,
      };

    case 'SET_ZOOM':
      return {
        ...state,
        zoom: Math.max(25, Math.min(200, action.payload)),
      };

    case 'TOGGLE_GRID':
      return {
        ...state,
        showGrid: !state.showGrid,
      };

    case 'TOGGLE_RULERS':
      return {
        ...state,
        showRulers: !state.showRulers,
      };

    case 'UNDO':
      if (state.historyIndex > 0) {
        return {
          ...state,
          template: state.history[state.historyIndex - 1],
          historyIndex: state.historyIndex - 1,
        };
      }
      return state;

    case 'REDO':
      if (state.historyIndex < state.history.length - 1) {
        return {
          ...state,
          template: state.history[state.historyIndex + 1],
          historyIndex: state.historyIndex + 1,
        };
      }
      return state;

    case 'LOAD_TEMPLATE':
      return {
        ...state,
        template: action.payload,
        history: [action.payload],
        historyIndex: 0,
        selectedElement: null,
      };

    case 'RESET_TEMPLATE':
      return initialState;

    case 'SET_EDITOR_MODE':
      return {
        ...state,
        editorMode: action.payload,
      };

    case 'SET_SAMPLE_CONTENT':
      return {
        ...state,
        sampleContent: action.payload,
      };

    case 'UPDATE_PANEL_STYLES': {
      const newTemplate = {
        ...state.template,
        panels: {
          ...state.template.panels,
          [action.payload.panelId]: {
            ...state.template.panels[action.payload.panelId],
            styles: {
              ...state.template.panels[action.payload.panelId].styles,
              ...action.payload.styles,
            },
          },
        },
      };
      return {
        ...state,
        template: newTemplate,
        history: [...state.history.slice(0, state.historyIndex + 1), newTemplate],
        historyIndex: state.historyIndex + 1,
      };
    }

    default:
      return state;
  }
};

// Context
interface TemplateBuilderContextType {
  state: TemplateBuilderState;
  actions: {
    setTemplateName: (name: string) => void;
    setTemplateDescription: (description: string) => void;
    setTemplateCategory: (category: TrifoldTemplateCategory) => void;
    setColorScheme: (colors: Partial<CustomTemplateData['colorScheme']>) => void;
    setFonts: (fonts: Partial<CustomTemplateData['fonts']>) => void;
    setActivePanel: (panel: keyof CustomTemplateData['panels']) => void;
    addElement: (panelId: keyof CustomTemplateData['panels'], element: TemplateElement) => void;
    updateElement: (panelId: keyof CustomTemplateData['panels'], elementId: string, updates: Partial<TemplateElement>) => void;
    deleteElement: (panelId: keyof CustomTemplateData['panels'], elementId: string) => void;
    moveElement: (sourcePanelId: keyof CustomTemplateData['panels'], targetPanelId: keyof CustomTemplateData['panels'], element: TemplateElement) => void;
    selectElement: (elementId: string | null) => void;
    bringToFront: (panelId: keyof CustomTemplateData['panels'], elementId: string) => void;
    sendToBack: (panelId: keyof CustomTemplateData['panels'], elementId: string) => void;
    bringForward: (panelId: keyof CustomTemplateData['panels'], elementId: string) => void;
    sendBackward: (panelId: keyof CustomTemplateData['panels'], elementId: string) => void;
    setZoom: (zoom: number) => void;
    toggleGrid: () => void;
    toggleRulers: () => void;
    undo: () => void;
    redo: () => void;
    loadTemplate: (template: CustomTemplateData) => void;
    resetTemplate: () => void;
    saveTemplate: () => Promise<void>;
    setEditorMode: (mode: 'builder' | 'editor') => void;
    setSampleContent: (content: any) => void;
    updatePanelStyles: (panelId: keyof CustomTemplateData['panels'], styles: any) => void;
  };
}

// Create sample content for preview
const createSampleContent = () => ({
  page1: {
    section1: {
      intermentTitle: 'Final Resting Place',
      intermentLocationName: 'Memorial Gardens Cemetery',
      intermentAddress: '123 Memorial Drive\nCity, State 12345',
      receptionDetails: 'A reception will follow the service at the family home.',
      finalMessage: 'In loving memory, forever in our hearts.',
    },
    section2: {
      heading: 'Order of Service',
      date: 'Saturday, January 15, 2024',
      visitation: 'Visitation: 10:00 AM - 11:00 AM',
      service: 'Service: 11:00 AM',
      location: 'First Memorial Church\n456 Main Street\nCity, State 12345',
      eventList: [
        { label: 'Opening Prayer', description: 'Reverend John Smith' },
        { label: 'Eulogy', description: 'Family Member' },
        { label: 'Musical Tribute', description: 'Amazing Grace' },
        { label: 'Closing Remarks', description: 'Reverend John Smith' },
      ],
      pallbearers: ['John Doe', 'Jane Doe', 'Bob Smith', 'Alice Johnson'],
      survivedBy: 'Survived by loving family and friends.',
      precededBy: 'Preceded in death by parents.',
      acknowledgement: 'The family would like to thank everyone for their love and support.',
    },
    section3: {
      name: 'John Michael Smith',
      bibleVerse: 'The Lord is my shepherd; I shall not want.',
      bibleVerseReference: 'Psalm 23:1',
      bgImg: '',
      DOB: 'Born: January 1, 1950',
      DOD: 'Passed: January 10, 2024',
    },
  },
  page2: {
    section1: {
      heading: 'Obituary',
      description: 'John Michael Smith, 74, of City, State, passed away peacefully on January 10, 2024, surrounded by his loving family. John was a devoted husband, father, and grandfather who dedicated his life to serving others. He will be deeply missed by all who knew him.',
      bgImg1: '',
      bgImg2: '',
    },
    section2: {
      heading: 'Acknowledgments',
      description: 'The family wishes to express their heartfelt gratitude to all who have offered their support, prayers, and condolences during this difficult time.',
      bgImg: '',
    },
    section3: {
      title: 'A Life Well Lived',
      content: 'Do not stand at my grave and weep,\nI am not there; I do not sleep.\nI am a thousand winds that blow,\nI am the diamond glints on snow.',
      author: '— Mary Elizabeth Frye',
    },
  },
});

const TemplateBuilderContext = createContext<TemplateBuilderContextType | undefined>(undefined);

export const TemplateBuilderProvider: React.FC<{ children: React.ReactNode; initialData?: CustomTemplateData }> = ({ children, initialData }) => {
  const [state, dispatch] = useReducer(templateReducer, initialData ? {
    ...initialState,
    template: initialData,
    history: [initialData],
    sampleContent: createSampleContent(),
  } : {
    ...initialState,
    sampleContent: createSampleContent(),
  });

  const actions = {
    setTemplateName: useCallback((name: string) => {
      dispatch({ type: 'SET_TEMPLATE_NAME', payload: name });
    }, []),

    setTemplateDescription: useCallback((description: string) => {
      dispatch({ type: 'SET_TEMPLATE_DESCRIPTION', payload: description });
    }, []),

    setTemplateCategory: useCallback((category: TrifoldTemplateCategory) => {
      dispatch({ type: 'SET_TEMPLATE_CATEGORY', payload: category });
    }, []),

    setColorScheme: useCallback((colors: Partial<CustomTemplateData['colorScheme']>) => {
      dispatch({ type: 'SET_COLOR_SCHEME', payload: colors });
    }, []),

    setFonts: useCallback((fonts: Partial<CustomTemplateData['fonts']>) => {
      dispatch({ type: 'SET_FONTS', payload: fonts });
    }, []),

    setActivePanel: useCallback((panel: keyof CustomTemplateData['panels']) => {
      dispatch({ type: 'SET_ACTIVE_PANEL', payload: panel });
    }, []),

    addElement: useCallback((panelId: keyof CustomTemplateData['panels'], element: TemplateElement) => {
      dispatch({ type: 'ADD_ELEMENT', payload: { panelId, element } });
    }, []),

    updateElement: useCallback((panelId: keyof CustomTemplateData['panels'], elementId: string, updates: Partial<TemplateElement>) => {
      dispatch({ type: 'UPDATE_ELEMENT', payload: { panelId, elementId, updates } });
    }, []),

    deleteElement: useCallback((panelId: keyof CustomTemplateData['panels'], elementId: string) => {
      dispatch({ type: 'DELETE_ELEMENT', payload: { panelId, elementId } });
    }, []),

    moveElement: useCallback((sourcePanelId: keyof CustomTemplateData['panels'], targetPanelId: keyof CustomTemplateData['panels'], element: TemplateElement) => {
      dispatch({ type: 'MOVE_ELEMENT', payload: { sourcePanelId, targetPanelId, element } });
    }, []),

    selectElement: useCallback((elementId: string | null) => {
      dispatch({ type: 'SELECT_ELEMENT', payload: elementId });
    }, []),

    bringToFront: useCallback((panelId: keyof CustomTemplateData['panels'], elementId: string) => {
      dispatch({ type: 'BRING_TO_FRONT', payload: { panelId, elementId } });
    }, []),

    sendToBack: useCallback((panelId: keyof CustomTemplateData['panels'], elementId: string) => {
      dispatch({ type: 'SEND_TO_BACK', payload: { panelId, elementId } });
    }, []),

    bringForward: useCallback((panelId: keyof CustomTemplateData['panels'], elementId: string) => {
      dispatch({ type: 'BRING_FORWARD', payload: { panelId, elementId } });
    }, []),

    sendBackward: useCallback((panelId: keyof CustomTemplateData['panels'], elementId: string) => {
      dispatch({ type: 'SEND_BACKWARD', payload: { panelId, elementId } });
    }, []),

    setZoom: useCallback((zoom: number) => {
      dispatch({ type: 'SET_ZOOM', payload: zoom });
    }, []),

    toggleGrid: useCallback(() => {
      dispatch({ type: 'TOGGLE_GRID' });
    }, []),

    toggleRulers: useCallback(() => {
      dispatch({ type: 'TOGGLE_RULERS' });
    }, []),

    undo: useCallback(() => {
      dispatch({ type: 'UNDO' });
    }, []),

    redo: useCallback(() => {
      dispatch({ type: 'REDO' });
    }, []),

    loadTemplate: useCallback((template: CustomTemplateData) => {
      dispatch({ type: 'LOAD_TEMPLATE', payload: template });
    }, []),

    resetTemplate: useCallback(() => {
      dispatch({ type: 'RESET_TEMPLATE' });
    }, []),

    setEditorMode: useCallback((mode: 'builder' | 'editor') => {
      dispatch({ type: 'SET_EDITOR_MODE', payload: mode });
    }, []),

    setSampleContent: useCallback((content: any) => {
      dispatch({ type: 'SET_SAMPLE_CONTENT', payload: content });
    }, []),

    updatePanelStyles: useCallback((panelId: keyof CustomTemplateData['panels'], styles: any) => {
      dispatch({ type: 'UPDATE_PANEL_STYLES', payload: { panelId, styles } });
    }, []),

    saveTemplate: useCallback(async () => {
      try {
        const appServiceInstance = (await import('@/app/services/AppServices')).default;
        
        // Prepare template data - remove fields that shouldn't be sent to API
        const { id, _id, createdAt, updatedAt, ...templateData } = state.template;
        
        const templateToSave = {
          name: templateData.name || '',
          description: templateData.description || '',
          category: templateData.category || 'design',
          colorScheme: templateData.colorScheme || {
            primary: '#425586',
            secondary: '#4A90E2',
            accent: '#D4AF37',
            background: '#FFFFFF',
            text: '#1F2937',
          },
          fonts: templateData.fonts || {
            heading: "'Playfair Display', serif",
            body: "'Lato', sans-serif",
          },
          panels: templateData.panels || {
            backCover: { id: 'backCover', name: 'Back Cover', elements: [] },
            orderOfService: { id: 'orderOfService', name: 'Order of Service', elements: [] },
            frontCover: { id: 'frontCover', name: 'Front Cover', elements: [] },
            obituary: { id: 'obituary', name: 'Obituary', elements: [] },
            familyAcknowledgments: { id: 'familyAcknowledgments', name: 'Family Acknowledgments', elements: [] },
            poemScripture: { id: 'poemScripture', name: 'Poem/Scripture', elements: [] },
          },
          previewImage: templateData.previewImage || null,
          isActive: templateData.isActive !== undefined ? templateData.isActive : true,
        };

        let response;
        const templateId = state.template.id || state.template._id;
        if (templateId) {
          // Update existing custom template using dedicated API
          console.log('🔄 Updating custom template:', templateId);
          response = await appServiceInstance.updateCustomTemplate(templateId, templateToSave);
        } else {
          // Create new custom template using dedicated API
          console.log('➕ Creating new custom template');
          response = await appServiceInstance.createCustomTemplate(templateToSave);
        }

        // Log response for debugging
        console.log('📦 API Response:', {
          status: response?.status,
          statusText: response?.statusText,
          data: response?.data,
        });

        if (response?.status === 200 || response?.status === 201) {
          // Handle different response structures for custom templates API
          const savedTemplate = response?.data?.data?.customTemplate || response?.data?.customTemplate || response?.data?.template || response?.data;
          
          if (savedTemplate) {
            // Update state with saved template ID
            const savedId = savedTemplate._id || savedTemplate.id;
            const updatedTemplate = { 
              ...templateToSave, 
              id: savedId,
              _id: savedTemplate._id,
              createdAt: savedTemplate.createdAt || new Date().toISOString(),
              updatedAt: savedTemplate.updatedAt || new Date().toISOString(),
            };
            dispatch({ type: 'LOAD_TEMPLATE', payload: updatedTemplate });
            console.log('✅ Custom template saved successfully with ID:', savedId);
          } else {
            console.warn('⚠️ Template saved but no template data in response');
          }
        } else {
          // Better error message with response details
          const errorMessage = response?.data?.message || 
                              response?.data?.error?.message || 
                              response?.statusText || 
                              'Failed to save template';
          console.error('❌ Save failed:', {
            status: response?.status,
            message: errorMessage,
            data: response?.data,
          });
          throw new Error(errorMessage);
        }
      } catch (e: any) {
        console.error('❌ Failed to save template:', e);
        // Provide more detailed error message
        const errorMessage = e?.response?.data?.message || 
                            e?.response?.data?.error?.message || 
                            e?.message || 
                            'Failed to save template. Please check your connection and try again.';
        throw new Error(errorMessage);
      }
    }, [state.template, dispatch]),
  };

  const contextValue = useMemo(() => ({ state, actions }), [state, actions]);

  return (
    <TemplateBuilderContext.Provider value={contextValue}>
      {children}
    </TemplateBuilderContext.Provider>
  );
};

export const useTemplateBuilder = () => {
  const context = useContext(TemplateBuilderContext);
  if (!context) {
    throw new Error('useTemplateBuilder must be used within TemplateBuilderProvider');
  }
  return context;
};
