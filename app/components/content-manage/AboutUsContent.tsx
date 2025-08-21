'use client';

import { toast } from "sonner"
import Button from "../ui/Button"
import InputWithLabel from "../ui/InputWithLabel"
import AdminMediaDialog from "./AdminMediaDialog"
import { useEffect, useState } from "react"
import appServiceInstance from "@/app/services/AppServices"
import { X, Users, FileText, Target, BarChart3 } from 'lucide-react';
import { 
  EnhancedSection, 
  EnhancedInput, 
  EnhancedTextarea, 
  EnhancedImageUpload, 
  QuickActions,
  EnhancedListManager
} from './EnhancedFormComponents'

// Define a type for your form data for better type safety and readability
interface FormData {
  section1: { // Corresponds to "Welcome to Stroy my life" header
    subHeading: string // "Welcome to Story my life"
    heading: string // "About Us"
    btnText: string // "Start Your Journey"
    bgImg: string // Background image for section 1
  }
  section2: { // Corresponds to "Preserving Stories. Celebrating Lives."
    label: string // "OUR PHILOSOPHY"
    heading: string // "Preserving Stories. Celebrating Lives."
    // Six feature blocks:
    feature1: { label: string; description: string } // Stories
    feature2: { label: string; description: string } // Tributes
    feature3: { label: string; description: string } // Life Timelines
    feature4: { label: string; description: string } // Memorial Gifts
    feature5: { label: string; description: string } // Milestone Planning
    feature6: { label: string; description: string } // Seamless Sharing
    centerImg: string // The large image in the middle
  }
  section3: { // Corresponds to "Plan your legacy your way." (Main text, button, background)
    heading: string // "Plan your legacy your way. Let your voice be heard."
    description: string // "You deserve to be remembered..."
    btnText: string // Button text for "Plan your legacy your way."
    bgImg: string // Background image for section 3
  }
  section4: { // This section will now explicitly hold the data for the counters
    data: { title: string; description: string }[]
  }
}

