'use client';

import React, { useState } from 'react';
import { Search, Check, X } from 'lucide-react';
import { getAllContentPaths } from '../predefinedFields';

interface FieldBindingSelectorProps {
  currentPath?: string;
  onSelect: (path: string) => void;
  onCancel: () => void;
}

const FieldBindingSelector: React.FC<FieldBindingSelectorProps> = ({
  currentPath,
  onSelect,
  onCancel,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const allPaths = getAllContentPaths();

  // Group paths by panel and section
  const groupedPaths = allPaths.reduce((acc, path) => {
    const parts = path.split('.');
    const panel = parts[0]; // page1 or page2
    const section = parts[1]; // section1, section2, section3
    const field = parts[2]; // field name

    const key = `${panel}.${section}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push({ path, field, fullPath: path });
    return acc;
  }, {} as Record<string, Array<{ path: string; field: string; fullPath: string }>>);

  // Filter paths based on search
  const filteredGroups = Object.entries(groupedPaths).filter(([key, paths]) => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return paths.some(p => 
      p.field.toLowerCase().includes(searchLower) || 
      p.path.toLowerCase().includes(searchLower)
    );
  });

  const getPanelLabel = (key: string): string => {
    const [page, section] = key.split('.');
    const sectionNum = section.replace('section', '');
    
    if (page === 'page1') {
      if (sectionNum === '1') return 'Back Cover';
      if (sectionNum === '2') return 'Order of Service';
      if (sectionNum === '3') return 'Front Cover';
    } else if (page === 'page2') {
      if (sectionNum === '1') return 'Obituary';
      if (sectionNum === '2') return 'Family Acknowledgments';
      if (sectionNum === '3') return 'Poem/Scripture';
    }
    return key;
  };

  const formatFieldName = (field: string): string => {
    return field
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Select Content Path</h3>
          <button
            onClick={onCancel}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search fields..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Content Paths List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {filteredGroups.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No fields found matching "{searchTerm}"</p>
            </div>
          ) : (
            filteredGroups.map(([key, paths]) => (
              <div key={key} className="space-y-2">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  {getPanelLabel(key)}
                </h4>
                <div className="space-y-1">
                  {paths
                    .filter(p => 
                      !searchTerm || 
                      p.field.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      p.path.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map(({ path, field }) => (
                      <button
                        key={path}
                        onClick={() => onSelect(path)}
                        className={`w-full text-left px-4 py-2 rounded-lg transition-all ${
                          currentPath === path
                            ? 'bg-indigo-50 border-2 border-indigo-500'
                            : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {formatFieldName(field)}
                            </div>
                            <div className="text-xs text-gray-500 font-mono mt-0.5">
                              {path}
                            </div>
                          </div>
                          {currentPath === path && (
                            <Check className="w-5 h-5 text-indigo-600" />
                          )}
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default FieldBindingSelector;

