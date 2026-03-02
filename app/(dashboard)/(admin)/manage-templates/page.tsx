'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  GripVertical,
  BookOpen,
  BookText,
  ImagePlus,
  Upload,
  FileImage,
  X
} from 'lucide-react';
import Image from 'next/image';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import BookletServicePageEditor from '@/app/components/admin/BookletServicePageEditor';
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

interface BookletTemplateCardProps {
  template: any;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const BookletTemplateCard = ({ template, onEdit, onDelete }: BookletTemplateCardProps) => {
  return (
    <div className="bg-white rounded-2xl border-2 border-[#E2E8F0] overflow-hidden group hover:shadow-xl hover:shadow-[#425586]/5 hover:border-[#425586]/30 transition duration-300 relative">
      {/* Preview Area - Matching SortableTemplateCard h-48 */}
      <div className="relative h-48 bg-[#F1F5F9] overflow-hidden z-10">
        {template.previewImage ? (
          <img
            src={template.previewImage}
            alt={template?.name || 'Template'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, #42558620 0%, #4A90E220 100%)`,
              }}
            >
              <BookOpen className="w-12 h-12 text-[#425586]/30" />
            </div>
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="bg-[#425586] text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg shadow-[#425586]/20 uppercase tracking-wider">
            BOOKLET
          </span>
        </div>
      </div>

      {/* Template Info - Matching SortableTemplateCard Layout */}
      <div className="p-5 relative z-10">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-[#1E293B] group-hover:text-[#425586] transition-colors truncate" title={template?.name || ''}>
              {template?.name || 'Untitled Template'}
            </h3>
            <p className="text-xs text-[#64748B] flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Created {new Date(template.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <p className="text-sm text-[#475569] line-clamp-2 mb-4 h-10">
          {template.description || 'Professional booklet layout for meaningful memorials.'}
        </p>

        <div className="flex items-center justify-end pt-4 border-t border-[#F1F5F9] gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(template._id || template.id);
            }}
            className="p-1.5 text-[#94A3B8] hover:text-[#425586] hover:bg-[#425586]/5 rounded-lg transition"
            title="Edit Template"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(template._id || template.id);
            }}
            className="p-1.5 text-[#94A3B8] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
            title="Delete Template"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

type TabType = 'trifold' | 'booklet' | 'booklet-service' | 'graphics';

interface GraphicRecord {
  _id: string;
  id?: string;
  name: string;
  originalName?: string;
  fileName?: string;
  url: string;
  category: string;
  fileSize: number;
  mimeType: string;
  templateType: string;
  templateId?: string | null;
  metadata?: { width?: number; height?: number };
  createdAt: string;
}

const GraphicModal = ({
  isOpen,
  onClose,
  onSave,
  graphic,
  loading
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; templateType: string; file?: File }) => void;
  graphic: GraphicRecord | null;
  loading: boolean;
}) => {
  const [name, setName] = useState('');
  const [templateType, setTemplateType] = useState('global');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  React.useEffect(() => {
    if (graphic) {
      setName(graphic.name);
      setTemplateType(graphic.templateType || 'global');
      setPreviewUrl(graphic.url);
      setFile(null);
    } else {
      setName('');
      setTemplateType('global');
      setPreviewUrl(null);
      setFile(null);
    }
  }, [graphic, isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      if (!name) {
        setName(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="px-6 py-4 border-b border-[#F1F5F9] flex items-center justify-between bg-gradient-to-r from-[#425586]/5 to-transparent">
          <h2 className="text-xl font-bold text-[#1E293B]">
            {graphic ? 'Edit Graphic' : 'Upload New Graphic'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition text-[#94A3B8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Preview Area */}
          <div className="relative aspect-video bg-[#F8FAFC] rounded-2xl border-2 border-dashed border-[#E2E8F0] overflow-hidden group">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="w-full h-full object-contain p-2" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#94A3B8]">
                <Upload className="w-10 h-10 mb-2 opacity-20" />
                <p className="text-sm">No image selected</p>
              </div>
            )}

            {!graphic && (
              <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/0 group-hover:bg-black/5 transition-colors">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </label>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#475569] mb-1.5 ml-1">Graphic Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter a descriptive name..."
                className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#475569] mb-1.5 ml-1">Target Application</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'global', label: 'Global (All)', icon: Layout },
                  { id: 'slideshow', label: 'Slideshow', icon: FileImage },
                  { id: 'video-obituary', label: 'Video Obituary', icon: FileImage },
                  { id: 'trifold', label: 'Trifold', icon: Layout },
                  { id: 'booklet', label: 'Booklet', icon: BookOpen },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTemplateType(item.id)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border-2 transition ${templateType === item.id
                      ? 'bg-[#425586] border-[#425586] text-white'
                      : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#425586]/30'
                      }`}
                  >
                    <item.icon className={`w-4 h-4 ${templateType === item.id ? 'text-white' : 'text-[#94A3B8]'}`} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#F1F5F9] flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl font-bold text-[#64748B] hover:bg-[#E2E8F0] transition"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave({ name, templateType, file: file || undefined })}
            disabled={loading || (!graphic && !file) || !name}
            className="flex-[2] py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#425586] to-[#4A90E2] shadow-lg shadow-blue-500/20 hover:shadow-xl hover:translate-y-[-1px] transition active:scale-95 disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {graphic ? 'Updating...' : 'Uploading...'}
              </span>
            ) : (
              graphic ? 'Update Graphic' : 'Upload Graphic'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

const ManageTemplatesPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [templateType, setTemplateType] = useState<TabType>('trifold');

  // Sync tab state with URL
  React.useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'booklet' || tab === 'trifold' || tab === 'graphics' || tab === 'booklet-service') {
      setTemplateType(tab);
    }
  }, [searchParams]);

  const setTabWithUrl = (tab: TabType) => {
    setTemplateType(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    router.replace(url.pathname + url.search, { scroll: false });
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TrifoldTemplateCategory | 'all'>('all');
  const [customTemplates, setCustomTemplates] = useState<CustomTemplateData[]>([]);
  const [bookletTemplates, setBookletTemplates] = useState<any[]>([]);
  const [globalGraphics, setGlobalGraphics] = useState<GraphicRecord[]>([]);
  const [graphicsLoading, setGraphicsLoading] = useState(false);
  const [graphicsUploading, setGraphicsUploading] = useState(false);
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
          const allTemplates = response.data?.data?.customTemplates || response.data?.customTemplates || [];

          // Separate templates by type
          const booklets: any[] = [];
          const trifolds: any[] = [];

          allTemplates.forEach((t: any) => {
            // STRICK CHECK: Determine if this is a booklet template
            let isBooklet = false;

            // 1. Check for legacy identification or direct property
            if (t.type === 'booklet' || t.templateData != null) {
              isBooklet = true;
            }

            // 2. Check for hidden booklet data marker in panels (the current workaround)
            if (!isBooklet && t.panels?.backCover?.elements) {
              const hasMarker = t.panels.backCover.elements.some((el: any) => el.id === 'BOOKLET_DATA_MARKER');
              if (hasMarker) {
                isBooklet = true;

                // Attempt to rehydrate templateData from the marker if it's not already set
                if (!t.templateData) {
                  const marker = t.panels.backCover.elements.find((el: any) => el.id === 'BOOKLET_DATA_MARKER');
                  if (marker && marker.content) {
                    try {
                      t.templateData = JSON.parse(marker.content);
                    } catch (e) {
                      console.error('Failed to parse booklet data from marker during fetch', e);
                    }
                  }
                }
              }
            }

            if (isBooklet) {
              booklets.push(t);
            } else {
              trifolds.push(t);
            }
          });

          // Sort by sortOrder if available, otherwise maintain original order
          const sortedTrifolds = [...trifolds].sort((a: any, b: any) => {
            const orderA = a.sortOrder ?? 999999;
            const orderB = b.sortOrder ?? 999999;
            return orderA - orderB;
          });

          // Sort booklets by newest first
          const sortedBooklets = [...booklets].sort((a: any, b: any) => {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          });

          setCustomTemplates(sortedTrifolds);
          setBookletTemplates(sortedBooklets);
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

  const [graphicsCategoryFilter, setGraphicsCategoryFilter] = useState<string>('all');

  // Load all graphics when on Graphics tab (no templateType = all)
  React.useEffect(() => {
    if (templateType !== 'graphics') return;
    const fetchGraphics = async () => {
      setGraphicsLoading(true);
      try {
        const response = await appServiceInstance.getAllTemplateGraphics({
          ...(searchTerm ? { search: searchTerm } : {}),
          ...(graphicsCategoryFilter !== 'all' ? { templateType: graphicsCategoryFilter } : {}),
        });
        if (response?.status === 200 && response.data?.data?.graphics) {
          setGlobalGraphics(response.data.data.graphics);
        } else {
          setGlobalGraphics([]);
        }
      } catch (error) {
        console.error('Failed to fetch graphics:', error);
        toast.error('Failed to load graphics');
        setGlobalGraphics([]);
      } finally {
        setGraphicsLoading(false);
      }
    };
    fetchGraphics();
  }, [templateType, searchTerm, graphicsCategoryFilter]);

  const [isGraphicModalOpen, setIsGraphicModalOpen] = useState(false);
  const [editingGraphic, setEditingGraphic] = useState<GraphicRecord | null>(null);

  const handleOpenUploadModal = () => {
    setEditingGraphic(null);
    setIsGraphicModalOpen(true);
  };

  const handleOpenEditModal = (graphic: GraphicRecord) => {
    setEditingGraphic(graphic);
    setIsGraphicModalOpen(true);
  };

  const handleSaveGraphic = async (data: { name: string; templateType: string; file?: File }) => {
    if (editingGraphic) {
      // Update existing
      try {
        setGraphicsUploading(true);
        const response = await appServiceInstance.updateTemplateGraphic(editingGraphic._id || editingGraphic.id || '', {
          name: data.name,
          templateType: data.templateType
        });

        if (response?.status === 200) {
          const updatedGraphic = response.data?.data?.graphic;
          const editingId = editingGraphic._id || (editingGraphic as any).id;
          setGlobalGraphics(prev => prev.map(g => {
            const gId = g._id || (g as any).id;
            return gId === editingId ? { ...updatedGraphic, _id: gId, id: gId } : g;
          }));
          toast.success('Graphic updated successfully');
          setIsGraphicModalOpen(false);
        } else {
          toast.error(response?.data?.message || 'Failed to update graphic');
        }
      } catch (error) {
        console.error('Update graphic error:', error);
        toast.error('Failed to update graphic');
      } finally {
        setGraphicsUploading(false);
      }
    } else if (data.file) {
      // Upload new
      const formData = new FormData();
      formData.append('file', data.file);
      formData.append('templateType', data.templateType);
      formData.append('category', 'General');
      formData.append('name', data.name);

      setGraphicsUploading(true);
      try {
        const response = await appServiceInstance.uploadTemplateGraphic(formData);
        if (response?.status === 201 && response.data?.data?.graphic) {
          const newGraphic = response.data.data.graphic;
          setGlobalGraphics(prev => [newGraphic, ...prev]);
          toast.success(`Graphic uploaded for ${data.templateType}.`);
          setIsGraphicModalOpen(false);
        } else {
          toast.error(response?.data?.message || 'Failed to upload graphic');
        }
      } catch (error) {
        console.error('Upload graphic error:', error);
        toast.error('Failed to upload graphic');
      } finally {
        setGraphicsUploading(false);
      }
    }
  };

  const handleDeleteGraphic = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this graphic? It will be removed from all sections.')) return;
    try {
      const response = await appServiceInstance.deleteTemplateGraphic(id);
      if (response?.status === 200) {
        setGlobalGraphics(prev => prev.filter(g => (g._id || g.id) !== id));
        toast.success('Graphic deleted');
      } else {
        toast.error(response?.data?.message || 'Failed to delete graphic');
      }
    } catch (error) {
      console.error('Delete graphic error:', error);
      toast.error('Failed to delete graphic');
    }
  };

  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  // Handle drag end - reorder templates
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) {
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
        const response = await appServiceInstance.deleteCustomTemplate(id);
        if (response?.status === 200) {
          toast.success('Custom template deleted successfully');
          setCustomTemplates(prev => prev.filter(t => (t.id || t._id) !== id));
          setBookletTemplates(prev => prev.filter(t => (t.id || t._id) !== id));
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
      const matchesSearch = (template?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (template?.description || '').toLowerCase().includes(searchTerm.toLowerCase());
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

  const filteredBookletTemplates = useMemo(() => {
    return bookletTemplates.filter(template => {
      const matchesSearch = (template?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (template?.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [bookletTemplates, searchTerm]);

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
        {...attributes}
        {...listeners}
        className={`bg-white rounded-2xl border-2 border-transparent overflow-hidden group hover:shadow-xl hover:shadow-[#425586]/5 transition duration-300 relative ${isDragging ? 'shadow-2xl z-50 scale-105 border-[#425586]' : 'border-[#E2E8F0] hover:border-[#425586]/30'
          }`}
      >
        {/* Preview Area */}
        <div className="relative h-48 bg-[#F1F5F9] overflow-hidden z-10">
          {template.previewImage ? (
            <Image
              src={template.previewImage}
              alt={template?.name || 'Template'}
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
        </div>

        {/* Template Info */}
        <div className="p-5 relative z-10">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-bold text-[#1E293B] group-hover:text-[#425586] transition-colors">{template?.name || 'Untitled Template'}</h3>
              {template.updatedAt && (
                <p className="text-xs text-[#64748B] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Updated {new Date(template.updatedAt).toLocaleDateString()}
                </p>
              )}
            </div>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${template.category === 'design'
              ? 'bg-purple-100 text-purple-700'
              : 'bg-rose-100 text-rose-700'
              }`}>
              {template.category}
            </span>
          </div>

          <p className="text-sm text-[#475569] line-clamp-2 mb-4 h-10">
            {template?.description || 'No description available.'}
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
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/manage-templates/edit/${template.id || template._id}`);
                }}
                className="p-1.5 text-[#94A3B8] hover:text-[#425586] hover:bg-[#425586]/5 rounded-lg transition"
                title="Edit Template"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteTemplate(template.id || template._id || '');
                }}
                className="p-1.5 text-[#94A3B8] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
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
            <p className="text-sm text-[#64748B]">
              {templateType === 'graphics'
                ? 'Upload and manage shared graphics for booklet, trifold, slideshow, and video obituary'
                : templateType === 'booklet-service'
                  ? 'Edit the Service page content that appears in every booklet (users cannot edit it)'
                  : `Create and manage ${templateType === 'trifold' ? 'trifold' : 'booklet'} obituary templates for users`}
            </p>
          </div>
          {templateType === 'booklet-service' ? null : templateType === 'graphics' ? (
            <button
              onClick={handleOpenUploadModal}
              disabled={graphicsUploading}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] hover:shadow-lg hover:shadow-blue-500/20 text-white px-6 py-2.5 rounded-xl font-bold transition active:scale-95 cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-5 h-5" />
              Upload Graphic
            </button>
          ) : (
            <button
              onClick={() => {
                if (templateType === 'trifold') {
                  router.push('/manage-templates/create');
                } else {
                  router.push('/manage-templates/booklet/create');
                }
              }}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] hover:shadow-lg hover:shadow-blue-500/20 text-white px-6 py-2.5 rounded-xl font-bold transition active:scale-95"
            >
              <Plus className="w-5 h-5" />
              Create {templateType === 'trifold' ? 'Trifold' : 'Booklet'}
            </button>
          )}
        </div>

        {/* Template Type Tabs */}
        <div className="px-6 py-3 border-t border-[#F1F5F9] flex gap-2 flex-wrap">
          <button
            onClick={() => setTabWithUrl('trifold')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${templateType === 'trifold'
              ? 'bg-[#425586] text-white shadow-md'
              : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
              }`}
          >
            <Layout className="w-4 h-4" />
            Trifold Templates
          </button>
          <button
            onClick={() => setTabWithUrl('booklet')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${templateType === 'booklet'
              ? 'bg-[#425586] text-white shadow-md'
              : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
              }`}
          >
            <BookOpen className="w-4 h-4" />
            Booklet Templates
          </button>
          <button
            onClick={() => setTabWithUrl('booklet-service')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${templateType === 'booklet-service'
              ? 'bg-[#425586] text-white shadow-md'
              : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
              }`}
          >
            <BookText className="w-4 h-4" />
            Booklet Service Page
          </button>
          <button
            onClick={() => setTabWithUrl('graphics')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${templateType === 'graphics'
              ? 'bg-[#425586] text-white shadow-md'
              : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
              }`}
          >
            <ImagePlus className="w-4 h-4" />
            Graphics Library
          </button>
        </div>

        {/* Filters & Search - hidden on Booklet Service Page tab */}
        {templateType !== 'booklet-service' && (
          <div className="px-6 py-3 border-t border-[#F1F5F9] flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                placeholder={templateType === 'graphics' ? 'Search graphics by name...' : 'Search templates...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] transition"
              />
            </div>
            {templateType === 'graphics' ? (
              <div className="flex items-center gap-2">
                <select
                  id="graphic-category"
                  value={graphicsCategoryFilter}
                  onChange={(e) => setGraphicsCategoryFilter(e.target.value)}
                  className="px-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#425586]/10 focus:border-[#425586] font-medium"
                >
                  <option value="all">All Applications</option>
                  <option value="global">Global (All)</option>
                  <option value="slideshow">Slideshow</option>
                  <option value="video-obituary">Video Obituary</option>
                  <option value="trifold">Trifold</option>
                  <option value="booklet">Booklet</option>
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition whitespace-nowrap ${selectedCategory === 'all'
                    ? 'bg-[#425586] text-white shadow-md'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
                    }`}
                >
                  All Types
                </button>
                <button
                  onClick={() => setSelectedCategory('design')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition whitespace-nowrap ${selectedCategory === 'design'
                    ? 'bg-[#425586] text-white shadow-md'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
                    }`}
                >
                  Design Templates
                </button>
                <button
                  onClick={() => setSelectedCategory('graphics')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition whitespace-nowrap ${selectedCategory === 'graphics'
                    ? 'bg-[#425586] text-white shadow-md'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:border-[#425586] hover:text-[#425586]'
                    }`}
                >
                  Graphics Templates
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Templates Grid / Graphics Library / Booklet Service Page */}
      <div className="p-6">
        {templateType === 'booklet-service' ? (
          <div className="w-full">
            <BookletServicePageEditor />
          </div>
        ) : templateType === 'graphics' ? (
          /* Graphics Library Tab */
          <>
            <div className="mb-4 p-4 bg-white rounded-2xl border border-[#E2E8F0]">
              <h2 className="text-sm font-semibold text-[#1E293B] mb-2 flex items-center gap-2">
                <FileImage className="w-4 h-4 text-[#425586]" />
                Shared graphics library
              </h2>
              <p className="text-sm text-[#64748B]">
                Graphics uploaded here are available in <strong>Booklet</strong>, <strong>Trifold</strong>, <strong>Slideshow</strong>, and <strong>Video Obituary</strong>. Upload once and use everywhere.
              </p>
            </div>
            {graphicsLoading ? (
              <div className="flex justify-center py-20">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-[#425586] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-[#64748B]">Loading graphics...</p>
                </div>
              </div>
            ) : globalGraphics.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-[#E2E8F0]">
                <div className="w-20 h-20 bg-[#F8FAFC] rounded-full flex items-center justify-center mb-4">
                  <ImagePlus className="w-10 h-10 text-[#94A3B8]" />
                </div>
                <h3 className="text-xl font-bold text-[#1E293B] mb-2">No graphics yet</h3>
                <p className="text-[#64748B] mb-4">Upload graphics to make them available across all obituary sections.</p>
                <label
                  onClick={handleOpenUploadModal}
                  className="flex items-center gap-2 bg-[#425586] text-white px-5 py-2.5 rounded-xl font-medium cursor-pointer hover:bg-[#364a6b] transition"
                >
                  <Upload className="w-4 h-4" />
                  Upload Graphic
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-3">
                {globalGraphics.map((g, index) => {
                  const id = g._id || (g as any).id;
                  const url = g.url || (g as any).path;
                  const uniqueKey = id ? `graphic-${id}-${index}` : `graphic-${index}`;
                  return (
                    <div
                      key={uniqueKey}
                      className="bg-white rounded-2xl border-2 border-[#E2E8F0] overflow-hidden group hover:shadow-xl hover:shadow-[#425586]/5 hover:border-[#425586]/30 transition duration-300 flex flex-col h-full"
                    >
                      <div className="relative h-28 flex-shrink-0 bg-[#F1F5F9] flex items-center justify-center p-2">
                        {url ? (
                          <img
                            src={url}
                            alt={g.name}
                            className="max-w-full max-h-full object-contain"
                          />
                        ) : (
                          <FileImage className="w-12 h-12 text-[#425586]/30" />
                        )}
                        <span className="absolute top-2 left-2 bg-[#425586] text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                          {g.templateType || 'global'}
                        </span>
                      </div>
                      <div className="p-3 flex-1 flex flex-col min-h-0">
                        <h3 className="font-semibold text-[#1E293B] truncate" title={g.name}>{g.name}</h3>
                        <div className="flex flex-wrap gap-1 mt-0.5 text-xs text-[#64748B]">
                          <span>{g.category}</span>
                          {g.metadata?.width != null && g.metadata?.height != null && (
                            <span>• {g.metadata.width}×{g.metadata.height}</span>
                          )}
                          {g.fileSize != null && (
                            <span>• {(g.fileSize / 1024).toFixed(1)} KB</span>
                          )}
                        </div>
                        <p className="text-xs text-[#94A3B8] mt-0.5">
                          {new Date(g.createdAt).toLocaleDateString()}
                        </p>
                        <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-[#F1F5F9]">
                          <button
                            onClick={() => handleOpenEditModal(g)}
                            className="p-1.5 text-[#94A3B8] hover:text-[#425586] hover:bg-[#425586]/5 rounded-lg transition"
                            title="Edit graphic"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-[#94A3B8] hover:text-[#425586] hover:bg-[#425586]/5 rounded-lg transition"
                            title="Open in new tab"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleDeleteGraphic(id)}
                            className="p-1.5 text-[#94A3B8] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete graphic"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : templateType === 'booklet' ? (
          /* Booklet Templates Section */
          <>
            {filteredBookletTemplates.length === 0 && searchTerm ? (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">No booklet templates found matching "{searchTerm}"</p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-4 text-primary hover:underline"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {/* List Booklets */}

                {/* List Booklets */}
                {filteredBookletTemplates.map((template, index) => (
                  <BookletTemplateCard
                    key={template.id || template._id || `booklet-${index}`}
                    template={template}
                    onEdit={(id) => {
                      toast.info('Opening booklet editor...');
                      router.push(`/manage-templates/booklet/${id}/edit`);
                    }}
                    onDelete={handleDeleteTemplate}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          /* Trifold Templates Section */
          <>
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
                    {filteredTemplates.map((template, index) => (
                      <SortableTemplateCard key={template.id || template._id || `trifold-${index}`} template={template} />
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
          </>
        )}
      </div>

      <GraphicModal
        isOpen={isGraphicModalOpen}
        onClose={() => setIsGraphicModalOpen(false)}
        onSave={handleSaveGraphic}
        graphic={editingGraphic}
        loading={graphicsUploading}
      />
    </div>
  );
};

export default ManageTemplatesPage;
