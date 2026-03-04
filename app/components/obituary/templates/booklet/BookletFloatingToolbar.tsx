'use client';

import React, { useState, useEffect } from 'react';
import {
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  Type, Image as ImageIcon, Plus, Trash2, Copy, Layout,
  ZoomIn, ZoomOut, FileImage, Palette, Upload, X, Sparkles,
  Sticker, Save, Eye, ChevronLeft, ChevronRight, PanelLeftClose, PanelLeft,
  QrCode, ChevronDown
} from 'lucide-react';
import { BookletElement, BookletTemplateData, PAGE_SIZES, ImageFrameType } from './EditableBookletTemplate';
import { toast } from 'sonner';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';
import appServiceInstance from '@/app/services/AppServices';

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

const FONT_OPTIONS: { label: string; value: string; category: 'project' | 'serif' | 'sans-serif' | 'display' | 'mono' }[] = [
  { label: 'Playfair Display', value: 'var(--font-playfair-display), Georgia, serif', category: 'project' },
  { label: 'Cormorant Garamond', value: 'var(--font-cormorant-garamond), Garamond, serif', category: 'project' },
  { label: 'Playpen Sans', value: 'var(--font-playpen-sans), cursive', category: 'project' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif', category: 'sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif', category: 'sans-serif' },
  { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif", category: 'sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif', category: 'serif' },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif", category: 'serif' },
  { label: 'Garamond', value: 'Garamond, serif', category: 'serif' },
  { label: 'Palatino', value: "'Palatino Linotype', Palatino, serif", category: 'serif' },
  { label: 'Courier New', value: "'Courier New', Courier, monospace", category: 'mono' },
  { label: 'Brush Script', value: "'Brush Script MT', cursive", category: 'display' },
  { label: 'Impact', value: 'Impact, sans-serif', category: 'display' },
];

const BOOKLET_SIDEBAR_TOOLS = [
  { id: 'elements', panel: 'elements' as const, icon: Plus, label: 'Elements' },
  { id: 'formatting', panel: 'formatting' as const, icon: Type, label: 'Format' },
  { id: 'images', panel: 'images' as const, icon: ImageIcon, label: 'Images' },
  { id: 'colors', panel: 'colors' as const, icon: Palette, label: 'Colors' },
  { id: 'graphics', panel: 'graphics' as const, icon: Sparkles, label: 'Graphics' },
  { id: 'pagesize', panel: 'pagesize' as const, icon: Layout, label: 'Page' },
];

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
  const [showPageBgColorPicker, setShowPageBgColorPicker] = useState(false);
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [showGraphicsDropdown, setShowGraphicsDropdown] = useState(false);
  const [showFrameSelector, setShowFrameSelector] = useState(false);
  const [showFontSelector, setShowFontSelector] = useState(false);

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
    fetchGraphics();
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

  // Change font family
  const changeFontFamily = (fontFamily: string) => {
    updateStyle({ fontFamily });
    setShowFontSelector(false);
  };

  // Get display name for the current font
  const getCurrentFontLabel = () => {
    if (!selectedElement?.style?.fontFamily) return 'Default';
    const match = FONT_OPTIONS.find(f => f.value === selectedElement.style?.fontFamily);
    return match?.label || 'Custom';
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

  // Change page background color
  const changePageBackgroundColor = (color: string) => {
    const updatedPages = data.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return { ...page, backgroundColor: color };
      }
      return page;
    });
    onChange({ ...data, pages: updatedPages });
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

        {/* Page Background Color */}
        <div className="flex items-center gap-1 border-r pr-2">
          <div className="relative">
            <button
              onClick={() => {
                setShowPageBgColorPicker(!showPageBgColorPicker);
                setShowColorPicker(false);
                setShowBgColorPicker(false);
                setShowFontSelector(false);
                setShowGraphicsDropdown(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                showPageBgColorPicker
                  ? 'bg-indigo-100 border-indigo-400 text-indigo-700 shadow-sm'
                  : 'bg-gradient-to-r from-purple-50 to-blue-50 hover:from-purple-100 hover:to-blue-100 border-purple-200 text-purple-700'
              } border`}
              title="Page Background Color"
            >
              <Palette className="w-4 h-4" />
              <div
                className="w-5 h-5 rounded-sm border-2 border-purple-300 shadow-sm"
                style={{ backgroundColor: currentPage?.backgroundColor || '#FFFFFF' }}
              />
              <span className="text-xs font-semibold">Page BG</span>
            </button>

            {showPageBgColorPicker && (
              <div
                className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-2xl p-4 z-50 border border-gray-200 min-w-[260px]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-sm font-bold text-gray-800 block">Page Background Color</span>
                    <span className="text-xs text-gray-400">
                      Page {currentPageIndex + 1} of {data.pages.length} &mdash; {currentPage?.type || 'content'}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowPageBgColorPicker(false)}
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                </div>

                {/* Current color preview */}
                <div className="flex items-center gap-3 mb-3 p-2 bg-gray-50 rounded-lg">
                  <div
                    className="w-10 h-10 rounded-lg border-2 border-gray-200 shadow-inner flex-shrink-0"
                    style={{ backgroundColor: currentPage?.backgroundColor || '#FFFFFF' }}
                  />
                  <div>
                    <span className="text-xs font-semibold text-gray-600 block">Current</span>
                    <span className="text-xs text-gray-400 uppercase">{currentPage?.backgroundColor || '#FFFFFF'}</span>
                  </div>
                </div>

                {/* Preset colors */}
                <div className="mb-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Light Tones</span>
                </div>
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {[
                    '#FFFFFF', '#F9FAFB', '#F3F4F6', '#FFF7ED', '#FFFBEB',
                    '#F0FDF4', '#EFF6FF', '#FDF2F8', '#FAF5FF', '#FEF2F2',
                  ].map(color => (
                    <button
                      key={color}
                      onClick={() => changePageBackgroundColor(color)}
                      className={`w-9 h-9 rounded-lg border-2 transition-all ${
                        (currentPage?.backgroundColor || '#FFFFFF') === color
                          ? 'border-blue-500 scale-110 ring-2 ring-blue-200 shadow-md'
                          : 'border-gray-200 hover:border-blue-400 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>

                <div className="mb-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Dark Tones</span>
                </div>
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {[
                    '#000000', '#1F2937', '#374151', '#4B5563', '#6B7280',
                    '#92400E', '#B45309', '#1E3A5F', '#312E81', '#4C1D95',
                  ].map(color => (
                    <button
                      key={color}
                      onClick={() => changePageBackgroundColor(color)}
                      className={`w-9 h-9 rounded-lg border-2 transition-all ${
                        (currentPage?.backgroundColor || '#FFFFFF') === color
                          ? 'border-blue-500 scale-110 ring-2 ring-blue-200 shadow-md'
                          : 'border-gray-200 hover:border-blue-400 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>

                <div className="mb-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Warm & Pastels</span>
                </div>
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {[
                    '#FEF3C7', '#FDE68A', '#FECACA', '#FED7AA', '#D1FAE5',
                    '#DBEAFE', '#E0E7FF', '#EDE9FE', '#FCE7F3', '#CFFAFE',
                  ].map(color => (
                    <button
                      key={color}
                      onClick={() => changePageBackgroundColor(color)}
                      className={`w-9 h-9 rounded-lg border-2 transition-all ${
                        (currentPage?.backgroundColor || '#FFFFFF') === color
                          ? 'border-blue-500 scale-110 ring-2 ring-blue-200 shadow-md'
                          : 'border-gray-200 hover:border-blue-400 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>

                <div className="border-t pt-3">
                  <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Custom Color</label>
                  <input
                    type="color"
                    value={currentPage?.backgroundColor || '#FFFFFF'}
                    onChange={(e) => changePageBackgroundColor(e.target.value)}
                    className="w-full h-10 rounded-lg cursor-pointer border border-gray-300 shadow-sm"
                  />
                </div>
              </div>
            )}
          </div>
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
        <button
          onClick={() => onAddElement('qrcode')}
          className="p-2 hover:bg-blue-50 rounded transition-colors"
          title="Add QR Code"
        >
          <QrCode className="w-5 h-5 text-gray-700" />
        </button>
        <div className="relative">
          <button
            onClick={() => {
              // #region agent log
              fetch('http://127.0.0.1:7242/ingest/10ef3955-2aa9-49a2-892e-8f946c1df3c9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'BookletFloatingToolbar.tsx:graphicsDropdown',message:'Graphics dropdown opened',data:{graphicsListCount:graphicsList.length,isLoadingGraphics,templateId,templateType},timestamp:Date.now(),hypothesisId:'A'})}).catch(()=>{});
              // #endregion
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
                <span className="text-xs font-bold text-gray-500 uppercase">Select Graphic</span>
                <button onClick={() => setShowGraphicsDropdown(false)}>
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!templateId || isUploadingGraphic}
                  className="w-full flex items-center justify-center gap-2 py-2 mb-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  {isUploadingGraphic ? 'Uploading...' : 'Upload Graphic'}
                </button>
              )}
              {isLoadingGraphics ? (
                <div className="flex items-center justify-center py-6 text-gray-500 text-sm">Loading graphics...</div>
              ) : (
              <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                {/* Admin-uploaded graphics from API (show first; admin can delete) */}
                {graphicsList.map((graphic) => (
                  <div
                    key={graphic.id}
                    className="relative group flex flex-col items-center aspect-square"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onAddGraphic(graphic.path);
                        setShowGraphicsDropdown(false);
                      }}
                      className="w-full h-full flex flex-col items-center p-1.5 bg-gray-50 border border-gray-200 rounded hover:border-blue-500 hover:bg-blue-50 transition aspect-square justify-center"
                      title={graphic.name}
                    >
                      <img 
                        src={graphic.path} 
                        alt={graphic.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteGraphic(graphic.id, e);
                        }}
                        className="absolute top-0.5 right-0.5 p-1 rounded bg-red-100 text-red-600 hover:bg-red-200 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete graphic"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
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

          {/* Font Family Selector */}
          <div className="flex items-center gap-1 border-r pr-2">
            <div className="relative">
              <button
                onClick={() => {
                  setShowFontSelector(!showFontSelector);
                  setShowColorPicker(false);
                  setShowBgColorPicker(false);
                  setShowPageBgColorPicker(false);
                }}
                className={`flex items-center gap-1 px-2 py-1.5 rounded text-sm transition-colors min-w-[100px] max-w-[140px] ${
                  showFontSelector ? 'bg-blue-50 border-blue-300' : 'hover:bg-gray-100 border-gray-200'
                } border`}
                title="Font Family"
              >
                <span className="truncate text-gray-700 font-medium" style={{ fontFamily: selectedElement?.style?.fontFamily || 'inherit' }}>
                  {getCurrentFontLabel()}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-gray-500 flex-shrink-0 transition-transform ${showFontSelector ? 'rotate-180' : ''}`} />
              </button>

              {showFontSelector && (
                <div
                  className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl p-2 z-50 border border-gray-200 w-64 max-h-80 overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-xs font-bold text-gray-500 uppercase">Font Family</span>
                    <button onClick={() => setShowFontSelector(false)} className="p-1 hover:bg-gray-100 rounded">
                      <X className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                  </div>

                  {/* Default option */}
                  <button
                    onClick={() => changeFontFamily('')}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                      !selectedElement?.style?.fontFamily
                        ? 'bg-blue-50 text-blue-700 font-medium'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    Default
                  </button>

                  {/* Project Fonts */}
                  <div className="mt-1 mb-1">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase px-3">Theme Fonts</span>
                  </div>
                  {FONT_OPTIONS.filter(f => f.category === 'project').map(font => (
                    <button
                      key={font.value}
                      onClick={() => changeFontFamily(font.value)}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedElement?.style?.fontFamily === font.value
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                      style={{ fontFamily: font.value }}
                    >
                      {font.label}
                    </button>
                  ))}

                  {/* Serif Fonts */}
                  <div className="mt-2 mb-1">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase px-3">Serif</span>
                  </div>
                  {FONT_OPTIONS.filter(f => f.category === 'serif').map(font => (
                    <button
                      key={font.value}
                      onClick={() => changeFontFamily(font.value)}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedElement?.style?.fontFamily === font.value
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                      style={{ fontFamily: font.value }}
                    >
                      {font.label}
                    </button>
                  ))}

                  {/* Sans-Serif Fonts */}
                  <div className="mt-2 mb-1">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase px-3">Sans-Serif</span>
                  </div>
                  {FONT_OPTIONS.filter(f => f.category === 'sans-serif').map(font => (
                    <button
                      key={font.value}
                      onClick={() => changeFontFamily(font.value)}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedElement?.style?.fontFamily === font.value
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                      style={{ fontFamily: font.value }}
                    >
                      {font.label}
                    </button>
                  ))}

                  {/* Display / Decorative */}
                  <div className="mt-2 mb-1">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase px-3">Display</span>
                  </div>
                  {FONT_OPTIONS.filter(f => f.category === 'display').map(font => (
                    <button
                      key={font.value}
                      onClick={() => changeFontFamily(font.value)}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedElement?.style?.fontFamily === font.value
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                      style={{ fontFamily: font.value }}
                    >
                      {font.label}
                    </button>
                  ))}

                  {/* Monospace */}
                  <div className="mt-2 mb-1">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase px-3">Monospace</span>
                  </div>
                  {FONT_OPTIONS.filter(f => f.category === 'mono').map(font => (
                    <button
                      key={font.value}
                      onClick={() => changeFontFamily(font.value)}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedElement?.style?.fontFamily === font.value
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                      style={{ fontFamily: font.value }}
                    >
                      {font.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 border-r pr-2">
            {/* Text Color Picker */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowColorPicker(!showColorPicker);
                  setShowBgColorPicker(false);
                  setShowFontSelector(false);
                  setShowPageBgColorPicker(false);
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
                        className={`w-8 h-8 rounded border-2 transition ${
                          selectedElement.style.color === color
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
                  setShowColorPicker(false);
                  setShowFontSelector(false);
                  setShowPageBgColorPicker(false);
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
                      className={`w-8 h-8 rounded border-2 transition bg-white relative ${
                        selectedElement.style.backgroundColor === 'transparent' || !selectedElement.style.backgroundColor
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
                        className={`w-8 h-8 rounded border-2 transition ${
                          selectedElement.style.backgroundColor === color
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
                      className={`w-full flex items-start gap-2 px-3 py-2.5 rounded-lg transition text-left ${
                        selectedElement.frameShape === frame.value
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
            className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-bold shadow-sm"
            title="Browse Templates"
          >
            <Layout className="w-4 h-4" />
          </button>
        )}
        
        {onSave && (
          <button
            onClick={onSave}
            disabled={isSaving}
            className={`p-2 rounded-lg transition font-bold shadow-sm ${
              isSaving 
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
            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold shadow-sm"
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
