'use client';

import { toast } from "sonner"
import Button from "../ui/Button"
import InputWithLabel from "../ui/InputWithLabel"
import AdminMediaDialog from "./AdminMediaDialog"
import { useEffect, useState } from "react"
import appServiceInstance from "@/app/services/AppServices"
import { X, MessageSquare, Phone, Mail, MapPin, Clock, Shield } from 'lucide-react';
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
  section1: { // Corresponds to "Welcome to Story my life" header
    subHeading: string // "Welcome to Stroy my life"
    heading: string // "Contact Us"
    btnText: string // "Start Your Journey"
    bgImg: string // Background image for section 1
  }
  section2: { // Corresponds to "Get in Touch" section
    label: string // "Let's Begin"
    heading: string // "Get in Touch"
    description: string // "Ready to honor a loved one..."
  }
  section3: { // This section will now explicitly hold the data for the counters
    data: { title: string; description: string }[]
  }
  section4: { // Contact Form and Other Ways to Reach Us
    formHeading: string
    formDescription: string
    reachUsHeading: string
    contactMethods: { type: string; label: string; value: string; link?: string }[]
    guaranteeHeading: string
    guaranteeDescription: string
  }
}

const ContactUsContent = () => {
  const [open, setOpen] = useState(false)
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null)
  const [popupType, setPopupType] = useState<string | null>(null) // e.g., '1-bg-img'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pageId, setPageId] = useState<string | null>(null)

  const [formData, setFormData] = useState<FormData>({
    section1: {
      subHeading: 'Welcome to my life my story',
      heading: 'Contact Us',
      btnText: 'Start Your Journey',
      bgImg: '',
    },
    section2: {
      label: 'Let\'s Begin',
      heading: 'Get in Touch',
      description: 'Ready to honor a loved one or plan your own legacy? Let\'s start a conversation about how we can preserve memories that matter—your words, your story, your way.',
    },
    section3: { // Initializing section3 with the counter data from the image
      data: [
        { title: '2 hours', description: 'Avg. Response Time' },
        { title: '1,200+', description: 'Memorials Created' },
        { title: 'Secure', description: 'Private & Protected' },
        { title: '99.9%', description: 'Satisfaction Rate' },
      ]
    },
    section4: {
      formHeading: 'Send us a message',
      formDescription: 'Share your story or ask questions. We\'ll reply within 24 hours.',
      reachUsHeading: 'Other ways to reach us',
      contactMethods: [
        { type: 'email', label: 'Email Us', value: 'hello@mymemorialstory.com', link: 'mailto:hello@mymemorialstory.com' },
        { type: 'phone', label: 'Call Us', value: '+1 (555) 234-5678', link: 'tel:+15552345678' },
        { type: 'address', label: 'Visit Us', value: 'Legacy House, San Francisco, CA' },
      ],
      guaranteeHeading: 'Quick Response Guarantee',
      guaranteeDescription: 'We aim to respond within 2 hours during business days. Every story matters, and we\'re here to help you honor it with care and attention.',
    },
  })

  // Adjusted handleInputChange to support nested objects and arrays
  const handleInputChange = (
    sectionKey: keyof FormData,
    fieldPath: string, // Can be a direct field like 'heading' or 'contactMethods[0].label'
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

        // Check for array index pattern: data[0] or contactMethods[0]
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
            // For array elements that are objects, merge the value
            // This assumes 'value' will be an object when updating an array element's property
            currentPathRef[arrayName][index] = { ...currentPathRef[arrayName][index], [arrayMatch[2]]: value }; // This part needs refinement if 'value' is a simple string for a nested property
             // Corrected logic for updating nested properties in an array
            const lastPathPart = pathParts[pathParts.length - 1];
            currentPathRef[arrayName][index] = {
              ...currentPathRef[arrayName][index],
              [lastPathPart]: value,
            };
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

      // Reconstruct the updatedFormData
      (updatedFormData[sectionKey] as any) = currentSection;
      return updatedFormData;
    });
  };

  const handleRemoveCounter = (indexToRemove: number) => {
    setFormData((prev) => ({
      ...prev,
      section3: {
        ...prev.section3,
        data: prev.section3.data.filter((_, index) => index !== indexToRemove),
      },
    }));
  };

  const handleSubmit = async () => {
    if (!pageId) {
      toast.error('Page ID not found. Cannot update content. Please ensure the page exists.')
      return
    }
    const payload = {
      title: 'contact-us',
      slug: 'contact-us',
      content: formData,
      pageType: 'other',
    }
    try {
      setLoading(true)
      const response = pageId
        ? await appServiceInstance.updateContentAdmin(pageId, payload)
        : await appServiceInstance.addContentAdmin(payload);

      if (response.status === 200 || response.status === 201) {
        toast.success('Content updated successfully in Contact Us Section!')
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
      const response = await appServiceInstance.getContentDataBySlug('contact-us')

      if (response.status === 200 && response.data?.data?.page) {
        setPageId(response.data.data.page._id)
        const fetchedContent = response.data.data.page.content || {}

        setFormData((prev: any) => ({
          ...prev,
          section1: { ...prev.section1, ...(fetchedContent.section1 || {}) },
          section2: { ...prev.section2, ...(fetchedContent.section2 || {}) },
          section3: {
            ...prev.section3,
            data: fetchedContent.section3?.data || prev.section3.data, // Preserve initial data if fetched is empty
          },
          section4: {
            ...prev.section4,
            ...(fetchedContent.section4 || {}),
            contactMethods: fetchedContent.section4?.contactMethods || prev.section4.contactMethods,
          },
        }))
      } else {
        setPageId(null);
        setError('No existing content found for Contact Us. Creating new page.');
        toast.info('No existing content found for Contact Us. You can create new content.');
      }
    } catch (err: any) {
      console.error('Error fetching content:', err.message || 'Something went wrong')
      setError(err.message || 'Something went wrong')
      toast.error(err.message || 'Error fetching content.')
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
    }

    // Clear selectedMediaId and popupType after processing
    setSelectedMediaId(null)
    setPopupType(null)
  }, [selectedMediaId, popupType])

  // Helper to get the value for an input field from formData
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
        <EnhancedSection title="Contact Header" icon={MessageSquare}>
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
            placeholder="Contact Us heading"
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

        {/* Section 2: Get in Touch */}
        <EnhancedSection title="Get in Touch" icon={Phone}>
          <EnhancedInput
            id="2-label"
            label="Section Label"
            value={getFieldValue('section2', 'label')}
            onChange={(e) => handleInputChange('section2', 'label', e.target.value)}
            placeholder="e.g., Let's Begin"
          />
          <EnhancedInput
            id="2-heading"
            label="Section Heading"
            value={getFieldValue('section2', 'heading')}
            onChange={(e) => handleInputChange('section2', 'heading', e.target.value)}
            placeholder="e.g., Get in Touch"
          />
          <EnhancedTextarea
            id="2-description"
            label="Description"
            value={getFieldValue('section2', 'description')}
            onChange={(e) => handleInputChange('section2', 'description', e.target.value)}
            placeholder="e.g., Ready to honor a loved one..."
            rows={2}
          />
        </EnhancedSection>

        {/* Section 3: Statistics */}
        <EnhancedSection title="Statistics Counters" icon={Clock}>
          <EnhancedListManager
            items={formData.section3.data}
            itemLabel="Counter"
            onAdd={() => {
              setFormData((prev) => ({
                ...prev,
                section3: {
                  ...prev.section3,
                  data: [...prev.section3.data, { title: '', description: '' }],
                },
              }))
            }}
            onRemove={(index) => handleRemoveCounter(index)}
            onEdit={(index, value) => {
              const updatedData = [...formData.section3.data]
              updatedData[index] = value
              setFormData((prev) => ({
                ...prev,
                section3: { data: updatedData },
              }))
            }}
            renderItem={(item, index) => (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <EnhancedInput
                  id={`counter-title-${index}`}
                  label="Title"
                  value={item?.title || ''}
                  onChange={(e) => handleInputChange('section3', `data[${index}].title`, e.target.value)}
                  placeholder="e.g., 2 hours"
                />
                <EnhancedInput
                  id={`counter-desc-${index}`}
                  label="Description"
                  value={item?.description || ''}
                  onChange={(e) => handleInputChange('section3', `data[${index}].description`, e.target.value)}
                  placeholder="e.g., Avg. Response Time"
                />
              </div>
            )}
          />
        </EnhancedSection>

        {/* Section 4: Contact Details */}
        <EnhancedSection title="Contact Form & Details" icon={Mail}>
          <EnhancedInput
            id="4-formHeading"
            label="Form Heading"
            value={getFieldValue('section4', 'formHeading')}
            onChange={(e) => handleInputChange('section4', 'formHeading', e.target.value)}
            placeholder="e.g., Send us a message"
          />
          <EnhancedTextarea
            id="4-formDescription"
            label="Form Description"
            value={getFieldValue('section4', 'formDescription')}
            onChange={(e) => handleInputChange('section4', 'formDescription', e.target.value)}
            placeholder="e.g., Share your story..."
            rows={2}
          />
          <EnhancedInput
            id="4-reachUsHeading"
            label="Reach Us Heading"
            value={getFieldValue('section4', 'reachUsHeading')}
            onChange={(e) => handleInputChange('section4', 'reachUsHeading', e.target.value)}
            placeholder="e.g., Other ways to reach us"
          />

          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs font-medium text-gray-700 mb-2 block">Contact Methods</label>
            <div className="space-y-2">
              {formData.section4.contactMethods.map((method, index) => {
                const getIcon = () => {
                  switch(method.type) {
                    case 'email': return Mail;
                    case 'phone': return Phone;
                    case 'address': return MapPin;
                    default: return MessageSquare;
                  }
                }
                const Icon = getIcon()
                return (
                  <div key={index} className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-4 h-4 text-[#425586]" />
                      <span className="text-xs font-semibold text-gray-600">Method {index + 1} ({method.type})</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <EnhancedInput
                        id={`contact-label-${index}`}
                        label="Label"
                        value={method.label || ''}
                        onChange={(e) => handleInputChange('section4', `contactMethods[${index}].label`, e.target.value)}
                        placeholder="e.g., Email Us"
                      />
                      <EnhancedInput
                        id={`contact-value-${index}`}
                        label="Value"
                        value={method.value || ''}
                        onChange={(e) => handleInputChange('section4', `contactMethods[${index}].value`, e.target.value)}
                        placeholder="e.g., hello@example.com"
                      />
                      {method.type !== 'address' && (
                        <EnhancedInput
                          id={`contact-link-${index}`}
                          label="Link (Optional)"
                          value={method.link || ''}
                          onChange={(e) => handleInputChange('section4', `contactMethods[${index}].link`, e.target.value)}
                          placeholder="e.g., mailto: or tel:"
                        />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <EnhancedInput
            id="4-guaranteeHeading"
            label="Guarantee Heading"
            value={getFieldValue('section4', 'guaranteeHeading')}
            onChange={(e) => handleInputChange('section4', 'guaranteeHeading', e.target.value)}
            placeholder="e.g., Quick Response Guarantee"
            fullWidth
          />
          <EnhancedTextarea
            id="4-guaranteeDescription"
            label="Guarantee Description"
            value={getFieldValue('section4', 'guaranteeDescription')}
            onChange={(e) => handleInputChange('section4', 'guaranteeDescription', e.target.value)}
            placeholder="e.g., We aim to respond..."
            rows={2}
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

export default ContactUsContent

