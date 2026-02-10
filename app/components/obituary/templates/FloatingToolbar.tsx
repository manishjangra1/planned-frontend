'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Type,
  Image as ImageIcon,
  Palette,
  Grid3x3,
  Save,
  Eye,
  X,
  Minus,
  Plus,
  Check,
  Sparkles,
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  Square,
  RectangleHorizontal,
  Circle,
  CircleDot,
  PlusCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import { GRAPHIC_ASSETS, GraphicAsset } from '../assets/GraphicAssets';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES } from './trifoldTemplates';
import { BACKGROUND_COLOR_LIST, BackgroundColorType, isDarkBackground } from './backgroundColors';
import appServiceInstance from '@/app/services/AppServices';
import { CustomTemplateData } from '@/app/components/admin/TemplateBuilder/types';
import { isCustomTemplate } from '@/app/utils/templateConverter';

interface FloatingToolbarProps {
  onSave: () => void;
  onPreview: () => void;
  onDownload?: () => void;
  selectedTemplate: string; // Can be TrifoldTemplateType or custom template ID
  onTemplateChange?: (template: string) => void;
  onImageSelect?: (field: string) => void;
  onColorChange?: (field: string, color: string) => void;
  onTypographyChange?: (field: 'fontSize' | 'lineHeight' | 'letterSpacing' | 'fontFamily', value: string | number) => void;
  activeTool?: string;
  onToolChange?: (tool: string) => void;
  isSaving?: boolean;
  currentTypography?: {
    fontSize?: number;
    lineHeight?: number;
    letterSpacing?: number;
    fontFamily?: string;
  };
  activeField?: string | null;
  currentFormatting?: {
    fontFamily?: string;
    fontSize?: string;
    fontColor?: string;
    backgroundColor?: string;
    lineHeight?: string;
    letterSpacing?: string;
  };
  onFontFamilyChange?: (fontFamily: string) => void;
  onFontSizeChange?: (fontSize: string) => void;
  onFontColorChange?: (color: string) => void;
  onLineHeightChange?: (lineHeight: string) => void;
  onLetterSpacingChange?: (letterSpacing: string) => void;
  onElementBackgroundColorChange?: (color: string) => void;
  onCloseField?: () => void;
  selectedBackgroundColor?: string;
  onBackgroundColorChange?: (color: string) => void;
  customTemplateData?: CustomTemplateData | null;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
  selectedImageFrame?: 'square' | 'rectangle' | 'oval' | 'circle';
  onImageFrameChange?: (frame: 'square' | 'rectangle' | 'oval' | 'circle') => void;
  onAddGraphic?: (graphic: GraphicAsset, location: { page: 'outside' | 'inside', section: 'left' | 'center' | 'right' }) => void;
  mode?: 'floating' | 'sidebar';
}

// Sidebar tool definitions
const SIDEBAR_TOOLS = [
  { id: 'text' as const, panel: 'text' as const, icon: Type, label: 'Text' },
  { id: 'images' as const, panel: 'images' as const, icon: ImageIcon, label: 'Photos' },
  { id: 'frames' as const, panel: 'frames' as const, icon: Square, label: 'Frames' },
  { id: 'colors' as const, panel: 'colors' as const, icon: Palette, label: 'Colors' },
  { id: 'templates' as const, panel: 'templates' as const, icon: Grid3x3, label: 'Layouts' },
  { id: 'customTemplates' as const, panel: 'customTemplates' as const, icon: Sparkles, label: 'Custom' },
];

// Hook for responsive breakpoint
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

export type ImageFrameType = 'square' | 'rectangle' | 'oval' | 'circle';

const FONT_FAMILIES = [
  { value: "'Banquet Script', cursive", label: 'Banquet Script' },
  { value: "'Calibri', sans-serif", label: 'Calibri' },
  { value: "'Times New Roman', serif", label: 'Times New Roman' },
  { value: "'Blackadder ITC', cursive", label: 'Blackadder' },
  { value: "'Comic Sans MS', cursive", label: 'Comic Sans' },
  { value: "'Edwardian Script ITC', cursive", label: 'Edwardian Script' },
];

const FONT_SIZES = ['8pt', '10pt', '12pt', '14pt', '16pt', '18pt', '20pt', '24pt', '28pt', '32pt', '36pt', '40pt'];

const COLORS = [
  '#B8860B', // Gold
  '#1F2937', // Black - Charcoal, softer than pure black for respectful appearance
  '#1E3A5F', // Navy blue - Muted navy that's dignified and readable
  '#FFFFFF', // White - Pure white for contrast
  '#666666', // Gray - Medium gray, professional and readable
];

const PREDEFINED_TEMPLATE_IMAGES = [
  { id: 'page1.section3.bgImg', label: 'Front Cover Photo', description: 'Main portrait on the front cover' },
  { id: 'page2.section1.bgImg1', label: 'Inner Photo 1', description: 'First photo in the obituary section' },
  { id: 'page2.section1.bgImg2', label: 'Inner Photo 2', description: 'Second photo in the obituary section' },
  { id: 'page2.section2.bgImg', label: 'Inner Photo 3', description: 'Photo in the acknowledgments section' },
];

/**
 * Validate if a color string is valid CSS color
 */
const isValidColor = (color: string): boolean => {
  if (!color || color.trim() === '' || typeof document === 'undefined') return false;

  try {
    const tempElement = document.createElement('div');
    tempElement.style.color = '';
    tempElement.style.color = color;
    return tempElement.style.color !== '';
  } catch {
    return false;
  }
};

/**
 * Convert any valid CSS color to hex format
 */
const colorToHex = (color: string): string => {
  if (!color || color.trim() === '' || typeof document === 'undefined' || typeof window === 'undefined') {
    return '#FAFAF7';
  }

  if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)) {
    if (color.length === 4) {
      return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toUpperCase();
    }
    return color.toUpperCase();
  }

  try {
    const tempElement = document.createElement('div');
    tempElement.style.color = color;
    document.body.appendChild(tempElement);
    const computedColor = window.getComputedStyle(tempElement).color;
    document.body.removeChild(tempElement);
    const rgbMatch = computedColor.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
    if (rgbMatch) {
      const r = parseInt(rgbMatch[1], 10);
      const g = parseInt(rgbMatch[2], 10);
      const b = parseInt(rgbMatch[3], 10);
      return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    }
  } catch {
    // If conversion failed, return default
  }

  return '#FAFAF7';
};

