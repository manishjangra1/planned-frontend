'use client';

import React from 'react';
import { Type, Palette, Minus, Plus, X } from 'lucide-react';

interface FormattingToolbarProps {
  onFontFamilyChange: (fontFamily: string) => void;
  onFontSizeChange: (fontSize: string) => void;
  onFontColorChange: (color: string) => void;
  onClose: () => void;
  currentFormatting: {
    fontFamily?: string;
    fontSize?: string;
    fontColor?: string;
  };
}

const FONT_FAMILIES = [
  { value: "'Playfair Display', serif", label: 'Playfair Display' },
  { value: "'Open Sans', sans-serif", label: 'Open Sans' },
  { value: "'Times New Roman', serif", label: 'Times New Roman' },
  { value: "'Arial', sans-serif", label: 'Arial' },
  { value: "'Georgia', serif", label: 'Georgia' },
  { value: "'Roboto', sans-serif", label: 'Roboto' },
  { value: "'Lato', sans-serif", label: 'Lato' },
  { value: "'Merriweather', serif", label: 'Merriweather' },
];

const FONT_SIZES = ['8pt', '10pt', '12pt', '14pt', '16pt', '18pt', '20pt', '24pt', '28pt', '32pt', '36pt', '40pt'];

const COLORS = [
  '#000000', '#3E2723', '#654321', '#8B4513', '#A0522D',
  '#D2691E', '#CD853F', '#DAA520', '#B8860B', '#808080',
  '#696969', '#2F4F4F', '#708090', '#778899', '#4682B4',
  '#4169E1', '#0000CD', '#191970', '#800080', '#4B0082',
];

const FormattingToolbar: React.FC<FormattingToolbarProps> = ({
  onFontFamilyChange,
  onFontSizeChange,
  onFontColorChange,
  onClose,
  currentFormatting,
}) => {
  const [showFontFamily, setShowFontFamily] = React.useState(false);
  const [showFontSize, setShowFontSize] = React.useState(false);
  const [showColorPicker, setShowColorPicker] = React.useState(false);
  const [customColor, setCustomColor] = React.useState(currentFormatting.fontColor || '#000000');

  const adjustFontSize = (direction: 'increase' | 'decrease') => {
    const currentSize = currentFormatting.fontSize || '12pt';
    const sizeMatch = currentSize.match(/(\d+)(pt|px|em)/);
    if (sizeMatch) {
      const value = parseInt(sizeMatch[1]);
      const unit = sizeMatch[2];
      const newValue = direction === 'increase' ? value + 2 : Math.max(8, value - 2);
      onFontSizeChange(`${newValue}${unit}`);
    }
  };

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white rounded-lg shadow-2xl border-2 border-blue-500 p-4 min-w-[600px]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Format Text</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        {/* Font Family */}
        <div className="relative">
          <button
            onClick={() => {
              setShowFontFamily(!showFontFamily);
              setShowFontSize(false);
              setShowColorPicker(false);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
          >
            <Type className="w-4 h-4" />
            <span className="text-sm">
              {FONT_FAMILIES.find(f => f.value === currentFormatting.fontFamily)?.label || 'Font Family'}
            </span>
          </button>
          {showFontFamily && (
            <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 min-w-[200px] max-h-60 overflow-y-auto">
              {FONT_FAMILIES.map((font) => (
                <button
                  key={font.value}
                  onClick={() => {
                    onFontFamilyChange(font.value);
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
        <div className="relative">
          <div className="flex items-center gap-2">
            <button
              onClick={() => adjustFontSize('decrease')}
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
              className="px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors text-sm min-w-[60px]"
            >
              {currentFormatting.fontSize || '12pt'}
            </button>
            <button
              onClick={() => adjustFontSize('increase')}
              className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {showFontSize && (
            <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 min-w-[100px] max-h-60 overflow-y-auto">
              {FONT_SIZES.map((size) => (
                <button
                  key={size}
                  onClick={() => {
                    onFontSizeChange(size);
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
        <div className="relative">
          <button
            onClick={() => {
              setShowColorPicker(!showColorPicker);
              setShowFontFamily(false);
              setShowFontSize(false);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
          >
            <Palette className="w-4 h-4" />
            <div
              className="w-6 h-6 rounded border border-gray-300"
              style={{ backgroundColor: currentFormatting.fontColor || '#000000' }}
            />
          </button>
          {showColorPicker && (
            <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 p-4 min-w-[300px]">
              <div className="grid grid-cols-5 gap-2 mb-3">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      onFontColorChange(color);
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
                    onFontColorChange(e.target.value);
                  }}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    onFontColorChange(e.target.value);
                  }}
                  placeholder="#000000"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FormattingToolbar;





