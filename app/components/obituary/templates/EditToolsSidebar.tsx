'use client';

import React, { useState, useEffect } from 'react';
import { 
  Type, 
  Image as ImageIcon, 
  Palette, 
  Settings,
  ChevronRight,
  ChevronLeft,
  X,
  Minus,
  Plus,
  Check
} from 'lucide-react';
import { GraphicAsset } from '../assets/GraphicAssets';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES } from './trifoldTemplates';
import { BACKGROUND_COLOR_LIST, BackgroundColorType, isDarkBackground } from './backgroundColors';
import appServiceInstance from '@/app/services/AppServices';

interface EditToolsSidebarProps {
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
  position?: 'left' | 'right';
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
    lineHeight?: string;
    letterSpacing?: string;
  };
  onFontFamilyChange?: (fontFamily: string) => void;
  onFontSizeChange?: (fontSize: string) => void;
  onFontColorChange?: (color: string) => void;
  onLineHeightChange?: (lineHeight: string) => void;
  onLetterSpacingChange?: (letterSpacing: string) => void;
  onCloseField?: () => void;
  selectedBackgroundColor?: string;
  onBackgroundColorChange?: (color: string) => void;
  onAddGraphic?: (graphic: GraphicAsset) => void;
}

const FONT_FAMILIES = [
  { value: "'Banquet Script', cursive", label: 'Banquet Script' },
  { value: "'Calibri', sans-serif", label: 'Calibri' },
  { value: "'Times New Roman', serif", label: 'Times New Roman' },
  { value: "'Blackadder ITC', cursive", label: 'Blackadder' },
  { value: "'Comic Sans MS', cursive", label: 'Comic Sans' },
  { value: "'Edwardian Script ITC', cursive", label: 'Edwardian Script' },
];

const SERIF_FONTS = FONT_FAMILIES.filter(f => f.value.includes('serif') && !f.value.includes('monospace'));
const SANS_SERIF_FONTS = FONT_FAMILIES.filter(f => f.value.includes('sans-serif'));
const SCRIPT_FONTS = FONT_FAMILIES.filter(f => f.value.includes('cursive'));
const MONOSPACE_FONTS = FONT_FAMILIES.filter(f => f.value.includes('monospace'));

const FONT_SIZES = ['8pt', '10pt', '12pt', '14pt', '16pt', '18pt', '20pt', '24pt', '28pt', '32pt', '36pt', '40pt'];

const COLORS = [
  '#B8860B', // Gold
  '#1F2937', // Black - Charcoal, softer than pure black for respectful appearance
  '#1E3A5F', // Navy blue - Muted navy that's dignified and readable
  '#FFFFFF', // White - Pure white for contrast
  '#666666', // Gray - Medium gray, professional and readable
];

/**
 * Validate if a color string is valid CSS color
 */
const isValidColor = (color: string): boolean => {
  if (!color || color.trim() === '' || typeof document === 'undefined') return false;
  
  try {
    // Create a temporary element to test the color
    const tempElement = document.createElement('div');
    tempElement.style.color = '';
    tempElement.style.color = color;
    
    // If the color was applied, it's valid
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
  
  // If already hex, return it
  if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)) {
    // Expand short hex to full hex
    if (color.length === 4) {
      return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toUpperCase();
    }
    return color.toUpperCase();
  }
  
  try {
    // Create a temporary element to convert color
    const tempElement = document.createElement('div');
    tempElement.style.color = color;
    document.body.appendChild(tempElement);
    
    // Get computed color
    const computedColor = window.getComputedStyle(tempElement).color;
    document.body.removeChild(tempElement);
    
    // Parse rgb/rgba to hex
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
  
  // If conversion failed, return default
  return '#FAFAF7';
};