const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  onSave,
  onPreview,
  onDownload,
  selectedTemplate,
  onTemplateChange,
  onImageSelect,
  onColorChange,
  onTypographyChange,
  activeTool,
  onToolChange,
  isSaving = false,
  currentTypography = {},
  activeField,
  currentFormatting = {},
  onFontFamilyChange,
  onFontSizeChange,
  onFontColorChange,
  onLineHeightChange,
  onLetterSpacingChange,
  onCloseField,
  selectedBackgroundColor,
  onBackgroundColorChange,
  customTemplateData,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  isFullScreen,
  onToggleFullScreen,
  onElementBackgroundColorChange,
  selectedImageFrame = 'rectangle',
  onImageFrameChange,
  onAddGraphic,
  mode = 'floating',
}) => {
  const isMobile = useIsMobile();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return true;
  });
  const [mobilePanel, setMobilePanel] = useState<'text' | 'images' | 'frames' | 'colors' | 'templates' | 'customTemplates' | null>(null);
  const [activePanel, setActivePanel] = useState<'text' | 'images' | 'frames' | 'colors' | 'templates' | 'customTemplates' | null>(null);
  const [customTemplates, setCustomTemplates] = useState<CustomTemplateData[]>([]);
  const [isLoadingCustomTemplates, setIsLoadingCustomTemplates] = useState(false);
  const [selectedGraphicForPlacement, setSelectedGraphicForPlacement] = useState<GraphicAsset | null>(null);
  const [isUserInteraction, setIsUserInteraction] = useState(false);
  // Local frame selection so UI updates immediately when clicking (avoids depending on parent re-render)
  const [localImageFrame, setLocalImageFrame] = useState<ImageFrameType>(selectedImageFrame);
  const [fontSize, setFontSize] = useState(currentTypography.fontSize || 16);
  const [lineHeight, setLineHeight] = useState(currentTypography.lineHeight || 1.7);
  const [letterSpacing, setLetterSpacing] = useState(currentTypography.letterSpacing || 0);
  const [showFontFamily, setShowFontFamily] = useState(false);
  const [showFontSize, setShowFontSize] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showElementBgColorPicker, setShowElementBgColorPicker] = useState(false);
  const [customColor, setCustomColor] = useState(currentFormatting.fontColor || '#000000');
  const [customBackgroundColor, setCustomBackgroundColor] = useState(
    selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor)
      ? selectedBackgroundColor
      : '#FAFAF7'
  );

  // Graphics state
  const [graphicsList, setGraphicsList] = useState<GraphicAsset[]>([]);
  const [isLoadingGraphics, setIsLoadingGraphics] = useState(false);

  const toolbarRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Get template config - handle both predefined and custom templates
  const templateConfig = selectedTemplate in TRIFOLD_TEMPLATES
    ? TRIFOLD_TEMPLATES[selectedTemplate as TrifoldTemplateType]
    : null; // Custom templates will be handled by the parent component

  // Update custom background color when selectedBackgroundColor changes
  useEffect(() => {
    if (selectedBackgroundColor) {
      const isPredefined = BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor);
      if (!isPredefined) {
        setCustomBackgroundColor(selectedBackgroundColor);
      } else {
        setCustomBackgroundColor('#FAFAF7');
      }
    } else {
      setCustomBackgroundColor('#FAFAF7');
    }
  }, [selectedBackgroundColor]);

  // Update custom color when formatting changes
  useEffect(() => {
    if (currentFormatting.fontColor) {
      setCustomColor(currentFormatting.fontColor);
    }
  }, [currentFormatting.fontColor]);

  // Keep local frame selection in sync with parent (e.g. when loading saved data)
  useEffect(() => {
    setLocalImageFrame(selectedImageFrame);
  }, [selectedImageFrame]);

  // When user changes frame locally, sync to parent so canvas images update
  useEffect(() => {
    // Always notify parent when local frame changes (parent will handle deduplication if needed)
    if (onImageFrameChange) {
      onImageFrameChange(localImageFrame);
    }
  }, [localImageFrame, onImageFrameChange]);

  // Fetch custom templates when custom templates panel is opened
  useEffect(() => {
    let cancelled = false;
    if (activePanel === 'customTemplates' && !isLoadingCustomTemplates) {
      // Always fetch when panel opens to ensure fresh data
      const fetchTemplates = async () => {
        setIsLoadingCustomTemplates(true);
        try {
          // Use dedicated custom templates API (separate from predefined templates)
          const response = await appServiceInstance.getActiveCustomTemplates();

          if (cancelled) return;
          if (response?.status === 200) {
            // Custom templates API returns: { customTemplates: [...] }
            const templatesData = response.data?.data?.customTemplates || response.data?.customTemplates || [];
            // Custom templates come exactly as created in admin - no conversion needed
            // They already have: name, description, category, panels, colorScheme, fonts, etc.
            const templates = templatesData
              .filter((t: any) => {
                // EXCLUDE BOOKLETS: They should only appear in the Booklet editor
                const isBooklet = t.type === 'booklet' ||
                  t.templateData != null ||
                  t.panels?.backCover?.elements?.some((el: any) => el.id === 'BOOKLET_DATA_MARKER');

                if (isBooklet) return false;

                // Filter: must have panels (required for rendering)
                const hasPanels = t.panels && typeof t.panels === 'object' && Object.keys(t.panels).length > 0;
                return hasPanels;
              })
              .map((t: any) => {
                // Return template exactly as stored - no transformation needed
                // This ensures the exact template structure created in admin is preserved
                return {
                  id: t._id || t.id,
                  _id: t._id || t.id,
                  name: t.name || 'Unnamed Template',
                  description: t.description || '',
                  category: t.category || 'design',
                  colorScheme: t.colorScheme,
                  fonts: t.fonts,
                  panels: t.panels, // Exact panels structure from admin
                  previewImage: t.previewImage || null,
                  isActive: t.isActive !== undefined ? t.isActive : true,
                  createdAt: t.createdAt,
                  updatedAt: t.updatedAt,
                };
              });
            setCustomTemplates(templates);
          }
        } catch (error) {
          if (!cancelled) console.error('Failed to fetch custom templates:', error);
        } finally {
          if (!cancelled) setIsLoadingCustomTemplates(false);
        }
      };

      fetchTemplates();
    }
    return () => { cancelled = true; };
  }, [activePanel]);

  // Fetch graphics when images panel is opened for custom templates
  useEffect(() => {
    if (activePanel === 'images' && isCustomTemplate(selectedTemplate)) {
      const fetchGraphics = async () => {
        const tId = customTemplateData?.id || customTemplateData?._id || (isCustomTemplate(selectedTemplate) ? selectedTemplate : undefined);
        if (!tId) return;

        setIsLoadingGraphics(true);
        try {
          const response = await appServiceInstance.getAllTemplateGraphics({
            templateId: tId,
            templateType: 'trifold'
          });
          if (response?.status === 200 && response.data?.data?.graphics) {
            setGraphicsList(response.data.data.graphics.map((g: any) => ({
              name: g.name,
              path: g.url,
              category: g.category || 'Decorative'
            })));
          }
        } catch (error) {
          console.error('Failed to fetch graphics:', error);
        } finally {
          setIsLoadingGraphics(false);
        }
      };

      fetchGraphics();
    }
  }, [activePanel, selectedTemplate]);

  // Sync activePanel with activeTool (only if not from user interaction)
  useEffect(() => {
    if (isUserInteraction) {
      // Skip sync if user just clicked a button - let handleToolClick manage state
      // Reset flag after a brief delay to allow state to settle
      const timer = setTimeout(() => setIsUserInteraction(false), 0);
      return () => clearTimeout(timer);
    }

    if (activeTool === 'text') {
      setActivePanel('text');
    } else if (activeTool === 'images') {
      setActivePanel('images');
    } else if (activeTool === 'frames') {
      setActivePanel('frames');
    } else if (activeTool === 'settings') {
      setActivePanel('templates');
    } else if (activeTool === 'colors') {
      setActivePanel('colors');
    } else if (activeTool === 'customTemplates') {
      setActivePanel('customTemplates');
    } else if (activeTool === '' || activeTool === undefined) {
      setActivePanel(null);
    }
  }, [activeTool, isUserInteraction]);

  // Close panels when clicking outside (disabled in sidebar mode — panels stay open until tab switch)
  useEffect(() => {
    if (mode === 'sidebar') return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // Don't close if clicking inside toolbar or panel
      if (toolbarRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }

      // Don't close if clicking inside formatting dropdowns
      if (target.closest('.formatting-dropdown')) {
        return;
      }

      setActivePanel(null);
      setShowFontFamily(false);
      setShowFontSize(false);
      setShowColorPicker(false);
    };

    if (activePanel) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [activePanel, mode]);

  const handleToolClick = (panel: 'text' | 'images' | 'frames' | 'colors' | 'templates' | 'customTemplates') => {
    // Mark as user interaction to prevent sync effect from interfering
    setIsUserInteraction(true);

    // Always set the panel state immediately for responsive UI
    if (activePanel === panel) {
      // Toggle off if clicking the same panel
      setActivePanel(null);
      if (onToolChange) {
        onToolChange('');
      }
    } else {
      // Switch to the clicked panel immediately
      setActivePanel(panel);
      if (onToolChange) {
        if (panel === 'templates') {
          onToolChange('settings');
        } else if (panel === 'customTemplates') {
          onToolChange('customTemplates');
        } else if (panel === 'colors') {
          onToolChange('colors');
        } else if (panel === 'frames') {
          onToolChange('frames');
        } else {
          onToolChange(panel);
        }
      }
    }
  };

  const handleSaveClick = () => {
    setActivePanel(null);
    onSave();
  };

  const handlePreviewClick = () => {
    setActivePanel(null);
    onPreview();
  };

  const adjustFontSize = (direction: 'increase' | 'decrease') => {
    if (!onFontSizeChange) return;
    const currentSize = currentFormatting.fontSize || '12pt';
    const sizeMatch = currentSize.match(/(\d+)(pt|px|em)/);
    if (sizeMatch) {
      const value = parseInt(sizeMatch[1]);
      const unit = sizeMatch[2];
      const newValue = direction === 'increase' ? value + 2 : Math.max(8, value - 2);
      onFontSizeChange(`${newValue}${unit}`);
    }
  };

  // Render Text Panel
  const renderTextPanel = () => (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Text Formatting</h3>
        {activeField && onCloseField && (
          <button
            onClick={onCloseField}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="Close field editing"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        )}
      </div>

      {activeField && (
        <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700 truncate" title={activeField}>
          Editing: {activeField.split('.').pop()}
        </div>
      )}

      {/* Font Family */}
      <div className="relative formatting-dropdown">
        <label className="text-xs text-gray-600 mb-2 block">Font Family</label>
        <button
          onClick={() => {
            setShowFontFamily(!showFontFamily);
            setShowFontSize(false);
            setShowColorPicker(false);
          }}
          className="w-full flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors text-sm text-left"
        >
          <Type className="w-4 h-4 shrink-0" />
          <span className="flex-1 truncate">
            {activeField
              ? (FONT_FAMILIES.find(f => f.value === currentFormatting.fontFamily)?.label || 'Font Family')
              : (currentTypography.fontFamily ? FONT_FAMILIES.find(f => f.value === currentTypography.fontFamily)?.label || 'Font Family' : 'Font Family')
            }
          </span>
        </button>
        {showFontFamily && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-[11000] max-h-80 overflow-y-auto">
            <div className="px-3 py-2 bg-gray-50 border-b border-gray-200 sticky top-0">
              <span className="text-xs font-semibold text-gray-600 uppercase">Serif Fonts</span>
            </div>
            {FONT_FAMILIES.filter(f => f.value.includes('serif') && !f.value.includes('monospace')).map((font) => (
              <button
                key={font.value}
                onClick={() => {
                  if (activeField) {
                    onFontFamilyChange?.(font.value);
                  } else {
                    onTypographyChange?.('fontFamily', font.value);
                  }
                  setShowFontFamily(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors text-sm"
                style={{ fontFamily: font.value }}
              >
                {font.label}
              </button>
            ))}
            <div className="px-3 py-2 bg-gray-50 border-b border-t border-gray-200 sticky top-0">
              <span className="text-xs font-semibold text-gray-600 uppercase">Sans-Serif Fonts</span>
            </div>
            {FONT_FAMILIES.filter(f => f.value.includes('sans-serif')).map((font) => (
              <button
                key={font.value}
                onClick={() => {
                  if (activeField) {
                    onFontFamilyChange?.(font.value);
                  } else {
                    onTypographyChange?.('fontFamily', font.value);
                  }
                  setShowFontFamily(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors text-sm"
                style={{ fontFamily: font.value }}
              >
                {font.label}
              </button>
            ))}
            <div className="px-3 py-2 bg-gray-50 border-b border-t border-gray-200 sticky top-0">
              <span className="text-xs font-semibold text-gray-600 uppercase">Script & Display</span>
            </div>
            {FONT_FAMILIES.filter(f => f.value.includes('cursive')).map((font) => (
              <button
                key={font.value}
                onClick={() => {
                  if (activeField) {
                    onFontFamilyChange?.(font.value);
                  } else {
                    onTypographyChange?.('fontFamily', font.value);
                  }
                  setShowFontFamily(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors text-sm"
                style={{ fontFamily: font.value }}
              >
                {font.label}
              </button>
            ))}
            <div className="px-3 py-2 bg-gray-50 border-b border-t border-gray-200 sticky top-0">
              <span className="text-xs font-semibold text-gray-600 uppercase">Monospace</span>
            </div>
            {FONT_FAMILIES.filter(f => f.value.includes('monospace')).map((font) => (
              <button
                key={font.value}
                onClick={() => {
                  if (activeField) {
                    onFontFamilyChange?.(font.value);
                  } else {
                    onTypographyChange?.('fontFamily', font.value);
                  }
                  setShowFontFamily(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors text-sm"
                style={{ fontFamily: font.value }}
              >
                {font.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Font Size */}
      <div className="relative formatting-dropdown">
        <label className="text-xs text-gray-600 mb-2 block">Font Size</label>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (activeField) {
                adjustFontSize('decrease');
              } else {
                const newSize = Math.max(8, (currentTypography.fontSize || 16) - 2);
                setFontSize(newSize);
                onTypographyChange?.('fontSize', newSize);
              }
            }}
            className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setShowFontSize(!showFontSize);
              setShowFontFamily(false);
              setShowColorPicker(false);
            }}
            className="flex-1 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors text-sm min-w-[80px]"
          >
            {activeField
              ? (currentFormatting.fontSize || '12pt')
              : `${currentTypography.fontSize || 16}pt`
            }
          </button>
          <button
            onClick={() => {
              if (activeField) {
                adjustFontSize('increase');
              } else {
                const newSize = Math.min(72, (currentTypography.fontSize || 16) + 2);
                setFontSize(newSize);
                onTypographyChange?.('fontSize', newSize);
              }
            }}
            className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {showFontSize && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-[11000] max-h-60 overflow-y-auto">
            {FONT_SIZES.map((size) => (
              <button
                key={size}
                onClick={() => {
                  if (activeField) {
                    onFontSizeChange?.(size);
                  } else {
                    const sizeNum = parseInt(size.replace('pt', ''));
                    setFontSize(sizeNum);
                    onTypographyChange?.('fontSize', sizeNum);
                  }
                  setShowFontSize(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors text-sm"
                style={{ fontSize: size }}
              >
                {size}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Font Color */}
      <div className="relative formatting-dropdown">
        <label className="text-xs text-gray-600 mb-2 block">Text Color</label>
        <button
          onClick={() => {
            setShowColorPicker(!showColorPicker);
            setShowFontFamily(false);
            setShowFontSize(false);
          }}
          className="w-full flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
        >
          <Palette className="w-4 h-4 shrink-0" />
          <div
            className="w-6 h-6 rounded border-2 border-gray-300 shrink-0"
            style={{ backgroundColor: activeField ? (currentFormatting.fontColor || '#000000') : '#000000' }}
          />
          <span className="flex-1 text-sm text-left">
            {activeField
              ? (currentFormatting.fontColor || '#000000')
              : '#000000'
            }
          </span>
        </button>
        {showColorPicker && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-[11000] p-4">
            <div className="grid grid-cols-5 gap-2 mb-3">
              {COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    if (activeField) {
                      onFontColorChange?.(color);
                    } else {
                      onColorChange?.('text', color);
                    }
                    setShowColorPicker(false);
                  }}
                  className="w-10 h-10 rounded border-2 border-gray-300 hover:border-blue-500 transition-colors"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={customColor}
                onChange={(e) => {
                  setCustomColor(e.target.value);
                  if (activeField) {
                    onFontColorChange?.(e.target.value);
                  } else {
                    onColorChange?.('text', e.target.value);
                  }
                }}
                className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
              />
              <input
                type="text"
                value={customColor}
                onChange={(e) => {
                  setCustomColor(e.target.value);
                  if (activeField) {
                    onFontColorChange?.(e.target.value);
                  } else {
                    onColorChange?.('text', e.target.value);
                  }
                }}
                placeholder="#000000"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Line Height */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs text-gray-600">Line Height</label>
          <span className="text-xs font-medium text-gray-700">
            {activeField && currentFormatting.lineHeight
              ? currentFormatting.lineHeight
              : lineHeight.toFixed(1)
            }
          </span>
        </div>
        <input
          type="range"
          min="1"
          max="3"
          step="0.1"
          value={activeField && currentFormatting.lineHeight
            ? parseFloat(currentFormatting.lineHeight)
            : lineHeight
          }
          onChange={(e) => {
            const newHeight = parseFloat(e.target.value);
            if (activeField) {
              onLineHeightChange?.(newHeight.toString());
            } else {
              setLineHeight(newHeight);
              onTypographyChange?.('lineHeight', newHeight);
            }
          }}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>1.0</span>
          <span>2.0</span>
          <span>3.0</span>
        </div>
      </div>

      {/* Letter Spacing */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs text-gray-600">Letter Spacing</label>
          <span className="text-xs font-medium text-gray-700">
            {activeField && currentFormatting.letterSpacing
              ? currentFormatting.letterSpacing
              : (letterSpacing > 0 ? `+${letterSpacing}` : letterSpacing) + 'px'
            }
          </span>
        </div>
        <input
          type="range"
          min="-2"
          max="5"
          step="0.1"
          value={activeField && currentFormatting.letterSpacing
            ? parseFloat(currentFormatting.letterSpacing.replace('px', ''))
            : letterSpacing
          }
          onChange={(e) => {
            const newSpacing = parseFloat(e.target.value);
            if (activeField) {
              onLetterSpacingChange?.(`${newSpacing}px`);
            } else {
              setLetterSpacing(newSpacing);
              onTypographyChange?.('letterSpacing', newSpacing);
            }
          }}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>-2px</span>
          <span>0px</span>
          <span>+5px</span>
        </div>
      </div>

      {/* Element Background Color - Only for custom templates where boxes are more common */}
      {activeField && isCustomTemplate(selectedTemplate) && (
        <div className="relative formatting-dropdown">
          <label className="text-xs text-gray-600 mb-2 block">Box Background</label>
          <button
            onClick={() => {
              setShowElementBgColorPicker(!showElementBgColorPicker);
              setShowColorPicker(false);
              setShowFontFamily(false);
              setShowFontSize(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
          >
            <Palette className="w-4 h-4 shrink-0" />
            <div
              className="w-6 h-6 rounded border-2 border-gray-300 shrink-0"
              style={{ backgroundColor: currentFormatting.backgroundColor || 'transparent' }}
            />
            <span className="flex-1 text-sm text-left">
              {currentFormatting.backgroundColor || 'Transparent'}
            </span>
          </button>
          {showElementBgColorPicker && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-300 rounded-lg shadow-lg z-[11000] p-4">
              <div className="grid grid-cols-5 gap-2 mb-3">
                <button
                  onClick={() => {
                    onElementBackgroundColorChange?.('transparent');
                    setShowElementBgColorPicker(false);
                  }}
                  className="w-10 h-10 rounded border-2 border-gray-300 hover:border-blue-500 transition-colors bg-white flex items-center justify-center"
                  title="Transparent"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      onElementBackgroundColorChange?.(color);
                      setShowElementBgColorPicker(false);
                    }}
                    className="w-10 h-10 rounded border-2 border-gray-300 hover:border-blue-500 transition-colors"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={currentFormatting.backgroundColor && isValidColor(currentFormatting.backgroundColor) ? colorToHex(currentFormatting.backgroundColor) : '#FFFFFF'}
                  onChange={(e) => {
                    onElementBackgroundColorChange?.(e.target.value);
                  }}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={currentFormatting.backgroundColor || ''}
                  onChange={(e) => {
                    onElementBackgroundColorChange?.(e.target.value);
                  }}
                  placeholder="transparent or #ffffff"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Frame options for images only (not graphics)
  const FRAME_OPTIONS: { id: ImageFrameType; label: string; icon: React.ElementType }[] = [
    { id: 'square', label: 'Square', icon: Square },
    { id: 'rectangle', label: 'Rectangle', icon: RectangleHorizontal },
    { id: 'oval', label: 'Oval', icon: CircleDot },
    { id: 'circle', label: 'Circle', icon: Circle },
  ];

  // Render Frames Panel (image shapes only)
  const renderFramesPanel = () => (
    <div className="space-y-4 p-4">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
        <Square className="w-4 h-4 text-indigo-600" />
        Image Frames
      </h3>
      <p className="text-xs text-gray-500">Choose a shape for template images. Applies to photos only, not graphics.</p>
      <div className="grid grid-cols-2 gap-3">
        {FRAME_OPTIONS.map(({ id, label, icon: Icon }) => {
          const isSelected = localImageFrame === id;
          return (
            <button
              key={id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setLocalImageFrame(id);
              }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${isSelected
                ? 'border-indigo-600 bg-indigo-50 shadow-md'
                : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                }`}
              title={label}
            >
              <div
                className={`w-12 h-12 flex items-center justify-center rounded-lg ${isSelected ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'
                  }`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-gray-700">{label}</span>
              {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
            </button>
          );
        })}
      </div>
    </div>
  );

  // Render Images Panel (Behaves differently for Predefined vs Custom templates)
  const renderImagesPanel = () => {
    const isCustom = isCustomTemplate(selectedTemplate);

    // PREDEFINED TEMPLATES: Show the "Old Way" - simple field selection for photos
    if (!isCustom) {
      return (
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-blue-600" />
              Template Photos
            </h3>
          </div>
          <p className="text-[11px] text-gray-500 leading-tight">
            Select a specific section below to upload or change its primary photo.
          </p>

          <div className="space-y-2 mt-4">
            {PREDEFINED_TEMPLATE_IMAGES.map((img) => (
              <button
                key={img.id}
                onClick={(e) => {
                  e.preventDefault();
                  onImageSelect?.(img.id);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl border-2 border-gray-100 bg-white hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-500 transition-colors shadow-sm">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-800 group-hover:text-blue-700">{img.label}</div>
                    <div className="text-[10px] text-gray-500">{img.description}</div>
                  </div>
                </div>
                <PlusCircle className="w-4 h-4 text-gray-300 group-hover:text-blue-400" />
              </button>
            ))}
          </div>

          <div className="mt-8 pt-4 border-t border-gray-100">
            <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 flex gap-4">
              <Sparkles className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-purple-900">Add Doves, Crosses & More</p>
                <p className="text-[10px] text-purple-800 leading-relaxed">
                  Decorative graphics require a <strong>Custom Template</strong>. Click the "Custom" tool at the end of the toolbar to switch designs and unlock graphic placement!
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // CUSTOM TEMPLATES: Show the new Graphics & Symbols workflow
    if (selectedGraphicForPlacement) {
      return (
        <div className="p-4 space-y-5">
          {/* Header */}
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <button
              onClick={() => setSelectedGraphicForPlacement(null)}
              className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-700"
              title="Back to graphics list"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3">
              <img
                src={selectedGraphicForPlacement.path}
                alt="Selected"
                className="w-8 h-8 object-contain bg-gray-50 rounded border border-gray-200 p-1"
              />
              <div>
                <h3 className="text-sm font-semibold text-gray-800">Place Graphic</h3>
                <p className="text-[10px] text-gray-500">Select a panel below</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Visual Map: Outside */}
            <div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block pl-1">Outside View</span>
              <div className="flex gap-2 w-full h-24">
                {/* Outside Left (Flap) */}
                <button
                  onClick={() => {
                    onAddGraphic?.(selectedGraphicForPlacement, { page: 'outside', section: 'left' });
                    setSelectedGraphicForPlacement(null);
                  }}
                  className="flex-1 border-2 border-dashed border-gray-300 rounded-l-lg bg-gray-50 hover:bg-blue-50 hover:border-blue-400 hover:border-solid transition-all group flex flex-col items-center justify-center p-1 relative overflow-hidden"
                  title="Inside Flap"
                >
                  <div className="absolute inset-0 bg-blue-100 opacity-0 group-hover:opacity-20 transition-opacity" />
                  <span className="text-xs font-semibold text-gray-600 group-hover:text-blue-700">Flap</span>
                  <span className="text-[9px] text-gray-400 group-hover:text-blue-600">(Left)</span>
                </button>

                {/* Outside Center (Back Cover) */}
                <button
                  onClick={() => {
                    onAddGraphic?.(selectedGraphicForPlacement, { page: 'outside', section: 'center' });
                    setSelectedGraphicForPlacement(null);
                  }}
                  className="flex-1 border-2 border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-500 hover:shadow-md transition-all group flex flex-col items-center justify-center p-1 z-10"
                  title="Back Cover"
                >
                  <span className="text-xs font-bold text-gray-700 group-hover:text-blue-700">Back</span>
                  <span className="text-[9px] text-gray-400 group-hover:text-blue-600">Cover</span>
                </button>

                {/* Outside Right (Front Cover) */}
                <button
                  onClick={() => {
                    onAddGraphic?.(selectedGraphicForPlacement, { page: 'outside', section: 'right' });
                    setSelectedGraphicForPlacement(null);
                  }}
                  className="flex-1 border-2 border-blue-200 bg-blue-50/30 rounded-r-lg hover:bg-blue-100 hover:border-blue-600 hover:shadow-md transition-all group flex flex-col items-center justify-center p-1 relative overflow-hidden"
                  title="Front Cover"
                >
                  <div className="absolute top-0 right-0 p-1">
                    <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
                  </div>
                  <span className="text-sm font-extrabold text-blue-900 group-hover:scale-110 transition-transform">Front</span>
                  <span className="text-[10px] text-blue-700">Cover</span>
                </button>
              </div>
            </div>

            {/* Visual Map: Inside */}
            <div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block pl-1">Inside View</span>
              <div className="flex gap-2 w-full h-24">
                {/* Inside Left */}
                <button
                  onClick={() => {
                    onAddGraphic?.(selectedGraphicForPlacement, { page: 'inside', section: 'left' });
                    setSelectedGraphicForPlacement(null);
                  }}
                  className="flex-1 border-2 border-gray-200 rounded-l-lg bg-white hover:bg-purple-50 hover:border-purple-500 transition-all group flex flex-col items-center justify-center p-1"
                >
                  <span className="text-xs font-medium text-gray-600 group-hover:text-purple-700">Left</span>
                  <span className="text-[9px] text-gray-400 group-hover:text-purple-600">Order</span>
                </button>

                {/* Inside Center */}
                <button
                  onClick={() => {
                    onAddGraphic?.(selectedGraphicForPlacement, { page: 'inside', section: 'center' });
                    setSelectedGraphicForPlacement(null);
                  }}
                  className="flex-1 border-2 border-gray-200 bg-white hover:bg-purple-50 hover:border-purple-500 transition-all group flex flex-col items-center justify-center p-1"
                >
                  <span className="text-xs font-bold text-gray-800 group-hover:text-purple-700">Center</span>
                  <span className="text-[9px] text-gray-400 group-hover:text-purple-600">Obituary</span>
                </button>

                {/* Inside Right */}
                <button
                  onClick={() => {
                    onAddGraphic?.(selectedGraphicForPlacement, { page: 'inside', section: 'right' });
                    setSelectedGraphicForPlacement(null);
                  }}
                  className="flex-1 border-2 border-gray-200 rounded-r-lg bg-white hover:bg-purple-50 hover:border-purple-500 transition-all group flex flex-col items-center justify-center p-1"
                >
                  <span className="text-xs font-medium text-gray-600 group-hover:text-purple-700">Right</span>
                  <span className="text-[9px] text-gray-400 group-hover:text-purple-600">Ackn.</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Default view for Custom Templates: Grid of Graphics
    return (
      <div className="space-y-4 p-4">
        <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-600" />
          Graphics & Symbols
        </h3>
        <p className="text-[11px] text-gray-500 leading-tight">
          Select a graphic to add it to your obituary. You can resize and move it after placing.
        </p>
        <div className="grid grid-cols-3 gap-3">
          {isLoadingGraphics ? (
            <div className="col-span-3 py-8 flex flex-col items-center justify-center text-gray-400">
              <div className="w-6 h-6 border-2 border-gray-200 border-t-purple-500 rounded-full animate-spin mb-2" />
              <span className="text-xs">Loading graphics...</span>
            </div>
          ) : graphicsList.length === 0 ? (
            <div className="col-span-3 py-8 text-center bg-gray-50 rounded-lg border border-dashed border-gray-200">
              <Sparkles className="w-6 h-6 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500 font-medium">No graphics found</p>
              <p className="text-[10px] text-gray-400">Upload graphics in Admin &gt; Templates</p>
            </div>
          ) : (
            graphicsList.map((graphic) => (
              <button
                key={graphic.path} // Use path as key since name might be duplicate
                onClick={() => setSelectedGraphicForPlacement(graphic)}
                className="flex flex-col items-center p-2 bg-white border border-gray-200 rounded-lg hover:border-purple-500 hover:shadow-md hover:scale-105 transition-all group relative aspect-square justify-center"
                title={graphic.name}
              >
                <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-md group-hover:bg-purple-50 transition-colors p-2">
                  <img
                    src={graphic.path}
                    alt={graphic.name}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    );
  };

  // Render Colors Panel
  const renderColorsPanel = () => (
    <div className="space-y-4 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
        <Palette className="w-4 h-4 text-purple-600" />
        Paper Background Color
      </h3>

      {onBackgroundColorChange && (
        <>
          {/* Custom Color Picker */}
          <div className="mb-4 pb-4 border-b border-gray-200">
            <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Custom Color
              {selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor) && (
                <Check className="w-3.5 h-3.5 text-purple-600" />
              )}
            </h4>
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="color"
                  value={customBackgroundColor && isValidColor(customBackgroundColor) ? colorToHex(customBackgroundColor) : '#FAFAF7'}
                  onChange={(e) => {
                    const newColor = e.target.value;
                    setCustomBackgroundColor(newColor);
                    onBackgroundColorChange(newColor);
                  }}
                  className="w-12 h-10 rounded-lg border-2 border-gray-300 cursor-pointer hover:border-purple-400 transition-colors"
                  style={{
                    borderColor: selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor)
                      ? '#9333EA'
                      : undefined
                  }}
                  title="Pick a custom background color"
                />
              </div>
              <input
                type="text"
                value={customBackgroundColor}
                onChange={(e) => {
                  const newColor = e.target.value;
                  setCustomBackgroundColor(newColor);

                  if (newColor.trim() && isValidColor(newColor.trim())) {
                    const hexColor = colorToHex(newColor.trim());
                    const colorInput = e.target.parentElement?.querySelector('input[type="color"]') as HTMLInputElement;
                    if (colorInput) {
                      colorInput.value = hexColor;
                    }
                    // Use the normalized hex color to ensure exact color match
                    onBackgroundColorChange(hexColor);
                  } else if (newColor.trim() === '') {
                    onBackgroundColorChange('');
                  }
                }}
                onBlur={(e) => {
                  const newColor = e.target.value.trim();
                  if (newColor && !isValidColor(newColor)) {
                    const lastValid = selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor)
                      ? selectedBackgroundColor
                      : '#FAFAF7';
                    setCustomBackgroundColor(lastValid);
                    if (lastValid !== '#FAFAF7') {
                      onBackgroundColorChange(lastValid);
                    }
                  } else if (newColor && isValidColor(newColor)) {
                    const hexColor = colorToHex(newColor);
                    const colorInput = e.target.parentElement?.querySelector('input[type="color"]') as HTMLInputElement;
                    if (colorInput) {
                      colorInput.value = hexColor;
                    }
                    // Use the normalized hex color to ensure exact color match
                    onBackgroundColorChange(hexColor);
                  } else if (!newColor) {
                    onBackgroundColorChange('');
                  }
                }}
                placeholder="#FAFAF7, rgb(250,250,247), hsl(60,50%,97%)"
                className={`flex-1 px-3 py-2 text-xs bg-gray-50 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor)
                  ? 'border-purple-500'
                  : 'border-gray-300'
                  }`}
                title="Enter color in any format: hex (#FAFAF7), rgb(250,250,247), rgba(250,250,247,1), hsl(60,50%,97%), or named color (white, blue, etc.)"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Enter color in hex (#FAFAF7), rgb/rgba, hsl/hsla, or named colors
            </p>
          </div>

          {/* Predefined Colors */}
          <div className="grid grid-cols-2 gap-2 max-h-[280px] overflow-y-auto pr-1">
            {BACKGROUND_COLOR_LIST.map((bgColor) => {
              // Normalize predefined color to uppercase hex for exact match
              const normalizedColor = colorToHex(bgColor.color);
              const isSelected = selectedBackgroundColor === bgColor.color || selectedBackgroundColor === normalizedColor;
              return (
                <button
                  key={bgColor.id}
                  onClick={() => onBackgroundColorChange(normalizedColor)}
                  className={`relative p-2.5 rounded-lg border-2 transition-all duration-200 hover:shadow-md ${isSelected
                    ? 'border-purple-600 shadow-lg ring-2 ring-purple-200'
                    : 'border-gray-200 hover:border-purple-300'
                    }`}
                  style={{
                    backgroundColor: bgColor.color,
                    color: bgColor.textColor
                  }}
                  title={bgColor.description}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">{bgColor.name}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5" style={{ color: bgColor.textColor }} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedBackgroundColor && (
            <button
              onClick={() => {
                onBackgroundColorChange('');
                setCustomBackgroundColor('#FAFAF7');
              }}
              className="mt-3 w-full px-3 py-2 text-xs text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <X className="w-3 h-3" />
              Reset to Template Default
            </button>
          )}
        </>
      )}
    </div>
  );

  // Render Custom Templates Panel
  const renderCustomTemplatesPanel = () => {
    // Debug log to see what's happening
    if (isLoadingCustomTemplates) {
      return (
        <div className="space-y-4 p-4">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-600" />
            Custom Templates
          </h3>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        </div>
      );
    }

    if (customTemplates.length === 0) {
      return (
        <div className="space-y-4 p-4">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-600" />
            Custom Templates
          </h3>
          <div className="text-center py-8 text-gray-500">
            <Sparkles className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No custom templates available</p>
            <p className="text-xs mt-1">Create custom templates in the Template Builder</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4 p-4">
        <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-600" />
          Custom Templates
        </h3>
        <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[calc(80vh-200px)] pr-1">
          {customTemplates.map((template) => {
            const isSelected = isCustomTemplate(selectedTemplate) && (selectedTemplate === template.id || selectedTemplate === template._id);

            return (
              <button
                key={template.id || template._id}
                onClick={() => {
                  const templateId = template.id || template._id;
                  if (onTemplateChange) {
                    onTemplateChange(templateId);
                  }
                }}
                className={`relative p-3 rounded-lg border-2 transition-all duration-200 text-left bg-white hover:shadow-md ${isSelected
                  ? 'border-purple-600 shadow-lg ring-2 ring-purple-200'
                  : 'border-gray-200 hover:border-purple-300'
                  }`}
              >
                {/* Mini Trifold Preview */}
                <div className="flex gap-1 mb-3 rounded-lg overflow-hidden shadow-lg border-2 border-gray-200 bg-white">
                  {/* Panel 1 - Left (Back Cover) */}
                  <div
                    className="h-28 flex-1 flex flex-col items-center justify-center text-center p-1.5 relative overflow-hidden"
                    style={{
                      background: template.colorScheme?.background || '#FEFBF7',
                      borderRight: `2px solid ${template.colorScheme?.accent || '#D4AF37'}60`,
                    }}
                  >
                    <div className="relative z-10 w-full space-y-1">
                      <div
                        className="h-1 w-10 mx-auto rounded"
                        style={{ backgroundColor: template.colorScheme?.primary || '#425586' }}
                      />
                      <div
                        className="text-[7px] font-bold leading-tight"
                        style={{
                          color: template.colorScheme?.text || '#1F2937',
                          fontFamily: template.fonts?.heading || "'Playfair Display', serif"
                        }}
                      >
                        Title
                      </div>
                      <div
                        className="text-[6px] leading-tight"
                        style={{
                          color: template.colorScheme?.secondary || '#4A90E2',
                          fontFamily: template.fonts?.body || "'Lato', sans-serif"
                        }}
                      >
                        Location
                      </div>
                      <div
                        className="h-4 w-8 mx-auto rounded border-2 mt-1"
                        style={{
                          backgroundColor: template.colorScheme?.background || '#FFFFFF',
                          borderColor: template.colorScheme?.accent || '#D4AF37'
                        }}
                      />
                    </div>
                  </div>
                  {/* Panel 2 - Center */}
                  <div
                    className="h-28 flex-1 flex flex-col items-center justify-center text-center p-1.5 relative overflow-hidden"
                    style={{
                      background: template.colorScheme?.background || '#FEFBF7',
                      borderRight: `2px solid ${template.colorScheme?.accent || '#D4AF37'}60`,
                    }}
                  >
                    <div className="relative z-10 w-full space-y-1">
                      <div
                        className="text-[7px] font-bold mb-0.5 leading-tight"
                        style={{
                          color: template.colorScheme?.primary || '#425586',
                          fontFamily: template.fonts?.heading || "'Playfair Display', serif"
                        }}
                      >
                        Service
                      </div>
                      <div
                        className="h-1 w-8 mx-auto rounded mb-1"
                        style={{ backgroundColor: template.colorScheme?.accent || '#D4AF37' }}
                      />
                      <div
                        className="text-[6px] space-y-0.5 leading-tight"
                        style={{
                          color: template.colorScheme?.text || '#1F2937',
                          fontFamily: template.fonts?.body || "'Lato', sans-serif"
                        }}
                      >
                        <div>Date</div>
                        <div>Time</div>
                      </div>
                      <div
                        className="h-3 w-7 mx-auto rounded mt-1 border-2"
                        style={{
                          backgroundColor: (template.colorScheme?.accent || '#D4AF37') + '40',
                          borderColor: template.colorScheme?.accent || '#D4AF37'
                        }}
                      />
                    </div>
                  </div>
                  {/* Panel 3 - Right */}
                  <div
                    className="h-28 flex-1 flex flex-col items-center justify-center text-center p-1.5 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(180deg, ${template.colorScheme?.primary || '#425586'} 0%, ${template.colorScheme?.text || '#1F2937'} 100%)`,
                    }}
                  >
                    <div className="relative z-10 w-full space-y-1">
                      <div
                        className="text-[6px] mb-0.5 leading-tight font-semibold"
                        style={{
                          color: 'rgba(255,255,255,0.95)',
                          fontFamily: template.fonts?.heading || "'Playfair Display', serif"
                        }}
                      >
                        IN MEMORY
                      </div>
                      <div
                        className="h-5 w-7 mx-auto rounded border-2 mb-1"
                        style={{
                          backgroundColor: template.colorScheme?.background || '#FFFFFF',
                          borderColor: 'rgba(255,255,255,0.8)'
                        }}
                      />
                      <div
                        className="text-[7px] font-bold leading-tight"
                        style={{
                          color: 'white',
                          fontFamily: template.fonts?.heading || "'Playfair Display', serif"
                        }}
                      >
                        Name
                      </div>
                      <div
                        className="h-0.5 w-5 mx-auto rounded mt-0.5"
                        style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}
                      />
                      <div
                        className="text-[6px] leading-tight"
                        style={{
                          color: 'rgba(255,255,255,0.9)',
                          fontFamily: template.fonts?.body || "'Lato', sans-serif"
                        }}
                      >
                        Dates
                      </div>
                    </div>
                  </div>
                </div>

                {/* Template Info */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate mb-1">{template.name}</p>
                    <p className="text-[10px] text-gray-500 line-clamp-2 leading-tight">{template.description || 'Custom template'}</p>
                  </div>
                  {isSelected && (
                    <div className="shrink-0 mt-0.5">
                      <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center shadow-md">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Render Templates Panel
  const renderTemplatesPanel = () => (
    <div className="space-y-4 p-4">
      {onTemplateChange && (
        <>
          <h3 className="text-xs font-semibold text-gray-700">Templates</h3>
          <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[calc(80vh-200px)] pr-1">
            {Object.entries(TRIFOLD_TEMPLATES)
              .filter(([key, template]) => template.category === 'design')
              .map(([key, template]) => {
                const isSelected = selectedTemplate === key;
                return (
                  <button
                    key={key}
                    onClick={() => onTemplateChange?.(key)}
                    className={`relative p-3 rounded-lg border-2 transition-all duration-200 text-left bg-white hover:shadow-md ${isSelected
                      ? 'border-purple-600 shadow-lg ring-2 ring-purple-200'
                      : 'border-gray-200 hover:border-purple-300'
                      }`}
                  >
                    {/* Mini Trifold Preview */}
                    <div className="flex gap-1 mb-3 rounded-lg overflow-hidden shadow-lg border-2 border-gray-200 bg-white">
                      {/* Panel 1 - Left (Back Cover) */}
                      <div
                        className="h-28 flex-1 flex flex-col items-center justify-center text-center p-1.5 relative overflow-hidden"
                        style={{
                          background: template.colorScheme.background || '#FEFBF7',
                          borderRight: `2px solid ${template.colorScheme.accent}60`,
                        }}
                      >
                        {template.pattern && (
                          <div
                            className="absolute inset-0 opacity-8"
                            style={{
                              backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M10 10.5V9H0v-1h10v-1H0v-1h10v-1H0V4h10V3H0V2h10V1H0V0h11v10h1V0h1v10h1V0h1v10h1V0h1v10h1V0h1v10h1V0h1v10h1V0h1v10h1v1H10v-0.5zM0 10h1v10H0V10zm2 0h1v10H2V10zm2 0h1v10H4V10zm2 0h1v10H6V10zm2 0h1v10H8V10zm2 2h10v1H10v-1zm0 2h10v1H10v-1zm0 2h10v1H10v-1zm0 2h10v1H10v-1z'/%3E%3C/g%3E%3C/svg%3E")`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              backgroundRepeat: 'repeat',
                            }}
                          />
                        )}
                        <div className="relative z-10 w-full space-y-1">
                          <div
                            className="h-1 w-10 mx-auto rounded"
                            style={{ backgroundColor: template.colorScheme.primary }}
                          />
                          <div
                            className="text-[7px] font-bold leading-tight"
                            style={{
                              color: template.colorScheme.text,
                              fontFamily: template.fonts.heading
                            }}
                          >
                            Title
                          </div>
                          <div
                            className="text-[6px] leading-tight"
                            style={{
                              color: template.colorScheme.secondary,
                              fontFamily: template.fonts.body
                            }}
                          >
                            Location
                          </div>
                          <div
                            className="h-4 w-8 mx-auto rounded border-2 mt-1"
                            style={{
                              backgroundColor: template.colorScheme.background,
                              borderColor: template.colorScheme.accent
                            }}
                          />
                        </div>
                      </div>
                      {/* Panel 2 - Center */}
                      <div
                        className="h-28 flex-1 flex flex-col items-center justify-center text-center p-1.5 relative overflow-hidden"
                        style={{
                          background: template.colorScheme.background || '#FEFBF7',
                          borderRight: `2px solid ${template.colorScheme.accent}60`,
                        }}
                      >
                        <div className="relative z-10 w-full space-y-1">
                          <div
                            className="text-[7px] font-bold mb-0.5 leading-tight"
                            style={{
                              color: template.colorScheme.primary,
                              fontFamily: template.fonts.heading
                            }}
                          >
                            Service
                          </div>
                          <div
                            className="h-1 w-8 mx-auto rounded mb-1"
                            style={{ backgroundColor: template.colorScheme.accent }}
                          />
                          <div
                            className="text-[6px] space-y-0.5 leading-tight"
                            style={{
                              color: template.colorScheme.text,
                              fontFamily: template.fonts.body
                            }}
                          >
                            <div>Date</div>
                            <div>Time</div>
                          </div>
                          <div
                            className="h-3 w-7 mx-auto rounded mt-1 border-2"
                            style={{
                              backgroundColor: template.colorScheme.accent + '40',
                              borderColor: template.colorScheme.accent
                            }}
                          />
                        </div>
                      </div>
                      {/* Panel 3 - Right */}
                      <div
                        className="h-28 flex-1 flex flex-col items-center justify-center text-center p-1.5 relative overflow-hidden"
                        style={{
                          background: (template.id === 'red' || template.id === 'pink' || template.id === 'lavender')
                            ? `linear-gradient(180deg, #FFFFFF 0%, ${template.colorScheme.primary} 100%)`
                            : `linear-gradient(180deg, ${template.colorScheme.primary} 0%, ${template.colorScheme.text} 100%)`,
                        }}
                      >
                        <div className="relative z-10 w-full space-y-1">
                          <div
                            className="text-[6px] mb-0.5 leading-tight font-semibold"
                            style={{
                              color: 'rgba(255,255,255,0.95)',
                              fontFamily: template.fonts.heading
                            }}
                          >
                            IN MEMORY
                          </div>
                          <div
                            className="h-5 w-7 mx-auto rounded border-2 mb-1"
                            style={{
                              backgroundColor: template.colorScheme.background,
                              borderColor: 'rgba(255,255,255,0.8)'
                            }}
                          />
                          <div
                            className="text-[7px] font-bold leading-tight"
                            style={{
                              color: 'white',
                              fontFamily: template.fonts.heading
                            }}
                          >
                            Name
                          </div>
                          <div
                            className="h-0.5 w-5 mx-auto rounded mt-0.5"
                            style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}
                          />
                          <div
                            className="text-[6px] leading-tight"
                            style={{
                              color: 'rgba(255,255,255,0.9)',
                              fontFamily: template.fonts.body
                            }}
                          >
                            Dates
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Template Info */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate mb-1">{template.name}</p>
                        <p className="text-[10px] text-gray-500 line-clamp-2 leading-tight">{template.description}</p>
                      </div>
                      {isSelected && (
                        <div className="shrink-0 mt-0.5">
                          <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center shadow-md">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
          </div>
        </>
      )}
    </div>
  );

  // Persist sidebar collapsed state
  const handleToggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    try { localStorage.setItem('trifold-sidebar-collapsed', String(next)); } catch { }
  };

  // -- Mobile bottom-sheet handlers --
  const handleMobileToolClick = (panel: typeof mobilePanel) => {
    if (mobilePanel === panel) {
      setMobilePanel(null);
    } else {
      setMobilePanel(panel);
      // Also sync the activePanel / tool so panel content data loads
      setActivePanel(panel);
      if (onToolChange) {
        if (panel === 'templates') onToolChange('settings');
        else if (panel === 'customTemplates') onToolChange('customTemplates');
        else if (panel) onToolChange(panel);
        else onToolChange('');
      }
    }
  };

  // ─── Sidebar mode ───────────────────────────────────────────────────────────
  if (mode === 'sidebar') {

    // ── MOBILE: Fixed bottom tab bar + slide-up panel ──
    if (isMobile) {
      return (
        <>
          {/* Slide-up panel */}
          {mobilePanel && (
            <div className="fixed bottom-14 left-0 right-0 z-[9998] bg-white border-t border-stone-200/80 rounded-t-2xl shadow-2xl shadow-stone-300/40 max-h-[60vh] overflow-y-auto">
              <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-2.5 bg-white/95 backdrop-blur-sm border-b border-stone-100">
                <span className="text-sm font-semibold text-stone-700">
                  {SIDEBAR_TOOLS.find(t => t.panel === mobilePanel)?.label}
                </span>
                <button
                  onClick={() => setMobilePanel(null)}
                  className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {mobilePanel === 'text' && renderTextPanel()}
              {mobilePanel === 'images' && renderImagesPanel()}
              {mobilePanel === 'frames' && renderFramesPanel()}
              {mobilePanel === 'colors' && renderColorsPanel()}
              {mobilePanel === 'templates' && renderTemplatesPanel()}
              {mobilePanel === 'customTemplates' && renderCustomTemplatesPanel()}
            </div>
          )}

          {/* Fixed bottom tab bar */}
          <div className="fixed bottom-0 left-0 right-0 z-[9999] bg-white/95 backdrop-blur-md border-t border-stone-200/80 shadow-lg shadow-stone-200/50">
            <div className="flex items-center justify-around px-1 py-1.5">
              {SIDEBAR_TOOLS.map((tool) => {
                const Icon = tool.icon;
                const isActive = mobilePanel === tool.panel;
                return (
                  <button
                    key={tool.id}
                    onClick={() => handleMobileToolClick(tool.panel)}
                    className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 min-w-0 flex-1 ${isActive
                      ? 'bg-amber-50 text-amber-700'
                      : 'text-stone-500'
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[9px] font-medium leading-none truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      );
    }

    // ── DESKTOP: Persistent sidebar ──
    return (
      <aside
        ref={toolbarRef}
        className={`h-full flex flex-col bg-white/95 backdrop-blur-md border-r border-stone-200/80 transition-[width] duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'w-14' : 'w-80'
          }`}
      >
        {/* Sidebar header */}
        <div className={`flex items-center border-b border-stone-100 shrink-0 ${isCollapsed ? 'justify-center py-3' : 'justify-between px-4 py-3'}`}>
          {!isCollapsed && (
            <span className="text-sm font-semibold text-stone-700 tracking-tight">Edit Tools</span>
          )}
          <button
            onClick={handleToggleCollapse}
            className="p-1.5 rounded-lg text-stone-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Collapsed: icon strip */}
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-1 py-2">
            {SIDEBAR_TOOLS.map((tool) => {
              const Icon = tool.icon;
              const isActive = activePanel === tool.panel;
              return (
                <button
                  key={tool.id}
                  onClick={() => {
                    setIsCollapsed(false);
                    try { localStorage.setItem('trifold-sidebar-collapsed', 'false'); } catch { }
                    handleToolClick(tool.panel);
                  }}
                  className={`p-2.5 rounded-xl transition-all duration-200 ${isActive
                    ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100'
                    : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                    }`}
                  title={tool.label}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </button>
              );
            })}
          </div>
        ) : (
          <>
            {/* Tab navigation */}
            <div className="flex border-b border-stone-100 shrink-0 overflow-x-auto">
              {SIDEBAR_TOOLS.map((tool) => {
                const Icon = tool.icon;
                const isActive = activePanel === tool.panel;
                return (
                  <button
                    key={tool.id}
                    onClick={() => handleToolClick(tool.panel)}
                    className={`flex flex-col items-center gap-0.5 px-3 py-2.5 flex-1 min-w-0 transition-all duration-200 border-b-2 ${isActive
                      ? 'border-amber-500 text-amber-700 bg-white'
                      : 'border-transparent text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                      }`}
                    title={tool.label}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[9px] font-medium leading-none truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Panel content (scrollable) */}
            <div ref={panelRef} className="flex-1 overflow-y-auto">
              {activePanel === 'text' && renderTextPanel()}
              {activePanel === 'images' && renderImagesPanel()}
              {activePanel === 'frames' && renderFramesPanel()}
              {activePanel === 'colors' && renderColorsPanel()}
              {activePanel === 'templates' && renderTemplatesPanel()}
              {activePanel === 'customTemplates' && renderCustomTemplatesPanel()}
              {!activePanel && (
                <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
                  <div className="w-12 h-12 rounded-xl bg-stone-100 flex items-center justify-center mb-3">
                    <Type className="w-5 h-5 text-stone-400" />
                  </div>
                  <p className="text-sm text-stone-500 font-medium mb-1">Select a tool</p>
                  <p className="text-xs text-stone-400 leading-relaxed">Choose a tab above to start editing your trifold memorial.</p>
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    );
  }

  // ─── Floating mode (original) ───────────────────────────────────────────────
  return (
    <div className="sticky top-0 flex justify-center py-2 z-[9999]" ref={toolbarRef}>
      {/* Toolbar */}
      <div className="flex items-center bg-white/95 backdrop-blur-md rounded-2xl px-2 sm:px-3 py-1.5 shadow-lg shadow-stone-200/50 border border-stone-200/80 gap-0.5">
        {/* --- Editing tools group --- */}
        <div className="flex items-center gap-0.5">
          {/* Text Button */}
          <button
            onClick={() => handleToolClick('text')}
            className={`group flex flex-col items-center gap-0.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all duration-200 ${activePanel === 'text'
              ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Text Formatting"
          >
            <Type className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Text</span>
          </button>

          {/* Images Button */}
          <button
            onClick={() => handleToolClick('images')}
            className={`group flex flex-col items-center gap-0.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all duration-200 ${activePanel === 'images'
              ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Images"
          >
            <ImageIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Photos</span>
          </button>

          {/* Frames Button */}
          <button
            onClick={() => handleToolClick('frames')}
            className={`group flex flex-col items-center gap-0.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all duration-200 ${activePanel === 'frames'
              ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Image Frames"
          >
            <Square className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Frames</span>
          </button>

          {/* Colors Button */}
          <button
            onClick={() => handleToolClick('colors')}
            className={`group flex flex-col items-center gap-0.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all duration-200 ${activePanel === 'colors'
              ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Background Colors"
          >
            <Palette className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Colors</span>
          </button>

          {/* Templates Button */}
          <button
            onClick={() => handleToolClick('templates')}
            className={`group flex flex-col items-center gap-0.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all duration-200 ${activePanel === 'templates'
              ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Templates"
          >
            <Grid3x3 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Layouts</span>
          </button>

          {/* Custom Templates Button */}
          <button
            onClick={() => handleToolClick('customTemplates')}
            className={`group flex flex-col items-center gap-0.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all duration-200 ${activePanel === 'customTemplates'
              ? 'bg-amber-50 text-amber-700 shadow-sm shadow-amber-100'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Custom Templates"
          >
            <Sparkles className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Custom</span>
          </button>
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-stone-200 mx-1 sm:mx-2" />

        {/* --- History / view group --- */}
        <div className="flex items-center gap-0.5">
          {/* Undo Button */}
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 ${!canUndo
              ? 'text-stone-300 cursor-not-allowed'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
            <span className="text-[9px] font-medium leading-none hidden sm:block">Undo</span>
          </button>

          {/* Redo Button */}
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 ${!canRedo
              ? 'text-stone-300 cursor-not-allowed'
              : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
              }`}
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
            <span className="text-[9px] font-medium leading-none hidden sm:block">Redo</span>
          </button>

          {/* Full Screen Button */}
          <button
            onClick={onToggleFullScreen}
            className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 text-stone-500 hover:text-stone-700 hover:bg-stone-50"
            title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="text-[9px] font-medium leading-none hidden sm:block">{isFullScreen ? 'Exit' : 'Expand'}</span>
          </button>
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-stone-200 mx-1 sm:mx-2" />

        {/* --- Save / Preview group --- */}
        <div className="flex items-center gap-0.5">
          {/* Save Button */}
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl transition-all duration-200 ${isSaving
              ? 'text-stone-300 cursor-not-allowed'
              : 'text-amber-600 hover:text-amber-700 hover:bg-amber-50'
              }`}
            title="Save"
          >
            <Save className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Save</span>
          </button>

          {/* Preview Button */}
          <button
            onClick={handlePreviewClick}
            className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl transition-all duration-200 text-stone-500 hover:text-stone-700 hover:bg-stone-50"
            title="Preview"
          >
            <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="text-[9px] sm:text-[10px] font-medium leading-none">Preview</span>
          </button>
        </div>
      </div>

      {/* Popover Panel */}
      {activePanel && (
        <div
          ref={panelRef}
          className="absolute top-full left-1/2 -translate-x-1/2 mt-3 bg-white rounded-xl shadow-xl shadow-stone-200/40 border border-stone-200/80 min-w-[320px] max-w-md max-h-[80vh] overflow-y-auto z-[10000]"
          style={{ width: (activePanel === 'templates' || activePanel === 'customTemplates') ? '420px' : 'auto' }}
        >
          {/* Arrow pointing up */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l border-t border-stone-200/80 transform rotate-45" />

          {activePanel === 'text' && renderTextPanel()}
          {activePanel === 'images' && renderImagesPanel()}
          {activePanel === 'frames' && renderFramesPanel()}
          {activePanel === 'colors' && renderColorsPanel()}
          {activePanel === 'templates' && renderTemplatesPanel()}
          {activePanel === 'customTemplates' && renderCustomTemplatesPanel()}
        </div>
      )}
    </div>
  );
};

export default FloatingToolbar;

