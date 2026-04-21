'use client';

import React, { useState, useEffect } from 'react';
import { 
  Type, 
  Image as ImageIcon, 
  Palette, 
  Settings,
  X,
  Plus,
  Minus,
  Sparkles,
  Layout,
  Trash2,
  Loader2
} from 'lucide-react';
import { 
  DeathNoticeElementType, 
  DeathNoticeRole, 
  DeathNoticeBackground,
  DeathNoticeElement
} from '@/app/types/deathNotice';
import { DEATH_NOTICE_TEMPLATES } from '@/app/components/obituary/templates/deathNoticeTemplates';
import appServiceInstance from '@/app/services/AppServices';
import { ChromePicker } from 'react-color';
import { toast } from 'sonner';

interface DeathNoticeSidebarProps {
  onAddElement: (type: DeathNoticeElementType, role?: DeathNoticeRole, src?: string) => void;
  onBackgroundChange: (background: DeathNoticeBackground) => void;
  onTemplateSelect: (templateId: string) => void;
  onReset: () => void;
  selectedElement: DeathNoticeElement | null;
  onUpdateElement: (id: string, updates: Partial<DeathNoticeElement>) => void;
  onImageUpload: (file: File) => Promise<void>;
  onDeleteElement: (id: string) => void;
  background: DeathNoticeBackground;
  isStarted: boolean;
  onStart: () => void;
}

const FONT_FAMILIES = [
  { value: "'Times New Roman', serif", label: 'Times New Roman' },
  { value: "'Calibri', sans-serif", label: 'Calibri' },
  { value: "'Arial', sans-serif", label: 'Arial' },
  { value: "'Georgia', serif", label: 'Georgia' },
  { value: "'Banquet Script', cursive", label: 'Banquet Script' },
];

