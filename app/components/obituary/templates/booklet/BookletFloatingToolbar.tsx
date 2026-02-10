'use client';

import React, { useState, useEffect } from 'react';
import {
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  Type, Image as ImageIcon, Plus, Trash2, Copy, Layout,
  ZoomIn, ZoomOut, FileImage, Palette, Upload, X, Sparkles,
  Sticker, Save, Eye, ChevronLeft, ChevronRight, PanelLeftClose, PanelLeft
} from 'lucide-react';
import { BookletElement, BookletTemplateData, PAGE_SIZES, ImageFrameType } from './EditableBookletTemplate';
import { toast } from 'sonner';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';
import appServiceInstance from '@/app/services/AppServices';
import { GRAPHIC_ASSETS } from '../../assets/GraphicAssets';

interface BookletFloatingToolbarProps {
  data: BookletTemplateData;
  onChange: (data: BookletTemplateData) => void;
  selectedElementId: string | null;
  currentPageIndex: number;
  onAddElement: (type: BookletElement['type']) => void;
  onAddGraphic: (url: string) => void;
  onPageSizeChange: (size: 'A4' | 'A5') => void;
  onSave?: () => void;
  onPreview?: () => void;
  onOpenTemplates?: () => void;
  isSaving?: boolean;
  mode?: 'floating' | 'sidebar';
  isAdmin?: boolean;
  templateId?: string;
  templateType?: string;
}

const BOOKLET_SIDEBAR_TOOLS = [
  { id: 'elements', panel: 'elements' as const, icon: Plus, label: 'Elements' },
  { id: 'formatting', panel: 'formatting' as const, icon: Type, label: 'Format' },
  { id: 'images', panel: 'images' as const, icon: ImageIcon, label: 'Images' },
  { id: 'colors', panel: 'colors' as const, icon: Palette, label: 'Colors' },
  { id: 'graphics', panel: 'graphics' as const, icon: Sparkles, label: 'Graphics' },
  { id: 'pagesize', panel: 'pagesize' as const, icon: Layout, label: 'Page' },
];

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [breakpoint]);
  return isMobile;
}