const EditToolsSidebar: React.FC<EditToolsSidebarProps> = ({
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
  position = 'right',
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
  onAddGraphic,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>('text');
  const [fontSize, setFontSize] = useState(currentTypography.fontSize || 16);
  const [lineHeight, setLineHeight] = useState(currentTypography.lineHeight || 1.7);
  const [letterSpacing, setLetterSpacing] = useState(currentTypography.letterSpacing || 0);
  const [graphicsList, setGraphicsList] = useState<GraphicAsset[]>([]);
  const [isLoadingGraphics, setIsLoadingGraphics] = useState(false);
  const [showFontFamily, setShowFontFamily] = useState(false);
  const [showFontSize, setShowFontSize] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customColor, setCustomColor] = useState(currentFormatting.fontColor || '#000000');
  const [customBackgroundColor, setCustomBackgroundColor] = useState(
    selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor) 
      ? selectedBackgroundColor 
      : '#FAFAF7'
  );
  
  const isLeft = position === 'left';
  
  // Get template config - handle both predefined and custom templates
  const templateConfig = selectedTemplate in TRIFOLD_TEMPLATES 
    ? TRIFOLD_TEMPLATES[selectedTemplate as TrifoldTemplateType]
    : null; // Custom templates will be handled by the parent component
  const presetFonts = templateConfig ? [
    { label: 'Heading Font', value: templateConfig.fonts.heading },
    { label: 'Body Font', value: templateConfig.fonts.body },
  ] : [];

  // Update custom background color when selectedBackgroundColor changes
  useEffect(() => {
    if (selectedBackgroundColor) {
      const isPredefined = BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor);
      if (!isPredefined) {
        // Custom color selected - update the text input
        setCustomBackgroundColor(selectedBackgroundColor);
      } else {
        // Predefined color selected - clear custom color input
        setCustomBackgroundColor('#FAFAF7');
      }
    } else {
      // No color selected - reset to default
      setCustomBackgroundColor('#FAFAF7');
    }
  }, [selectedBackgroundColor]);

  // Update custom color when formatting changes
  useEffect(() => {
    if (currentFormatting.fontColor) {
      setCustomColor(currentFormatting.fontColor);
    }
  }, [currentFormatting.fontColor]);

  // Sync activeSection with activeTool
  useEffect(() => {
    if (activeTool) {
      const tool = tools.find(t => t.id === activeTool);
      if (tool) {
        setActiveSection(tool.section);
      }
    }
  }, [activeTool]);

  // Fetch trifold graphics when images panel is shown (so admin-uploaded graphics appear on user side)
  useEffect(() => {
    if (activeTool === 'images') {
      const fetchGraphics = async () => {
        setIsLoadingGraphics(true);
        try {
          const response = await appServiceInstance.getAllTemplateGraphics({ templateType: 'trifold' });
          if (response?.status === 200 && response.data?.data?.graphics) {
            setGraphicsList(response.data.data.graphics.map((g: any) => ({
              name: g.name ?? g.originalName ?? g.fileName ?? 'Graphic',
              path: g.url ?? g.path ?? '',
              category: (g.category || 'Decorative') as GraphicAsset['category']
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
  }, [activeTool]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.formatting-dropdown')) {
        setShowFontFamily(false);
        setShowFontSize(false);
        setShowColorPicker(false);
      }
    };

    if (showFontFamily || showFontSize || showColorPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showFontFamily, showFontSize, showColorPicker]);

  const tools = [
    { id: 'text', label: 'Text', icon: Type, section: 'text' },
    { id: 'images', label: 'Images', icon: ImageIcon, section: 'media' },
    { id: 'settings', label: 'Templates', icon: Settings, section: 'design' },
  ];

  const colorPresets = [
    '#B8860B', // Gold
    '#1F2937', // Black - Charcoal, softer than pure black for respectful appearance
    '#1E3A5F', // Navy blue - Muted navy that's dignified and readable
    '#FFFFFF', // White - Pure white for contrast
    '#666666', // Gray - Medium gray, professional and readable
  ];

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

  const handleToolClick = (toolId: string) => {
    // Always allow navigation, even when field is active
    if (onToolChange) {
      onToolChange(toolId);
    }
    const tool = tools.find(t => t.id === toolId);
    if (tool) {
      setActiveSection(tool.section);
    }
  };

  if (isCollapsed) {
    return (
      <div className={`${isLeft ? 'border-r' : 'border-l'} sticky top-0 self-start h-screen max-h-screen w-12 bg-white border-gray-200 shadow-lg flex flex-col items-center py-4 flex-shrink-0`}>
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors mb-4"
        >
          {isLeft ? <ChevronRight className="w-5 h-5 text-gray-600" /> : <ChevronLeft className="w-5 h-5 text-gray-600" />}
        </button>
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => handleToolClick(tool.id)}
              className={`p-2 mb-2 rounded-lg transition-colors ${
                activeTool === tool.id
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title={tool.label}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`${isLeft ? 'border-r' : 'border-l'} sticky top-0 self-start h-screen max-h-screen w-80 bg-white border-gray-200 shadow-lg flex flex-col flex-shrink-0 overflow-hidden`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Edit Tools</h2>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
        >
          {isLeft ? <ChevronLeft className="w-5 h-5 text-gray-600" /> : <ChevronRight className="w-5 h-5 text-gray-600" />}
        </button>
      </div>

      {/* Tools Navigation */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => handleToolClick(tool.id)}
              className={`flex-1 p-3 flex flex-col items-center gap-1 transition-colors ${
                activeTool === tool.id
                  ? 'bg-white border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tool Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTool === 'text' && (
          <div className="space-y-4">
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
                <Type className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1 truncate">
                  {activeField 
                    ? (FONT_FAMILIES.find(f => f.value === currentFormatting.fontFamily)?.label || 'Font Family')
                    : (currentTypography.fontFamily ? FONT_FAMILIES.find(f => f.value === currentTypography.fontFamily)?.label || 'Font Family' : 'Font Family')
                  }
                </span>
              </button>
              {showFontFamily && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-20 max-h-80 overflow-y-auto">
                  {/* Serif Fonts */}
                  <div className="px-3 py-2 bg-gray-50 border-b border-gray-200 sticky top-0">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Serif Fonts</span>
                  </div>
                  {SERIF_FONTS.map((font) => (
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
                  
                  {/* Sans-Serif Fonts */}
                  <div className="px-3 py-2 bg-gray-50 border-b border-t border-gray-200 sticky top-0">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Sans-Serif Fonts</span>
                  </div>
                  {SANS_SERIF_FONTS.map((font) => (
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
                  
                  {/* Script & Display Fonts */}
                  <div className="px-3 py-2 bg-gray-50 border-b border-t border-gray-200 sticky top-0">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Script & Display</span>
                  </div>
                  {SCRIPT_FONTS.map((font) => (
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
                  
                  {/* Monospace Fonts */}
                  <div className="px-3 py-2 bg-gray-50 border-b border-t border-gray-200 sticky top-0">
                    <span className="text-xs font-semibold text-gray-600 uppercase">Monospace</span>
                  </div>
                  {MONOSPACE_FONTS.map((font) => (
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

            {/* Font Size with +/- buttons */}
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
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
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

            {/* Font Color Picker */}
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
                <Palette className="w-4 h-4 flex-shrink-0" />
                <div
                  className="w-6 h-6 rounded border-2 border-gray-300 flex-shrink-0"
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
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-20 p-4">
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

            {/* Line Height Slider */}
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
            
            {/* Background Color Selector in Text Tab */}
            {onBackgroundColorChange && (
              <div className="pt-4 mt-4 border-t border-gray-200">
                <h3 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-purple-600" />
                  Paper Background Color
                </h3>
                
                {/* Custom Color Picker - At the top */}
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
                          const newColor = e.target.value; // Color picker always returns hex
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
                        // Allow any input while typing - don't validate on every keystroke
                        const newColor = e.target.value;
                        setCustomBackgroundColor(newColor);
                        
                        // Only apply if it's a valid color (but allow typing partial colors)
                        if (newColor.trim() && isValidColor(newColor.trim())) {
                          // Convert to hex for the color picker
                          const hexColor = colorToHex(newColor.trim());
                          // Update color picker to match
                          const colorInput = e.target.parentElement?.querySelector('input[type="color"]') as HTMLInputElement;
                          if (colorInput) {
                            colorInput.value = hexColor;
                          }
                          // Apply the color
                          onBackgroundColorChange(newColor.trim());
                        } else if (newColor.trim() === '') {
                          onBackgroundColorChange('');
                        }
                      }}
                      onBlur={(e) => {
                        const newColor = e.target.value.trim();
                        // On blur, validate and fix if needed
                        if (newColor && !isValidColor(newColor)) {
                          // Invalid color - reset to last valid color or default
                          const lastValid = selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor)
                            ? selectedBackgroundColor
                            : '#FAFAF7';
                          setCustomBackgroundColor(lastValid);
                          if (lastValid !== '#FAFAF7') {
                            onBackgroundColorChange(lastValid);
                          }
                        } else if (newColor && isValidColor(newColor)) {
                          // Valid color - ensure color picker is synced and apply
                          const hexColor = colorToHex(newColor);
                          const colorInput = e.target.parentElement?.querySelector('input[type="color"]') as HTMLInputElement;
                          if (colorInput) {
                            colorInput.value = hexColor;
                          }
                          onBackgroundColorChange(newColor);
                        } else if (!newColor) {
                          // Empty - clear selection
                          onBackgroundColorChange('');
                        }
                      }}
                      placeholder="#FAFAF7, rgb(250,250,247), hsl(60,50%,97%)"
                      className={`flex-1 px-3 py-2 text-xs bg-gray-50 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${
                        selectedBackgroundColor && !BACKGROUND_COLOR_LIST.find(bg => bg.color === selectedBackgroundColor)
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
                        className={`relative p-2.5 rounded-lg border-2 transition duration-200 hover:shadow-md ${
                          isSelected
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
              </div>
            )}
          </div>
        )}

        {activeTool === 'images' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700">Images</h3>
              <div className="space-y-2">
                <button
                  onClick={() => onImageSelect?.('page1.section3.bgImg')}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Front Cover Image
                </button>
                <button
                  onClick={() => onImageSelect?.('page2.section1.bgImg1')}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Life Story Image 1
                </button>
                <button
                  onClick={() => onImageSelect?.('page2.section1.bgImg2')}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Life Story Image 2
                </button>
                <button
                  onClick={() => onImageSelect?.('page2.section2.bgImg')}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Acknowledgments Image
                </button>
              </div>
            </div>

            {/* Graphics Section: admin-uploaded first, then default assets */}
            <div className="space-y-4 pt-4 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">Graphics & Symbols</h3>
              {isLoadingGraphics ? (
                <div className="text-xs text-gray-500 py-2">Loading graphics...</div>
              ) : (
              <div className="grid grid-cols-2 gap-3">
                {graphicsList.map((graphic) => (
                  <button
                    key={graphic.path}
                    onClick={() => onAddGraphic?.(graphic)}
                    className="flex flex-col items-center p-2 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-sm transition group"
                  >
                    <div className="w-16 h-16 flex items-center justify-center mb-2 bg-gray-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                      <img 
                        src={graphic.path} 
                        alt={graphic.name}
                        className="max-w-full max-h-full object-contain p-1"
                      />
                    </div>
                    <span className="text-[10px] font-medium text-gray-600 text-center truncate w-full">
                      {graphic.name}
                    </span>
                  </button>
                ))}
              </div>
              )}
            </div>
          </div>
        )}

        {activeTool === 'settings' && (
          <div className="space-y-4">
            {/* Templates Section */}
            {onTemplateChange && (
              <>
                <h3 className="text-xs font-semibold text-gray-700">Templates</h3>
                <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[calc(100vh-500px)] pr-1">
                  {Object.entries(TRIFOLD_TEMPLATES)
                    .filter(([key, template]) => template.category === 'design')
                    .map(([key, template]) => {
                      const isSelected = selectedTemplate === key;
                      return (
                        <button
                          key={key}
                          onClick={() => onTemplateChange?.(key)}
                          className={`relative p-3 rounded-lg border-2 transition duration-200 text-left bg-white hover:shadow-md ${
                            isSelected
                              ? 'border-purple-600 shadow-lg ring-2 ring-purple-200'
                              : 'border-gray-200 hover:border-purple-300'
                          }`}
                        >
                          {/* Mini Trifold Preview - Realistic Layout Preview */}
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
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M10 10.5V9H0v-1h10v-1H0v-1h10v-1H0V4h10V3H0V2h10V1H0V0h11v10h1V0h1v10h1V0h1v10h1V0h1v10h1V0h1v10h1V0h1v10h1v1H10v-0.5zM0 10h1v10H0V10zm2 0h1v10H2V10zm2 0h1v10H4V10zm2 0h1v10H6V10zm2 0h1v10H8V10zm2 2h10v1H10v-1zm0 2h10v1H10v-1zm0 2h10v1H10v-1zm0 2h10v1H10v-1z'/%3E%3C/g%3E%3C/svg%3E")`,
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
                            {/* Panel 2 - Center (Order of Service) */}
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
                            {/* Panel 3 - Right (Front Cover) */}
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
                              <div className="flex-shrink-0 mt-0.5">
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
        )}
      </div>
    </div>
  );
};

export default EditToolsSidebar;

