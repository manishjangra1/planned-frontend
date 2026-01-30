'use client';

import React, { useState, useMemo } from 'react';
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
  Clock
} from 'lucide-react';
import Image from 'next/image';

const ManageTemplatesPage = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TrifoldTemplateCategory | 'all'>('all');
  const [customTemplates, setCustomTemplates] = useState<TrifoldTemplateConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load custom templates from localStorage
  React.useEffect(() => {
    const saved = localStorage.getItem('custom_templates');
    if (saved) {
      try {
        setCustomTemplates(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse custom templates:', e);
      }
    }
    setIsLoading(false);
  }, []);

  const handleDeleteTemplate = (id: string) => {
    if (window.confirm('Are you sure you want to delete this custom template?')) {
      const saved = localStorage.getItem('custom_templates');
      if (saved) {
        const templates = JSON.parse(saved);
        const filtered = templates.filter((t: any) => t.id !== id);
        localStorage.setItem('custom_templates', JSON.stringify(filtered));
        setCustomTemplates(filtered);
      }
    }
  };

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return customTemplates.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          template.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [customTemplates, searchTerm, selectedCategory]);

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTemplates.map((template) => (
            <div 
              key={template.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden group hover:shadow-xl hover:shadow-[#425586]/5 transition-all duration-300"
            >
              {/* Preview Area */}
              <div className="relative h-48 bg-[#F1F5F9] overflow-hidden">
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
                <div className="absolute top-3 left-3">
                  <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg shadow-green-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    ACTIVE
                  </span>
                </div>

                {/* Quick Actions Overlay */}
                <div className="absolute inset-0 bg-[#1E293B]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                  <button 
                    onClick={() => router.push(`/manage-templates/edit/${template.id}`)}
                    className="p-3 bg-white text-[#1E293B] rounded-full hover:bg-[#425586] hover:text-white transition-all shadow-lg"
                    title="Edit Template"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button 
                    className="p-3 bg-white text-[#1E293B] rounded-full hover:bg-blue-500 hover:text-white transition-all shadow-lg"
                    title="Preview"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Template Info */}
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-[#1E293B] group-hover:text-[#425586] transition-colors">{template.name}</h3>
                    <p className="text-xs text-[#64748B] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Updated 2 days ago
                    </p>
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
                    <button className="p-1.5 text-[#94A3B8] hover:text-[#425586] hover:bg-[#425586]/5 rounded-lg transition-all">
                      <Copy className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteTemplate(template.id)}
                      className="p-1.5 text-[#94A3B8] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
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
