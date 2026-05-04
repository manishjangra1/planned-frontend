'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  DeathNoticeElement, 
  DeathNoticeElementType, 
  DeathNoticeRole, 
  DeathNoticeBackground,
  CANVAS_WIDTH,
  CANVAS_HEIGHT
} from '@/app/types/deathNotice';
import { CLASSIC_TEMPLATE, DEATH_NOTICE_TEMPLATES } from '@/app/components/obituary/templates/deathNoticeTemplates';
import { DeathNoticeCanvas } from './DeathNoticeCanvas';
import { DeathNoticeSidebar } from './DeathNoticeSidebar';
import { Download, Save, Eye, Layout, Trash2 } from 'lucide-react';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import { useObituaryMutation } from '@/app/hooks/obituary/useObituaryMutation';
import { Loader2 } from 'lucide-react';
import { BrandingWatermark } from '../../shared/Watermark';

export const DeathNoticeBuilder: React.FC = () => {
  const [elements, setElements] = useState<DeathNoticeElement[]>([]);
  const [background, setBackground] = useState<DeathNoticeBackground>({ type: 'solid', color: '#FFFFFF' });
  const [isStarted, setIsStarted] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scale, setScale] = useState(1.0); // Default scale
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleResize = useCallback(() => {
    if (!containerRef.current) return;
    
    // Use the actual container size from the flex parent
    const { clientWidth, clientHeight } = containerRef.current;
    
    // Leave some margin for aesthetic breathing room
    const margin = 80;
    const availableWidth = clientWidth - margin;
    const availableHeight = clientHeight - margin;
    
    const scaleX = availableWidth / CANVAS_WIDTH;
    const scaleY = availableHeight / CANVAS_HEIGHT;
    
    // Fit to the smaller ratio, but don't exceed 1.0 (100%) to maintain quality
    const newScale = Math.max(0.1, Math.min(scaleX, scaleY, 1.0));
    setScale(newScale);
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      handleResize();
    });
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    // Also trigger on initial mount
    handleResize();
    
    return () => observer.disconnect();
  }, [handleResize]);

  const { save, fetch, isLoading, isSaving } = useObituaryMutation({
    type: 'death-notice',
  });

  const selectedElement = elements.find(el => el.id === selectedId) || null;
 
  const handleAddElement = useCallback((type: DeathNoticeElementType, role?: DeathNoticeRole, src?: string) => {
    const newId = `${type}-${Date.now()}`;
    const newElement: DeathNoticeElement = {
      id: newId,
      type,
      role,
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      fontSize: role === 'heading' ? 28 : (role === 'name' ? 42 : 18),
      text: role ? role.charAt(0).toUpperCase() + role.slice(1) : (type === 'text' ? 'New Text' : ''),
      fontFamily: "'Times New Roman', serif",
      align: 'center',
    };

    if (type === 'text') {
      newElement.fill = '#000000';
      newElement.width = CANVAS_WIDTH - 80; // 40px margin on each side
    }
 
    if (type === 'image' || type === 'graphic') {
       newElement.width = type === 'graphic' ? 150 : 300;
       newElement.height = type === 'graphic' ? 150 : 300;
       newElement.src = src || (type === 'image' ? 'https://via.placeholder.com/300?text=Photo' : 'https://via.placeholder.com/150?text=Graphic');
    }

    setElements(prev => [...prev, newElement]);
    setSelectedId(newId);
    if (!isStarted) setIsStarted(true);
  }, [isStarted]);

  const handleUpdateElement = useCallback((id: string, updates: Partial<DeathNoticeElement>) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
  }, []);

  const handleDeleteElement = useCallback((id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    setSelectedId(null);
    toast.success('Element deleted');
  }, []);

  const handleTemplateSelect = useCallback((templateId: string) => {
    const template = DEATH_NOTICE_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      // Create fresh IDs for template elements to avoid conflicts
      const newElements = template.elements.map(el => ({
        ...el,
        id: `${el.type}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
      }));
      setElements(newElements);
      setBackground(template.background);
      setIsStarted(true);
      toast.success(`Template "${template.name}" applied`);
    }
  }, []);

  const handleReset = useCallback(() => {
    setElements([]);
    setBackground({ type: 'solid', color: '#FFFFFF' });
    setSelectedId(null);
    setIsStarted(false); // Show the start overlay again
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        // Prevent deletion if the user is typing in an input or textarea
        if (
          document.activeElement?.tagName === 'INPUT' || 
          document.activeElement?.tagName === 'TEXTAREA'
        ) {
          return;
        }
        handleDeleteElement(selectedId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, handleDeleteElement]);

  // Fetch initial data
  useEffect(() => {
    const loadSavedData = async () => {
      const data = await fetch();
      if (data?.content) {
        setElements(data.content.elements || []);
        setBackground(data.content.background || { type: 'solid', color: '#FFFFFF' });
        setIsStarted(true);
      }
    };
    loadSavedData();
  }, [fetch]);

  const handleImageUpload = async (file: File) => {
    try {
      toast.loading('Uploading image...');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('contentType', 'image');

      const response = await appServiceInstance.addMedia(formData);
      if (response?.status === 201 || response?.status === 200) {
         const url = response.data?.data?.downloadUrl || response.data?.downloadUrl;
         if (url) {
            const newId = `image-${Date.now()}`;
            setElements(prev => [...prev, {
              id: newId,
              type: 'image',
              src: url,
              x: CANVAS_WIDTH / 2,
              y: CANVAS_HEIGHT / 2,
              width: 300,
              height: 300,
            }]);
            setSelectedId(newId);
            toast.dismiss();
            toast.success('Image uploaded successfully');
         }
      }
    } catch (err) {
      toast.dismiss();
      toast.error('Failed to upload image');
      console.error(err);
    }
  };

  const handleSave = async () => {
    const content = {
      elements,
      background,
    };
    await save(content);
  };

  const handleExport = () => {
    if (!stageRef.current) return;

    try {
      // Deselect all for export
      setSelectedId(null);
      
      // Use setTimeout to ensure the transformer is removed before capture
      setTimeout(() => {
        const dataURL = stageRef.current.toDataURL({ pixelRatio: 3 }); // High res
        const link = document.createElement('a');
        link.download = `death-notice-${Date.now()}.png`;
        link.href = dataURL;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Design exported high-res');
      }, 100);
    } catch (err) {
      toast.error('Export failed');
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen bg-[#f3f4f6] font-sans text-gray-900">
      <DeathNoticeSidebar
        onAddElement={handleAddElement}
        onBackgroundChange={setBackground}
        onTemplateSelect={handleTemplateSelect}
        onReset={handleReset}
        selectedElement={selectedElement}
        onUpdateElement={handleUpdateElement}
        onImageUpload={handleImageUpload}
        onDeleteElement={handleDeleteElement}
        background={background}
        isStarted={isStarted}
        onStart={() => setIsStarted(true)}
      />

      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top bar */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 z-10 w-full shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-gray-700 capitalize">5x7 Death Notice Card Builder</h1>
            <div className="h-6 w-[1px] bg-gray-200" />
            <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded font-bold uppercase tracking-wider">
              {Math.round(scale * 100)}% View
            </span>
          </div>

          <div className="flex items-center gap-3">
             {selectedId && (
               <button 
                onClick={() => handleDeleteElement(selectedId)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all active:scale-95 group"
                title="Delete Selected Element"
               >
                 <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                 <span className="hidden sm:inline">Delete</span>
               </button>
             )}
             {/* <div className="h-6 w-[1px] bg-gray-200 mx-2" /> */}
             {/* <button onClick={() => toast.info('Preview mode active')} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
               <Eye className="w-4 h-4" /> Preview
             </button> */}
             <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all active:scale-95">
               <Download className="w-4 h-4" /> Export High Res
             </button>
             <button 
              onClick={handleSave} 
              disabled={isSaving}
              title="Save"
              className={`p-2 rounded-lg transition-all ${isSaving ? 'text-blue-400 animate-pulse' : 'text-gray-600 hover:bg-gray-100'}`}
             >
               {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
             </button>
          </div>
        </div>

        {/* Canvas area */}
        <div ref={containerRef} className="flex-1 w-full flex justify-center items-center relative bg-[#f8fafc]">
            <DeathNoticeCanvas
              ref={stageRef}
              elements={elements}
              background={background}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onElementChange={(updated) => handleUpdateElement(updated.id, updated)}
              scale={scale}
            />

            <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" />

            {!isStarted && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-20">
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center text-center max-w-sm mx-auto animate-in fade-in zoom-in duration-300">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                    <Layout className="w-8 h-8 text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800 mb-2">Create New Design</h2>
                  <p className="text-gray-500 text-sm mb-8">Start with a blank canvas or choose a template from the sidebar to begin.</p>
                  <button 
                    onClick={() => setIsStarted(true)}
                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Start Blank Canvas
                  </button>
                  {/* <button 
                    onClick={() => toast.info('Please select a template from the sidebar')}
                    className="w-full py-3 bg-white text-gray-600 font-semibold rounded-xl border border-gray-200 mt-3 hover:bg-gray-50 transition-all"
                  >
                    Browse Templates
                  </button> */}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-gray-500 font-medium animate-pulse">Loading your design...</p>
              </div>
            )}
        </div>

        {/* Floating instruction */}
        {/* {!selectedId && (
          // <div className="absolute bottom-8 bg-black/80 text-white px-4 py-2 rounded-full text-xs font-medium backdrop-blur-sm animate-bounce">
          //   Select an element to edit or click sidebar to add new components
          // </div>
        )} */}
      </div>
    </div>
  );
};
