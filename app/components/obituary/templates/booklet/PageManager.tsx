'use client';

import React from 'react';
import { Plus, Trash2, Copy, FileText, BookOpen, FileCheck } from 'lucide-react';
import { BookletPage, BookletTemplateData } from './EditableBookletTemplate';
import { toast } from 'sonner';

interface PageManagerProps {
  data: BookletTemplateData;
  onChange: (data: BookletTemplateData) => void;
  currentPageIndex: number;
  onPageChange: (index: number) => void;
}

const PageManager: React.FC<PageManagerProps> = ({
  data,
  onChange,
  currentPageIndex,
  onPageChange,
}) => {
  // Add new content page
  const addPage = () => {
    const newPage: BookletPage = {
      id: `page-${Date.now()}`,
      type: 'content',
      elements: [],
      backgroundColor: '#FFFFFF',
      pageNumber: data.pages.length,
    };

    // Insert before the back page (last page)
    const updatedPages = [
      ...data.pages.slice(0, -1),
      newPage,
      data.pages[data.pages.length - 1],
    ];

    onChange({ ...data, pages: updatedPages });
    onPageChange(updatedPages.length - 2); // Select the new page
    toast.success('Page added');
  };

  // Delete page (only content pages)
  const deletePage = (index: number) => {
    const page = data.pages[index];
    
    if (page.type !== 'content') {
      toast.error('Cannot delete cover or back page');
      return;
    }

    if (data.pages.filter(p => p.type === 'content').length === 1) {
      toast.error('Cannot delete the last content page');
      return;
    }

    const updatedPages = data.pages.filter((_, i) => i !== index);
    onChange({ ...data, pages: updatedPages });
    
    // Adjust current page index if needed
    if (currentPageIndex >= updatedPages.length) {
      onPageChange(updatedPages.length - 1);
    } else if (currentPageIndex === index) {
      onPageChange(Math.max(0, index - 1));
    }
    
    toast.success('Page deleted');
  };

  // Duplicate page
  const duplicatePage = (index: number) => {
    const page = data.pages[index];
    
    const newPage: BookletPage = {
      ...page,
      id: `page-${Date.now()}`,
      elements: page.elements.map(el => ({
        ...el,
        id: `element-${Date.now()}-${Math.random()}`,
      })),
    };

    // Insert after the current page
    const updatedPages = [
      ...data.pages.slice(0, index + 1),
      newPage,
      ...data.pages.slice(index + 1),
    ];

    onChange({ ...data, pages: updatedPages });
    onPageChange(index + 1);
    toast.success('Page duplicated');
  };

  // Get page icon
  const getPageIcon = (type: BookletPage['type']) => {
    switch (type) {
      case 'cover':
        return <BookOpen className="w-4 h-4" />;
      case 'back':
        return <FileCheck className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  // Get page label
  const getPageLabel = (page: BookletPage, index: number) => {
    switch (page.type) {
      case 'cover':
        return 'Cover';
      case 'back':
        return 'Back';
      default:
        return `Page ${index + 1}`;
    }
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-800 mb-2">Pages</h2>
        <button
          onClick={addPage}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Page</span>
        </button>
      </div>

      {/* Pages List */}
      <div className="flex-1 overflow-y-auto p-2">
        {data.pages.map((page, index) => {
          const isActive = index === currentPageIndex;
          const isDeletable = page.type === 'content';

          return (
            <div
              key={page.id}
              className={`group relative mb-2 p-3 rounded-lg border-2 transition-all cursor-pointer ${
                isActive
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
              onClick={() => onPageChange(index)}
            >
              {/* Page Info */}
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1.5 rounded ${isActive ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {getPageIcon(page.type)}
                </div>
                <div className="flex-1">
                  <p className={`font-medium text-sm ${isActive ? 'text-blue-700' : 'text-gray-800'}`}>
                    {getPageLabel(page, index)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {page.elements.length} element{page.elements.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {/* Page Preview */}
              <div className="relative w-full aspect-[210/297] bg-gray-100 rounded border border-gray-200 overflow-hidden">
                {page.backgroundColor && (
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: page.backgroundColor }}
                  />
                )}
                {page.backgroundImage && (
                  <img
                    src={page.backgroundImage}
                    alt="Background"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                {page.elements.length > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-xs text-gray-400 bg-white bg-opacity-75 px-2 py-1 rounded">
                      {page.elements.length} element{page.elements.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicatePage(index);
                  }}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs"
                  title="Duplicate page"
                >
                  <Copy className="w-3 h-3" />
                  <span>Duplicate</span>
                </button>
                {isDeletable && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(index);
                    }}
                    className="flex items-center justify-center px-2 py-1 bg-red-100 hover:bg-red-200 rounded text-xs"
                    title="Delete page"
                  >
                    <Trash2 className="w-3 h-3 text-red-600" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-600 space-y-1">
          <p className="font-medium">Total Pages: {data.pages.length}</p>
          <p>Page Size: {data.pageSize}</p>
        </div>
      </div>
    </div>
  );
};

export default PageManager;