const AboutUsContent = () => {
  const [open, setOpen] = useState(false)
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null)
  const [popupType, setPopupType] = useState<string | null>(null) // e.g., '1-bg-img', '2-center-img', '3-bg-img', '4-data-img-{index}'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pageId, setPageId] = useState<string | null>(null)

  const [formData, setFormData] = useState<FormData>({
    section1: {
      subHeading: 'Welcome to my life my story',
      heading: 'About Us',
      btnText: 'Start Your Journey',
      bgImg: '', // Placeholder for image URL
    },
    section2: {
      label: 'OUR PHILOSOPHY',
      heading: 'Preserving Stories. Celebrating Lives.',
      feature1: { label: 'Stories', description: 'Capture meaningful life stories and memories for generations to come' },
      feature2: { label: 'Tributes', description: 'Create heartfelt tributes for loved ones, celebrating their life, legacy, and the joy they brought.' },
      feature3: { label: 'Life Timelines', description: 'Chronicle life’s journey through interactive timelines, highlighting key milestones and cherished memories.' },
      feature4: { label: 'Memorial Gifts', description: 'Curate virtual keepsakes or memory items, symbolizing enduring remembrance, and gratitude.' },
      feature5: { label: 'Milestone Planning', description: 'Plan and commemorate significant life events with personalized gifts or virtual events.' },
      feature6: { label: 'Seamless Sharing', description: 'Share your legacy effortlessly, either publicly or privately, with a simple and secure sharing mechanism.' },
      centerImg: '', // Placeholder for image URL
    },
    section3: {
      heading: 'Plan your legacy your way. Let your voice be heard.',
      description: 'You deserve to be remembered the way you want—through words, photographs, and memories that tell your unique story. We help you create a lasting tribute that truly reflects who you are.',
      btnText: 'Explore', // Button text from the image
      bgImg: '', // Placeholder for image URL
    },
    section4: { // Initializing section4 with the counter data
      data: [
        { title: '300+', description: 'Stories Captured' },
        { title: '2,500+', description: 'Happy Families' },
        { title: '8', description: 'Years Helping Preserve Memories' },
        { title: '99%', description: 'Satisfaction Rate' },
      ]
    }
  })

  // Adjusted handleInputChange to support nested objects (feature, counter) and arrays
  const handleInputChange = (
    sectionKey: keyof FormData,
    fieldPath: string, // Can be a direct field like 'heading' or 'feature1.label' or 'data[0].title'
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

        // Check for array index pattern: data[0]
        const arrayMatch = part.match(/(\w+)\[(\d+)\]/);
        if (arrayMatch) {
          const arrayName = arrayMatch[1];
          const index = parseInt(arrayMatch[2]);

          if (!currentPathRef[arrayName]) {
            currentPathRef[arrayName] = [];
          }
          // Ensure the array element exists
          if (!currentPathRef[arrayName][index]) {
            currentPathRef[arrayName][index] = {};
          }

          if (isLastPart) {
            currentPathRef[arrayName][index] = { ...currentPathRef[arrayName][index], ...value as any}; // Merge for objects in array
          } else {
            currentPathRef = currentPathRef[arrayName][index];
          }
        } else {
          // Normal object property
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

  const handleRemoveCounter = (indexToRemove: number) => {
    setFormData((prev) => ({
      ...prev,
      section4: {
        ...prev.section4,
        data: prev.section4.data.filter((_, index) => index !== indexToRemove),
      },
    }));
  };

  const handleAddData = () => {
    setFormData((prev) => ({
      ...prev,
      section4: {
        ...prev.section4,
        data: [...prev.section4.data, { title: '', description: '' }],
      },
    }));
  };

  const handleRemoveData = (indexToRemove: number) => {
    setFormData((prev) => ({
      ...prev,
      section4: {
        ...prev.section4,
        data: prev.section4.data.filter((_, index) => index !== indexToRemove),
      },
    }));
  };

  const handleSubmit = async () => {
    if (!pageId) {
      toast.error('Page ID not found. Cannot update content. Please ensure the page exists.')
      return
    }
    const payload = {
      title: 'about-us', // Changed title to reflect About Us page
      slug: 'about-us', // Changed slug
      content: formData,
      pageType: 'other', // New page type
    }
    try {
      setLoading(true)
      // Use updateContentAdmin if pageId exists, otherwise addContentAdmin
      const response = pageId
        ? await appServiceInstance.updateContentAdmin(pageId, payload)
        : await appServiceInstance.addContentAdmin(payload);

      if (response.status === 200 || response.status === 201) { // 201 for creation
        toast.success('Content updated successfully in About Us Section!')
        // If content was added, set the new pageId
        if (!pageId && response.data?.data?._id) {
          setPageId(response.data.data._id);
        }
      } else {
        toast.error(response?.data?.message || 'Failed to update content.')
      }
    } catch (err: any) {
      console.error('Failed to update content:', err.message)
      toast.error(err.message || 'Failed to update content')
    } finally {
      setLoading(false)
    }
  }

  const getContentData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await appServiceInstance.getContentDataBySlug('about-us')

      if (response.status === 200 && response.data?.data?.page) {
        setPageId(response.data.data.page._id)
        const fetchedContent = response.data.data.page.content || {}

        setFormData((prev: any) => ({
          ...prev,
          section1: { ...prev.section1, ...(fetchedContent.section1 || {}) },
          section2: {
            ...prev.section2,
            ...(fetchedContent.section2 || {}),
            feature1: { ...prev.section2.feature1, ...(fetchedContent.section2?.feature1 || {}) },
            feature2: { ...prev.section2.feature2, ...(fetchedContent.section2?.feature2 || {}) },
            feature3: { ...prev.section2.feature3, ...(fetchedContent.section2?.feature3 || {}) },
            feature4: { ...prev.section2.feature4, ...(fetchedContent.section2?.feature4 || {}) },
            feature5: { ...prev.section2.feature5, ...(fetchedContent.section2?.feature5 || {}) },
            feature6: { ...prev.section2.feature6, ...(fetchedContent.section2?.feature6 || {}) },
          },
          section3: {
            ...prev.section3,
            ...(fetchedContent.section3 || {}),
          },
          section4: {
            ...prev.section4,
            data: fetchedContent.section4?.data || prev.section4.data, // Preserve initial data if fetched is empty
          },
        }))
      } else {
        // If no content found for the slug, keep initial formData and set pageId to null
        setPageId(null);
        setError('No existing content found for About Us. Creating new page.');
        toast.info('No existing content found for About Us. You can create new content.');
      }
    } catch (err: any) {
      console.error('Error fetching content:', err.message || 'Something went wrong')
      setError(err.message || 'Something went wrong')
      toast.error(err.message || 'Error fetching content.')
      // If there's an error, assume no existing page and allow creation
      setPageId(null);
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    getContentData()
  }, [])

  // useEffect for handling media selection
  useEffect(() => {
    if (!selectedMediaId || !popupType) return

    // Helper to update a nested image path
    const updateImage = (section: keyof FormData, field: string) => {
      setFormData((prev) => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: selectedMediaId,
        },
      }))
    }

    if (popupType === '1-bg-img') {
      updateImage('section1', 'bgImg')
    } else if (popupType === '2-center-img') {
      updateImage('section2', 'centerImg')
    } else if (popupType === '3-bg-img') {
      updateImage('section3', 'bgImg')
    }

    // Clear selectedMediaId and popupType after processing
    setSelectedMediaId(null)
    setPopupType(null)
  }, [selectedMediaId, popupType])

  // Helper to get the value for an input field from formData
  // This helper needs to be more robust for nested access
  const getFieldValue = (sectionKey: keyof FormData, fieldPath: string): string => {
    let value: any = formData[sectionKey];
    if (!value) return '';

    const pathParts = fieldPath.split('.');
    for (const part of pathParts) {
      // Handle array access like 'data[0]'
      const arrayMatch = part.match(/(\w+)\[(\d+)\]/);
      if (arrayMatch) {
        const arrayName = arrayMatch[1];
        const index = parseInt(arrayMatch[2]);
        if (value && typeof value === 'object' && Array.isArray(value[arrayName]) && value[arrayName].length > index) {
          value = value[arrayName][index];
        } else {
          return ''; // Array or index not found
        }
      } else {
        // Handle regular object property access
        if (value && typeof value === 'object' && part in value) {
          value = value[part];
        } else {
          return ''; // Path not found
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

        {/* Section 1: Top Header */}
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
            placeholder="About Us heading"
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
              setFormData((prev) => ({
                ...prev,
                section1: { ...prev.section1, bgImg: '' }
              }))
            }}
          />
        </EnhancedSection>

        {/* Section 2: Philosophy & Features */}
        <EnhancedSection title="Philosophy & Features" icon={Users}>
          <EnhancedInput
            id="2-label"
            label="Section Label"
            value={getFieldValue('section2', 'label')}
            onChange={(e) => handleInputChange('section2', 'label', e.target.value)}
            placeholder="e.g., OUR PHILOSOPHY"
          />
          <EnhancedInput
            id="2-heading"
            label="Section Heading"
            value={getFieldValue('section2', 'heading')}
            onChange={(e) => handleInputChange('section2', 'heading', e.target.value)}
            placeholder="e.g., Preserving Stories. Celebrating Lives."
            fullWidth
          />
          
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs font-medium text-gray-700 mb-2 block">Feature Blocks</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {['feature1', 'feature2', 'feature3', 'feature4', 'feature5', 'feature6'].map((featureKey, index) => (
                <div key={featureKey} className="bg-gray-50 p-2 rounded-lg">
                  <span className="text-xs font-semibold text-gray-600 mb-1 block">Feature {index + 1}</span>
                  <div className="grid gap-1">
                    <EnhancedInput
                      id={`2-${featureKey}-label`}
                      label="Label"
                      value={getFieldValue('section2', `${featureKey}.label`)}
                      onChange={(e) => handleInputChange('section2', `${featureKey}.label`, e.target.value)}
                      placeholder={`Feature ${index + 1} title`}
                    />
                    <EnhancedTextarea
                      id={`2-${featureKey}-description`}
                      label="Description"
                      value={getFieldValue('section2', `${featureKey}.description`)}
                      onChange={(e) => handleInputChange('section2', `${featureKey}.description`, e.target.value)}
                      placeholder={`Feature ${index + 1} description`}
                      rows={2}
                      fullWidth={false}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <EnhancedImageUpload
            label="Center Image"
            value={formData?.section2?.centerImg}
            onClick={() => {
              setOpen(true)
              setPopupType('2-center-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData((prev) => ({
                ...prev,
                section2: { ...prev.section2, centerImg: '' }
              }))
            }}
          />
        </EnhancedSection>

        {/* Section 3: Legacy CTA */}
        <EnhancedSection title="Legacy Call-to-Action" icon={Target}>
          <EnhancedInput
            id="3-heading"
            label="Heading"
            value={getFieldValue('section3', 'heading')}
            onChange={(e) => handleInputChange('section3', 'heading', e.target.value)}
            placeholder="e.g., Plan your legacy your way"
            fullWidth
          />
          <EnhancedTextarea
            id="3-description"
            label="Description"
            value={getFieldValue('section3', 'description')}
            onChange={(e) => handleInputChange('section3', 'description', e.target.value)}
            placeholder="e.g., You deserve to be remembered..."
            rows={2}
          />
          <EnhancedInput
            id="3-btnText"
            label="Button Text"
            value={getFieldValue('section3', 'btnText')}
            onChange={(e) => handleInputChange('section3', 'btnText', e.target.value)}
            placeholder="e.g., Explore"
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
              setFormData((prev) => ({
                ...prev,
                section3: { ...prev.section3, bgImg: '' }
              }))
            }}
          />
        </EnhancedSection>

        {/* Section 4: Statistics Counters */}
        <EnhancedSection title="Statistics Counters" icon={BarChart3}>
          <EnhancedListManager
            items={formData.section4.data}
            itemLabel="Counter"
            onAdd={handleAddData}
            onRemove={(index) => handleRemoveData(index)}
            onEdit={(index, value) => {
              const updatedData = [...formData.section4.data]
              updatedData[index] = value
              setFormData((prev) => ({
                ...prev,
                section4: { data: updatedData },
              }))
            }}
            renderItem={(item, index) => (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <EnhancedInput
                  id={`counter-title-${index}`}
                  label="Title"
                  value={item?.title || ''}
                  onChange={(e) => {
                    const updatedData = [...formData.section4.data]
                    updatedData[index] = { ...updatedData[index], title: e.target.value }
                    setFormData((prev) => ({
                      ...prev,
                      section4: { data: updatedData },
                    }))
                  }}
                  placeholder="Counter title"
                />
                <EnhancedInput
                  id={`counter-desc-${index}`}
                  label="Description"
                  value={item?.description || ''}
                  onChange={(e) => {
                    const updatedData = [...formData.section4.data]
                    updatedData[index] = { ...updatedData[index], description: e.target.value }
                    setFormData((prev) => ({
                      ...prev,
                      section4: { data: updatedData },
                    }))
                  }}
                  placeholder="Counter description"
                />
              </div>
            )}
          />
        </EnhancedSection>


        {/* Select Image/Video Dialog */}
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

export default AboutUsContent

