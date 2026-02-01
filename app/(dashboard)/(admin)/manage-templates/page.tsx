'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  TrifoldTemplateType, 
  TRIFOLD_TEMPLATES, 
  TrifoldTemplateCategory,
  TrifoldTemplateConfig 
} from '@/app/components/obituary/templates/trifoldTemplates';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Eye, 
  Copy,
  Layout,
  Palette,
  Type,
  CheckCircle2,
  Clock,
  GripVertical
} from 'lucide-react';
import Image from 'next/image';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import { CustomTemplateData } from '@/app/components/admin/TemplateBuilder/types';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const ManageTemplatesPage = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TrifoldTemplateCategory | 'all'>('all');
  const [customTemplates, setCustomTemplates] = useState<CustomTemplateData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3, // Very small distance for immediate activation
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load custom templates from dedicated API
  React.useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setIsLoading(true);
        // Use dedicated custom templates API
        const response = await appServiceInstance.getAllCustomTemplates();
        if (response?.status === 200) {
          // Custom templates API returns: { customTemplates: [...] }
          const templates = response.data?.data?.customTemplates || response.data?.customTemplates || [];
          // Sort by sortOrder if available, otherwise maintain original order
          const sortedTemplates = [...templates].sort((a, b) => {
            const orderA = a.sortOrder ?? 999999;
            const orderB = b.sortOrder ?? 999999;
            return orderA - orderB;
          });
          setCustomTemplates(sortedTemplates);
        } else {
          toast.error('Failed to load custom templates');
        }
      } catch (error) {
        console.error('Failed to fetch custom templates:', error);
        toast.error('Failed to load custom templates');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    console.log('Drag started:', event.active.id);
    setActiveId(event.active.id as string);
  };

  // Handle drag end - reorder templates
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    console.log('Drag ended:', { active: active.id, over: over?.id });
    setActiveId(null);

    if (!over || active.id === over.id) {
      console.log('Drag cancelled - no valid drop target');
      return;
    }

    // Find indices in the full template list (not filtered)
    const oldIndex = customTemplates.findIndex(
      (template) => (template.id || template._id) === active.id
    );
    const newIndex = customTemplates.findIndex(
      (template) => (template.id || template._id) === over.id
    );

    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      setIsReordering(true);
      
      // Update local state immediately for better UX
      const reorderedTemplates = arrayMove(customTemplates, oldIndex, newIndex);
      setCustomTemplates(reorderedTemplates);

      // Update sortOrder for all templates
      try {
        const updatePromises = reorderedTemplates.map((template, index) => {
          const templateId = template.id || template._id;
          if (!templateId) return Promise.resolve();
          
          return appServiceInstance.updateCustomTemplate(templateId, {
            ...template,
            sortOrder: index,
          });
        });

        await Promise.all(updatePromises);
        toast.success('Template order updated successfully');
      } catch (error) {
        console.error('Failed to update template order:', error);
        toast.error('Failed to save template order');
        // Revert on error
        const response = await appServiceInstance.getAllCustomTemplates();
        if (response?.status === 200) {
          const templates = response.data?.data?.customTemplates || response.data?.customTemplates || [];
          const sortedTemplates = [...templates].sort((a, b) => {
            const orderA = a.sortOrder ?? 999999;
            const orderB = b.sortOrder ?? 999999;
            return orderA - orderB;
          });
          setCustomTemplates(sortedTemplates);
        }
      } finally {
        setIsReordering(false);
      }
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this custom template?')) {
      try {
        // Use dedicated custom templates API
        const response = await appServiceInstance.deleteCustomTemplate(id);
        if (response?.status === 200) {
          toast.success('Custom template deleted successfully');
          // Remove from local state
          setCustomTemplates(prev => prev.filter(t => (t.id || t._id) !== id));
        } else {
          toast.error(response?.data?.message || 'Failed to delete custom template');
        }
      } catch (error) {
        console.error('Failed to delete custom template:', error);
        toast.error('Failed to delete custom template');
      }
    }
  };

  // Filter templates
  const filteredTemplates = useMemo(() => {
    const filtered = customTemplates.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          template.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
    // Maintain sort order within filtered results
    return filtered.sort((a, b) => {
      const orderA = a.sortOrder ?? 999999;
      const orderB = b.sortOrder ?? 999999;
      return orderA - orderB;
    });
  }, [customTemplates, searchTerm, selectedCategory]);

  // Sortable Template Card Component
  const SortableTemplateCard: React.FC<{ template: CustomTemplateData }> = ({ template }) => {
    const templateId = template.id || template._id || '';
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: templateId });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.6 : 1,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`bg-white rounded-2xl border-2 border-transparent overflow-hidden group hover:shadow-xl hover:shadow-[#425586]/5 transition-all duration-300 relative ${
          isDragging ? 'shadow-2xl z-50 scale-105 border-[#425586]' : 'border-[#E2E8F0] hover:border-[#425586]/30'
        }`}
      >
        {/* Drag Handle - Make this the primary drag area */}
        <div
          {...attributes}
          {...listeners}
          className="absolute top-3 left-3 z-40 p-3 bg-white rounded-lg cursor-grab active:cursor-grabbing shadow-lg hover:bg-[#425586] hover:shadow-xl transition-all border-2 border-transparent hover:border-[#425586]"
          title="Click and drag to reorder templates"
          style={{ 
            WebkitUserSelect: 'none',
            userSelect: 'none',
            touchAction: 'none',
            pointerEvents: 'auto'
          }}
        >
          <GripVertical className="w-6 h-6 text-[#64748B] group-hover:text-white transition-colors" />
        </div>

        {/* Preview Area */}
        <div className="relative h-48 bg-[#F1F5F9] overflow-hidden z-10">
          {template.previewImage ? (
            <Image
              src={template.previewImage}
              alt={template.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div 
              className="w-full h-full flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${template.colorScheme.primary}20 0%, ${template.colorScheme.secondary}20 100%)`,
              }}
            >
              <Layout className="w-12 h-12 text-[#425586]/30" />
            </div>
          )}
          
          {/* Status Badge */}
          {template.isActive !== false && (
            <div className="absolute top-3 left-3">
              <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg shadow-green-500/20">
                <CheckCircle2 className="w-3 h-3" />
                ACTIVE
              </span>
            </div>
          )}

          {/* Quick Actions Overlay */}
          <div className="absolute inset-0 bg-[#1E293B]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-10">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/manage-templates/edit/${template.id || template._id}`);
              }}
              className="p-3 bg-white text-[#1E293B] rounded-full hover:bg-[#425586] hover:text-white transition-all shadow-lg"
              title="Edit Template"
            >
              <Edit2 className="w-5 h-5" />
            </button>
            <button 
              onClick={(e) => e.stopPropagation()}
              className="p-3 bg-white text-[#1E293B] rounded-full hover:bg-blue-500 hover:text-white transition-all shadow-lg"
              title="Preview"
            >
              <Eye className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Template Info */}
        <div className="p-5 relative z-10">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-bold text-[#1E293B] group-hover:text-[#425586] transition-colors">{template.name}</h3>
              {template.updatedAt && (
                <p className="text-xs text-[#64748B] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Updated {new Date(template.updatedAt).toLocaleDateString()}
                </p>
              )}
            </div>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
              template.category === 'design' 
                ? 'bg-purple-100 text-purple-700' 
                : 'bg-rose-100 text-rose-700'
            }`}>
              {template.category}
            </span>
          </div>
          
          <p className="text-sm text-[#475569] line-clamp-2 mb-4">
            {template.description}
          </p>

          {/* Meta data */}
          <div className="flex items-center justify-between pt-4 border-t border-[#F1F5F9]">
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: template.colorScheme.primary }} />
              <div className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: template.colorScheme.secondary }} />
              <div className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: template.colorScheme.accent }} />
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 text-[#94A3B8] hover:text-[#425586] hover:bg-[#425586]/5 rounded-lg transition-all"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteTemplate(template.id || template._id || '');
                }}
                className="p-1.5 text-[#94A3B8] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header section */}
      <div className="bg-white border-b border-[#E2E8F0] sticky top-0 z-10">
        <div className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1E293B]">Manage Templates</h1>
            <p className="text-sm text-[#64748B]">Create and manage trifold obituary templates for users</p>
          </div>
          <button
            onClick={() => router.push('/manage-templates/create')}
            className="flex items-center justify-center gap-2 bg-[#425586] hover:bg-[#334155] text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-[#425586]/20"
          >
            <Plus className="w-5 h-5" />
            Create New Template
          </button>
        </div>

        {/* Filters & Search */}
        <div className="px-6 py-3 border-t border-[#F1F5F9] flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition-all"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === 'all' 
                  ? 'bg-[#425586] text-white shadow-md' 
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setSelectedCategory('design')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === 'design' 
                  ? 'bg-[#425586] text-white shadow-md' 
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
              }`}
            >
              Design Templates
            </button>
            <button
              onClick={() => setSelectedCategory('graphics')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === 'graphics' 
                  ? 'bg-[#425586] text-white shadow-md' 
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
              }`}
            >
              Graphics Templates
            </button>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-[#425586] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-[#64748B]">Loading templates...</p>
            </div>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={filteredTemplates.map(t => {
                const id = t.id || t._id || '';
                if (!id) {
                  console.warn('Template missing id:', t);
                }
                return id;
              }).filter(id => id !== '')}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredTemplates.map((template) => (
                  <SortableTemplateCard key={template.id || template._id} template={template} />
                ))}
              </div>
            </SortableContext>
            <DragOverlay>
              {activeId ? (
                <div className="bg-white rounded-2xl border-2 border-[#425586] shadow-2xl opacity-90 rotate-2 scale-105">
                  <div className="relative h-48 bg-[#F1F5F9] flex items-center justify-center">
                    <Layout className="w-12 h-12 text-[#425586]/50" />
                  </div>
                  <div className="p-5">
                    <div className="h-6 bg-[#425586]/10 rounded mb-2" />
                    <div className="h-4 bg-[#425586]/5 rounded w-3/4" />
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}

        {!isLoading && filteredTemplates.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-[#E2E8F0]">
            <div className="w-20 h-20 bg-[#F8FAFC] rounded-full flex items-center justify-center mb-4">
              <Search className="w-10 h-10 text-[#94A3B8]" />
            </div>
            <h3 className="text-xl font-bold text-[#1E293B] mb-2">No templates found</h3>
            <p className="text-[#64748B]">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageTemplatesPage;