export const DeathNoticeSidebar: React.FC<DeathNoticeSidebarProps> = ({
  onAddElement,
  onBackgroundChange,
  onTemplateSelect,
  onReset,
  selectedElement,
  onUpdateElement,
  onImageUpload,
  onDeleteElement,
  background,
  isStarted,
  onStart,
}) => {
  const [activeTab, setActiveTab] = useState<'templates' | 'text' | 'photos' | 'graphics' | 'background'>('templates');
  const [graphics, setGraphics] = useState<any[]>([]);
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [isGalleryLoading, setIsGalleryLoading] = useState(false);
  const [galleryPage, setGalleryPage] = useState(1);
  const [hasMoreGallery, setHasMoreGallery] = useState(true);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);

  useEffect(() => {
    const fetchGraphics = async () => {
      try {
        const response = await appServiceInstance.getAllTemplateGraphics({ templateType: 'trifold' }); // Reuse trifold graphics
        if (response?.status === 200) {
          setGraphics(response.data?.data?.graphics || []);
        }
      } catch (err) {
        console.error('Failed to fetch graphics:', err);
      }
    };
    fetchGraphics();
  }, []);

  useEffect(() => {
    if (activeTab === 'photos') {
      const fetchGallery = async () => {
        setIsGalleryLoading(true);
        try {
          const limit = 10;
          
          // 1. Fetch from Global Media system
          const globalRes = await appServiceInstance.getGlobalMedia({ 
            fileType: 'image', 
            limit, 
            page: galleryPage 
          });
          const globalMedia = globalRes?.status === 200 ? (globalRes.data?.data?.media || globalRes.data?.media || []) : [];
          
          // 2. Fetch from Legacy Media system
          const legacyRes = await appServiceInstance.getAllMedia({ 
            fileType: 'image', 
            limit, 
            page: galleryPage 
          });
          const legacyMedia = legacyRes?.status === 200 ? (legacyRes.data?.data?.files || legacyRes.data?.files || []) : [];
          
          // 3. Merge and normalize
          const newItems = [...globalMedia, ...legacyMedia].reduce((acc: any[], item: any) => {
            const id = item._id || item.id;
            if (!acc.find(i => (i._id || i.id) === id)) {
              acc.push(item);
            }
            return acc;
          }, []);

          if (galleryPage === 1) {
            setGalleryImages(newItems);
          } else {
            setGalleryImages(prev => {
              const combined = [...prev, ...newItems];
              // Remove potential duplicates between pages
              return combined.reduce((acc: any[], item: any) => {
                const id = item._id || item.id;
                if (!acc.find(i => (i._id || i.id) === id)) {
                  acc.push(item);
                }
                return acc;
              }, []);
            });
          }

          // If both returned fewer than the limit, we probably hit the end
          setHasMoreGallery(globalMedia.length === limit || legacyMedia.length === limit);
        } catch (error) {
          console.error('Error fetching gallery:', error);
          toast.error('Failed to load gallery images');
        } finally {
          setIsGalleryLoading(false);
        }
      };
      fetchGallery();
    }
  }, [activeTab, galleryPage]);

  const getMediaUrl = (item: any) => {
    if (item.downloadUrl) return item.downloadUrl;
    if (item.presignedUrl) return item.presignedUrl;
    // Fallback URL construction consistent with MediaPicker.tsx
    const baseURL = process.env.NEXT_PUBLIC_API_URL || '';
    return `${baseURL}/media/file/${item._id}`;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  return (
    <div className="w-80 h-full bg-white border-r border-gray-200 flex flex-col shadow-sm">
      {/* Tabs */}
      <div className="flex border-b border-gray-100"style={{"height": "64px"}}>
        {[
          { id: 'templates', icon: Layout, label: 'Templates' },
          { id: 'text', icon: Type, label: 'Text' },
          { id: 'photos', icon: ImageIcon, label: 'Photos' },
          { id: 'graphics', icon: Sparkles, label: 'Graphics' },
          { id: 'background', icon: Palette, label: 'BG' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              if (tab.id !== 'templates' && !isStarted) {
                toast.info('Please start your design first');
                return;
              }
              setActiveTab(tab.id as any);
            }}
            className={`flex-1 py-4 flex flex-col items-center gap-1 transition-all ${
              activeTab === tab.id ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'
            } ${tab.id !== 'templates' && !isStarted ? 'opacity-40 grayscale cursor-not-allowed' : ''}`}
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium uppercase tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4">Template Management</h3>
              <div className="grid grid-cols-1 gap-4">
                <button
                  onClick={onReset}
                  className="group relative h-24 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 hover:border-blue-400 hover:bg-blue-50/50 transition-all active:scale-[0.98]"
                >
                  <Plus className="w-5 h-5 text-blue-600" />
                  <span className="block font-bold text-gray-800 text-xs text-center px-4">Start Clean Canvas</span>
                </button>
              </div>
            </div>

            {/* <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4">Choose a Template</h3>
              <div className="grid grid-cols-1 gap-3">
                {DEATH_NOTICE_TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => onTemplateSelect(template.id)}
                    className="group relative h-28 rounded-xl border border-gray-200 bg-gray-50 overflow-hidden hover:border-blue-400 hover:ring-2 hover:ring-blue-50 transition-all flex flex-col active:scale-[0.98]"
                  >
                    <div className="flex-1 flex items-center justify-center bg-gray-100 group-hover:bg-blue-50 transition-colors">
                      <Layout className="w-8 h-8 text-gray-300 group-hover:text-blue-300 transition-colors" />
                    </div>
                    <div className="p-3 bg-white border-t border-gray-100 text-left">
                      <div className="flex items-center justify-between">
                        <span className="block text-xs font-bold text-gray-800">{template.name}</span>
                        <span className="text-[9px] text-blue-500 font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Select</span>
                      </div>
                      <span className="text-[10px] text-gray-400 uppercase tracking-tighter">5x7 Portrait Card</span>
                    </div>
                  </button>
                ))}
              </div>
            </div> */}
          </div>
        )}

        {activeTab === 'text' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4">Add Elements</h3>
              <div className="grid grid-cols-1 gap-2">
                <button 
                  onClick={() => onAddElement('text', 'heading')}
                  className="w-full py-3 bg-gray-50 rounded-lg text-sm font-bold border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  Add Heading
                </button>
                <button 
                  onClick={() => onAddElement('text', 'name')}
                  className="w-full py-3 bg-gray-50 rounded-lg text-lg font-bold border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  Add Name
                </button>
                <button 
                  onClick={() => onAddElement('text', 'dates')}
                  className="w-full py-2 bg-gray-50 rounded-lg text-sm border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  Add Dates
                </button>
                <button 
                  onClick={() => onAddElement('text', 'body')}
                  className="w-full py-2 bg-gray-50 rounded-lg text-xs border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  Add Body Text
                </button>
              </div>
            </div>

            {selectedElement?.type === 'text' && (
              <div className="pt-6 border-t border-gray-100 space-y-4">
                <h3 className="text-sm font-bold text-gray-800">Content & Typography</h3>
                
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Text Content</label>
                  <textarea 
                    value={selectedElement.text}
                    onChange={(e) => onUpdateElement(selectedElement.id, { text: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm min-h-[80px] focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all outline-none resize-none"
                    placeholder="Enter text here..."
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Font Family</label>
                  <select 
                    value={selectedElement.fontFamily}
                    onChange={(e) => onUpdateElement(selectedElement.id, { fontFamily: e.target.value })}
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                  >
                    {FONT_FAMILIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Size</label>
                    <div className="flex items-center gap-2">
                       <button 
                        onClick={() => onUpdateElement(selectedElement.id, { fontSize: (selectedElement.fontSize || 16) - 2 })}
                        className="p-2 bg-gray-50 rounded border border-gray-200"
                        ><Minus className="w-3 h-3" /></button>
                       <span className="text-sm font-medium w-8 text-center">{selectedElement.fontSize}</span>
                       <button 
                        onClick={() => onUpdateElement(selectedElement.id, { fontSize: (selectedElement.fontSize || 16) + 2 })}
                        className="p-2 bg-gray-50 rounded border border-gray-200"
                        ><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Color</label>
                    <div 
                      className="w-10 h-10 rounded-lg border-2 border-white shadow-sm cursor-pointer"
                      style={{ backgroundColor: selectedElement.fill }}
                      onClick={() => setShowColorPicker(!showColorPicker)}
                    />
                    {showColorPicker && (
                      <div className="absolute z-50">
                        <ChromePicker 
                          color={selectedElement.fill}
                          onChange={(color) => onUpdateElement(selectedElement.id, { fill: color.hex })}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4">Upload New Photo</h3>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group">
                <ImageIcon className="w-8 h-8 text-gray-300 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs text-gray-500 font-medium tracking-tight">Click or Drag to Upload</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
              </label>
            </div>

            <div className="pt-4 border-t border-gray-50">
              <h3 className="text-sm font-bold text-gray-800 mb-4">From Gallery</h3>
              
              {galleryImages.length > 0 ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={img._id || img.id || idx}
                        type="button"
                        onClick={() => onAddElement('image', undefined, getMediaUrl(img))}
                        className="aspect-square bg-gray-50 rounded-lg overflow-hidden hover:ring-2 hover:ring-blue-400 transition-all active:scale-95 shadow-sm"
                      >
                        <img src={getMediaUrl(img)} alt={img.title} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  {hasMoreGallery && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setGalleryPage(prev => prev + 1);
                      }}
                      disabled={isGalleryLoading}
                      className="w-full py-2 flex items-center justify-center gap-2 text-[10px] font-bold text-blue-600 bg-blue-50/50 hover:bg-blue-50 rounded-lg uppercase tracking-widest transition-all disabled:opacity-50"
                    >
                      {isGalleryLoading ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Loading...</span>
                        </>
                      ) : (
                        'Load More Photos'
                      )}
                    </button>
                  )}
                </div>
              ) : isGalleryLoading ? (
                <div className="flex flex-col items-center justify-center py-12">
                   <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
                   <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Loading Gallery</span>
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-xl">
                  <Sparkles className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Your gallery is empty</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'graphics' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-800">Decorative Graphics</h3>
            <div className="grid grid-cols-2 gap-3">
              {graphics.map((g, idx) => (
                <button
                  key={idx}
                  onClick={() => onAddElement('graphic', undefined, g.url)}
                  className="aspect-square bg-gray-50 rounded-lg flex items-center justify-center p-2 hover:bg-gray-100 transition-colors"
                >
                  <img src={g.url} alt={g.name} className="max-w-full max-h-full object-contain" />
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'background' && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-gray-800">Card Background</h3>
            
            <div className="grid grid-cols-5 gap-2">
              {['#FFFFFF', '#F8F9FA', '#FDF2F8', '#EFF6FF', '#F0FDF4', '#FFFBEB', '#000000', '#1F2937'].map(color => (
                <button
                  key={color}
                  onClick={() => {
                    onBackgroundChange({ type: 'solid', color });
                    setShowBgColorPicker(false);
                  }}
                  className={`w-full aspect-square rounded-full border-2 ${background.type === 'solid' && background.color === color ? 'border-blue-500' : 'border-transparent shadow-sm'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <button
                onClick={() => setShowBgColorPicker(!showBgColorPicker)}
                className={`w-full aspect-square rounded-full border-2 flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-all ${showBgColorPicker ? 'border-blue-500' : 'border-gray-200'}`}
              >
                <Plus className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {showBgColorPicker && (
              <div className="mt-4 flex flex-col items-center">
                <div className="w-full h-[1px] bg-gray-100 mb-4" />
                <ChromePicker 
                  color={background.type === 'solid' ? background.color : '#FFFFFF'}
                  onChange={(color) => onBackgroundChange({ type: 'solid', color: color.hex })}
                />
                <button 
                  onClick={() => setShowBgColorPicker(false)}
                  className="mt-3 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Confirm Color
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* <div className="p-5 border-t border-gray-100 bg-gray-50 text-[10px] text-gray-400 text-center font-medium">
        5" × 7" PRINT READY LAYOUT
      </div> */}
    </div>
  );
};
