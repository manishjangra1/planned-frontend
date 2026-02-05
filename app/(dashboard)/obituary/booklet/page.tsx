'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import appServiceInstance from '@/app/services/AppServices';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import { Save, Eye, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import EditableBookletTemplate, {
  BookletTemplateData,
  BookletElement,
  BookletPage,
  PAGE_SIZES,
} from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';
import BookletFloatingToolbar from '@/app/components/obituary/templates/booklet/BookletFloatingToolbar';
import PageManager from '@/app/components/obituary/templates/booklet/PageManager';
import GraphicsLibrary from '@/app/components/obituary/templates/booklet/GraphicsLibrary';
import { migrateBookletData, isOldFormat, isTemplateFormat } from '@/app/utils/bookletMigration';

// Dynamically import BookletView to avoid SSR issues
const BookletView = dynamic(() => import('./BookletView'), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading booklet preview...</p>
      </div>
    </div>
  ),
});

const BookletObituaryPage = () => {
  usePageAccess();

  const router = useRouter();
  const searchParams = useSearchParams();
  const editingUserId = searchParams.get('userId');
  
  const [obituaryId, setObituaryId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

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

  // Fetch existing booklet data
  const fetchData = async () => {
    try {
      setIsLoading(true);

      if (!appServiceInstance || !appServiceInstance.getObituaryContent) {
        console.error('AppService instance not properly initialized');
        return;
      }

      let response;
      if (editingUserId) {
        response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
      } else {
        response = await appServiceInstance.getObituaryContent('booklet');
      }

      if (response?.status === 200) {
        const obituaries = response?.data?.data?.obituaries;
        const booklet = editingUserId
          ? obituaries?.filter((obit: any) => obit.type === 'booklet')
          : obituaries;

        if (booklet && booklet.length > 0 && booklet[0]?.content) {
          const loadedData = booklet[0].content;

          // Check if data needs migration
          if (isOldFormat(loadedData)) {
            console.log('Migrating old booklet data to new template format...');
            const migratedData = migrateBookletData(loadedData);
            migratedData.publicSlug = booklet[0].publicSlug || '';
            migratedData.type = booklet[0].type || 'booklet';
            setBookletData(migratedData);
            toast.info('Your booklet has been upgraded to the new template editor!');
          } else if (isTemplateFormat(loadedData)) {
            setBookletData({
              ...loadedData,
              publicSlug: booklet[0].publicSlug || '',
              type: booklet[0].type || 'booklet',
            });
          }

          setObituaryId(booklet[0]._id);
        }
      }
    } catch (err: any) {
      if (err?.response?.status === 404) {
        console.log('No existing booklet found - ready to create new one');
      } else if (err?.response) {
        console.warn('Error fetching booklet:', err?.response?.status, err?.response?.data?.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Save booklet
  const saveBooklet = async () => {
    try {
      setIsSaving(true);

      const payload = { type: 'booklet', content: bookletData };

      let response;
      if (editingUserId) {
        if (obituaryId) {
          response = await appServiceInstance.updateObituaryByTrustee(editingUserId, obituaryId, payload);
        } else {
          response = await appServiceInstance.createObituaryByTrustee(editingUserId, payload);
        }
      } else {
        if (obituaryId) {
          response = await appServiceInstance.updateObituary(obituaryId, payload);
        } else {
          response = await appServiceInstance.createObituary(payload);
        }
      }

      if (response?.status === 200 || response?.status === 201) {
        toast.success(obituaryId ? 'Booklet updated successfully!' : 'Booklet created successfully!');
        if (!obituaryId && response?.data?.data?.obituary?._id) {
          setObituaryId(response.data.data.obituary._id);
          
          // Update booklet data with publicSlug and type from response
          if (response.data.data.obituary.publicSlug) {
            setBookletData(prev => ({
              ...prev,
              publicSlug: response.data.data.obituary.publicSlug,
              type: response.data.data.obituary.type || 'booklet',
            }));
          }
        }
      } else {
        toast.error('Failed to save booklet');
      }
    } catch (err: any) {
      console.error('Error saving booklet:', err);
      toast.error('Failed to save booklet');
    } finally {
      setIsSaving(false);
    }
  };

  // Add element to current page
  const addElement = (type: BookletElement['type']) => {
    const pageSize = PAGE_SIZES[bookletData.pageSize];
    const currentPage = bookletData.pages[currentPageIndex];
    
    let newElement: BookletElement;
    const elementId = `element-${Date.now()}-${Math.random()}`;
    const maxZIndex = Math.max(...currentPage.elements.map(el => el.zIndex), 0);

    switch (type) {
      case 'text':
        newElement = {
          id: elementId,
          type: 'text',
          content: 'Double-click to edit text',
          position: { x: 100, y: 100 },
          size: { width: 400, height: 100 },
          style: {
            fontSize: 16,
            color: '#000000',
            textAlign: 'left',
            padding: '10px',
          },
          pageIndex: currentPageIndex,
          zIndex: maxZIndex + 1,
        };
        break;

      case 'heading':
        newElement = {
          id: elementId,
          type: 'heading',
          content: 'Heading Text',
          position: { x: 100, y: 50 },
          size: { width: pageSize.pixelWidth - 200, height: 80 },
          style: {
            fontSize: 32,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'center',
          },
          pageIndex: currentPageIndex,
          zIndex: maxZIndex + 1,
        };
        break;

      case 'image':
        newElement = {
          id: elementId,
          type: 'image',
          content: '/img/placeholder.png',
          position: { x: pageSize.pixelWidth / 2 - 150, y: 200 },
          size: { width: 300, height: 300 },
          style: {
            border: '1px solid #ddd',
          },
          pageIndex: currentPageIndex,
          zIndex: maxZIndex + 1,
        };
        break;

      case 'graphic':
        // No longer using modal
        return;

      default:
        return;
    }

    const updatedPages = bookletData.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: [...page.elements, newElement],
        };
      }
      return page;
    });

    setBookletData({ ...bookletData, pages: updatedPages });
    setSelectedElementId(newElement.id);
    toast.success('Element added');
  };

  // Handle graphic selection from library
  const handleSelectGraphic = (url: string) => {
    const pageSize = PAGE_SIZES[bookletData.pageSize];
    const currentPage = bookletData.pages[currentPageIndex];
    const maxZIndex = Math.max(...currentPage.elements.map(el => el.zIndex), 0);

    const newElement: BookletElement = {
      id: `element-${Date.now()}-${Math.random()}`,
      type: 'graphic',
      content: url,
      position: { x: pageSize.pixelWidth / 2 - 100, y: 200 },
      size: { width: 200, height: 200 },
      style: {},
      pageIndex: currentPageIndex,
      zIndex: maxZIndex + 1,
    };

    const updatedPages = bookletData.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: [...page.elements, newElement],
        };
      }
      return page;
    });

    setBookletData({ ...bookletData, pages: updatedPages });
    setSelectedElementId(newElement.id);
    toast.success('Graphic added');
  };

  // Handle page size change
  const handlePageSizeChange = (size: 'A4' | 'A5') => {
    setBookletData({ ...bookletData, pageSize: size });
    toast.success(`Page size changed to ${size}`);
  };

  if (isLoading) {
    return (
      <div className="w-full flex justify-center items-center mt-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#00AFE5]"></div>
      </div>
    );
  }

  // Show preview if requested
  if (showPreview) {
    return (
      <BookletView
        bookletData={bookletData}
        obituaryId={obituaryId || 'temp'}
        publicSlug={bookletData.publicSlug}
        type={bookletData.type}
        onBack={() => setShowPreview(false)}
        onChange={setBookletData}
      />
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Booklet Template Editor</h1>
          <p className="text-sm text-gray-600 mt-1">Create a beautiful booklet-style memorial</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={saveBooklet}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : (obituaryId ? 'Save Changes' : 'Save Booklet')}</span>
          </button>
          <button
            onClick={() => setShowPreview(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Preview & Export</span>
          </button>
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
          onSave={saveBooklet}
          onPreview={() => setShowPreview(true)}
          isSaving={isSaving}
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
          />
        </div>
      </div>

      {/* Graphics Library Modal Removed */}
    </div>
  );
};

export default BookletObituaryPage;