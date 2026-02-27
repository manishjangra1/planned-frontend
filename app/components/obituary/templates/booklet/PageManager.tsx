'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Copy, FileText, BookOpen, FileCheck, Eye, EyeOff, Sparkles, ChevronDown, ClipboardList } from 'lucide-react';
import { BookletPage, BookletTemplateData } from './EditableBookletTemplate';
import { toast } from 'sonner';
import { getDefaultBookletServicePage } from '@/app/utils/bookletServicePageDefault';

interface PageManagerProps {
  data: BookletTemplateData;
  onChange: (data: BookletTemplateData) => void;
  currentPageIndex: number;
  onPageChange: (index: number) => void;
  /** When true (admin template editor), allow deleting the Premium Service page from the template */
  allowServicePageDelete?: boolean;
  /** When false (user booklet), hide "Add Premium Service page" from the Add Page menu */
  showAddServicePageOption?: boolean;
  /** When true (user booklet), service page cannot be hidden or deleted; hide include/exclude toggle for it */
  lockServicePageForUser?: boolean;
}

const PageManager: React.FC<PageManagerProps> = ({
  data,
  onChange,
  currentPageIndex,
  onPageChange,
  allowServicePageDelete = false,
  showAddServicePageOption = true,
  lockServicePageForUser = false,
}) => {
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) setAddMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Add new content page
  const addPage = () => {
    const newPage: BookletPage = {
      id: `page-${Date.now()}`,
      type: 'content',
      elements: [],
      backgroundColor: '#FFFFFF',
      pageNumber: data.pages.length,
    };

    // Insert before the service page if it exists, otherwise before the back page
    const backPageIndex = data.pages.findIndex(p => p.type === 'back');
    const servicePageIndex = data.pages.findIndex(p => p.type === 'service');

    // Target index is service page if found, otherwise back page
    const targetIndex = servicePageIndex !== -1 ? servicePageIndex : backPageIndex;

    const updatedPages = [
      ...data.pages.slice(0, targetIndex),
      newPage,
      ...data.pages.slice(targetIndex),
    ];

    onChange({ ...data, pages: updatedPages });
    onPageChange(targetIndex); // Select the new page
    toast.success('Page added');
    setAddMenuOpen(false);
  };

  // Add Premium Service page (admin template editor)
  const addServicePage = () => {
    const hasService = data.pages.some(p => p.type === 'service');
    if (hasService) {
      toast.error('This template already has a Premium Service page');
      setAddMenuOpen(false);
      return;
    }
    const servicePage = getDefaultBookletServicePage(data.pageSize || 'A4');
    const backPageIndex = data.pages.findIndex(p => p.type === 'back');
    const insertIndex = backPageIndex !== -1 ? backPageIndex : data.pages.length;
    const updatedPages = [
      ...data.pages.slice(0, insertIndex),
      servicePage,
      ...data.pages.slice(insertIndex),
    ];
    onChange({ ...data, pages: updatedPages });
    onPageChange(insertIndex);
    toast.success('Premium Service page added – edit content on the canvas');
    setAddMenuOpen(false);
  };

  // Add Order of Service page
  const addOrderOfServicePage = () => {
    const hasOrderOfService = data.pages.some(p => p.type === 'order_of_service');
    if (hasOrderOfService) {
      toast.error('This booklet already has an Order of Service page');
      setAddMenuOpen(false);
      return;
    }
    const orderPage: BookletPage = {
      id: `page-order-of-service-${Date.now()}`,
      type: 'order_of_service',
      elements: [],
      backgroundColor: '#FFFFFF',
      orderOfServiceData: {
        name: '',
        serviceName: '',
        location: '',
        serviceDate: '',
        serviceTime: '',
        visitation: '',
        events: [],
        pallbearers: [],
      },
    };
    const backPageIndex = data.pages.findIndex(p => p.type === 'back');
    const servicePageIndex = data.pages.findIndex(p => p.type === 'service');
    const targetIndex = servicePageIndex !== -1 ? servicePageIndex : (backPageIndex !== -1 ? backPageIndex : data.pages.length);
    const updatedPages = [
      ...data.pages.slice(0, targetIndex),
      orderPage,
      ...data.pages.slice(targetIndex),
    ];
    onChange({ ...data, pages: updatedPages });
    onPageChange(targetIndex);
    toast.success('Order of Service page added');
    setAddMenuOpen(false);
  };

  // Delete page (content pages; service only when allowServicePageDelete)
  const deletePage = (index: number) => {
    const page = data.pages[index];

    if (page.type === 'content' || page.type === 'order_of_service') {
      // allow delete
    } else if (page.type === 'service' && allowServicePageDelete) {
      // allow delete in admin template editor
    } else {
      toast.error(`Cannot delete ${page.type === 'service' ? 'Premium Service' : 'cover or back'} page`);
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

    if (page.type !== 'content') {
      toast.error(`Cannot duplicate ${page.type === 'service' ? 'service' : 'cover or back'} page`);
      return;
    }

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
      case 'service':
        return <Sparkles className="w-4 h-4" />;
      case 'order_of_service':
        return <ClipboardList className="w-4 h-4" />;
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
      case 'service':
        return 'Premium Service';
      case 'order_of_service':
        return 'Order of Service';
      default:
        return `Page ${index + 1}`;
    }
  };

  // Toggle include in export (user cannot hide service page when lockServicePageForUser)
  const toggleIncludeInExport = (index: number) => {
    const page = data.pages[index];
    if (lockServicePageForUser && page?.type === 'service') return;

    const updatedPages = data.pages.map((p, idx) => {
      if (idx === index) {
        return {
          ...p,
          includeInExport: p.includeInExport === false ? true : false,
        };
      }
      return p;
    });

    onChange({ ...data, pages: updatedPages });
    const newState = updatedPages[index].includeInExport === false ? 'excluded from' : 'included in';
    toast.success(`Page ${newState} export`);
  };

  return (
    <div className="w-72 bg-gradient-to-b from-gray-50 to-white border-r border-gray-200 flex flex-col h-full shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-800">Pages</h2>
          <div className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {data.pages.length}
          </div>
        </div>
        <div className="relative" ref={addMenuRef}>
          <button
            onClick={() => setAddMenuOpen((o) => !o)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition shadow-sm hover:shadow-md font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Add Page</span>
            <ChevronDown className="w-4 h-4 ml-0.5" />
          </button>
          {addMenuOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 py-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
              <button
                type="button"
                onClick={addPage}
                className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
              >
                <FileText className="w-4 h-4" />
                Content page
              </button>
              <button
                type="button"
                onClick={addOrderOfServicePage}
                className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
              >
                <ClipboardList className="w-4 h-4" />
                Order of Service page
              </button>
              {showAddServicePageOption && (
                <button
                  type="button"
                  onClick={addServicePage}
                  className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Sparkles className="w-4 h-4" />
                  Premium Service page
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pages Grid - 2 columns */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2">
          {data.pages.map((page, index) => {
            const isActive = index === currentPageIndex;
            const isDeletable = page.type === 'content' || page.type === 'order_of_service' || (page.type === 'service' && allowServicePageDelete);

            return (
              <div
                key={page.id}
                className={`group relative rounded-lg border-2 transition cursor-pointer overflow-hidden ${isActive
                  ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100/50 shadow-md'
                  : 'border-gray-200 hover:border-blue-300 bg-white hover:shadow-sm'
                  }`}
                onClick={() => onPageChange(index)}
              >
                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-blue-600" />
                )}

                {/* Page Content */}
                <div className="p-2">
                  {/* Page Header */}
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-1.5 rounded-lg transition-colors ${isActive
                      ? 'bg-blue-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600'
                      }`}>
                      {getPageIcon(page.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold text-xs truncate ${isActive ? 'text-blue-700' : 'text-gray-800'
                        }`}>
                        {getPageLabel(page, index)}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[10px] text-gray-500">
                          {page.elements.length} el
                        </span>
                        {page.backgroundColor && page.backgroundColor !== '#FFFFFF' && (
                          <div
                            className="w-2 h-2 rounded-full border border-gray-300"
                            style={{ backgroundColor: page.backgroundColor }}
                          />
                        )}
                      </div>
                    </div>

                    {/* Include/Exclude Toggle - content, order_of_service, and service (service only when not locked for user) */}
                    {(page.type === 'content' || page.type === 'order_of_service' || (page.type === 'service' && !lockServicePageForUser)) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleIncludeInExport(index);
                        }}
                        className={`p-1.5 rounded-lg transition ${page.includeInExport === false
                          ? 'bg-red-100 hover:bg-red-200 text-red-600'
                          : 'bg-green-100 hover:bg-green-200 text-green-600'
                          }`}
                        title={page.includeInExport === false ? 'Click to include in export' : 'Click to exclude from export'}
                      >
                        {page.includeInExport === false ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Export Status Badge */}
                  {page.includeInExport === false && (
                    <div className="mb-1 px-2 py-0.5 bg-red-50 border border-red-200 rounded text-center">
                      <span className="text-[9px] font-medium text-red-600">Excluded from Export</span>
                    </div>
                  )}

                  {/* Mini Preview Thumbnail */}
                  {(page.backgroundColor !== '#FFFFFF' || page.backgroundImage || page.elements.length > 0) && (
                    <div className="relative w-full h-12 bg-gray-100 rounded border border-gray-200 overflow-hidden mb-1">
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
                          className="absolute inset-0 w-full h-full object-cover opacity-80"
                        />
                      )}
                      {page.elements.length > 0 && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-[9px] font-medium text-gray-500 bg-white/90 backdrop-blur-sm px-1.5 py-0.5 rounded-md shadow-sm">
                            Preview
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quick Actions - duplicate for content only; delete when isDeletable */}
                  {(page.type === 'content' || page.type === 'service' || page.type === 'order_of_service' || isDeletable) && (
                    <div className="flex gap-1 justify-end mt-1 pt-1 border-t border-gray-100">
                      {page.type === 'content' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicatePage(index);
                          }}
                          className="p-1 hover:bg-blue-100 text-blue-600 rounded-md transition-colors"
                          title="Duplicate page"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {isDeletable && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deletePage(index);
                          }}
                          className="p-1 hover:bg-red-100 text-red-600 rounded-md transition-colors"
                          title="Delete page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex items-center justify-between text-xs">
          <div className="space-y-1">
            <p className="font-semibold text-gray-700">
              {data.pages.length} {data.pages.length === 1 ? 'Page' : 'Pages'}
            </p>
            <p className="text-gray-500">Size: {data.pageSize}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-500">
              {data.pages.reduce((sum, p) => sum + p.elements.length, 0)} Elements
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageManager;
