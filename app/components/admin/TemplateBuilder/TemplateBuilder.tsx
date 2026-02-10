'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  Save,
  Eye,
  Type,
  Palette,
  Image as ImageIcon,
  Minus,
  Plus,
  Maximize2,
  Settings,
  Grid,
  Undo2,
  Redo2,
  Download,
  Square,
  ChevronRight,
  X,
  Circle,
  Edit3,
  Layers,
  Columns,
  Sparkles,
  Sticker,
  Upload,
  Trash2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { TemplateBuilderProvider, useTemplateBuilder } from './TemplateBuilderContext';
import { CustomTemplateData } from './types';
import CanvasPanel from './panels/CanvasPanel';
import PredefinedFieldsPanel from './panels/PredefinedFieldsPanel';
import TrifoldEditorMode from './panels/TrifoldEditorMode';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';

const ColorPicker = ({
  value,
  onChange,
  label,
  showTransparent = false
}: {
  value: string,
  onChange: (color: string) => void,
  label: string,
  showTransparent?: boolean
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const presets = [
    '#B8860B', '#1F2937', '#1E3A5F', '#FFFFFF', '#666666',
    '#EF4444', '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B'
  ];

  return (
    <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
      <label className="block text-xs font-semibold text-[#374151] mb-2">{label}</label>
      <div className="flex gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowPicker(!showPicker);
            }}
            className="w-12 h-10 rounded-lg border-2 border-[#E5E7EB] cursor-pointer flex items-center justify-center bg-white hover:border-[#4F46E5] transition-all overflow-hidden"
            title="Pick a color"
          >
            {value === 'transparent' ? (
              <div className="w-full h-full flex items-center justify-center bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAAXNSR0IArs4c6QAAACtJREFUGFdjZEADJgYmYGRkAALmBihgYgACZgYoYGEAAmYGKGBpAAJmRigAIwYFAfXG8+0AAAAASUVORK5CYII=')] bg-repeat">
                <span className="text-[10px] text-gray-500 font-bold bg-white/80 px-1 rounded">N/A</span>
              </div>
            ) : (
              <div className="w-full h-full" style={{ backgroundColor: value }} />
            )}
          </button>

          {showPicker && (
            <>
              <div
                className="fixed inset-0 z-[60]"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setShowPicker(false);
                }}
              />
              <div
                className="absolute top-full left-0 mt-2 p-4 bg-white border border-[#E5E7EB] rounded-xl shadow-2xl z-[70] min-w-[240px] animate-in fade-in zoom-in duration-200"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Presets</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowPicker(false);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2 mb-4">
                  {presets.map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange(p);
                        setShowPicker(false);
                      }}
                      className={`w-8 h-8 rounded-lg border border-gray-200 hover:scale-110 transition-all shadow-sm ${value === p ? 'ring-2 ring-[#4F46E5] ring-offset-1' : ''}`}
                      style={{ backgroundColor: p }}
                      title={p}
                    />
                  ))}
                  {showTransparent && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange('transparent');
                        setShowPicker(false);
                      }}
                      className={`w-8 h-8 rounded-lg border border-gray-200 flex flex-col items-center justify-center hover:scale-110 transition-all bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAAXNSR0IArs4c6QAAACtJREFUGFdjZEADJgYmYGRkAALmBihgYgACZgYoYGEAAmYGKGBpAAJmRigAIwYFAfXG8+0AAAAASUVORK5CYII=')] bg-repeat ${value === 'transparent' ? 'ring-2 ring-[#4F46E5] ring-offset-1' : ''}`}
                      title="Transparent"
                    >
                      <span className="text-[8px] font-bold bg-white px-0.5 rounded text-gray-400">N/A</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Custom</span>
                  <div className="flex gap-2">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-gray-200">
                      <input
                        type="color"
                        value={value === 'transparent' ? '#ffffff' : (value.startsWith('#') ? value : '#ffffff')}
                        onChange={(e) => onChange(e.target.value)}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="absolute -inset-2 w-[150%] h-[150%] cursor-pointer"
                      />
                    </div>
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                      onMouseDown={(e) => e.stopPropagation()}
                      className="flex-1 px-3 py-1 border border-[#D1D5DB] rounded-lg text-sm font-mono focus:ring-1 focus:ring-[#4F46E5]"
                      placeholder="#000000"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onMouseDown={(e) => e.stopPropagation()}
          className="flex-1 px-3 py-2 bg-gray-50 border border-[#D1D5DB] rounded-lg text-sm font-mono focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent transition-all"
        />
      </div>
    </div>
  );
};

