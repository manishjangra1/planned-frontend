'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import EditableBookletTemplate, {
  BookletTemplateData,
  BookletElement,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';
import BookletFloatingToolbar from '@/app/components/obituary/templates/booklet/BookletFloatingToolbar';
import PageManager from '@/app/components/obituary/templates/booklet/PageManager';

export default function EditBookletTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params?.id as string;

  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [currentResult, setCurrentResult] = useState<any>(null); // Full template object from API
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Default booklet data
  const [bookletData, setBookletData] = useState<BookletTemplateData>({
    pages: [
      { id: 'page-1', type: 'cover', elements: [], backgroundColor: '#FFFFFF' },
      { id: 'page-2', type: 'content', elements: [], backgroundColor: '#FFFFFF' },
      { id: 'page-3', type: 'back', elements: [], backgroundColor: '#FFFFFF' },
    ],
    pageSize: 'A4',
    showPageNumbers: false,
  });

  const [activePageIndex, setActivePageIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Fetch template data
  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setIsLoading(true);
        const response = await appServiceInstance.getCustomTemplateById(templateId);
        
        if (response?.status === 200) {
          // Handle various response structures
          const template = response.data?.data?.customTemplate || 
                           response.data?.customTemplate || 
                           response.data?.data || 
                           response.data;
          
          if (!template) {
            toast.error('Template not found in response');
            router.push('/manage-templates?tab=booklet');
            return;
          }

          setCurrentResult(template);
          
          setTemplateName(template.name || '');
          setTemplateDescription(template.description || '');

          // Extract booklet data
          let extractedData: BookletTemplateData | null = null;
          
          // 1. Try templateData property
          if (template.templateData) {
            extractedData = typeof template.templateData === 'string' 
              ? JSON.parse(template.templateData) 
              : template.templateData;
          } 
          // 2. Try marker in backCover
          else if (template.panels?.backCover?.elements) {
            const marker = template.panels.backCover.elements.find((el: any) => el.id === 'BOOKLET_DATA_MARKER');
            if (marker && marker.content) {
              try {
                extractedData = JSON.parse(marker.content);
              } catch (e) {
                console.error('Failed to parse booklet data from marker', e);
              }
            }
          }

          if (extractedData) {
            // Ensure mandatory fields exist
            const validatedData: BookletTemplateData = {
              ...extractedData,
              pageSize: extractedData.pageSize || 'A4',
              showPageNumbers: extractedData.showPageNumbers ?? false,
              pages: extractedData.pages || [],
            };
            
            setBookletData(validatedData);
            // Ensure valid page index
            if (validatedData.pages && validatedData.pages.length > 0) {
              setActivePageIndex(0);
            }
          } else {
            toast.error('Could not find booklet data in this template');
          }
        } else {
          toast.error('Failed to fetch template details');
          router.push('/manage-templates?tab=booklet');
        }
      } catch (error) {
        console.error('Error fetching template:', error);
        toast.error('Failed to load template');
        router.push('/manage-templates?tab=booklet');
      } finally {
        setIsLoading(false);
      }
    };

    if (templateId) {
      fetchTemplate();
    }
  }, [templateId, router]);

  // No longer needed: handleTemplateSelect

  // Add element to active page
  const addElement = (type: BookletElement['type']) => {
    const newElement: BookletElement = {
      id: crypto.randomUUID(),
      type: type,
      content: type === 'text' ? 'Double click to edit text' : 
               type === 'heading' ? 'Double-click to edit heading' :
               type === 'name' ? 'Full Name' :
               type === 'date' ? 'Date' : 
               type === 'qrcode' ? 'https://mylifemystory.com' : '',
      position: { x: 50, y: 50 }, // Default position
      size: { 
        width: type === 'image' || type === 'graphic' ? 200 : 300, 
        height: type === 'image' || type === 'graphic' ? 200 : type === 'heading' ? 50 : 100 
      },
      pageIndex: activePageIndex, // Explicitly set current active page
      zIndex: 1, // Default zIndex
      style: {
        fontSize: type === 'heading' ? 24 : 16,
        fontFamily: 'Inter',
        color: '#000000',
        fontWeight: type === 'heading' ? 'bold' : 'normal',
        textAlign: type === 'heading' ? 'center' : 'left',
        padding: '8px',
      },
      locked: false,
    };

    // Calculate zIndex based on existing elements on the page
    if (bookletData.pages[activePageIndex]) {
        const pageElements = bookletData.pages[activePageIndex].elements;
        if (pageElements.length > 0) {
            const maxZ = Math.max(...pageElements.map(el => el.zIndex || 0));
            newElement.zIndex = maxZ + 1;
        }
    }

    // Update state
    const updatedPages = [...bookletData.pages];
    if (!updatedPages[activePageIndex]) {
        updatedPages[activePageIndex] = { 
            id: `page-${activePageIndex}`, 
            type: 'content', 
            elements: [], 
            backgroundColor: '#ffffff' 
        };
    }
    
    updatedPages[activePageIndex] = {
      ...updatedPages[activePageIndex],
      elements: [...updatedPages[activePageIndex].elements, newElement],
    };

    setBookletData({
      ...bookletData,
      pages: updatedPages,
    });
    
    setSelectedElementId(newElement.id);
  };

  // Handle graphic selection
  const handleSelectGraphic = (url: string) => {
      // Find the currently selected graphic element or create a new one if none selected
      const currentPages = [...bookletData.pages];
      const currentPage = currentPages[activePageIndex];
      
      if (!currentPage) return;
      
      // If a graphic element is selected, update it
      if (selectedElementId) {
          const elementIndex = currentPage.elements.findIndex(el => el.id === selectedElementId);
          if (elementIndex >= 0 && currentPage.elements[elementIndex].type === 'graphic') {
              const updatedElements = [...currentPage.elements];
              updatedElements[elementIndex] = {
                  ...updatedElements[elementIndex],
                  content: url
              };
              
              currentPages[activePageIndex] = {
                  ...currentPage,
                  elements: updatedElements
              };
              
              setBookletData({ ...bookletData, pages: currentPages });
              return;
          }
      }
      
      // Otherwise add a new graphic element
      const newElement: any = {
          id: crypto.randomUUID(),
          type: 'graphic',
          content: url,
          position: { x: 100, y: 100 },
          size: { width: 150, height: 150 },
          pageIndex: activePageIndex,
          rotation: 0,
          zIndex: 1, // Will be updated
          style: {}, // No default text style
          locked: false
      };
      
      // Calculate zIndex
      if (currentPage.elements.length > 0) {
          const maxZ = Math.max(...currentPage.elements.map(el => el.zIndex || 0));
          newElement.zIndex = maxZ + 1;
      }
      
      currentPages[activePageIndex] = {
          ...currentPage,
          elements: [...currentPage.elements, newElement]
      };
      
      setBookletData({ ...bookletData, pages: currentPages });
      setSelectedElementId(newElement.id);
  };

  // Save template
  const saveTemplate = async () => {
    if (!templateName.trim()) {
      toast.error('Please enter a template name');
      return;
    }

    try {
      setIsSaving(true);

      // Serialize data for marker
      const bookletDataString = JSON.stringify(bookletData);

      // Construct payload
      const payload = {
        ...currentResult,
        name: templateName,
        description: templateDescription,
        // Update both templateData and the marker for compatibility
        templateData: bookletDataString,
        panels: {
             ...currentResult.panels,
             backCover: {
                 ...currentResult.panels?.backCover,
                 elements: [
                     ...(currentResult.panels?.backCover?.elements || []).filter((el: any) => el.id !== 'BOOKLET_DATA_MARKER'),
                     {
                        id: 'BOOKLET_DATA_MARKER',
                        type: 'text',
                        label: 'Booklet Data',
                        position: { x: 0, y: 0, width: 0, height: 0 },
                        styles: { display: 'none' },
                        content: bookletDataString
                     }
                 ]
             }
        }
      };

      // Call API to update
      const response = await appServiceInstance.updateCustomTemplate(templateId, payload);

      if (response?.status === 200) {
        toast.success('Booklet template updated successfully!');
        
        // Redirect back
        setTimeout(() => {
          router.push('/manage-templates?tab=booklet');
        }, 1000);
      } else {
        toast.error(response?.data?.message || 'Failed to update template');
      }
    } catch (error: any) {
      console.error('Error updating template:', error);
      toast.error(error?.response?.data?.message || 'Failed to update template');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading template...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => router.push('/manage-templates?tab=booklet')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Templates</span>
          </button>
          
          <div className="flex items-center gap-3">
             <button
              onClick={saveTemplate}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Updating...' : 'Update Template'}</span>
            </button>
          </div>
        </div>

        {/* Template Info */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Template Name *
            </label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g., Classic Memorial Booklet"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <input
              type="text"
              value={templateDescription}
              onChange={(e) => setTemplateDescription(e.target.value)}
              placeholder="Brief description of this template"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Toolbar Section - Same as Create Mode */}
      <div className="bg-white border-b border-gray-200 px-6 py-2 shrink-0">
        <BookletFloatingToolbar
          data={bookletData}
          onChange={setBookletData}
          selectedElementId={selectedElementId}
          currentPageIndex={activePageIndex}
          onAddElement={addElement}
          onAddGraphic={handleSelectGraphic}
          onPageSizeChange={(size) => setBookletData({ ...bookletData, pageSize: size })}
          onSave={saveTemplate}
          isSaving={isSaving}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Page Manager Sidebar - Moved to Left to match Create Mode */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
          <PageManager
            data={bookletData}
            onChange={setBookletData}
            currentPageIndex={activePageIndex}
            onPageChange={setActivePageIndex}
          />
        </div>

        {/* Editor Canvas */}
        <div className="flex-1 relative bg-gray-100 overflow-hidden flex flex-col">
          <div className="flex-1 relative overflow-hidden">
            <EditableBookletTemplate
              data={bookletData}
              onChange={setBookletData}
              selectedElementId={selectedElementId}
              onSelectElement={setSelectedElementId}
              currentPageIndex={activePageIndex}
              onPageChange={setActivePageIndex}
              zoom={zoom}
            />
          </div>

          {/* Zoom Controls */}
          <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg p-1.5 border border-gray-100 z-10">
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
              title="Zoom Out"
            >
              -
            </button>
            <span className="text-xs font-bold w-12 text-center text-gray-700">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(2, zoom + 0.1))}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
              title="Zoom In"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
