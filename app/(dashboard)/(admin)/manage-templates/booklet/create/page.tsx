'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import EditableBookletTemplate, {
  BookletTemplateData,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';
import BookletFloatingToolbar from '@/app/components/obituary/templates/booklet/BookletFloatingToolbar';
import PageManager from '@/app/components/obituary/templates/booklet/PageManager';

const CreateBookletTemplatePage = () => {
  const router = useRouter();
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [templateId, setTemplateId] = useState<string | null>(null);

  // Initialize with default template data
  const [bookletData, setBookletData] = useState<BookletTemplateData>({
    pages: [
      // Cover page
      {
        id: 'page-cover',
        type: 'cover',
        elements: [],
        backgroundColor: '#FFFFFF',
      },
      // First content page
      {
        id: 'page-content-1',
        type: 'content',
        elements: [],
        backgroundColor: '#FFFFFF',
        pageNumber: 2,
      },
      // Back page
      {
        id: 'page-back',
        type: 'back',
        elements: [],
        backgroundColor: '#FFFFFF',
      },
    ],
    pageSize: 'A4',
    showPageNumbers: true,
  });

  // Auto-create draft template on mount
  React.useEffect(() => {
    const initDraft = async () => {
      try {
        const draftPayload = {
          name: 'Untitled Booklet Draft',
          description: '',
          category: 'design',
          isActive: true, // It is active, but temporary
          isTemporary: true, // Mark as draft
          panels: { // Dummy panels to satisfy schema
            backCover: { id: 'backCover', name: 'Back Cover', elements: [] },
            orderOfService: { id: 'orderOfService', name: 'Order of Service', elements: [] },
            frontCover: { id: 'frontCover', name: 'Front Cover', elements: [] },
            obituary: { id: 'obituary', name: 'Obituary', elements: [] },
            familyAcknowledgments: { id: 'familyAcknowledgments', name: 'Family Acknowledgments', elements: [] },
            poemScripture: { id: 'poemScripture', name: 'Poem/Scripture', elements: [] },
          },
          // We can store initial booklet data here if needed, or just update later
        };

        const response = await appServiceInstance.createCustomTemplate(draftPayload);
        if (response?.status === 201) {
          const savedTemplate = response.data.data?.customTemplate || response.data.customTemplate;
          if (savedTemplate) {
            setTemplateId(savedTemplate._id || savedTemplate.id);
            // Optionally set initial name if returned
          }
        }
      } catch (error) {
        console.error('Failed to create draft booklet template:', error);
        toast.error('Failed to initialize template workspace');
      }
    };

    initDraft();
  }, []);

  // Save template
  const saveTemplate = async () => {
    if (!templateName.trim()) {
      toast.error('Please enter a template name');
      return;
    }

    try {
      setIsSaving(true);

      // Create payload for API
      // workaround: Store booklet data inside a special element in the dummy panels
      // because the backend strips unknown fields like 'templateData'
      const bookletDataString = JSON.stringify(bookletData);

      const payload = {
        name: templateName,
        description: templateDescription,
        category: 'design', // Booklet templates are design templates
        isActive: true,
        isTemporary: false, // Publish it
        previewImage: null,

        // Add dummy data for required fields (trifold specific)
        colorScheme: {
          primary: '#000000',
          secondary: '#ffffff',
          accent: '#000000',
          background: '#ffffff',
          text: '#000000',
        },
        fonts: {
          heading: 'Inter',
          body: 'Inter',
        },
        panels: {
          backCover: {
            id: 'backCover',
            name: 'Back Cover',
            elements: [
              {
                id: 'BOOKLET_DATA_MARKER', // Special ID to identify booklet pages
                type: 'text',
                label: 'Booklet Data',
                position: { x: 0, y: 0, width: 0, height: 0 },
                styles: { display: 'none' },
                content: bookletDataString // Store the actual data here
              }
            ]
          },
          orderOfService: { id: 'orderOfService', name: 'Order of Service', elements: [] },
          frontCover: { id: 'frontCover', name: 'Front Cover', elements: [] },
          obituary: { id: 'obituary', name: 'Obituary', elements: [] },
          familyAcknowledgments: { id: 'familyAcknowledgments', name: 'Family Acknowledgments', elements: [] },
          poemScripture: { id: 'poemScripture', name: 'Poem/Scripture', elements: [] },
        },
      };

      // Call API to create or update template
      let response;
      if (templateId) {
        response = await appServiceInstance.updateCustomTemplate(templateId, payload);
      } else {
        response = await appServiceInstance.createCustomTemplate(payload);
      }

      if (response?.status === 200 || response?.status === 201) {
        toast.success('Booklet template created successfully!');

        // Redirect back to manage templates
        setTimeout(() => {
          router.push('/manage-templates?tab=booklet');
        }, 1000);
      } else {
        toast.error(response?.data?.message || 'Failed to create template');
      }
    } catch (error: any) {
      console.error('Error saving template:', error);
      toast.error(error?.response?.data?.message || 'Failed to save template');
    } finally {
      setIsSaving(false);
    }
  };

  // Add element handler
  const addElement = (type: 'text' | 'heading' | 'name' | 'date' | 'image' | 'graphic') => {
    const currentPage = bookletData.pages[currentPageIndex];
    const maxZIndex = Math.max(...currentPage.elements.map(el => el.zIndex), 0);

    // Determine default content based on type
    let defaultContent = '';
    let defaultSize = { width: 200, height: 50 };
    let defaultStyle: any = undefined;

    if (type === 'text') {
      defaultContent = 'Double-click to edit text';
      defaultStyle = {
        fontSize: 16,
        fontWeight: 'normal' as const,
        fontStyle: 'normal' as const,
        textDecoration: 'none' as const,
        textAlign: 'left' as const,
        color: '#000000',
      };
    } else if (type === 'heading') {
      defaultContent = 'Double-click to edit heading';
      defaultSize = { width: 300, height: 60 };
      defaultStyle = {
        fontSize: 24,
        fontWeight: 'bold' as const,
        fontStyle: 'normal' as const,
        textDecoration: 'none' as const,
        textAlign: 'center' as const,
        color: '#000000',
      };
    } else if (type === 'name') {
      defaultContent = 'Full Name';
      defaultSize = { width: 250, height: 50 };
      defaultStyle = {
        fontSize: 20,
        fontWeight: 'bold' as const,
        fontStyle: 'normal' as const,
        textDecoration: 'none' as const,
        textAlign: 'center' as const,
        color: '#000000',
      };
    } else if (type === 'date') {
      defaultContent = 'January 1, 2024';
      defaultSize = { width: 200, height: 40 };
      defaultStyle = {
        fontSize: 14,
        fontWeight: 'normal' as const,
        fontStyle: 'italic' as const,
        textDecoration: 'none' as const,
        textAlign: 'center' as const,
        color: '#666666',
      };
    } else if (type === 'image' || type === 'graphic') {
      defaultContent = '';
      defaultSize = { width: 200, height: 200 };
    }

    const newElement = {
      id: `element-${Date.now()}`,
      type,
      content: defaultContent,
      position: { x: 100, y: 100 },
      size: defaultSize,
      pageIndex: currentPageIndex,
      zIndex: maxZIndex + 1, // Ensure it's on top
      style: defaultStyle,
    };

    const updatedPages = [...bookletData.pages];
    updatedPages[currentPageIndex] = {
      ...updatedPages[currentPageIndex],
      elements: [...updatedPages[currentPageIndex].elements, newElement],
    };

    setBookletData({ ...bookletData, pages: updatedPages });
    setSelectedElementId(newElement.id);
  };

  // Handle graphic selection
  const handleSelectGraphic = (graphicUrl: string) => {
    const currentPage = bookletData.pages[currentPageIndex];
    const maxZIndex = Math.max(...currentPage.elements.map(el => el.zIndex), 0);

    // Create graphic element directly with the URL
    const newElement = {
      id: `element-${Date.now()}`,
      type: 'graphic' as const,
      content: graphicUrl,
      position: { x: 100, y: 100 },
      size: { width: 200, height: 200 },
      pageIndex: currentPageIndex,
      zIndex: maxZIndex + 1, // Ensure it's on top
    };

    const updatedPages = [...bookletData.pages];
    updatedPages[currentPageIndex] = {
      ...updatedPages[currentPageIndex],
      elements: [...updatedPages[currentPageIndex].elements, newElement],
    };

    setBookletData({ ...bookletData, pages: updatedPages });
    setSelectedElementId(newElement.id);
  };

  // Handle page size change
  const handlePageSizeChange = (size: 'A4' | 'A5') => {
    setBookletData({ ...bookletData, pageSize: size });
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => router.push('/manage-templates')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Templates</span>
          </button>
          <button
            onClick={saveTemplate}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Template'}</span>
          </button>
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Toolbar Section */}
      <div className="bg-white border-b border-gray-200 px-6 py-2">
        <BookletFloatingToolbar
          data={bookletData}
          onChange={setBookletData}
          selectedElementId={selectedElementId}
          currentPageIndex={currentPageIndex}
          onAddElement={addElement}
          onAddGraphic={handleSelectGraphic}
          onPageSizeChange={handlePageSizeChange}
          isAdmin={true}
          templateId={templateId || undefined}
          templateType="booklet"
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Page Manager Sidebar */}
        <PageManager
          data={bookletData}
          onChange={setBookletData}
          currentPageIndex={currentPageIndex}
          onPageChange={setCurrentPageIndex}
          allowServicePageDelete={true}
        />

        {/* Canvas Area */}
        <div className="flex-1 overflow-hidden">
          <EditableBookletTemplate
            data={bookletData}
            onChange={setBookletData}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            currentPageIndex={currentPageIndex}
            onPageChange={setCurrentPageIndex}
            allowEditServicePage={true}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateBookletTemplatePage;
