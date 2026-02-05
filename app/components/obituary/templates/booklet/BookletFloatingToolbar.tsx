'use client';

import React, { useState } from 'react';
import {
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  Type, Image as ImageIcon, Plus, Trash2, Copy, Layers,
  ZoomIn, ZoomOut, FileImage, Palette, Upload, X, Sparkles,
  Sticker, Save, Eye
} from 'lucide-react';
import { BookletElement, BookletTemplateData, PAGE_SIZES } from './EditableBookletTemplate';
import { toast } from 'sonner';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';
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
  isSaving?: boolean;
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
  isSaving = false,
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [showGraphicsDropdown, setShowGraphicsDropdown] = useState(false);

  const currentPage = data.pages[currentPageIndex];
  const selectedElement = currentPage?.elements.find(el => el.id === selectedElementId);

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
    if (selectedElement && (selectedElement.type === 'image' || selectedElement.type === 'graphic')) {
      updateSelectedElement({ content: imageUrl });
      toast.success('Image updated');
    }
  };

  const commonColors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
    '#008000', '#000080', '#808080', '#C0C0C0', '#800000'
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap justify-center">
      {/* Page Size Toggle */}
      <div className="flex items-center gap-1 border-r pr-2">
        <button
          onClick={() => onPageSizeChange('A4')}
          className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
            data.pageSize === 'A4'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          title="A4 (210 × 297 mm)"
        >
          A4
        </button>
        <button
          onClick={() => onPageSizeChange('A5')}
          className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
            data.pageSize === 'A5'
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
            onClick={() => setShowGraphicsDropdown(!showGraphicsDropdown)}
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
              <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                {GRAPHIC_ASSETS.map((graphic) => (
                  <button
                    key={graphic.name}
                    onClick={() => {
                      onAddGraphic(graphic.path);
                      setShowGraphicsDropdown(false);
                    }}
                    className="flex flex-col items-center p-1.5 bg-gray-50 border border-gray-200 rounded hover:border-blue-500 hover:bg-blue-50 transition-all group aspect-square justify-center"
                    title={graphic.name}
                  >
                    <img 
                      src={graphic.path} 
                      alt={graphic.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Text Formatting (only when text element is selected) */}
      {selectedElement && (selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'name' || selectedElement.type === 'date') && (
        <>
          <div className="flex items-center gap-1 border-r pr-2">
            <button
              onClick={toggleBold}
              className={`p-2 rounded transition-colors ${
                selectedElement.style.fontWeight === 'bold'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
              title="Bold"
            >
              <Bold className="w-5 h-5" />
            </button>
            <button
              onClick={toggleItalic}
              className={`p-2 rounded transition-colors ${
                selectedElement.style.fontStyle === 'italic'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
              title="Italic"
            >
              <Italic className="w-5 h-5" />
            </button>
            <button
              onClick={toggleUnderline}
              className={`p-2 rounded transition-colors ${
                selectedElement.style.textDecoration === 'underline'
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
              className={`p-2 rounded transition-colors ${
                selectedElement.style.textAlign === 'left'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
              title="Align Left"
            >
              <AlignLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setAlignment('center')}
              className={`p-2 rounded transition-colors ${
                selectedElement.style.textAlign === 'center'
                  ? 'bg-blue-100 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
              title="Align Center"
            >
              <AlignCenter className="w-5 h-5" />
            </button>
            <button
              onClick={() => setAlignment('right')}
              className={`p-2 rounded transition-colors ${
                selectedElement.style.textAlign === 'right'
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
                <div className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl p-3 z-50 border border-gray-200 min-w-[200px]">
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
                        className={`w-8 h-8 rounded border-2 transition-all ${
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
                <div className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl p-3 z-50 border border-gray-200 min-w-[200px]">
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
                      className={`w-8 h-8 rounded border-2 transition-all bg-white relative ${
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
                        className={`w-8 h-8 rounded border-2 transition-all ${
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

      {/* Image Gallery Selection (only when image/graphic element is selected) */}
      {selectedElement && (selectedElement.type === 'image' || selectedElement.type === 'graphic') && (
        <div className="flex items-center gap-1 border-r pr-2">
          <button
            onClick={() => setShowImageSelector(true)}
            className="flex items-center gap-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
            title="Select from Gallery"
          >
            <Upload className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">Choose from Gallery</span>
          </button>
          
          <SimpleImageSelector
            open={showImageSelector}
            onClose={() => setShowImageSelector(false)}
            onImageSelect={handleImageSelect}
          />
        </div>
      )}

      {/* Save and Preview Actions */}
      {(onSave || onPreview) && (
        <div className="flex items-center gap-1 border-r pr-2">
          {onSave && (
            <button
              onClick={onSave}
              disabled={isSaving}
              className={`p-2 rounded transition-colors ${
                isSaving 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'hover:bg-blue-50 text-blue-600'
              }`}
              title={isSaving ? 'Saving...' : 'Save Changes'}
            >
              <Save className="w-5 h-5" />
            </button>
          )}
          {onPreview && (
            <button
              onClick={onPreview}
              className="p-2 hover:bg-green-50 rounded transition-colors text-green-600"
              title="Preview & Export"
            >
              <Eye className="w-5 h-5" />
            </button>
          )}
        </div>
      )}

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
    </div>
  );
};

export default BookletFloatingToolbar;
