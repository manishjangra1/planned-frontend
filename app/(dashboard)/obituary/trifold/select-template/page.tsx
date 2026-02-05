'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import { 
  TrifoldTemplateType, 
  TRIFOLD_TEMPLATES, 
  TrifoldTemplateCategory,
  TrifoldTemplateConfig 
} from '@/app/components/obituary/templates/trifoldTemplates';
import { Check, Sparkles, Image as ImageIcon, ArrowRight, Palette } from 'lucide-react';
import Image from 'next/image';
import appServiceInstance from '@/app/services/AppServices';
import { convertCustomTemplateToTrifoldConfig } from '@/app/utils/templateConverter';
import { isCustomTemplate } from '@/app/utils/templateConverter';

type ExtendedTemplateConfig = TrifoldTemplateConfig & {
  isCustom?: boolean;
  _id?: string;
};

const TemplateSelectionPage = () => {
  usePageAccess();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editingUserId = searchParams.get('userId');

  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<TrifoldTemplateCategory | 'all'>('all');
  const [customTemplates, setCustomTemplates] = useState<ExtendedTemplateConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch custom templates from API
  useEffect(() => {
    const fetchCustomTemplates = async () => {
      try {
        setIsLoading(true);
        const response = await appServiceInstance.getActiveTemplates();
        if (response?.status === 200 && response?.data?.data?.templates) {
          const templates = response.data.data.templates;
          
          // Convert custom templates to TrifoldTemplateConfig format
          const convertedTemplates = templates
            .filter((template: any) => {
              // EXCLUDE BOOKLETS: They should only appear in the Booklet editor
              const isBooklet = template.type === 'booklet' || 
                               template.templateData != null || 
                               template.panels?.backCover?.elements?.some((el: any) => el.id === 'BOOKLET_DATA_MARKER');
              return !isBooklet;
            })
            .map((template: any) => {
              const converted = convertCustomTemplateToTrifoldConfig(template);
              return {
                ...converted,
                isCustom: true,
                _id: template._id || template.id,
              } as ExtendedTemplateConfig;
            });
          setCustomTemplates(convertedTemplates);
        }
      } catch (error) {
        console.error('Failed to fetch custom templates:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCustomTemplates();
  }, []);

  // Get all templates as an array (predefined + custom)
  const allTemplates = useMemo(() => {
    const predefined = Object.values(TRIFOLD_TEMPLATES) as ExtendedTemplateConfig[];
    return [...predefined, ...customTemplates];
  }, [customTemplates]);

  // Filter templates by category
  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'all') {
      return allTemplates;
    }
    return allTemplates.filter(template => template.category === selectedCategory);
  }, [allTemplates, selectedCategory]);

  // Group templates by category for display
  const templatesByCategory = useMemo(() => {
    const design = allTemplates.filter(t => t.category === 'design');
    const graphics = allTemplates.filter(t => t.category === 'graphics');
    return { design, graphics };
  }, [allTemplates]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
  };

  const handleContinueEditing = () => {
    if (!selectedTemplate) return;
    
    const params = new URLSearchParams();
    if (editingUserId) {
      params.set('userId', editingUserId);
    }
    params.set('template', selectedTemplate);
    
    router.push(`/obituary/trifold?${params.toString()}`);
  };

  const TemplateCard: React.FC<{ template: ExtendedTemplateConfig }> = ({ template }) => {
    const isSelected = selectedTemplate === template.id;
    
    return (
      <div
        onClick={() => handleTemplateSelect(template.id)}
        className={`
          relative cursor-pointer rounded-lg border-2 transition-all duration-200
          ${isSelected 
            ? 'border-blue-600 shadow-lg shadow-blue-500/20 scale-[1.02]' 
            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
          }
          bg-white overflow-hidden group
        `}
      >
        {/* Selected indicator */}
        {isSelected && (
          <div className="absolute top-2 right-2 z-10 bg-blue-600 text-white rounded-full p-1.5 shadow-lg">
            <Check className="w-4 h-4" />
          </div>
        )}

        {/* Preview Image or Placeholder */}
        <div className="relative h-48 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
          {template.previewImage ? (
            <Image
              src={template.previewImage}
              alt={template.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div 
              className="w-full h-full flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${template.colorScheme.primary}15 0%, ${template.colorScheme.secondary}15 100%)`,
              }}
            >
              <div className="text-center p-4">
                <Palette 
                  className="w-12 h-12 mx-auto mb-2" 
                  style={{ color: template.colorScheme.primary }}
                />
                <div 
                  className="text-sm font-semibold"
                  style={{ color: template.colorScheme.primary }}
                >
                  {template.name}
                </div>
              </div>
            </div>
          )}
          
          {/* Overlay on hover */}
          <div className={`
            absolute inset-0 bg-black transition-opacity duration-200
            ${isSelected ? 'opacity-0' : 'opacity-0 group-hover:opacity-10'}
          `} />
        </div>

        {/* Template Info */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-gray-900 text-lg">{template.name}</h3>
            <div className="flex gap-2">
              {template.isCustom && (
                <span className="text-xs px-2 py-1 rounded-full font-medium bg-green-100 text-green-700">
                  Custom
                </span>
              )}
              <span className={`
                text-xs px-2 py-1 rounded-full font-medium
                ${template.category === 'design' 
                  ? 'bg-purple-100 text-purple-700' 
                  : 'bg-pink-100 text-pink-700'
                }
              `}>
                {template.category === 'design' ? 'Design' : 'Graphics'}
              </span>
            </div>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{template.description}</p>
          
          {/* Color Preview */}
          <div className="flex gap-1 mt-3">
            {[
              template.colorScheme.primary,
              template.colorScheme.secondary,
              template.colorScheme.accent,
            ].map((color, idx) => (
              <div
                key={idx}
                className="w-6 h-6 rounded-full border border-gray-200"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Select Template</h1>
              <p className="text-gray-600 mt-1">Choose a design template for your trifold obituary</p>
            </div>
            {selectedTemplate && (
              <button
                onClick={handleContinueEditing}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
              >
                Continue Editing
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Tabs */}
        <div className="mb-8">
          <div className="flex gap-2 border-b border-gray-200">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`
                px-6 py-3 font-medium text-sm transition-colors relative
                ${selectedCategory === 'all'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
                }
              `}
            >
              All Templates
              <span className="ml-2 text-xs text-gray-500">
                ({allTemplates.length})
              </span>
            </button>
            <button
              onClick={() => setSelectedCategory('design')}
              className={`
                px-6 py-3 font-medium text-sm transition-colors relative flex items-center gap-2
                ${selectedCategory === 'design'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
                }
              `}
            >
              <Sparkles className="w-4 h-4" />
              Design Templates
              <span className="text-xs text-gray-500">
                ({templatesByCategory.design.length})
              </span>
            </button>
            <button
              onClick={() => setSelectedCategory('graphics')}
              className={`
                px-6 py-3 font-medium text-sm transition-colors relative flex items-center gap-2
                ${selectedCategory === 'graphics'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
                }
              `}
            >
              <ImageIcon className="w-4 h-4" />
              Graphics Templates
              <span className="text-xs text-gray-500">
                ({templatesByCategory.graphics.length})
              </span>
            </button>
          </div>
        </div>

        {/* Selected Template Info */}
        {selectedTemplate && (() => {
          const selected = allTemplates.find(t => t.id === selectedTemplate);
          if (!selected) return null;
          return (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <Check className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-blue-900">
                  Selected: {selected.name}
                </p>
                <p className="text-sm text-blue-700">
                  {selected.description}
                </p>
              </div>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
              >
                Change
              </button>
            </div>
          );
        })()}

        {/* Templates Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading templates...</p>
          </div>
        ) : filteredTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTemplates.map((template) => (
              <TemplateCard key={template.id || template._id} template={template} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No templates found in this category.</p>
          </div>
        )}

        {/* Floating Continue Button (Mobile) */}
        {selectedTemplate && (
          <div className="fixed bottom-6 right-6 md:hidden z-50">
            <button
              onClick={handleContinueEditing}
              className="flex items-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-colors shadow-2xl"
            >
              Continue Editing
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateSelectionPage;