const BookletFloatingToolbar: React.FC<BookletFloatingToolbarProps> = ({
  data,
  onChange,
  selectedElementId,
  currentPageIndex,
  onAddElement,
  onAddGraphic,
  onPageSizeChange,
  onSave,
  onPreview,
  onOpenTemplates,
  isSaving = false,
  mode = 'floating',
  isAdmin = false,
  templateId,
  templateType = 'booklet',
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [showGraphicsDropdown, setShowGraphicsDropdown] = useState(false);
  const [showFrameSelector, setShowFrameSelector] = useState(false);

  // Sidebar-specific state
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return true;
  });
  const [mobilePanel, setMobilePanel] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const toolbarRef = React.useRef<HTMLDivElement>(null);

  const currentPage = data.pages?.[currentPageIndex];
  const selectedElement = currentPage?.elements.find(el => el.id === selectedElementId);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Graphics state
  const [graphicsList, setGraphicsList] = useState<any[]>([]);
  const [isLoadingGraphics, setIsLoadingGraphics] = useState(false);
  const [isUploadingGraphic, setIsUploadingGraphic] = useState(false);

  const fetchGraphics = async () => {
    // For booklets, we want a SHARED library of graphics.
    // If we filter by templateId, graphics uploaded to Template A won't show in Template B or User Side.
    // So for booklets, we fetch ALL graphics of type 'booklet'.
    // For Trifolds (which use strict scoping), we keep using templateId.

    // Strictly fetch graphics scoped to the current template ID
    if (!templateId) return;

    setIsLoadingGraphics(true);
    try {
      const response = await appServiceInstance.getAllTemplateGraphics({
        templateId,
        templateType
      });
      if (response?.status === 200 && response.data?.data?.graphics) {
        setGraphicsList(response.data.data.graphics.map((g: any) => ({
          id: g._id,
          name: g.name,
          path: g.url, // This is the proxy URL or MinIO URL
          category: g.category
        })));
      }
    } catch (error) {
      console.error('Failed to fetch graphics:', error);
      toast.error('Failed to load graphics');
    } finally {
      setIsLoadingGraphics(false);
    }
  };

  useEffect(() => {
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
      toast.error('Please save the template first before uploading graphics');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'Decorative'); // Default category
    formData.append('templateId', templateId);
    formData.append('templateType', templateType);

    setIsUploadingGraphic(true);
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
    if (!confirm('Are you sure you want to delete this graphic?')) return;

    try {
      const response = await appServiceInstance.deleteTemplateGraphic(id);
      if (response?.status === 200) {
        setGraphicsList(prev => prev.filter(g => g.id !== id));
        toast.success('Graphic deleted successfully');
      } else {
        toast.error(response?.data?.message || "Failed to delete graphic");
      }
    } catch (error) {
      console.error("Error deleting graphic:", error);
      toast.error("Failed to delete graphic");
    }
  };

  useEffect(() => {
    fetchGraphics();
  }, []);

  // Update selected element
  const updateSelectedElement = (updates: Partial<BookletElement>) => {
    if (!selectedElement) return;

    const updatedPages = data.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: page.elements.map(el =>
            el.id === selectedElementId ? { ...el, ...updates } : el
          ),
        };
      }
      return page;
    });

    onChange({ ...data, pages: updatedPages });
  };

  // Update element style
  const updateStyle = (styleUpdates: Partial<BookletElement['style']>) => {
    if (!selectedElement) return;
    updateSelectedElement({
      style: { ...selectedElement.style, ...styleUpdates },
    });
  };

  // Toggle text formatting
  const toggleBold = () => {
    const currentWeight = selectedElement?.style.fontWeight;
    updateStyle({ fontWeight: currentWeight === 'bold' ? 'normal' : 'bold' });
  };

  const toggleItalic = () => {
    const currentStyle = selectedElement?.style.fontStyle;
    updateStyle({ fontStyle: currentStyle === 'italic' ? 'normal' : 'italic' });
  };

  const toggleUnderline = () => {
    const currentDecoration = selectedElement?.style.textDecoration;
    updateStyle({ textDecoration: currentDecoration === 'underline' ? 'none' : 'underline' });
  };

  // Set text alignment
  const setAlignment = (align: 'left' | 'center' | 'right') => {
    updateStyle({ textAlign: align });
  };

  // Change font size
  const changeFontSize = (delta: number) => {
    const currentSize = selectedElement?.style.fontSize || 16;
    const newSize = Math.max(8, Math.min(72, currentSize + delta));
    updateStyle({ fontSize: newSize });
  };

  // Change text color
  const changeTextColor = (color: string) => {
    updateStyle({ color });
    setShowColorPicker(false);
  };

  // Change background color
  const changeBackgroundColor = (color: string) => {
    updateStyle({ backgroundColor: color });
    setShowBgColorPicker(false);
  };

  // Handle image selection from gallery
  const handleImageSelect = (imageUrl: string) => {
    if (selectedElement && selectedElement.type === 'image') {
      updateSelectedElement({ content: imageUrl });
      toast.success('Image updated successfully');
    }
  };

  // Handle frame shape change
  const handleFrameChange = (frameShape: ImageFrameType) => {
    if (selectedElement && selectedElement.type === 'image') {
      updateSelectedElement({ frameShape });
      toast.success(`Frame changed to ${frameShape}`);
    }
  };

  const commonColors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
    '#008000', '#000080', '#808080', '#C0C0C0', '#800000'
  ];

  // Sidebar helper functions
  const handleToolClick = (panel: string) => {
    setActivePanel(prev => prev === panel ? null : panel);
  };

  const handleMobileToolClick = (panel: string) => {
    setMobilePanel(prev => prev === panel ? null : panel);
  };

  const handleToggleCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      try { localStorage.setItem('booklet-sidebar-collapsed', String(next)); } catch { }
      return next;
    });
  };

  // Auto-switch sidebar panel when an element is selected on canvas
  useEffect(() => {
    if (mode !== 'sidebar' || !selectedElement) return;

    const isText = selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'name' || selectedElement.type === 'date';
    const isImage = selectedElement.type === 'image';

    let targetPanel: string | null = null;
    if (isText) targetPanel = 'formatting';
    else if (isImage) targetPanel = 'images';

    if (!targetPanel) return;

    if (isMobile) {
      setMobilePanel(targetPanel);
    } else {
      // Expand sidebar if collapsed
      if (isCollapsed) {
        setIsCollapsed(false);
        try { localStorage.setItem('booklet-sidebar-collapsed', 'false'); } catch { }
      }
      setActivePanel(targetPanel);
    }
  }, [selectedElementId, mode]);

  // Sidebar panel render functions
  const renderElementsPanel = () => (
    <div className="p-4 space-y-4">
      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3">Add to Page</p>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => onAddElement('text')} className="flex flex-col items-center gap-2 p-3 rounded-xl border border-stone-200 hover:border-amber-300 hover:bg-amber-50/50 transition-all">
          <Type className="w-5 h-5 text-stone-600" />
          <span className="text-xs font-medium text-stone-600">Text</span>
        </button>
        <button onClick={() => onAddElement('heading')} className="flex flex-col items-center gap-2 p-3 rounded-xl border border-stone-200 hover:border-amber-300 hover:bg-amber-50/50 transition-all">
          <Type className="w-5 h-5 text-stone-600 font-bold" />
          <span className="text-xs font-medium text-stone-600">Heading</span>
        </button>
        <button onClick={() => onAddElement('image')} className="flex flex-col items-center gap-2 p-3 rounded-xl border border-stone-200 hover:border-amber-300 hover:bg-amber-50/50 transition-all">
          <ImageIcon className="w-5 h-5 text-stone-600" />
          <span className="text-xs font-medium text-stone-600">Image</span>
        </button>
      </div>
    </div>
  );

  const renderFormattingPanel = () => {
    const isTextSelected = selectedElement && selectedElement.style && (selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'name' || selectedElement.type === 'date');

    if (!isTextSelected) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
          <Type className="w-8 h-8 text-stone-300 mb-3" />
          <p className="text-sm text-stone-500 font-medium mb-1">No text selected</p>
          <p className="text-xs text-stone-400">Click a text or heading element on the canvas to format it.</p>
        </div>
      );
    }

    return (
      <div className="p-4 space-y-4">
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Style</p>
        <div className="flex items-center gap-1">
          <button onClick={toggleBold} className={`p-2 rounded-lg transition-colors ${selectedElement?.style?.fontWeight === 'bold' ? 'bg-amber-100 text-amber-700' : 'hover:bg-stone-100 text-stone-600'}`} title="Bold"><Bold className="w-4 h-4" /></button>
          <button onClick={toggleItalic} className={`p-2 rounded-lg transition-colors ${selectedElement?.style?.fontStyle === 'italic' ? 'bg-amber-100 text-amber-700' : 'hover:bg-stone-100 text-stone-600'}`} title="Italic"><Italic className="w-4 h-4" /></button>
          <button onClick={toggleUnderline} className={`p-2 rounded-lg transition-colors ${selectedElement?.style?.textDecoration === 'underline' ? 'bg-amber-100 text-amber-700' : 'hover:bg-stone-100 text-stone-600'}`} title="Underline"><Underline className="w-4 h-4" /></button>
        </div>

        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Alignment</p>
        <div className="flex items-center gap-1">
          <button onClick={() => setAlignment('left')} className={`p-2 rounded-lg transition-colors ${selectedElement?.style.textAlign === 'left' ? 'bg-amber-100 text-amber-700' : 'hover:bg-stone-100 text-stone-600'}`}><AlignLeft className="w-4 h-4" /></button>
          <button onClick={() => setAlignment('center')} className={`p-2 rounded-lg transition-colors ${selectedElement?.style.textAlign === 'center' ? 'bg-amber-100 text-amber-700' : 'hover:bg-stone-100 text-stone-600'}`}><AlignCenter className="w-4 h-4" /></button>
          <button onClick={() => setAlignment('right')} className={`p-2 rounded-lg transition-colors ${selectedElement?.style.textAlign === 'right' ? 'bg-amber-100 text-amber-700' : 'hover:bg-stone-100 text-stone-600'}`}><AlignRight className="w-4 h-4" /></button>
        </div>

        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Font Size</p>
        <div className="flex items-center gap-2">
          <button onClick={() => changeFontSize(-2)} className="px-3 py-1.5 rounded-lg hover:bg-stone-100 text-sm font-medium text-stone-600 border border-stone-200">A-</button>
          <span className="text-sm font-semibold text-stone-700 min-w-[48px] text-center">{selectedElement?.style.fontSize || 16}px</span>
          <button onClick={() => changeFontSize(2)} className="px-3 py-1.5 rounded-lg hover:bg-stone-100 text-sm font-medium text-stone-600 border border-stone-200">A+</button>
        </div>
      </div>
    );
  };

  const renderImagesPanel = () => {
    const isImageSelected = selectedElement && selectedElement.type === 'image';

    if (!isImageSelected) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
          <ImageIcon className="w-8 h-8 text-stone-300 mb-3" />
          <p className="text-sm text-stone-500 font-medium mb-1">No image selected</p>
          <p className="text-xs text-stone-400">Click an image element on the canvas to change its source or frame.</p>
        </div>
      );
    }

    return (
      <div className="p-4 space-y-4">
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Image Source</p>
        <button
          onClick={() => setShowImageSelector(true)}
          className="w-full flex items-center gap-2 px-3 py-2.5 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors border border-amber-200"
        >
          <Upload className="w-4 h-4 text-amber-600" />
          <span className="text-sm font-medium text-amber-700">Choose from Gallery</span>
        </button>

        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2 mt-4">Frame Shape</p>
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {([
            { value: 'none', label: 'None', description: 'Default style', icon: '□' },
            { value: 'square', label: 'Square', description: 'Sharp corners', icon: '▪' },
            { value: 'rounded', label: 'Rounded', description: 'Soft edges', icon: '▢' },
            { value: 'roundedRectangle', label: 'Rounded Rectangle', description: 'Gentle, modern', icon: '▭' },
            { value: 'oval', label: 'Oval', description: 'Elliptical', icon: '⬭' },
            { value: 'circle', label: 'Circle', description: 'Perfect round', icon: '●' },
            { value: 'vignette', label: 'Vignette', description: 'Soft fade edges', icon: '◉' },
            { value: 'featheredEdge', label: 'Feathered Edge', description: 'Peaceful', icon: '◎' },
            { value: 'arched', label: 'Arched', description: 'Traditional', icon: '⌒' },
            { value: 'cathedral', label: 'Cathedral Window', description: 'Sacred', icon: '⛪' },
            { value: 'cross', label: 'Cross', description: 'Christian symbol', icon: '✝' },
            { value: 'halo', label: 'Halo Light', description: 'Heavenly', icon: '◯' },
          ] as const).map((frame) => (
            <button
              key={frame.value}
              onClick={() => { handleFrameChange(frame.value); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-left ${selectedElement.frameShape === frame.value
                ? 'bg-amber-100 text-amber-700 border border-amber-300'
                : 'hover:bg-stone-50 text-stone-600'
                }`}
            >
              <span className="text-lg flex-shrink-0">{frame.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold">{frame.label}</div>
                <div className="text-[10px] text-stone-400 truncate">{frame.description}</div>
              </div>
            </button>
          ))}
        </div>

        <SimpleImageSelector
          open={showImageSelector}
          onClose={() => setShowImageSelector(false)}
          onImageSelect={handleImageSelect}
        />
      </div>
    );
  };

  const renderColorsPanel = () => {
    const isTextSelected = selectedElement && selectedElement.style && (selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'name' || selectedElement.type === 'date');

    if (!isTextSelected) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
          <Palette className="w-8 h-8 text-stone-300 mb-3" />
          <p className="text-sm text-stone-500 font-medium mb-1">No text selected</p>
          <p className="text-xs text-stone-400">Select a text element to change its colors.</p>
        </div>
      );
    }

    return (
      <div className="p-4 space-y-4">
        <div>
          <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Text Color</p>
          <div className="grid grid-cols-5 gap-2 mb-2">
            {commonColors.map(color => (
              <button
                key={color}
                onClick={() => changeTextColor(color)}
                className={`w-8 h-8 rounded-lg border-2 transition-all ${selectedElement?.style.color === color
                  ? 'border-amber-500 scale-110 shadow-sm'
                  : 'border-stone-200 hover:border-amber-300'
                  }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <input
            type="color"
            value={selectedElement?.style.color || '#000000'}
            onChange={(e) => changeTextColor(e.target.value)}
            className="w-full h-8 rounded-lg cursor-pointer border border-stone-200"
          />
        </div>

        <div>
          <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Background</p>
          <div className="grid grid-cols-5 gap-2 mb-2">
            <button
              onClick={() => changeBackgroundColor('transparent')}
              className={`w-8 h-8 rounded-lg border-2 transition-all bg-white relative ${!selectedElement?.style.backgroundColor || selectedElement?.style.backgroundColor === 'transparent'
                ? 'border-amber-500 scale-110 shadow-sm'
                : 'border-stone-200 hover:border-amber-300'
                }`}
            >
              <X className="w-full h-full text-red-400 p-1" />
            </button>
            {commonColors.map(color => (
              <button
                key={color}
                onClick={() => changeBackgroundColor(color)}
                className={`w-8 h-8 rounded-lg border-2 transition-all ${selectedElement?.style.backgroundColor === color
                  ? 'border-amber-500 scale-110 shadow-sm'
                  : 'border-stone-200 hover:border-amber-300'
                  }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <input
            type="color"
            value={selectedElement?.style.backgroundColor || '#FFFFFF'}
            onChange={(e) => changeBackgroundColor(e.target.value)}
            className="w-full h-8 rounded-lg cursor-pointer border border-stone-200"
          />
        </div>
      </div>
    );
  };

  const renderGraphicsPanel = () => (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Decorative Graphics</p>
        {isAdmin && (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploadingGraphic}
            className="p-1.5 hover:bg-stone-100 rounded-lg text-amber-600 transition-colors flex items-center gap-1.5"
            title="Upload Custom Graphic"
          >
            {isUploadingGraphic ? (
              <div className="w-3.5 h-3.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span className="text-[10px] font-bold">Upload</span>
          </button>
        )}
      </div>

      {isLoadingGraphics ? (
        <div className="py-12 flex flex-col items-center justify-center text-stone-300">
          <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-400 rounded-full animate-spin mb-2" />
          <p className="text-[10px]">Loading...</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 max-h-[60vh] overflow-y-auto pr-1">
          {graphicsList.length === 0 ? (
            <div className="col-span-3 py-10 text-center border-2 border-dashed border-stone-100 rounded-xl">
              <Sparkles className="w-6 h-6 text-stone-200 mx-auto mb-2" />
              <p className="text-[10px] text-stone-400">No graphics found</p>
            </div>
          ) : (
            graphicsList.map((graphic) => (
              <div key={graphic.id || graphic.path} className="relative group aspect-square">
                <button
                  onClick={() => onAddGraphic(graphic.path)}
                  className="w-full h-full flex flex-col items-center p-2 bg-stone-50 border border-stone-200 rounded-xl hover:border-amber-300 hover:bg-amber-50/50 transition-all justify-center"
                  title={graphic.name}
                >
                  <img src={graphic.path} alt={graphic.name} className="max-w-full max-h-full object-contain" />
                </button>
                {isAdmin && graphic.id && (
                  <button
                    onClick={(e) => handleDeleteGraphic(graphic.id, e)}
                    className="absolute top-1 right-1 p-1 bg-red-50 text-red-500 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all shadow-sm z-10"
                    title="Delete Graphic"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  const renderPageSizePanel = () => (
    <div className="p-4 space-y-4">
      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3">Page Size</p>
      <div className="space-y-2">
        <button
          onClick={() => onPageSizeChange('A4')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${data.pageSize === 'A4'
            ? 'bg-amber-50 border-amber-300 text-amber-700'
            : 'border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
        >
          <div className={`w-8 h-10 rounded border-2 ${data.pageSize === 'A4' ? 'border-amber-400' : 'border-stone-300'}`} />
          <div className="text-left">
            <div className="text-sm font-semibold">A4</div>
            <div className="text-[10px] text-stone-400">210 x 297 mm</div>
          </div>
        </button>
        <button
          onClick={() => onPageSizeChange('A5')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${data.pageSize === 'A5'
            ? 'bg-amber-50 border-amber-300 text-amber-700'
            : 'border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
        >
          <div className={`w-6 h-8 rounded border-2 ${data.pageSize === 'A5' ? 'border-amber-400' : 'border-stone-300'}`} />
          <div className="text-left">
            <div className="text-sm font-semibold">A5</div>
            <div className="text-[10px] text-stone-400">148 x 210 mm</div>
          </div>
        </button>
      </div>

      <div className="border-t border-stone-100 pt-4 mt-4">
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Selected Element</p>
        {selectedElement ? (
          <div className="text-sm text-stone-600 bg-stone-50 rounded-lg px-3 py-2 border border-stone-200">
            <span className="font-medium">{selectedElement.type.charAt(0).toUpperCase() + selectedElement.type.slice(1)}</span> selected
          </div>
        ) : (
          <p className="text-xs text-stone-400">Click an element on the canvas to select it</p>
        )}
      </div>
    </div>
  );

  // Sidebar render path
  if (mode === 'sidebar') {
    // MOBILE: Fixed bottom tab bar + slide-up panel
    if (isMobile) {
      return (
        <>
          {mobilePanel && (
            <div className="fixed bottom-14 left-0 right-0 z-[9998] bg-white border-t border-stone-200/80 rounded-t-2xl shadow-2xl shadow-stone-300/40 max-h-[60vh] overflow-y-auto">
              <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-2.5 bg-white/95 backdrop-blur-sm border-b border-stone-100">
                <span className="text-sm font-semibold text-stone-700">
                  {BOOKLET_SIDEBAR_TOOLS.find(t => t.panel === mobilePanel)?.label}
                </span>
                <button onClick={() => setMobilePanel(null)} className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {mobilePanel === 'elements' && renderElementsPanel()}
              {mobilePanel === 'formatting' && renderFormattingPanel()}
              {mobilePanel === 'images' && renderImagesPanel()}
              {mobilePanel === 'colors' && renderColorsPanel()}
              {mobilePanel === 'graphics' && renderGraphicsPanel()}
              {mobilePanel === 'pagesize' && renderPageSizePanel()}
            </div>
          )}
          <div className="fixed bottom-0 left-0 right-0 z-[9999] bg-white/95 backdrop-blur-md border-t border-stone-200/80 shadow-lg shadow-stone-200/50">
            <div className="flex items-center justify-around px-1 py-1.5">
              {BOOKLET_SIDEBAR_TOOLS.map((tool) => {
                const Icon = tool.icon;
                const isActive = mobilePanel === tool.panel;
                return (
                  <button key={tool.id} onClick={() => handleMobileToolClick(tool.panel)}
                    className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 min-w-0 flex-1 ${isActive ? 'bg-amber-50 text-amber-700' : 'text-stone-500'}`}>
                    <Icon className="w-4 h-4" />
                    <span className="text-[9px] font-medium leading-none truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleGraphicUpload}
          />
        </>
      );
    }

    // DESKTOP: Persistent sidebar
    return (
      <>
        <aside
          ref={toolbarRef}
          className={`h-full flex flex-col bg-white/95 backdrop-blur-md border-r border-stone-200/80 transition-[width] duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'w-14' : 'w-80'}`}
        >
          <div className={`flex items-center border-b border-stone-100 shrink-0 ${isCollapsed ? 'justify-center py-3' : 'justify-between px-4 py-3'}`}>
            {!isCollapsed && <span className="text-sm font-semibold text-stone-700 tracking-tight">Edit Tools</span>}
            <button onClick={handleToggleCollapse} className="p-1.5 rounded-lg text-stone-400 hover:text-amber-600 hover:bg-amber-50 transition-colors" title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              {isCollapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          {isCollapsed ? (
            <div className="flex flex-col items-center gap-1 py-2">
              {BOOKLET_SIDEBAR_TOOLS.map((tool) => {
                const Icon = tool.icon;
                const isActive = activePanel === tool.panel;
                const isTextEl = selectedElement && (selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'name' || selectedElement.type === 'date');
                const isImageEl = selectedElement && selectedElement.type === 'image';
                const hasContent = (tool.panel === 'formatting' && isTextEl) || (tool.panel === 'images' && isImageEl) || (tool.panel === 'colors' && isTextEl);
                return (
                  <button key={tool.id}
                    onClick={() => { setIsCollapsed(false); try { localStorage.setItem('booklet-sidebar-collapsed', 'false'); } catch { } handleToolClick(tool.panel); }}
                    className={`relative p-2.5 rounded-xl transition-all duration-200 ${isActive ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100' : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'}`}
                    title={tool.label}>
                    <Icon className="w-[18px] h-[18px]" />
                    {hasContent && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="flex border-b border-stone-100 shrink-0 overflow-x-auto">
                {BOOKLET_SIDEBAR_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  const isActive = activePanel === tool.panel;
                  // Show relevance dot for panels that have controls for the selected element
                  const isTextEl = selectedElement && (selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'name' || selectedElement.type === 'date');
                  const isImageEl = selectedElement && selectedElement.type === 'image';
                  const hasContent = (tool.panel === 'formatting' && isTextEl) || (tool.panel === 'images' && isImageEl) || (tool.panel === 'colors' && isTextEl);
                  return (
                    <button key={tool.id} onClick={() => handleToolClick(tool.panel)}
                      className={`relative flex flex-col items-center gap-0.5 px-3 py-2.5 flex-1 min-w-0 transition-all duration-200 border-b-2 ${isActive ? 'border-amber-500 text-amber-700 bg-white' : 'border-transparent text-stone-500 hover:text-stone-700 hover:bg-stone-50'}`}
                      title={tool.label}>
                      <Icon className="w-4 h-4" />
                      <span className="text-[9px] font-medium leading-none truncate">{tool.label}</span>
                      {hasContent && !isActive && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto">
                {activePanel === 'elements' && renderElementsPanel()}
                {activePanel === 'formatting' && renderFormattingPanel()}
                {activePanel === 'images' && renderImagesPanel()}
                {activePanel === 'colors' && renderColorsPanel()}
                {activePanel === 'graphics' && renderGraphicsPanel()}
                {activePanel === 'pagesize' && renderPageSizePanel()}
                {!activePanel && (
                  <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
                    <div className="w-12 h-12 rounded-xl bg-stone-100 flex items-center justify-center mb-3">
                      <Plus className="w-5 h-5 text-stone-400" />
                    </div>
                    <p className="text-sm text-stone-500 font-medium mb-1">Select a tool</p>
                    <p className="text-xs text-stone-400 leading-relaxed">Choose a tab above to start editing your booklet.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleGraphicUpload}
        />
      </>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {/* Page Size Toggle */}
        <div className="flex items-center gap-1 border-r pr-2">
          <button
            onClick={() => onPageSizeChange('A4')}
            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${data.pageSize === 'A4'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            title="A4 (210 × 297 mm)"
          >
            A4
          </button>
          <button
            onClick={() => onPageSizeChange('A5')}
            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${data.pageSize === 'A5'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            title="A5 (148 × 210 mm)"
          >
            A5
          </button>
        </div>

        {/* Add Elements */}
        <div className="flex items-center gap-1 border-r pr-2">
          <button
            onClick={() => onAddElement('text')}
            className="p-2 hover:bg-blue-50 rounded transition-colors"
            title="Add Text"
          >
            <Type className="w-5 h-5 text-gray-700" />
          </button>
          <button
            onClick={() => onAddElement('heading')}
            className="p-2 hover:bg-blue-50 rounded transition-colors"
            title="Add Heading"
          >
            <Type className="w-5 h-5 text-gray-700 font-bold" />
          </button>
          <button
            onClick={() => onAddElement('image')}
            className="p-2 hover:bg-blue-50 rounded transition-colors"
            title="Add Image"
          >
            <ImageIcon className="w-5 h-5 text-gray-700" />
          </button>
          <div className="relative">
            <button
              onClick={() => {
                if (!showGraphicsDropdown) fetchGraphics();
                setShowGraphicsDropdown(!showGraphicsDropdown);
              }}
              className={`p-2 rounded transition-colors ${showGraphicsDropdown ? 'bg-blue-100' : 'hover:bg-blue-50'}`}
              title="Add Graphic"
            >
              <Sparkles className={`w-5 h-5 ${showGraphicsDropdown ? 'text-blue-600' : 'text-gray-700'}`} />
            </button>

            {showGraphicsDropdown && (
              <div className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl p-3 z-50 border border-gray-200 w-64">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Select Graphic</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingGraphic}
                      className="p-1 hover:bg-stone-50 rounded text-blue-600"
                      title="Upload"
                    >
                      {isUploadingGraphic ? (
                        <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button onClick={() => setShowGraphicsDropdown(false)}>
                      <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                    </button>
                  </div>
                </div>

                {isLoadingGraphics ? (
                  <div className="py-10 flex flex-col items-center justify-center">
                    <div className="w-5 h-5 border-2 border-stone-200 border-t-blue-500 rounded-full animate-spin mb-2" />
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                    {graphicsList.length === 0 ? (
                      <div className="col-span-3 py-8 text-center bg-gray-50 rounded-lg">
                        <p className="text-[9px] text-gray-400">No graphics found</p>
                      </div>
                    ) : (
                      graphicsList.map((graphic) => (
                        <div key={graphic.id || graphic.path} className="relative group aspect-square">
                          <button
                            onClick={() => {
                              onAddGraphic(graphic.path);
                              setShowGraphicsDropdown(false);
                            }}
                            className="w-full h-full flex flex-col items-center p-1.5 bg-gray-50 border border-gray-200 rounded hover:border-blue-500 hover:bg-blue-50 transition-all justify-center"
                            title={graphic.name}
                          >
                            <img
                              src={graphic.path}
                              alt={graphic.name}
                              className="max-w-full max-h-full object-contain"
                            />
                          </button>
                          {graphic.id && (
                            <button
                              onClick={(e) => handleDeleteGraphic(graphic.id, e)}
                              className="absolute top-0 right-0 p-1 bg-red-50 text-red-500 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all shadow-sm z-10"
                              title="Delete Graphic"
                            >
                              <Trash2 className="w-2 h-2" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Text Formatting (only when text element is selected) */}
        {selectedElement && selectedElement.style && (selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'name' || selectedElement.type === 'date') && (
          <>
            <div className="flex items-center gap-1 border-r pr-2">
              <button
                onClick={toggleBold}
                className={`p-2 rounded transition-colors ${selectedElement.style?.fontWeight === 'bold'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
                  }`}
                title="Bold"
              >
                <Bold className="w-5 h-5" />
              </button>
              <button
                onClick={toggleItalic}
                className={`p-2 rounded transition-colors ${selectedElement.style?.fontStyle === 'italic'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
                  }`}
                title="Italic"
              >
                <Italic className="w-5 h-5" />
              </button>
              <button
                onClick={toggleUnderline}
                className={`p-2 rounded transition-colors ${selectedElement.style?.textDecoration === 'underline'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
                  }`}
                title="Underline"
              >
                <Underline className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-1 border-r pr-2">
              <button
                onClick={() => setAlignment('left')}
                className={`p-2 rounded transition-colors ${selectedElement.style.textAlign === 'left'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
                  }`}
                title="Align Left"
              >
                <AlignLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setAlignment('center')}
                className={`p-2 rounded transition-colors ${selectedElement.style.textAlign === 'center'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
                  }`}
                title="Align Center"
              >
                <AlignCenter className="w-5 h-5" />
              </button>
              <button
                onClick={() => setAlignment('right')}
                className={`p-2 rounded transition-colors ${selectedElement.style.textAlign === 'right'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
                  }`}
                title="Align Right"
              >
                <AlignRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-1 border-r pr-2">
              <button
                onClick={() => changeFontSize(-2)}
                className="px-2 py-1 hover:bg-gray-100 rounded text-sm font-medium"
                title="Decrease Font Size"
              >
                A-
              </button>
              <span className="text-sm font-medium min-w-[40px] text-center">
                {selectedElement.style.fontSize || 16}px
              </span>
              <button
                onClick={() => changeFontSize(2)}
                className="px-2 py-1 hover:bg-gray-100 rounded text-sm font-medium"
                title="Increase Font Size"
              >
                A+
              </button>
            </div>

            <div className="flex items-center gap-1 border-r pr-2">
              {/* Text Color Picker */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowColorPicker(!showColorPicker);
                    setShowBgColorPicker(false); // Close other picker
                  }}
                  className={`p-2 rounded transition-colors ${showColorPicker ? 'bg-blue-50' : 'hover:bg-gray-100'}`}
                  title="Text Color"
                >
                  <Palette className="w-5 h-5 text-gray-700" />
                  <div
                    className="absolute bottom-0 right-0 w-3 h-3 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: selectedElement.style.color || '#000000' }}
                  />
                </button>
                {showColorPicker && (
                  <div
                    className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl p-3 z-50 border border-gray-200 min-w-[200px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-700">Text Color</span>
                      <button
                        onClick={() => setShowColorPicker(false)}
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-2 mb-2">
                      {commonColors.map(color => (
                        <button
                          key={color}
                          onClick={() => changeTextColor(color)}
                          className={`w-8 h-8 rounded border-2 transition-all ${selectedElement.style.color === color
                            ? 'border-blue-500 scale-110'
                            : 'border-gray-300 hover:border-blue-400'
                            }`}
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                    <div className="border-t pt-2">
                      <label className="text-xs text-gray-500 mb-1 block">Custom Color</label>
                      <input
                        type="color"
                        value={selectedElement.style.color || '#000000'}
                        onChange={(e) => changeTextColor(e.target.value)}
                        className="w-full h-8 rounded cursor-pointer border border-gray-300"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Background Color Picker */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowBgColorPicker(!showBgColorPicker);
                    setShowColorPicker(false); // Close other picker
                  }}
                  className={`p-2 rounded transition-colors ${showBgColorPicker ? 'bg-blue-50' : 'hover:bg-gray-100'}`}
                  title="Background Color"
                >
                  <div
                    className="w-5 h-5 border-2 border-gray-400 rounded"
                    style={{ backgroundColor: selectedElement.style.backgroundColor || 'transparent' }}
                  />
                </button>
                {showBgColorPicker && (
                  <div
                    className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl p-3 z-50 border border-gray-200 min-w-[200px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-700">Background</span>
                      <button
                        onClick={() => setShowBgColorPicker(false)}
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-2 mb-2">
                      <button
                        onClick={() => changeBackgroundColor('transparent')}
                        className={`w-8 h-8 rounded border-2 transition-all bg-white relative ${selectedElement.style.backgroundColor === 'transparent' || !selectedElement.style.backgroundColor
                          ? 'border-blue-500 scale-110'
                          : 'border-gray-300 hover:border-blue-400'
                          }`}
                        title="Transparent"
                      >
                        <X className="w-full h-full text-red-500 p-1" />
                      </button>
                      {commonColors.map(color => (
                        <button
                          key={color}
                          onClick={() => changeBackgroundColor(color)}
                          className={`w-8 h-8 rounded border-2 transition-all ${selectedElement.style.backgroundColor === color
                            ? 'border-blue-500 scale-110'
                            : 'border-gray-300 hover:border-blue-400'
                            }`}
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                    <div className="border-t pt-2">
                      <label className="text-xs text-gray-500 mb-1 block">Custom Color</label>
                      <input
                        type="color"
                        value={selectedElement.style.backgroundColor || '#FFFFFF'}
                        onChange={(e) => changeBackgroundColor(e.target.value)}
                        className="w-full h-8 rounded cursor-pointer border border-gray-300"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Image Gallery Selection (only when image element is selected, NOT graphics) */}
        {selectedElement && selectedElement.type === 'image' && (
          <div className="flex items-center gap-1 border-r pr-2">
            <button
              onClick={() => setShowImageSelector(true)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
              title="Select from Gallery"
            >
              <Upload className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-600">Choose from Gallery</span>
            </button>

            {/* Frame Selector Button */}
            <div className="relative">
              <button
                onClick={() => setShowFrameSelector(!showFrameSelector)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors border ${showFrameSelector
                  ? 'bg-purple-100 border-purple-300 text-purple-700'
                  : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'
                  }`}
                title="Select Frame Shape"
              >
                <Layout className="w-4 h-4" />
                <span className="text-sm font-medium">Frame</span>
              </button>

              {/* Frame Dropdown */}
              {showFrameSelector && (
                <div className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl p-3 z-50 border border-gray-200 min-w-[280px]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-500 uppercase">Frame Shape</span>
                    <button onClick={() => setShowFrameSelector(false)}>
                      <X className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>

                  <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
                    {([
                      { value: 'none', label: 'None', description: 'Default style', icon: '□' },
                      { value: 'square', label: 'Square', description: 'Sharp corners', icon: '▪' },
                      { value: 'rounded', label: 'Rounded', description: 'Soft edges', icon: '▢' },
                      { value: 'roundedRectangle', label: 'Rounded Rectangle', description: 'Gentle, modern, warm', icon: '▭' },
                      { value: 'oval', label: 'Oval', description: 'Elliptical', icon: '⬭' },
                      { value: 'circle', label: 'Circle', description: 'Perfect round', icon: '●' },
                      { value: 'vignette', label: 'Vignette', description: 'Soft fade edges, emotional', icon: '◉' },
                      { value: 'featheredEdge', label: 'Feathered Edge', description: 'Peaceful, comforting', icon: '◎' },
                      { value: 'arched', label: 'Arched', description: 'Church-inspired, traditional', icon: '⌒' },
                      { value: 'cathedral', label: 'Cathedral Window', description: 'Gothic arch, sacred', icon: '⛪' },
                      { value: 'cross', label: 'Cross', description: 'Christian symbol', icon: '✝' },
                      { value: 'halo', label: 'Halo Light', description: 'Glowing, heavenly', icon: '◯' },
                    ] as const).map((frame) => (
                      <button
                        key={frame.value}
                        onClick={() => {
                          handleFrameChange(frame.value);
                          setShowFrameSelector(false);
                        }}
                        className={`w-full flex items-start gap-2 px-3 py-2.5 rounded-lg transition-all text-left ${selectedElement.frameShape === frame.value
                          ? 'bg-purple-100 text-purple-700 border border-purple-300'
                          : 'hover:bg-gray-100 text-gray-700'
                          }`}
                      >
                        <span className="text-xl mt-0.5 flex-shrink-0">{frame.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold">{frame.label}</div>
                          <div className="text-xs text-gray-500 truncate">{frame.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <SimpleImageSelector
              open={showImageSelector}
              onClose={() => setShowImageSelector(false)}
              onImageSelect={handleImageSelect}
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 border-r pr-2 ml-1">
          {onOpenTemplates && (
            <button
              onClick={onOpenTemplates}
              className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-bold shadow-sm"
              title="Browse Templates"
            >
              <Layout className="w-4 h-4" />
            </button>
          )}

          {onSave && (
            <button
              onClick={onSave}
              disabled={isSaving}
              className={`p-2 rounded-lg transition-all font-bold shadow-sm ${isSaving
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              title={isSaving ? 'Saving...' : 'Save Changes'}
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
            </button>
          )}

          {onPreview && (
            <button
              onClick={onPreview}
              className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-bold shadow-sm"
              title="Preview & Export"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Info */}
        <div className="text-xs text-gray-500 pl-2">
          {selectedElement ? (
            <span className="font-medium">
              {selectedElement.type.charAt(0).toUpperCase() + selectedElement.type.slice(1)} selected
            </span>
          ) : (
            <span>Click an element to edit or add new elements</span>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleGraphicUpload}
        />
      </div>
    </>
  );
};

export default BookletFloatingToolbar;
