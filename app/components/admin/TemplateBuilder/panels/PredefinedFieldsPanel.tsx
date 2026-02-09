'use client';

import React, { useState, useMemo } from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';
import { PREDEFINED_FIELDS, PREDEFINED_SECTIONS, PredefinedField, PredefinedSection } from '../predefinedFields';
import { Type, Image as ImageIcon, Search, LayoutGrid } from 'lucide-react';
import FieldBindingSelector from '../components/FieldBindingSelector';
import { TemplateElement } from '../types';
import { toast } from 'sonner';

const PredefinedFieldsPanel: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const [searchTerm, setSearchTerm] = useState('');
  const [showBindingSelector, setShowBindingSelector] = useState(false);
  const [selectedField, setSelectedField] = useState<PredefinedField | null>(null);

  // Filter fields based on search
  const filteredFields = useMemo(() => {
    if (!searchTerm) return PREDEFINED_FIELDS;
    const searchLower = searchTerm.toLowerCase();
    return PREDEFINED_FIELDS.filter(field =>
      field.label.toLowerCase().includes(searchLower) ||
      field.contentPath.toLowerCase().includes(searchLower) ||
      field.description?.toLowerCase().includes(searchLower)
    );
  }, [searchTerm]);

  const handleAddField = (field: PredefinedField) => {
    // Create element from predefined field
    const newElement: TemplateElement = {
      id: `element-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type: field.type,
      label: field.label,
      position: {
        ...field.defaultPosition,
        // Adjust position to avoid overlapping with existing elements
        y: field.defaultPosition.y + (state.template.panels[state.activePanel].elements.length * 10),
        // Ensure strictly positive dimensions
        width: field.defaultPosition.width || 100,
        height: field.defaultPosition.height || 40,
      },
      styles: {
        ...field.defaultStyles,
        fontFamily: field.defaultStyles.fontFamily || state.template.fonts.body,
        color: field.defaultStyles.color || state.template.colorScheme.text,
      },
      content: field.placeholder || field.label,
      contentPath: field.contentPath,
      fieldType: field.id,
    };

    // If field has multiple possible paths or admin wants to customize, show selector
    // For now, we'll add directly but allow manual change later
    actions.addElement(state.activePanel, newElement);
    actions.selectElement(newElement.id);
  };

  const handleFieldClick = (field: PredefinedField) => {
    // Check if there are multiple possible paths for this field type
    // For now, we'll add directly
    handleAddField(field);
  };

  const handleSectionClick = (section: PredefinedSection) => {
    console.log('🔵 Adding section:', section.label, 'with', section.elements.length, 'elements');
    
    // Add each element in the section
    const timestamp = Date.now();
    
    // Find a good Y position (below existing elements)
    const activeElements = state.template.panels[state.activePanel].elements;
    const maxY = activeElements.length > 0 
      ? Math.max(...activeElements.map(el => el.position.y + (el.position.height || 40)))
      : 20;
    
    // Cap the offset to prevent elements from being too far down
    // If maxY is too large, start fresh at a reasonable position
    const baseOffset = maxY > 600 ? 50 : maxY + 20;
    
    console.log('🔵 Base offset for section:', baseOffset, 'Current elements:', activeElements.length, 'MaxY was:', maxY);

    const addedElementIds: string[] = [];

    section.elements.forEach((el, index) => {
      const newElement: TemplateElement = {
        id: `element-${timestamp}-${index}`,
        type: el.type,
        label: el.label,
        position: {
          x: el.position.x,
          y: el.position.y + baseOffset, // Apply offset to maintain relative positioning
          width: el.position.width || 100,
          height: el.position.height || 40,
        },
        styles: {
          ...el.styles,
          fontFamily: el.styles.fontFamily || state.template.fonts.body,
          color: el.styles.color || state.template.colorScheme.text,
        },
        content: el.content || el.label,
        contentPath: el.contentPath,
      };
      
      console.log('🔵 Adding element:', newElement.label, 'at position:', newElement.position);
      actions.addElement(state.activePanel, newElement);
      addedElementIds.push(newElement.id);
    });
    
    // Select the first element to bring it into view
    if (addedElementIds.length > 0) {
      setTimeout(() => {
        actions.selectElement(addedElementIds[0]);
      }, 100);
    }
    
    toast.success(`Added ${section.label} section with ${section.elements.length} elements`);
  };

  const handleChangeBinding = (field: PredefinedField) => {
    setSelectedField(field);
    setShowBindingSelector(true);
  };

  const handleBindingSelect = (path: string) => {
    if (selectedField) {
      const newElement: TemplateElement = {
        id: `element-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        type: selectedField.type,
        label: selectedField.label,
        position: {
          ...selectedField.defaultPosition,
          y: selectedField.defaultPosition.y + (state.template.panels[state.activePanel].elements.length * 10),
          width: selectedField.defaultPosition.width || 100,
          height: selectedField.defaultPosition.height || 40,
        },
        styles: {
          ...selectedField.defaultStyles,
          fontFamily: selectedField.defaultStyles.fontFamily || state.template.fonts.body,
          color: selectedField.defaultStyles.color || state.template.colorScheme.text,
        },
        content: selectedField.placeholder || selectedField.label,
        contentPath: path,
        fieldType: selectedField.id,
      };

      actions.addElement(state.activePanel, newElement);
      actions.selectElement(newElement.id);
    }
    setShowBindingSelector(false);
    setSelectedField(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-xs font-bold text-[#111827] mb-2 uppercase tracking-wide">Predefined Fields</h4>
        <p className="text-xs text-[#6B7280] mb-4">
          Click to add trifold content fields or complete sections
        </p>

        {/* Sections */}
        {!searchTerm && (
          <div className="mb-6">
            <h5 className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <LayoutGrid className="w-3 h-3" /> Predefined Sections
            </h5>
            <div className="grid grid-cols-1 gap-2">
              {PREDEFINED_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleSectionClick(section)}
                  className="w-full p-2.5 border border-indigo-100 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-all text-left bg-white group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-indigo-900 group-hover:text-indigo-700">{section.label}</div>
                      <div className="text-[10px] text-indigo-400">{section.elements.length} components</div>
                    </div>
                    <div className="p-1 px-1.5 bg-indigo-50 rounded text-[9px] font-bold text-indigo-500 uppercase">Add All</div>
                  </div>
                </button>
              ))}
            </div>
            <div className="h-px bg-gray-100 my-4" />
          </div>
        )}

        <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Individual Fields</h5>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search fields..."
            className="w-full pl-10 pr-4 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent"
          />
        </div>

        {/* Fields List */}
        <div className="space-y-2 max-h-[calc(80vh-300px)] overflow-y-auto pr-1 custom-scrollbar">
          {filteredFields.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              <p>No fields found matching "{searchTerm}"</p>
            </div>
          ) : (
            filteredFields.map((field) => (
              <div
                key={field.id}
                className="group relative"
              >
                <button
                  onClick={() => handleFieldClick(field)}
                  className="w-full p-3 border border-[#E5E7EB] rounded-lg hover:border-[#4F46E5] hover:bg-[#EEF2FF] transition-all text-left bg-white"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      field.type === 'text' ? 'bg-purple-100 text-purple-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {field.type === 'text' ? (
                        <Type className="w-4 h-4" />
                      ) : (
                        <ImageIcon className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#111827] truncate mb-1">
                        {field.label}
                      </div>
                      <div className="text-xs text-[#6B7280] truncate font-mono mb-1">
                        {field.contentPath}
                      </div>
                      {field.description && (
                        <div className="text-xs text-[#9CA3AF] line-clamp-1">
                          {field.description}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleChangeBinding(field);
                  }}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 hover:bg-indigo-100 rounded transition-all"
                  title="Change binding"
                >
                  <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Field Binding Selector Modal */}
      {showBindingSelector && selectedField && (
        <FieldBindingSelector
          currentPath={selectedField.contentPath}
          onSelect={handleBindingSelect}
          onCancel={() => {
            setShowBindingSelector(false);
            setSelectedField(null);
          }}
        />
      )}
    </div>
  );
};

export default PredefinedFieldsPanel;