const TemplateBuilderContent: React.FC = () => {
  const router = useRouter();
  const { state, actions } = useTemplateBuilder();
  // Get templateId from state, as it might update after save
  const templateId = state.template.id || state.template._id;
  const templateType = 'trifold';

  const [activeSection, setActiveSection] = useState<string>('general');
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [graphicsList, setGraphicsList] = useState<any[]>([]);
  const [isLoadingGraphics, setIsLoadingGraphics] = useState(false);
  const [isUploadingGraphic, setIsUploadingGraphic] = useState(false);

  const fetchGraphics = async () => {
    setIsLoadingGraphics(true);
    try {
      // Fetch ALL graphics, not filtered by template
      const response = await appServiceInstance.getAllTemplateGraphics({
        templateType
      });
      if (response?.status === 200 && response.data?.data?.graphics) {
        setGraphicsList(response.data.data.graphics.map((g: any) => ({
          id: g._id,
          name: g.name,
          path: g.url,
          category: g.category
        })));
      }
    } catch (error) {
      console.error("Error fetching graphics:", error);
      toast.error("Failed to load graphics");
    } finally {
      setIsLoadingGraphics(false);
    }
  };

  // Auto-create draft template on mount if new
  React.useEffect(() => {
    const initDraft = async () => {
      // Only if we don't have an ID yet (meaning new template)
      if (!templateId) {
        try {
          const draftData = {
            name: 'Untitled Draft',
            category: 'design',
            isTemporary: true, // Mark as draft
            panels: state.template.panels, // Use default empty panels
            colorScheme: state.template.colorScheme,
            fonts: state.template.fonts
          };

          const response = await appServiceInstance.createCustomTemplate(draftData);
          if (response?.status === 201) {
            const savedTemplate = response.data.data?.customTemplate || response.data.customTemplate;
            if (savedTemplate) {
              // Update context with the new draft template
              actions.loadTemplate(savedTemplate);
            }
          }
        } catch (error) {
          console.error('Failed to create draft template:', error);
        }
      }
    };

    initDraft();
  }, []); // Run once on mount

  React.useEffect(() => {
    if (templateId) {
      fetchGraphics();
    }
  }, [templateId, templateType]);

  const handleGraphicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (!templateId) {
      toast.error('Initializing workspace...');
      return;
    }

    setIsUploadingGraphic(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', file.name.split('.')[0]);
    formData.append('templateId', templateId);
    formData.append('templateType', templateType);

    try {
      const response = await appServiceInstance.uploadTemplateGraphic(formData);
      if (response?.status === 201 && response.data?.data?.graphic) {
        const newGraphic = response.data.data.graphic;
        setGraphicsList(prev => [
          {
            id: newGraphic._id,
            name: newGraphic.name,
            path: newGraphic.url,
            category: newGraphic.category
          },
          ...prev
        ]);
        toast.success('Graphic uploaded successfully!');
      } else {
        toast.error(response?.data?.message || "Failed to upload graphic");
      }
    } catch (error) {
      console.error("Error uploading graphic:", error);
      toast.error("An error occurred during upload");
    } finally {
      setIsUploadingGraphic(false);
      e.target.value = '';
    }
  };

  const handleDeleteGraphic = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this graphic?")) return;

    try {
      const response = await appServiceInstance.deleteTemplateGraphic(id);
      if (response?.status === 200) {
        setGraphicsList(prev => prev.filter(g => g.id !== id));
        toast.success("Graphic deleted successfully");
      } else {
        toast.error(response?.data?.message || "Failed to delete graphic");
      }
    } catch (error) {
      console.error("Error deleting graphic:", error);
      toast.error("An error occurred during deletion");
    }
  };

  // Disable body scroll when in full screen
  React.useEffect(() => {
    if (isFullScreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isFullScreen]);

  // Auto-switch to Design tab when an element is selected
  React.useEffect(() => {
    if (state.selectedElement) {
      setActiveSection('design');
    }
  }, [state.selectedElement]);

  const handleSave = async () => {
    if (!state.template.name.trim()) {
      toast.error('Please enter a template name');
      return;
    }

    try {
      await actions.saveTemplate();
      toast.success('Template saved/published successfully!');

      // Force refresh of template list or redirect if needed?
      // Currently, just staying on page is fine as ID persists.
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to save template.';
      toast.error(errorMessage);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(state.template, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `${state.template.name || 'template'}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    toast.success('Template exported successfully!');
  };

  const handleAddElement = (
    type: 'text' | 'image' | 'shape' | 'divider',
    customLabel?: string,
    customStyles?: any,
    customContent?: string
  ) => {
    const newElement = {
      id: `element-${Date.now()}`,
      type,
      label: customLabel || `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      position: {
        x: 50,
        y: 50,
        width: type === 'text' ? 200 : type === 'image' ? 150 : 100,
        height: type === 'text' ? 40 : type === 'image' ? 150 : (type === 'shape' ? 100 : 2),
      },
      styles: {
        fontSize: type === 'text' ? '16px' : undefined,
        fontFamily: type === 'text' ? state.template.fonts.body : undefined,
        color: type === 'text' ? state.template.colorScheme.text : undefined,
        backgroundColor: type === 'shape' ? state.template.colorScheme.accent : undefined,
        textAlign: type === 'text' ? 'left' as const : undefined,
        borderRadius: type === 'shape' ? '0px' : undefined,
        ...customStyles,
      },
      content: customContent || (type === 'text' ? 'Enter text here' : undefined),
    };

    actions.addElement(state.activePanel, newElement);
    actions.selectElement(newElement.id);
    setActiveSection('design');
    toast.success(`${newElement.label} added!`);
  };

  const handleAddPredefinedElement = (template: any) => {
    const newId = `el-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const newElement = {
      ...template,
      id: newId,
    };
    actions.addElement(state.activePanel, newElement);
    actions.selectElement(newId);
    setActiveSection('design');
    toast.success(`${newElement.label} added!`);
  };

  // Predefined element templates
  const predefinedElements = [
    {
      label: 'Full Name',
      type: 'text' as const,
      position: { x: 50, y: 50, width: 280, height: 50 },
      styles: {
        fontSize: '32px',
        fontFamily: state.template.fonts.heading,
        fontWeight: 'bold',
        color: state.template.colorScheme.primary,
        textAlign: 'center' as const,
      },
      content: '[Full Name]',
      contentPath: 'page1.section3.name',
    },
    {
      label: 'Date of Birth',
      type: 'text' as const,
      position: { x: 50, y: 120, width: 200, height: 30 },
      styles: {
        fontSize: '16px',
        fontFamily: state.template.fonts.body,
        color: state.template.colorScheme.text,
        textAlign: 'left' as const,
      },
      content: 'Born: [Date of Birth]',
      contentPath: 'page1.section3.DOB',
    },
    {
      label: 'Date of Passing',
      type: 'text' as const,
      position: { x: 50, y: 160, width: 200, height: 30 },
      styles: {
        fontSize: '16px',
        fontFamily: state.template.fonts.body,
        color: state.template.colorScheme.text,
        textAlign: 'left' as const,
      },
      content: 'Passed: [Date of Passing]',
      contentPath: 'page1.section3.DOD',
    },
    {
      label: 'Photo Placeholder',
      type: 'image' as const,
      position: { x: 50, y: 50, width: 200, height: 250 },
      styles: {
        borderRadius: '8px',
      },
      contentPath: 'page1.section3.bgImg',
    },
    {
      label: 'Service Details',
      type: 'text' as const,
      position: { x: 50, y: 200, width: 280, height: 100 },
      styles: {
        fontSize: '14px',
        fontFamily: state.template.fonts.body,
        color: state.template.colorScheme.text,
        textAlign: 'left' as const,
      },
      content: 'Service Date: [Date]\nTime: [Time]\nLocation: [Location]',
      contentPath: 'page1.section2.service',
    },
    {
      label: 'Obituary Text',
      type: 'text' as const,
      position: { x: 50, y: 50, width: 280, height: 600 },
      styles: {
        fontSize: '14px',
        fontFamily: state.template.fonts.body,
        color: state.template.colorScheme.text,
        textAlign: 'justify' as const,
        padding: '10px',
      },
      content: '[Enter obituary text here...]',
      contentPath: 'page2.section1.description',
    },
    {
      label: 'Section Heading',
      type: 'text' as const,
      position: { x: 50, y: 50, width: 280, height: 40 },
      styles: {
        fontSize: '24px',
        fontFamily: state.template.fonts.heading,
        fontWeight: 'bold',
        color: state.template.colorScheme.primary,
        textAlign: 'center' as const,
      },
      content: '[Section Title]',
    },
    {
      label: 'Decorative Line',
      type: 'divider' as const,
      position: { x: 50, y: 100, width: 280, height: 2 },
      styles: {
        backgroundColor: state.template.colorScheme.accent,
      },
    },
    {
      label: 'Background Box',
      type: 'shape' as const,
      position: { x: 30, y: 30, width: 306, height: 150 },
      styles: {
        backgroundColor: state.template.colorScheme.background,
        borderRadius: '12px',
        border: `2px solid ${state.template.colorScheme.accent}`,
      },
    },
  ];

  const currentPanel = state.template.panels[state.activePanel];

  // Find selected element across all panels (in case it was moved)
  let selectedElement = null;
  let selectedElementPanel: keyof CustomTemplateData['panels'] | null = null;
  if (state.selectedElement) {
    for (const [panelKey, panel] of Object.entries(state.template.panels)) {
      const found = panel.elements.find(el => el.id === state.selectedElement);
      if (found) {
        selectedElement = found;
        selectedElementPanel = panelKey as keyof CustomTemplateData['panels'];
        break;
      }
    }
  }

  const menuItems = [
    { id: 'general', label: 'General Settings', icon: Settings },
    { id: 'colors', label: 'Color Scheme', icon: Palette },
    { id: 'fonts', label: 'Typography', icon: Type },
    { id: 'sectionBackgrounds', label: 'Section Backgrounds', icon: Columns },
    { id: 'predefinedFields', label: 'Predefined Fields', icon: Layers },
    { id: 'elements', label: 'Add Elements', icon: Plus },
    { id: 'graphics', label: 'Graphics', icon: Sparkles },
    { id: 'design', label: 'Design Element', icon: Edit3 },
  ];

  return (
    <div className={`flex flex-col bg-[#F8FAFC] transition-all duration-300 ${isFullScreen ? 'fixed inset-0 z-[100] h-screen w-screen' : 'h-[calc(100vh-80px)] w-full overflow-hidden'}`}>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E7EB;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #D1D5DB;
        }
      `}</style>
      {/* Top Bar */}
      <div className="bg-white border-b border-[#E2E8F0] px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-sm z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-[#F8FAFC] rounded-lg text-[#64748B] transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg md:text-xl font-bold text-[#1E293B] truncate">
              {state.template.name || 'New Trifold Template'}
            </h1>
            <p className="text-[10px] md:text-xs text-[#64748B] mt-0.5">
              {state.template.category === 'design' ? 'Design' : 'Graphics'} •
              {state.template.isActive ? ' Active' : ' Draft'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1">
            <button
              onClick={actions.undo}
              disabled={state.historyIndex === 0}
              className="p-2 hover:bg-[#F8FAFC] rounded-lg text-[#64748B] transition-all disabled:opacity-30"
              title="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={actions.redo}
              disabled={state.historyIndex === state.history.length - 1}
              className="p-2 hover:bg-[#F8FAFC] rounded-lg text-[#64748B] transition-all disabled:opacity-30"
              title="Redo"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
          <div className="hidden md:block w-px h-6 bg-[#E2E8F0] mx-1" />
          <button
            onClick={handleExport}
            className="px-3 md:px-4 py-2 text-[#64748B] hover:bg-[#F8FAFC] rounded-lg transition-all text-xs md:text-sm font-medium flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={() => actions.setEditorMode(state.editorMode === 'builder' ? 'editor' : 'builder')}
            className={`px-3 md:px-4 py-2 rounded-lg transition-all text-xs md:text-sm font-medium flex items-center gap-2 ${state.editorMode === 'editor'
              ? 'bg-[#4F46E5] text-white'
              : 'text-[#64748B] hover:bg-[#F8FAFC]'
              }`}
            title={state.editorMode === 'builder' ? 'Switch to Editor Mode' : 'Switch to Builder Mode'}
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">{state.editorMode === 'builder' ? 'Editor Mode' : 'Builder Mode'}</span>
          </button>
          <button
            onClick={handleSave}
            className="px-4 md:px-6 py-2 bg-[#4F46E5] text-white font-semibold rounded-lg hover:bg-[#4338CA] transition-all text-xs md:text-sm whitespace-nowrap shadow-md hover:shadow-lg"
          >
            Save Template
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar */}
        {true && (
          <div className="w-80 bg-white border-r border-[#E2E8F0] flex flex-col h-full overflow-hidden transition-all duration-300">
            {/* Menu Items */}
            <div className="p-3 border-b border-[#E2E8F0] overflow-y-auto max-h-[300px] custom-scrollbar">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg mb-1 transition-all ${activeSection === item.id
                      ? 'bg-[#4F46E5] text-white'
                      : 'text-[#64748B] hover:bg-[#F8FAFC]'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                );
              })}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 custom-scrollbar pb-32">
              {activeSection === 'general' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] mb-2">Template Name</label>
                    <input
                      type="text"
                      value={state.template.name}
                      onChange={(e) => actions.setTemplateName(e.target.value)}
                      placeholder="Enter template name"
                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] mb-2">Category</label>
                    <select
                      value={state.template.category}
                      onChange={(e) => actions.setTemplateCategory(e.target.value as any)}
                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                    >
                      <option value="design">Design Template</option>
                      <option value="graphics">Graphics Template</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] mb-2">Description</label>
                    <textarea
                      value={state.template.description}
                      onChange={(e) => actions.setTemplateDescription(e.target.value)}
                      rows={4}
                      placeholder="Describe your template..."
                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent resize-none"
                    />
                  </div>
                </div>
              )}

              {activeSection === 'colors' && (
                <div className="space-y-4">
                  {[
                    { key: 'primary', label: 'Primary Color' },
                    { key: 'secondary', label: 'Secondary Color' },
                    { key: 'accent', label: 'Accent Color' },
                    { key: 'background', label: 'Background Color' },
                    { key: 'text', label: 'Text Color' },
                  ].map(({ key, label }) => (
                    <ColorPicker
                      key={key}
                      label={label}
                      value={state.template.colorScheme[key as keyof typeof state.template.colorScheme]}
                      onChange={(color) => actions.setColorScheme({ [key]: color })}
                    />
                  ))}
                </div>
              )}

              {activeSection === 'fonts' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] mb-2">Heading Font</label>
                    <select
                      value={state.template.fonts.heading}
                      onChange={(e) => actions.setFonts({ heading: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                    >
                      <option value="'Playfair Display', serif">Playfair Display</option>
                      <option value="'Cormorant Garamond', serif">Cormorant Garamond</option>
                      <option value="'Lora', serif">Lora</option>
                      <option value="'Montserrat', sans-serif">Montserrat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] mb-2">Body Font</label>
                    <select
                      value={state.template.fonts.body}
                      onChange={(e) => actions.setFonts({ body: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                    >
                      <option value="'Lato', sans-serif">Lato</option>
                      <option value="'Inter', sans-serif">Inter</option>
                      <option value="'Open Sans', sans-serif">Open Sans</option>
                      <option value="'Lora', serif">Lora</option>
                    </select>
                  </div>
                </div>
              )}

              {activeSection === 'predefinedFields' && (
                <PredefinedFieldsPanel />
              )}

              {activeSection === 'elements' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-[#111827] mb-2 uppercase tracking-wide">Predefined Elements</h4>
                    <p className="text-xs text-[#6B7280] mb-3">Common trifold elements with labels</p>
                    <div className="grid grid-cols-2 gap-3">
                      {predefinedElements.map((template, index) => (
                        <button
                          key={index}
                          onClick={() => handleAddPredefinedElement(template)}
                          className="w-full p-2 border border-[#E5E7EB] rounded-lg hover:border-[#4F46E5] hover:bg-[#EEF2FF] transition-all flex flex-col items-center gap-2 text-center h-full"
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mb-1 ${template.type === 'text' ? 'bg-purple-100 text-purple-600' :
                            template.type === 'image' ? 'bg-blue-100 text-blue-600' :
                              template.type === 'shape' ? 'bg-orange-100 text-orange-600' :
                                'bg-gray-100 text-gray-600'
                            }`}>
                            {template.type === 'text' && <Type className="w-4 h-4" />}
                            {template.type === 'image' && <ImageIcon className="w-4 h-4" />}
                            {template.type === 'shape' && <Square className="w-4 h-4" />}
                            {template.type === 'divider' && <Minus className="w-4 h-4" />}
                          </div>
                          <div className="w-full min-w-0">
                            <div className="text-xs font-bold text-[#111827] truncate mb-0.5">{template.label}</div>
                            <div className="text-[10px] text-[#6B7280] truncate leading-tight">
                              {template.type === 'text' && (template.content === '[Full Name]' ? 'Name' : template.content === 'Born: [Date of Birth]' ? 'Date' : 'Text')}
                              {template.type === 'image' && 'Image'}
                              {template.type === 'shape' && 'Box'}
                              {template.type === 'divider' && 'Line'}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5E7EB]">
                    <h4 className="text-xs font-bold text-[#111827] mb-2 uppercase tracking-wide">Basic Elements</h4>
                    <p className="text-xs text-[#6B7280] mb-3">Start from scratch</p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => handleAddElement('text')}
                        className="w-full p-2 border border-[#E5E7EB] rounded-lg hover:border-[#4F46E5] hover:bg-[#EEF2FF] transition-all flex flex-col items-center gap-2 text-center h-full"
                      >
                        <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-1">
                          <Type className="w-4 h-4" />
                        </div>
                        <div className="w-full min-w-0">
                          <div className="text-xs font-bold text-[#111827] truncate mb-0.5">Text Field</div>
                          <div className="text-[10px] text-[#6B7280] truncate leading-tight">Editable text</div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleAddElement('image')}
                        className="w-full p-2 border border-[#E5E7EB] rounded-lg hover:border-[#4F46E5] hover:bg-[#EEF2FF] transition-all flex flex-col items-center gap-2 text-center h-full"
                      >
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-1">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                        <div className="w-full min-w-0">
                          <div className="text-xs font-bold text-[#111827] truncate mb-0.5">Image</div>
                          <div className="text-[10px] text-[#6B7280] truncate leading-tight">Photo placeholder</div>
                        </div>
                      </button>
                      {expandedCategory === 'shape' ? (
                        <div className="col-span-2 bg-gray-50 rounded-xl border border-gray-200 p-3 animate-in fade-in zoom-in-95 duration-200">
                          <div className="flex items-center justify-between mb-3 px-1">
                            <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wide flex items-center gap-2">
                              <Square className="w-3 h-3" /> Select Shape
                            </h5>
                            <button
                              onClick={() => setExpandedCategory(null)}
                              className="p-1 hover:bg-gray-200 rounded-md text-gray-500 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            {/* Square */}
                            <button
                              onClick={() => handleAddElement('shape', 'Rectangle', { borderRadius: '0px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 rounded-none group-hover:scale-110 transition-transform" />
                              <span className="text-[10px] font-medium text-gray-600">Square</span>
                            </button>
                            {/* Rounded */}
                            <button
                              onClick={() => handleAddElement('shape', 'Rounded', { borderRadius: '12px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 rounded-lg group-hover:scale-110 transition-transform" />
                              <span className="text-[10px] font-medium text-gray-600">Rounded</span>
                            </button>
                            {/* Circle */}
                            <button
                              onClick={() => handleAddElement('shape', 'Circle', { borderRadius: '50%' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 rounded-full group-hover:scale-110 transition-transform" />
                              <span className="text-[10px] font-medium text-gray-600">Circle</span>
                            </button>
                            {/* Oval */}
                            <button
                              onClick={() => handleAddElement('shape', 'Oval', { borderRadius: '50%' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-5 my-1.5 bg-orange-100 border border-orange-200 rounded-full group-hover:scale-110 transition-transform" />
                              <span className="text-[10px] font-medium text-gray-600">Oval</span>
                            </button>
                            {/* Triangle */}
                            <button
                              onClick={() => handleAddElement('shape', 'Triangle', { clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)', borderRadius: '0px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
                              <span className="text-[10px] font-medium text-gray-600">Triangle</span>
                            </button>
                            {/* Diamond */}
                            <button
                              onClick={() => handleAddElement('shape', 'Diamond', { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', borderRadius: '0px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform" style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }} />
                              <span className="text-[10px] font-medium text-gray-600">Diamond</span>
                            </button>
                            {/* Star */}
                            <button
                              onClick={() => handleAddElement('shape', 'Star', { clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)', borderRadius: '0px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform" style={{ clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' }} />
                              <span className="text-[10px] font-medium text-gray-600">Star</span>
                            </button>
                            {/* Hexagon */}
                            <button
                              onClick={() => handleAddElement('shape', 'Hexagon', { clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)', borderRadius: '0px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform" style={{ clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' }} />
                              <span className="text-[10px] font-medium text-gray-600">Hexagon</span>
                            </button>
                            {/* Pentagon */}
                            <button
                              onClick={() => handleAddElement('shape', 'Pentagon', { clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)', borderRadius: '0px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform" style={{ clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
                              <span className="text-[10px] font-medium text-gray-600">Pentagon</span>
                            </button>
                            {/* Heart */}
                            <button
                              onClick={() => handleAddElement('shape', 'Heart', {
                                WebkitMaskImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iY3VycmVudENvbG9yIj48cGF0aCBkPSJNMTIgMjEuMzVsLTEuNDUtMS4zMkM1LjQgMTUuMzYgMiAxMi4yOCAyIDguNSAyIDUuNDIgNC40MiAzIDcuNSAzYzEuNzQgMCAzLjQxLjgxIDQuNSAyLjA5QzEzLjA5IDMuODEgMTQuNzYgMyAxNi41IDMgMTkuNTggMyAyMiA1LjQyIDIyIDguNWMwIDMuNzgtMy40IDYuODYtOC41NSAxMS41NEwxMiAyMS4zNXoiLz48L3N2Zz4=')",
                                maskImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iY3VycmVudENvbG9yIj48cGF0aCBkPSJNMTIgMjEuMzVsLTEuNDUtMS4zMkM1LjQgMTUuMzYgMiAxMi4yOCAyIDguNSAyIDUuNDIgNC40MiAzIDcuNSAzYzEuNzQgMCAzLjQxLjgxIDQuNSAyLjA5QzEzLjA5IDMuODEgMTQuNzYgMyAxNi41IDMgMTkuNTggMyAyMiA1LjQyIDIyIDguNWMwIDMuNzgtMy40IDYuODYtOC41NSAxMS41NEwxMiAyMS4zNXoiLz48L3N2Zz4=')",
                                WebkitMaskSize: 'contain',
                                maskSize: 'contain',
                                WebkitMaskRepeat: 'no-repeat',
                                maskRepeat: 'no-repeat',
                                WebkitMaskPosition: 'center',
                                maskPosition: 'center',
                                borderRadius: '0px'
                              })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform"
                                style={{
                                  WebkitMaskImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iY3VycmVudENvbG9yIj48cGF0aCBkPSJNMTIgMjEuMzVsLTEuNDUtMS4zMkM1LjQgMTUuMzYgMiAxMi4yOCAyIDguNSAyIDUuNDIgNC40MiAzIDcuNSAzYzEuNzQgMCAzLjQxLjgxIDQuNSAyLjA5QzEzLjA5IDMuODEgMTQuNzYgMyAxNi41IDMgMTkuNTggMyAyMiA1LjQyIDIyIDguNWMwIDMuNzgtMy40IDYuODYtOC41NSAxMS41NEwxMiAyMS4zNXoiLz48L3N2Zz4=')",
                                  maskImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iY3VycmVudENvbG9yIj48cGF0aCBkPSJNMTIgMjEuMzVsLTEuNDUtMS4zMkM1LjQgMTUuMzYgMiAxMi4yOCAyIDguNSAyIDUuNDIgNC40MiAzIDcuNSAzYzEuNzQgMCAzLjQxLjgxIDQuNSAyLjA5QzEzLjA5IDMuODEgMTQuNzYgMyAxNi41IDMgMTkuNTggMyAyMiA1LjQyIDIyIDguNWMwIDMuNzgtMy40IDYuODYtOC41NSAxMS41NEwxMiAyMS4zNXoiLz48L3N2Zz4=')",
                                  WebkitMaskSize: 'contain',
                                  maskSize: 'contain',
                                  WebkitMaskRepeat: 'no-repeat',
                                  maskRepeat: 'no-repeat',
                                  WebkitMaskPosition: 'center',
                                  maskPosition: 'center'
                                }}
                              />
                              <span className="text-[10px] font-medium text-gray-600">Heart</span>
                            </button>
                            {/* Cross */}
                            <button
                              onClick={() => handleAddElement('shape', 'Cross', { clipPath: 'polygon(35% 0, 65% 0, 65% 35%, 100% 35%, 100% 65%, 65% 65%, 65% 100%, 35% 100%, 35% 65%, 0% 65%, 0% 35%, 35% 35%)', borderRadius: '0px' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform" style={{ clipPath: 'polygon(35% 0, 65% 0, 65% 35%, 100% 35%, 100% 65%, 65% 65%, 65% 100%, 35% 100%, 35% 65%, 0% 65%, 0% 35%, 35% 35%)' }} />
                              <span className="text-[10px] font-medium text-gray-600">Cross</span>
                            </button>
                            {/* Arch */}
                            <button
                              onClick={() => handleAddElement('shape', 'Arch', { borderRadius: '50% 50% 0 0' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border-t-2 border-l border-r border-orange-200 rounded-t-full group-hover:scale-110 transition-transform" />
                              <span className="text-[10px] font-medium text-gray-600">Arch</span>
                            </button>
                            {/* Teardrop */}
                            <button
                              onClick={() => handleAddElement('shape', 'Teardrop', { borderRadius: '0% 50% 50% 50%', transform: 'rotate(-45deg)' })}
                              className="flex flex-col items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-sm transition-all group"
                            >
                              <div className="w-8 h-8 bg-orange-100 border border-orange-200 group-hover:scale-110 transition-transform" style={{ borderRadius: '0% 50% 50% 50%', transform: 'rotate(-45deg)' }} />
                              <span className="text-[10px] font-medium text-gray-600">Teardrop</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setExpandedCategory('shape')}
                          className="w-full p-2 border border-[#E5E7EB] rounded-lg hover:border-[#4F46E5] hover:bg-[#EEF2FF] transition-all flex flex-col items-center gap-2 text-center h-full bg-white group"
                        >
                          <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-1 group-hover:bg-orange-200 transition-colors">
                            <Square className="w-4 h-4" />
                          </div>
                          <div className="w-full min-w-0">
                            <div className="text-xs font-bold text-[#111827] truncate mb-0.5">Shape</div>
                            <div className="text-[10px] text-[#6B7280] truncate leading-tight">Click to expand</div>
                          </div>
                        </button>
                      )}
                      <button
                        onClick={() => handleAddElement('divider')}
                        className="w-full p-2 border border-[#E5E7EB] rounded-lg hover:border-[#4F46E5] hover:bg-[#EEF2FF] transition-all flex flex-col items-center gap-2 text-center h-full"
                      >
                        <div className="w-8 h-8 bg-gray-100 text-gray-600 rounded-lg flex items-center justify-center mb-1">
                          <Minus className="w-4 h-4" />
                        </div>
                        <div className="w-full min-w-0">
                          <div className="text-xs font-bold text-[#111827] truncate mb-0.5">Divider</div>
                          <div className="text-[10px] text-[#6B7280] truncate leading-tight">Separator line</div>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'graphics' && (
                <div className="space-y-4">
                  <div className="pb-2 border-b border-gray-100 mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#111827]">Graphics & Symbols</h3>
                      <p className="text-xs text-[#6B7280] mt-1">PNG graphics to enhance your design</p>
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingGraphic}
                      className={`p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-all flex items-center gap-2 border border-indigo-100 ${isUploadingGraphic ? 'opacity-50 cursor-not-allowed' : ''}`}
                      title="Upload Graphic"
                    >
                      {isUploadingGraphic ? (
                        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span className="text-xs font-bold uppercase tracking-wider">{isUploadingGraphic ? 'Uploading...' : 'Upload'}</span>
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleGraphicUpload}
                    />
                  </div>

                  {isLoadingGraphics ? (
                    <div className="py-12 flex flex-col items-center justify-center text-gray-400">
                      <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
                      <p className="text-xs">Loading graphics...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 pb-20">
                      {graphicsList.length === 0 ? (
                        <div className="col-span-2 py-12 text-center text-gray-400">
                          <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-20" />
                          <p className="text-xs italic">No graphics found. Upload some to get started!</p>
                        </div>
                      ) : (
                        graphicsList.map((graphic) => (
                          <div key={graphic.id || graphic.name + graphic.path} className="relative group">
                            <button
                              onClick={() => handleAddElement('image', graphic.name, {
                                borderRadius: '0px',
                                backgroundColor: 'transparent'
                              }, graphic.path)}
                              className="w-full relative flex flex-col items-center p-3 bg-white border border-gray-200 rounded-xl hover:border-indigo-500 hover:shadow-md transition-all h-full"
                            >
                              <div className="w-20 h-20 flex items-center justify-center mb-2 overflow-hidden rounded-lg bg-gray-50 group-hover:bg-indigo-50 transition-colors">
                                <img
                                  src={graphic.path}
                                  alt={graphic.name}
                                  className="max-w-full max-h-full object-contain transform group-hover:scale-110 transition-transform duration-300"
                                />
                              </div>
                              <span className="text-[11px] font-bold text-gray-700 truncate w-full px-1">{graphic.name}</span>
                              <span className="text-[9px] text-gray-400 capitalize">{graphic.category}</span>
                            </button>

                            {/* Delete Button */}
                            {graphic.id && (
                              <button
                                onClick={(e) => handleDeleteGraphic(graphic.id, e)}
                                className="absolute top-1 right-1 p-1.5 bg-red-50 text-red-500 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all shadow-sm z-10"
                                title="Delete Graphic"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeSection === 'sectionBackgrounds' && (
                <div className="space-y-6">
                  <div className="pb-2 border-b border-gray-100">
                    <h3 className="text-sm font-bold text-[#111827]">Section Backgrounds</h3>
                    <p className="text-xs text-[#6B7280] mt-1">Set individual background colors for each section</p>
                  </div>

                  <div className="space-y-6">
                    {/* Outside View */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2 py-1 rounded w-fit">Outside View (Front)</h4>
                      <div className="space-y-4 pl-1">
                        {[
                          { id: 'backCover', label: 'Back Cover' },
                          { id: 'orderOfService', label: 'Order of Service' },
                          { id: 'frontCover', label: 'Front Cover' },
                        ].map((panel) => (
                          <div key={panel.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-indigo-200 transition-all">
                            <ColorPicker
                              label={panel.label}
                              value={state.template.panels[panel.id as keyof CustomTemplateData['panels']].styles?.backgroundColor || 'transparent'}
                              showTransparent
                              onChange={(color) => actions.updatePanelStyles(panel.id as any, { backgroundColor: color })}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Inside View */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2 py-1 rounded w-fit">Inside View (Back)</h4>
                      <div className="space-y-4 pl-1">
                        {[
                          { id: 'obituary', label: 'Obituary' },
                          { id: 'familyAcknowledgments', label: 'Acknowledgments' },
                          { id: 'poemScripture', label: 'Poem/Scripture' },
                        ].map((panel) => (
                          <div key={panel.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-indigo-200 transition-all">
                            <ColorPicker
                              label={panel.label}
                              value={state.template.panels[panel.id as keyof CustomTemplateData['panels']].styles?.backgroundColor || 'transparent'}
                              showTransparent
                              onChange={(color) => actions.updatePanelStyles(panel.id as any, { backgroundColor: color })}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'design' && (
                <div className="space-y-4">
                  {selectedElement ? (
                    <>
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                        <div>
                          <h3 className="text-sm font-bold text-[#111827]">Selected Element</h3>
                          <p className="text-xs text-[#6B7280] mt-0.5">{selectedElement.label}</p>
                          <div className="mt-3">
                            <label className="block text-[10px] font-bold text-[#374151] uppercase tracking-wider mb-1">Content Path Binding</label>
                            <input
                              type="text"
                              value={selectedElement.contentPath || ''}
                              onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                contentPath: e.target.value
                              })}
                              placeholder="e.g. page1.section3.name"
                              className="w-full px-2 py-1.5 border border-[#D1D5DB] rounded-md text-[11px] font-mono focus:ring-1 focus:ring-[#4F46E5] focus:border-transparent bg-gray-50"
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => actions.selectElement(null)}
                          className="p-1.5 hover:bg-[#F3F4F6] rounded-lg text-[#6B7280]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {(() => {
                        // Ensure styles object exists
                        const elementStyles = selectedElement.styles || {};

                        return (
                          <>
                            {selectedElement.type === 'text' && (
                              <div className="space-y-4">
                                <div>
                                  <label className="block text-xs font-semibold text-[#374151] mb-2">Text Content</label>
                                  <textarea
                                    value={selectedElement.content || ''}
                                    onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, { content: e.target.value })}
                                    rows={3}
                                    placeholder="Enter text here"
                                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm resize-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-xs font-semibold text-[#374151] mb-2">Font Size</label>
                                    <input
                                      type="text"
                                      value={elementStyles.fontSize || '16px'}
                                      onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                        styles: { ...elementStyles, fontSize: e.target.value }
                                      })}
                                      placeholder="16px"
                                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-semibold text-[#374151] mb-2">Weight</label>
                                    <select
                                      value={elementStyles.fontWeight || 'normal'}
                                      onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                        styles: { ...elementStyles, fontWeight: e.target.value }
                                      })}
                                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                                    >
                                      <option value="300">Light</option>
                                      <option value="normal">Regular</option>
                                      <option value="600">Semi Bold</option>
                                      <option value="bold">Bold</option>
                                      <option value="900">Black</option>
                                    </select>
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-xs font-semibold text-[#374151] mb-2">Font Family</label>
                                  <select
                                    value={elementStyles.fontFamily || state.template.fonts.body}
                                    onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                      styles: { ...elementStyles, fontFamily: e.target.value }
                                    })}
                                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                                  >
                                    <option value={state.template.fonts.heading}>Heading Font</option>
                                    <option value={state.template.fonts.body}>Body Font</option>
                                    <option value="'Inter', sans-serif">Inter</option>
                                    <option value="'Playfair Display', serif">Playfair Display</option>
                                    <option value="'Lato', sans-serif">Lato</option>
                                    <option value="'Roboto', sans-serif">Roboto</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-xs font-semibold text-[#374151] mb-2">Text Alignment</label>
                                  <div className="flex bg-[#F3F4F6] p-1 rounded-lg">
                                    {(['left', 'center', 'right'] as const).map((align) => (
                                      <button
                                        key={align}
                                        onClick={() => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                          styles: { ...elementStyles, textAlign: align }
                                        })}
                                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${elementStyles.textAlign === align
                                          ? 'bg-white text-[#4F46E5] shadow-sm'
                                          : 'text-[#6B7280] hover:text-[#374151]'
                                          }`}
                                      >
                                        {align.charAt(0).toUpperCase() + align.slice(1)}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <ColorPicker
                                  label="Text Color"
                                  value={elementStyles.color || '#000000'}
                                  onChange={(color) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                    styles: { ...elementStyles, color }
                                  })}
                                />
                              </div>
                            )}

                            <div className="space-y-4 pt-4 border-t border-[#E5E7EB]">
                              <h4 className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Appearance</h4>

                              <ColorPicker
                                label="Background Color"
                                value={elementStyles.backgroundColor || 'transparent'}
                                showTransparent
                                onChange={(color) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                  styles: { ...elementStyles, backgroundColor: color }
                                })}
                              />

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-semibold text-[#374151] mb-2">Border Radius</label>
                                  <input
                                    type="text"
                                    value={elementStyles.borderRadius || '0px'}
                                    onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                      styles: { ...elementStyles, borderRadius: e.target.value }
                                    })}
                                    placeholder="0px"
                                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-[#374151] mb-2">Opacity</label>
                                  <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.1"
                                    value={elementStyles.opacity ?? 1}
                                    onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                      styles: { ...elementStyles, opacity: Number(e.target.value) }
                                    })}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#4F46E5] mt-3"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#374151] mb-2">Border</label>
                                <input
                                  type="text"
                                  value={elementStyles.border || 'none'}
                                  onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                    styles: { ...elementStyles, border: e.target.value }
                                  })}
                                  placeholder="1px solid #000"
                                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5]"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#374151] mb-2">Padding</label>
                                <input
                                  type="text"
                                  value={elementStyles.padding || '0px'}
                                  onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                    styles: { ...elementStyles, padding: e.target.value }
                                  })}
                                  placeholder="8px"
                                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5]"
                                />
                              </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-[#E5E7EB]">
                              <h4 className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Layout</h4>
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-semibold text-[#374151] mb-2">Width</label>
                                  <input
                                    type="number"
                                    value={selectedElement.position.width}
                                    onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                      position: { ...selectedElement.position, width: Number(e.target.value) }
                                    })}
                                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-[#374151] mb-2">Height</label>
                                  <input
                                    type="number"
                                    value={selectedElement.position.height}
                                    onChange={(e) => selectedElementPanel && actions.updateElement(selectedElementPanel, selectedElement.id, {
                                      position: { ...selectedElement.position, height: Number(e.target.value) }
                                    })}
                                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#374151] mb-2">Position</label>
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    onClick={() => selectedElementPanel && actions.bringToFront(selectedElementPanel, selectedElement.id)}
                                    className="px-3 py-2 border border-[#E5E7EB] rounded-lg hover:bg-[#F8FAFC] text-xs font-medium text-[#374151] flex items-center justify-center gap-2"
                                    title="Bring to Front"
                                  >
                                    To Front
                                  </button>
                                  <button
                                    onClick={() => selectedElementPanel && actions.sendToBack(selectedElementPanel, selectedElement.id)}
                                    className="px-3 py-2 border border-[#E5E7EB] rounded-lg hover:bg-[#F8FAFC] text-xs font-medium text-[#374151] flex items-center justify-center gap-2"
                                    title="Send to Back"
                                  >
                                    To Back
                                  </button>
                                  <button
                                    onClick={() => selectedElementPanel && actions.bringForward(selectedElementPanel, selectedElement.id)}
                                    className="px-3 py-2 border border-[#E5E7EB] rounded-lg hover:bg-[#F8FAFC] text-xs font-medium text-[#374151] flex items-center justify-center gap-2"
                                    title="Bring Forward"
                                  >
                                    Forward
                                  </button>
                                  <button
                                    onClick={() => selectedElementPanel && actions.sendBackward(selectedElementPanel, selectedElement.id)}
                                    className="px-3 py-2 border border-[#E5E7EB] rounded-lg hover:bg-[#F8FAFC] text-xs font-medium text-[#374151] flex items-center justify-center gap-2"
                                    title="Send Backward"
                                  >
                                    Backward
                                  </button>
                                </div>
                              </div>
                            </div>

                            <div className="w-full h-px bg-[#E5E7EB] my-2" />

                            <button
                              onClick={() => {
                                if (selectedElementPanel) {
                                  actions.deleteElement(selectedElementPanel, selectedElement.id);
                                }
                              }}
                              className="w-full px-4 py-2.5 bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition-all text-sm mb-4"
                            >
                              Delete Element
                            </button>
                          </>
                        );
                      })()}
                    </>
                  ) : (
                    <div className="py-12 px-6 text-center border-2 border-dashed border-[#E5E7EB] rounded-2xl bg-gray-50/50">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Edit3 className="w-6 h-6 text-[#9CA3AF]" />
                      </div>
                      <h3 className="text-sm font-bold text-[#111827] mb-1">No element selected</h3>
                      <p className="text-xs text-[#6B7280]">Select an element on the canvas to customize its appearance and behavior.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Canvas Area */}
        {state.editorMode === 'editor' ? (
          <TrifoldEditorMode />
        ) : (
          <CanvasPanel />
        )}
      </div>

      {/* Bottom Controls - Show for both modes */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white px-4 py-2.5 rounded-xl shadow-2xl border border-[#E5E7EB] flex items-center gap-4 z-30">
        <div className="flex items-center gap-2">
          <button
            onClick={() => actions.setZoom(state.zoom - 25)}
            className="p-1.5 hover:bg-[#F3F4F6] rounded-lg text-[#6B7280]"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-[#111827] min-w-[45px] text-center">{state.zoom}%</span>
          <button
            onClick={() => actions.setZoom(state.zoom + 25)}
            className="p-1.5 hover:bg-[#F3F4F6] rounded-lg text-[#6B7280]"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="h-5 w-px bg-[#E5E7EB]" />
        <button
          onClick={actions.toggleGrid}
          className={`p-1.5 rounded-lg transition-all ${state.showGrid ? 'bg-[#4F46E5] text-white' : 'hover:bg-[#F3F4F6] text-[#6B7280]'
            }`}
          title="Toggle Grid"
        >
          <Grid className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            const nextFullscreenState = !isFullScreen;
            setIsFullScreen(nextFullscreenState);

            // Recalculate zoom to fit the new available space (with a slight delay for transition)
            setTimeout(() => {
              const container = document.querySelector('.flex-1.relative.overflow-auto');
              if (container) {
                const containerWidth = container.clientWidth;
                const availableWidth = containerWidth - 64;
                const fitZoom = Math.floor((availableWidth / 1100) * 100);
                actions.setZoom(Math.max(25, fitZoom));
              }
            }, 100);
          }}
          className={`p-1.5 rounded-lg transition-all ${isFullScreen ? 'bg-[#4F46E5] text-white shadow-lg' : 'hover:bg-[#F3F4F6] text-[#6B7280]'}`}
          title={isFullScreen ? "Exit Full Screen" : "Enter Full Screen"}
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => actions.setZoom(100)}
          className="p-1.5 hover:bg-[#F3F4F6] rounded-lg text-[#6B7280] text-xs font-bold"
          title="100% Zoom"
        >
          100%
        </button>
        <div className="h-5 w-px bg-[#E5E7EB]" />
        <div className="flex items-center gap-2 px-2">
          <div className="w-2 h-2 bg-[#10B981] rounded-full" />
          <span className="text-xs font-medium text-[#374151]">
            {state.activePanel === 'backCover' ? 'Back Cover' :
              state.activePanel === 'orderOfService' ? 'Order of Service' :
                state.activePanel === 'frontCover' ? 'Front Cover' :
                  state.activePanel === 'obituary' ? 'Obituary' :
                    state.activePanel === 'familyAcknowledgments' ? 'Acknowledgments' :
                      'Poem/Scripture'}
          </span>
        </div>
      </div>
    </div>
  );
};

interface TemplateBuilderProps {
  initialData?: CustomTemplateData;
}

const TemplateBuilder: React.FC<TemplateBuilderProps> = ({ initialData }) => {
  // Load Google Fonts based on initialData or default fonts
  React.useEffect(() => {
    const headingFont = initialData?.fonts.heading || "'Playfair Display', serif";
    const bodyFont = initialData?.fonts.body || "'Lato', sans-serif";

    // Extract font names from CSS font-family strings (e.g., "'Playfair Display', serif" -> "Playfair+Display")
    const extractFontName = (fontStr: string) => {
      const match = fontStr.match(/'([^']+)'/);
      if (match) return match[1].replace(/\s+/g, '+');
      return fontStr.split(',')[0].trim().replace(/\s+/g, '+');
    };

    const fontsToLoad = [extractFontName(headingFont), extractFontName(bodyFont)];
    const link = document.createElement('link');
    link.href = `https://fonts.googleapis.com/css2?family=${fontsToLoad.join('&family=')}&display=swap`;
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, [initialData]);

  return (
    <TemplateBuilderProvider initialData={initialData}>
      <TemplateBuilderContent />
    </TemplateBuilderProvider>
  );
};

export default TemplateBuilder;
