'use client';

import { toast } from "sonner"
import { useEffect, useState } from "react"
import appServiceInstance from "@/app/services/AppServices"
import AdminMediaDialog from "./AdminMediaDialog"
import { Wrench, FileText, Image as ImageIcon, List, Share2, Settings, Layers, Users } from 'lucide-react';
import { 
  EnhancedSection, 
  EnhancedInput, 
  EnhancedTextarea, 
  EnhancedImageUpload, 
  QuickActions,
  EnhancedListManager
} from './EnhancedFormComponents'

// Define a type for your form data
interface FormData {
  section1: { 
    subHeading: string
    heading: string
    btnText: string
    bgImg: string 
  }
  section2: { 
    heading: string
    description: string
    features: { title: string; description: string }[] 
  }
  section3: { 
    heading: string
    bgImg: string 
    items: { imageUrl: string; title: string; description?: string }[] 
  }
  section4: { 
    heading: string
    mainImg: string
    items: { label: string; description?: string }[] 
  }
  section5: { 
    heading: string
    mainImg: string
    items: { label: string; description?: string }[] 
  }
  section6: { 
    heading: string
    mainImg: string
    items: { label: string; description?: string }[]
  }
}

const HowItWorksContent = () => {
  const [open, setOpen] = useState(false)
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null)
  const [popupType, setPopupType] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pageId, setPageId] = useState<string | null>(null)

  const [formData, setFormData] = useState<FormData>({
    section1: {
      subHeading: '',
      heading: '',
      btnText: '',
      bgImg: '',
    },
    section2: {
      heading: '',
      description: '',
      features: [
        { title: '', description: '' },
        { title: '', description: '' },
        { title: '', description: '' },
      ],
    },
    section3: {
      heading: '',
      bgImg: '',
      items: [
        { imageUrl: '', title: '' },
        { imageUrl: '', title: '' },
        { imageUrl: '', title: '' },
      ],
    },
    section4: {
      heading: '',
      mainImg: '',
      items: [
        { label: '' },
        { label: '' },
        { label: '' },
      ],
    },
    section5: {
      heading: '',
      mainImg: '',
      items: [
        { label: '' },
        { label: '' },
        { label: '' },
      ],
    },
    section6: {
      heading: '',
      mainImg: '',
      items: [
        { label: '' },
        { label: '' },
        { label: '' },
      ],
    },
  })

  const handleInputChange = (
    sectionKey: keyof FormData,
    fieldPath: string,
    value: string,
  ) => {
    setFormData((prev) => {
      const updatedFormData = { ...prev };
      const currentSection: any = { ...updatedFormData[sectionKey] };

      const pathParts = fieldPath.split('.');
      let currentPathRef = currentSection;

      for (let i = 0; i < pathParts.length; i++) {
        const part = pathParts[i];
        const isLastPart = i === pathParts.length - 1;

        const arrayMatch = part.match(/(\w+)\[(\d+)\]/);
        if (arrayMatch) {
          const arrayName = arrayMatch[1];
          const index = parseInt(arrayMatch[2]);

          if (!currentPathRef[arrayName]) {
            currentPathRef[arrayName] = [];
          }
          if (!currentPathRef[arrayName][index]) {
            currentPathRef[arrayName][index] = {};
          }

          if (isLastPart) {
            currentPathRef[arrayName][index] = { ...currentPathRef[arrayName][index], ...value as any };
          } else {
            currentPathRef = currentPathRef[arrayName][index];
          }
        } else {
          if (isLastPart) {
            currentPathRef[part] = value;
          } else {
            if (!currentPathRef[part]) {
              currentPathRef[part] = {};
            }
            currentPathRef = currentPathRef[part];
          }
        }
      }

      updatedFormData[sectionKey] = currentSection;
      return updatedFormData;
    });
  };

  const handleSubmit = async () => {
    if (!pageId) {
      toast.error('Page ID not found. Creating new page...')
    }
    const payload = {
      title: 'How It Works',
      slug: 'how-it-works',
      content: formData,
      pageType: 'how-it-works',
    }
    try {
      setLoading(true)
      const response = pageId 
        ? await appServiceInstance.updateContentAdmin(pageId, payload)
        : await appServiceInstance.updateContentAdmin('', payload)
      
      if (response.status === 200 || response.status === 201) {
        toast.success(pageId ? 'Content updated successfully!' : 'Content created successfully!')
        if (!pageId && response.data?.data?._id) {
          setPageId(response.data.data._id)
        }
      }
    } catch (err: any) {
      console.error('Failed to save content:', err.message)
      toast.error(err.message || 'Failed to save content')
    } finally {
      setLoading(false)
    }
  }

  const getContentData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await appServiceInstance.getContentDataBySlug('how-it-works')
      if (response.status === 200) {
        setPageId(response.data?.data?.page?._id)
        const fetchedContent = response.data?.data?.page?.content || {}

        setFormData((prev) => ({
          section1: { ...prev.section1, ...(fetchedContent.section1 || {}) },
          section2: { 
            ...prev.section2, 
            ...(fetchedContent.section2 || {}),
            features: fetchedContent.section2?.features || prev.section2.features 
          },
          section3: { 
            ...prev.section3, 
            ...(fetchedContent.section3 || {}),
            items: fetchedContent.section3?.items || prev.section3.items 
          },
          section4: { 
            ...prev.section4, 
            ...(fetchedContent.section4 || {}),
            items: fetchedContent.section4?.items || prev.section4.items 
          },
          section5: { 
            ...prev.section5, 
            ...(fetchedContent.section5 || {}),
            items: fetchedContent.section5?.items || prev.section5.items 
          },
          section6: { 
            ...prev.section6, 
            ...(fetchedContent.section6 || {}),
            items: fetchedContent.section6?.items || prev.section6.items 
          },
        }))
      } else {
        setError('No existing content found')
      }
    } catch (err: any) {
      console.error('Error fetching content:', err.message)
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getContentData()
  }, [])

  useEffect(() => {
    if (!selectedMediaId || !popupType) return

    const updateImage = (section: keyof FormData, field: string, index?: number) => {
      setFormData((prev) => {
        const updatedFormData = { ...prev };
        const updatedSection = JSON.parse(JSON.stringify(updatedFormData[section]));

        if (index !== undefined && field.includes('item-img')) {
          if (updatedSection.items && updatedSection.items[index]) {
            updatedSection.items[index] = {
              ...updatedSection.items[index],
              imageUrl: selectedMediaId,
            };
          }
        } else {
          (updatedSection as any)[field] = selectedMediaId;
        }

        return {
          ...prev,
          [section]: updatedSection,
        };
      });
    };

    if (popupType === '1-bg-img') {
      updateImage('section1', 'bgImg')
    } else if (popupType === '3-bg-img') {
      updateImage('section3', 'bgImg')
    } else if (popupType.startsWith('3-item-img-')) {
      const index = parseInt(popupType.split('-')[3]);
      updateImage('section3', 'item-img', index);
    } else if (popupType === '4-main-img') {
      updateImage('section4', 'mainImg');
    } else if (popupType === '5-main-img') {
      updateImage('section5', 'mainImg');
    } else if (popupType === '6-main-img') {
      updateImage('section6', 'mainImg');
    }

    setSelectedMediaId(null)
    setPopupType(null)
  }, [selectedMediaId, popupType])

  const getFieldValue = (sectionKey: keyof FormData, fieldPath: string): string => {
    let value: any = formData[sectionKey];
    if (!value) return '';

    const pathParts = fieldPath.split('.');
    for (const part of pathParts) {
      const arrayMatch = part.match(/(\w+)\[(\d+)\]/);
      if (arrayMatch) {
        const arrayName = arrayMatch[1];
        const index = parseInt(arrayMatch[2]);
        if (value && typeof value === 'object' && Array.isArray(value[arrayName]) && value[arrayName].length > index) {
          value = value[arrayName][index];
        } else {
          return '';
        }
      } else {
        if (value && typeof value === 'object' && part in value) {
          value = value[part];
        } else {
          return '';
        }
      }
    }
    return typeof value === 'string' ? value : '';
  };

  return (
    <>
      <div className="space-y-3">
        {/* Quick Actions Bar */}
        <QuickActions 
          onSave={handleSubmit}
          onReset={() => getContentData()}
          isSaving={loading}
        />
        
        {loading && <div className="text-center text-blue-600 text-sm">Loading content...</div>}
        {error && <div className="text-red-500 text-center text-sm">{error}</div>}

        {/* Section 1: Header */}
        <EnhancedSection title="Header Section" icon={FileText}>
          <EnhancedInput
            id="1-subHeading"
            label="SubHeading"
            value={getFieldValue('section1', 'subHeading')}
            onChange={(e) => handleInputChange('section1', 'subHeading', e.target.value)}
            placeholder="Enter subheading text"
          />
          <EnhancedInput
            id="1-heading"
            label="Main Heading"
            value={getFieldValue('section1', 'heading')}
            onChange={(e) => handleInputChange('section1', 'heading', e.target.value)}
            placeholder="How It Works heading"
          />
          <EnhancedInput
            id="1-btnText"
            label="Button Text"
            value={getFieldValue('section1', 'btnText')}
            onChange={(e) => handleInputChange('section1', 'btnText', e.target.value)}
            placeholder="CTA button text"
          />
          <EnhancedImageUpload
            label="Background Image"
            value={formData?.section1?.bgImg}
            onClick={() => {
              setOpen(true)
              setPopupType('1-bg-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData(prev => ({
                ...prev,
                section1: { ...prev.section1, bgImg: '' }
              }))
            }}
          />
        </EnhancedSection>

        {/* Section 2: Memory Legacy & Features */}
        <EnhancedSection title="Memory Legacy & Features" icon={Layers}>
          <EnhancedInput
            id="2-heading"
            label="Section Heading"
            value={getFieldValue('section2', 'heading')}
            onChange={(e) => handleInputChange('section2', 'heading', e.target.value)}
            placeholder="e.g., Create a memory legacy that lasts forever"
            fullWidth
          />
          <EnhancedTextarea
            id="2-description"
            label="Description"
            value={getFieldValue('section2', 'description')}
            onChange={(e) => handleInputChange('section2', 'description', e.target.value)}
            placeholder="Section description"
            rows={2}
          />
          
          <EnhancedListManager
            items={formData.section2.features}
            itemLabel="Feature"
            onAdd={() => {
              setFormData(prev => ({
                ...prev,
                section2: {
                  ...prev.section2,
                  features: [...prev.section2.features, { title: '', description: '' }]
                }
              }))
            }}
            onRemove={(index) => {
              setFormData(prev => ({
                ...prev,
                section2: {
                  ...prev.section2,
                  features: prev.section2.features.filter((_, i) => i !== index)
                }
              }))
            }}
            onEdit={(index, value) => {
              const updatedFeatures = [...formData.section2.features]
              updatedFeatures[index] = value
              setFormData(prev => ({
                ...prev,
                section2: { ...prev.section2, features: updatedFeatures }
              }))
            }}
            renderItem={(feature, index) => (
              <div className="grid grid-cols-1 gap-2">
                <EnhancedInput
                  id={`feature-title-${index}`}
                  label="Title"
                  value={feature?.title || ''}
                  onChange={(e) => handleInputChange('section2', `features[${index}].title`, e.target.value)}
                  placeholder="Feature title"
                />
                <EnhancedTextarea
                  id={`feature-desc-${index}`}
                  label="Description"
                  value={feature?.description || ''}
                  onChange={(e) => handleInputChange('section2', `features[${index}].description`, e.target.value)}
                  placeholder="Feature description"
                  rows={2}
                  fullWidth={false}
                />
              </div>
            )}
          />
        </EnhancedSection>

        {/* Section 3: How it Works Visual Steps */}
        <EnhancedSection title="Visual Steps" icon={Wrench}>
          <EnhancedInput
            id="3-heading"
            label="Section Heading"
            value={getFieldValue('section3', 'heading')}
            onChange={(e) => handleInputChange('section3', 'heading', e.target.value)}
            placeholder="e.g., How it Works?"
            fullWidth
          />
          <EnhancedImageUpload
            label="Background Image"
            value={formData?.section3?.bgImg}
            onClick={() => {
              setOpen(true)
              setPopupType('3-bg-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData(prev => ({
                ...prev,
                section3: { ...prev.section3, bgImg: '' }
              }))
            }}
          />
          
          <EnhancedListManager
            items={formData.section3.items}
            itemLabel="Step"
            onAdd={() => {
              setFormData(prev => ({
                ...prev,
                section3: {
                  ...prev.section3,
                  items: [...prev.section3.items, { imageUrl: '', title: '' }]
                }
              }))
            }}
            onRemove={(index) => {
              setFormData(prev => ({
                ...prev,
                section3: {
                  ...prev.section3,
                  items: prev.section3.items.filter((_, i) => i !== index)
                }
              }))
            }}
            onEdit={(index, value) => {
              const updatedItems = [...formData.section3.items]
              updatedItems[index] = value
              setFormData(prev => ({
                ...prev,
                section3: { ...prev.section3, items: updatedItems }
              }))
            }}
            renderItem={(item, index) => (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <EnhancedInput
                  id={`step-title-${index}`}
                  label="Step Title"
                  value={item?.title || ''}
                  onChange={(e) => handleInputChange('section3', `items[${index}].title`, e.target.value)}
                  placeholder="Step title"
                />
                <EnhancedImageUpload
                  label="Step Image"
                  value={item?.imageUrl}
                  onClick={() => {
                    setOpen(true)
                    setPopupType(`3-item-img-${index}`)
                    setSelectedMediaId(null)
                  }}
                  onRemove={() => {
                    const updatedItems = [...formData.section3.items]
                    updatedItems[index] = { ...updatedItems[index], imageUrl: '' }
                    setFormData(prev => ({
                      ...prev,
                      section3: { ...prev.section3, items: updatedItems }
                    }))
                  }}
                />
              </div>
            )}
          />
        </EnhancedSection>

        {/* Section 4: Share Your Story */}
        <EnhancedSection title="Share Your Story & Memories" icon={Share2}>
          <EnhancedInput
            id="4-heading"
            label="Section Heading"
            value={getFieldValue('section4', 'heading')}
            onChange={(e) => handleInputChange('section4', 'heading', e.target.value)}
            placeholder="e.g., Share Your Story & Memories"
            fullWidth
          />
          <EnhancedImageUpload
            label="Main Image"
            value={formData?.section4?.mainImg}
            onClick={() => {
              setOpen(true)
              setPopupType('4-main-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData(prev => ({
                ...prev,
                section4: { ...prev.section4, mainImg: '' }
              }))
            }}
          />
          
          <EnhancedListManager
            items={formData.section4.items}
            itemLabel="Item"
            onAdd={() => {
              setFormData(prev => ({
                ...prev,
                section4: {
                  ...prev.section4,
                  items: [...prev.section4.items, { label: '' }]
                }
              }))
            }}
            onRemove={(index) => {
              setFormData(prev => ({
                ...prev,
                section4: {
                  ...prev.section4,
                  items: prev.section4.items.filter((_, i) => i !== index)
                }
              }))
            }}
            onEdit={(index, value) => {
              const updatedItems = [...formData.section4.items]
              updatedItems[index] = value
              setFormData(prev => ({
                ...prev,
                section4: { ...prev.section4, items: updatedItems }
              }))
            }}
            renderItem={(item, index) => (
              <EnhancedInput
                id={`item4-label-${index}`}
                label="Item Label"
                value={item?.label || ''}
                onChange={(e) => handleInputChange('section4', `items[${index}].label`, e.target.value)}
                placeholder="Enter item label"
                fullWidth
              />
            )}
          />
        </EnhancedSection>

        {/* Section 5: Customize Memorial */}
        <EnhancedSection title="Customize Your Memorial Page" icon={Settings}>
          <EnhancedInput
            id="5-heading"
            label="Section Heading"
            value={getFieldValue('section5', 'heading')}
            onChange={(e) => handleInputChange('section5', 'heading', e.target.value)}
            placeholder="e.g., Customize Your Memorial Page"
            fullWidth
          />
          <EnhancedImageUpload
            label="Main Image"
            value={formData?.section5?.mainImg}
            onClick={() => {
              setOpen(true)
              setPopupType('5-main-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData(prev => ({
                ...prev,
                section5: { ...prev.section5, mainImg: '' }
              }))
            }}
          />
          
          <EnhancedListManager
            items={formData.section5.items}
            itemLabel="Item"
            onAdd={() => {
              setFormData(prev => ({
                ...prev,
                section5: {
                  ...prev.section5,
                  items: [...prev.section5.items, { label: '' }]
                }
              }))
            }}
            onRemove={(index) => {
              setFormData(prev => ({
                ...prev,
                section5: {
                  ...prev.section5,
                  items: prev.section5.items.filter((_, i) => i !== index)
                }
              }))
            }}
            onEdit={(index, value) => {
              const updatedItems = [...formData.section5.items]
              updatedItems[index] = value
              setFormData(prev => ({
                ...prev,
                section5: { ...prev.section5, items: updatedItems }
              }))
            }}
            renderItem={(item, index) => (
              <EnhancedInput
                id={`item5-label-${index}`}
                label="Item Label"
                value={item?.label || ''}
                onChange={(e) => handleInputChange('section5', `items[${index}].label`, e.target.value)}
                placeholder="Enter item label"
                fullWidth
              />
            )}
          />
        </EnhancedSection>

        {/* Section 6: Share & Connect */}
        <EnhancedSection title="Share & Connect" icon={Users}>
          <EnhancedInput
            id="6-heading"
            label="Section Heading"
            value={getFieldValue('section6', 'heading')}
            onChange={(e) => handleInputChange('section6', 'heading', e.target.value)}
            placeholder="e.g., Share & Connect"
            fullWidth
          />
          <EnhancedImageUpload
            label="Main Image"
            value={formData?.section6?.mainImg}
            onClick={() => {
              setOpen(true)
              setPopupType('6-main-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData(prev => ({
                ...prev,
                section6: { ...prev.section6, mainImg: '' }
              }))
            }}
          />
          
          <EnhancedListManager
            items={formData.section6.items}
            itemLabel="Item"
            onAdd={() => {
              setFormData(prev => ({
                ...prev,
                section6: {
                  ...prev.section6,
                  items: [...prev.section6.items, { label: '' }]
                }
              }))
            }}
            onRemove={(index) => {
              setFormData(prev => ({
                ...prev,
                section6: {
                  ...prev.section6,
                  items: prev.section6.items.filter((_, i) => i !== index)
                }
              }))
            }}
            onEdit={(index, value) => {
              const updatedItems = [...formData.section6.items]
              updatedItems[index] = value
              setFormData(prev => ({
                ...prev,
                section6: { ...prev.section6, items: updatedItems }
              }))
            }}
            renderItem={(item, index) => (
              <EnhancedInput
                id={`item6-label-${index}`}
                label="Item Label"
                value={item?.label || ''}
                onChange={(e) => handleInputChange('section6', `items[${index}].label`, e.target.value)}
                placeholder="Enter item label"
                fullWidth
              />
            )}
          />
        </EnhancedSection>
      </div>

      {open && (
        <AdminMediaDialog
          open={open}
          setOpen={setOpen}
          setSelectedMediaId={setSelectedMediaId}
        />
      )}
    </>
  )
}

export default HowItWorksContent