'use client'

import React, { useEffect, useState } from 'react'
import InputWithLabel from '../ui/InputWithLabel'
import Button from '../ui/Button'
import appServiceInstance from '@/app/services/AppServices'
import { toast } from 'sonner'
import AdminMediaDialog from './AdminMediaDialog'
import { X, Home, Layers, Settings2, Briefcase, MessageSquare, Grid, Activity, Image as ImageIcon } from 'lucide-react'
import { 
  EnhancedSection, 
  EnhancedInput, 
  EnhancedTextarea, 
  EnhancedImageUpload, 
  QuickActions,
  EnhancedListManager,
  FormTabs
} from './EnhancedFormComponents'

// Define a type for your form data for better type safety and readability
interface FormData {
  section1: {
    subHeading: string
    heading: string
    description: string
    btnText: string
    bgImg?: string
  }
  section2: {
    Heading?: string
    description?: string
    btnText?: string
    label1?: string
    label2?: string
    label3?: string
    label4?: string
  }
  section3: {
    Heading?: string
    label1?: string
    label2?: string
    label3?: string
    label4?: string
    btnText?: string
    bgImg?: string
  }
  section4: {
    Heading?: string
    description?: string
    label1?: string
    label2?: string
    label3?: string
    label4?: string
  }
  section5: {
    heading: string
    data: { label: string; description: string; img: string }[]
  }
  section6: {
    Heading?: string
    description?: string
    btnText?: string
    bgImg?: string
  }
  section7: {
    form: { name: string; heading: string; description: string }
    stories: { name: string; heading: string; description: string }[]
  }
  section8: {
    Heading?: string
    description?: string
    bgImg?: string
    label1?: string
    label2?: string
    label3?: string
    label4?: string
  }
  section9: {
    Heading?: string
    description?: string
    bgImg1?: string
    bgImg2?: string
    bgImg3?: string
  }
}

const HomeContent = () => {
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
      description: '',
      btnText: '',
      bgImg: '',
    },
    section2: {},
    section3: {},
    section4: {},
    section5: {
      heading: '',
      data: [
        { label: '', description: '', img: '' },
        { label: '', description: '', img: '' },
        { label: '', description: '', img: '' },
        { label: '', description: '', img: '' },
      ],
    },
    section6: {},
    section7: {
      form: { name: '', heading: '', description: '' },
      stories: [],
    },
    section8: {},
    section9: {},
  })

  const handleInputChange = (id: string, value: string) => {
    const [sectionNum, ...fieldParts] = id.split('-')
    let fieldKey = fieldParts.join('-')
    
    // Handle special field name mappings
    if (fieldKey === 'btn') fieldKey = 'btnText'
    if (fieldKey === 'Heading' && sectionNum === '1') fieldKey = 'heading' // section1 uses lowercase
    
    const section = `section${sectionNum}` as keyof FormData
    
    // Handle nested fields like "label1", "label2" etc
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [fieldKey]: value,
      },
    }))
  }

  const handleStoryChange = (field: keyof FormData['section7']['form'], value: string) => {
    setFormData((prev) => ({
      ...prev,
      section7: {
        ...prev.section7,
        form: {
          ...prev.section7.form,
          [field]: value,
        },
      },
    }))
  }

  const handleAddStory = () => {
    const story = formData.section7.form
    if (story.name || story.heading || story.description) {
      setFormData((prev) => ({
        ...prev,
        section7: {
          form: { name: '', heading: '', description: '' }, // Clear form fields after adding
          stories: [...prev.section7.stories, story],
        },
      }))
    }
  }

  const handleSubmit = async () => {
    if (!pageId) {
      toast.error('Page ID not found. Cannot update content.')
      return
    }
    const payload = {
      title: 'homepage',
      slug: 'home-page',
      content: formData,
      pageType: 'homepage',
    }
    try {
      setLoading(true)
      const response = await appServiceInstance.updateContentAdmin(pageId, payload)
      if (response.status === 200) {
        toast.success('Content updated successfully in Home Section!')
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
      const response = await appServiceInstance.getContentDataBySlug('home-page')
      if (response.status === 200) {
        setPageId(response.data?.data?.page?._id)
        const fetchedContent = response.data?.data?.page?.content || {}

        setFormData((prev) => ({
          ...prev,
          section1: { ...prev.section1, ...(fetchedContent.section1 || {}) },
          section2: { ...prev.section2, ...(fetchedContent.section2 || {}) },
          section3: { ...prev.section3, ...(fetchedContent.section3 || {}) },
          section4: { ...prev.section4, ...(fetchedContent.section4 || {}) },
          section5: {
            heading: fetchedContent.section5?.heading || '',
            data: Array.isArray(fetchedContent.section5?.data) && fetchedContent.section5.data.length > 0
              ? fetchedContent.section5.data
              : [
                { label: '', description: '', img: '' },
                { label: '', description: '', img: '' },
                { label: '', description: '', img: '' },
                { label: '', description: '', img: '' },
              ],
          },
          section6: { ...prev.section6, ...(fetchedContent.section6 || {}) },
          section7: {
            form: fetchedContent.section7?.form || { name: '', heading: '', description: '' },
            stories: Array.isArray(fetchedContent.section7?.stories) ? fetchedContent.section7.stories : [],
          },
          section8: { ...prev.section8, ...(fetchedContent.section8 || {}) },
          section9: { ...prev.section9, ...(fetchedContent.section9 || {}) },
        }))
      } else {
        setError('Failed to fetch content')
        toast.error('Failed to fetch content.')
      }
    } catch (err: any) {
      console.error('Error fetching content:', err.message || 'Something went wrong')
      setError(err.message || 'Something went wrong')
      toast.error(err.message || 'Error fetching content.')
    } finally {
      setLoading(false)
    }
  }

  const handleAddService = () => {
    setFormData((prev) => ({
      ...prev,
      section5: {
        ...prev.section5,
        data: [...prev.section5.data, { label: '', description: '', img: '' }],
      },
    }))
  }

  const handleRemoveService = () => {
    setFormData((prev) => {
      if (prev.section5.data.length > 1) {
        return {
          ...prev,
          section5: {
            ...prev.section5,
            data: prev.section5.data.slice(0, -1),
          },
        }
      }
      return prev
    })
  }

  useEffect(() => {
    getContentData()
  }, [])

  useEffect(() => {
    if (!selectedMediaId || !popupType) return

    if (popupType === '1-bg-img') {
      setFormData((prev) => ({
        ...prev,
        section1: {
          ...prev.section1,
          bgImg: selectedMediaId,
        },
      }))
    } else if (popupType === '3-bg-img') {
      setFormData((prev) => ({
        ...prev,
        section3: {
          ...prev.section3,
          bgImg: selectedMediaId,
        },
      }))
    } else if (popupType === '6-bg-img') {
      setFormData((prev) => ({
        ...prev,
        section6: {
          ...prev.section6,
          bgImg: selectedMediaId,
        },
      }))
    } else if (popupType === '8-bg-img') {
      setFormData((prev) => ({
        ...prev,
        section8: {
          ...prev.section8,
          bgImg: selectedMediaId,
        },
      }))
    } else if (popupType === '9-bg-img1') {
      setFormData((prev) => ({
        ...prev,
        section9: {
          ...prev.section9,
          bgImg1: selectedMediaId,
        },
      }))
    } else if (popupType === '9-bg-img2') {
      setFormData((prev) => ({
        ...prev,
        section9: {
          ...prev.section9,
          bgImg2: selectedMediaId,
        },
      }))
    } else if (popupType === '9-bg-img3') {
      setFormData((prev) => ({
        ...prev,
        section9: {
          ...prev.section9,
          bgImg3: selectedMediaId,
        },
      }))
    } else {
      // Handle section5 image updates
      const match = popupType.match(/^5-img-(\d+)$/)
      if (match) {
        const index = parseInt(match[1])
        setFormData((prev) => {
          const updatedData = [...prev.section5.data]
          // Ensure the index exists in the array
          if (updatedData[index]) {
            updatedData[index] = {
              ...updatedData[index],
              img: selectedMediaId,
            }
          }
          return {
            ...prev,
            section5: {
              ...prev.section5,
              data: updatedData,
            },
          }
        })
      }
    }

    // Clear selectedMediaId and popupType after processing
    setSelectedMediaId(null)
    setPopupType(null)
  }, [selectedMediaId, popupType])

  console.log(formData)

  // Helper to get the value for an input field from formData
  const getFieldValue = (id: string): string => {
    const [sectionNum, ...fieldParts] = id.split('-')
    let fieldKey = fieldParts.join('-')
    
    // Handle special field name mappings
    if (fieldKey === 'btn') fieldKey = 'btnText'
    if (fieldKey === 'Heading' && sectionNum === '1') fieldKey = 'heading' // section1 uses lowercase
    
    const section = `section${sectionNum}` as keyof FormData
    return formData[section]?.[fieldKey] || ''
  }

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

        {/* First Header Section */}
        <EnhancedSection title="Hero Section" icon={Home}>
          <EnhancedInput
            id="1-subHeading"
            label="SubHeading"
            value={getFieldValue('1-subHeading')}
            onChange={(e) => handleInputChange('1-subHeading', e.target.value)}
            placeholder="Enter subheading text"
          />
          <EnhancedInput
            id="1-heading"
            label="Main Heading"
            value={getFieldValue('1-heading')}
            onChange={(e) => handleInputChange('1-heading', e.target.value)}
            placeholder="Enter main heading"
          />
          <EnhancedTextarea
            id="1-description"
            label="Description"
            value={getFieldValue('1-description')}
            onChange={(e) => handleInputChange('1-description', e.target.value)}
            placeholder="Enter hero description"
            rows={2}
          />
          <EnhancedInput
            id="1-btn"
            label="Button Text"
            value={getFieldValue('1-btn')}
            onChange={(e) => handleInputChange('1-btn', e.target.value)}
            placeholder="CTA button text"
          />
          <EnhancedImageUpload
            label="Background Media"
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

        {/* Second Section */}
        <EnhancedSection title="What is My Life, My Story" icon={Layers}>
          <EnhancedInput
            id="2-Heading"
            label="Heading"
            value={getFieldValue('2-Heading')}
            onChange={(e) => handleInputChange('2-Heading', e.target.value)}
            placeholder="Section heading"
          />
          <EnhancedTextarea
            id="2-description"
            label="Description"
            value={getFieldValue('2-description')}
            onChange={(e) => handleInputChange('2-description', e.target.value)}
            placeholder="Section description"
            rows={2}
          />
          <EnhancedInput
            id="2-btn"
            label="Button Text"
            value={getFieldValue('2-btn')}
            onChange={(e) => handleInputChange('2-btn', e.target.value)}
            placeholder="Button text"
          />
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs font-medium text-gray-700 mb-1 block">Feature Blocks</label>
            <div className="grid grid-cols-2 gap-2">
              <EnhancedInput
                id="2-label1"
                label="Block 1"
                value={formData?.section2?.label1 || ''}
                onChange={(e) => handleInputChange('2-label1', e.target.value)}
                placeholder="Feature 1"
              />
              <EnhancedInput
                id="2-label2"
                label="Block 2"
                value={formData?.section2?.label2 || ''}
                onChange={(e) => handleInputChange('2-label2', e.target.value)}
                placeholder="Feature 2"
              />
              <EnhancedInput
                id="2-label3"
                label="Block 3"
                value={formData?.section2?.label3 || ''}
                onChange={(e) => handleInputChange('2-label3', e.target.value)}
                placeholder="Feature 3"
              />
              <EnhancedInput
                id="2-label4"
                label="Block 4"
                value={formData?.section2?.label4 || ''}
                onChange={(e) => handleInputChange('2-label4', e.target.value)}
                placeholder="Feature 4"
              />
            </div>
          </div>
        </EnhancedSection>

        {/* Third Section */}
        <EnhancedSection title="Why Choose Us?" icon={Settings2}>
          <EnhancedInput
            id="3-Heading"
            label="Heading"
            value={getFieldValue('3-Heading')}
            onChange={(e) => handleInputChange('3-Heading', e.target.value)}
            placeholder="Section heading"
          />
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs font-medium text-gray-700 mb-1 block">Why Choose Features</label>
            <div className="grid grid-cols-2 gap-2">
              <EnhancedInput
                id="3-label1"
                label="Feature 1"
                value={formData?.section3?.label1 || ''}
                onChange={(e) => handleInputChange('3-label1', e.target.value)}
                placeholder="Enter feature"
              />
              <EnhancedInput
                id="3-label2"
                label="Feature 2"
                value={formData?.section3?.label2 || ''}
                onChange={(e) => handleInputChange('3-label2', e.target.value)}
                placeholder="Enter feature"
              />
              <EnhancedInput
                id="3-label3"
                label="Feature 3"
                value={formData?.section3?.label3 || ''}
                onChange={(e) => handleInputChange('3-label3', e.target.value)}
                placeholder="Enter feature"
              />
              <EnhancedInput
                id="3-label4"
                label="Feature 4"
                value={formData?.section3?.label4 || ''}
                onChange={(e) => handleInputChange('3-label4', e.target.value)}
                placeholder="Enter feature"
              />
            </div>
          </div>
          <EnhancedInput
            id="3-btn"
            label="Button Text"
            value={getFieldValue('3-btn')}
            onChange={(e) => handleInputChange('3-btn', e.target.value)}
            placeholder="CTA button text"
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

        {/* Fourth Section */}
        <EnhancedSection title="How It Works" icon={Activity}>
          <EnhancedInput
            id="4-Heading"
            label="Heading"
            value={getFieldValue('4-Heading')}
            onChange={(e) => handleInputChange('4-Heading', e.target.value)}
            placeholder="Section heading"
          />
          <EnhancedTextarea
            id="4-description"
            label="Description"
            value={getFieldValue('4-description')}
            onChange={(e) => handleInputChange('4-description', e.target.value)}
            placeholder="How it works description"
            rows={2}
          />
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs font-medium text-gray-700 mb-1 block">Process Steps</label>
            <div className="grid grid-cols-2 gap-2">
              <EnhancedInput
                id="4-label1"
                label="Step 1"
                value={formData?.section4?.label1 || ''}
                onChange={(e) => handleInputChange('4-label1', e.target.value)}
                placeholder="First step"
              />
              <EnhancedInput
                id="4-label2"
                label="Step 2"
                value={formData?.section4?.label2 || ''}
                onChange={(e) => handleInputChange('4-label2', e.target.value)}
                placeholder="Second step"
              />
              <EnhancedInput
                id="4-label3"
                label="Step 3"
                value={formData?.section4?.label3 || ''}
                onChange={(e) => handleInputChange('4-label3', e.target.value)}
                placeholder="Third step"
              />
              <EnhancedInput
                id="4-label4"
                label="Step 4"
                value={formData?.section4?.label4 || ''}
                onChange={(e) => handleInputChange('4-label4', e.target.value)}
                placeholder="Fourth step"
              />
            </div>
          </div>
        </EnhancedSection>

        {/* Fifth Section - Services */}
        <EnhancedSection title="Our Services" icon={Briefcase}>
          <EnhancedInput
            id="5-heading"
            label="Section Heading"
            value={formData?.section5?.heading || ''}
            onChange={(e) => handleInputChange('5-heading', e.target.value)}
            placeholder="Services section heading"
            fullWidth
          />
          
          <EnhancedListManager
            items={formData?.section5?.data || []}
            itemLabel="Service"
            onAdd={handleAddService}
            onRemove={(index) => {
              setFormData((prev) => ({
                ...prev,
                section5: {
                  ...prev.section5,
                  data: prev.section5.data.filter((_, i) => i !== index),
                },
              }))
            }}
            onEdit={(index, value) => {
              setFormData((prev) => {
                const updatedData = [...prev.section5.data]
                updatedData[index] = value
                return {
                  ...prev,
                  section5: {
                    ...prev.section5,
                    data: updatedData,
                  },
                }
              })
            }}
            renderItem={(service, index) => (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <EnhancedInput
                  id={`service-label-${index}`}
                  label="Label"
                  value={service?.label || ''}
                  onChange={(e) => {
                    const updatedData = [...formData.section5.data]
                    updatedData[index] = { ...updatedData[index], label: e.target.value }
                    setFormData((prev) => ({
                      ...prev,
                      section5: { ...prev.section5, data: updatedData },
                    }))
                  }}
                  placeholder="Service name"
                />
                <EnhancedInput
                  id={`service-desc-${index}`}
                  label="Description"
                  value={service?.description || ''}
                  onChange={(e) => {
                    const updatedData = [...formData.section5.data]
                    updatedData[index] = { ...updatedData[index], description: e.target.value }
                    setFormData((prev) => ({
                      ...prev,
                      section5: { ...prev.section5, data: updatedData },
                    }))
                  }}
                  placeholder="Service description"
                />
                <EnhancedImageUpload
                  label="Image"
                  value={service?.img}
                  onClick={() => {
                    setOpen(true)
                    setPopupType(`5-img-${index}`)
                    setSelectedMediaId(null)
                  }}
                  onRemove={() => {
                    const updatedData = [...formData.section5.data]
                    updatedData[index] = { ...updatedData[index], img: '' }
                    setFormData((prev) => ({
                      ...prev,
                      section5: { ...prev.section5, data: updatedData },
                    }))
                  }}
                />
              </div>
            )}
          />
        </EnhancedSection>

        {/* Sixth Section - Banner */}
        <EnhancedSection title="Banner Section" icon={ImageIcon}>
          <EnhancedInput
            id="6-Heading"
            label="Heading"
            value={getFieldValue('6-Heading')}
            onChange={(e) => handleInputChange('6-Heading', e.target.value)}
            placeholder="Banner heading"
          />
          <EnhancedTextarea
            id="6-description"
            label="Description"
            value={getFieldValue('6-description')}
            onChange={(e) => handleInputChange('6-description', e.target.value)}
            placeholder="Banner description"
            rows={2}
          />
          <EnhancedInput
            id="6-btn"
            label="Button Text"
            value={getFieldValue('6-btn')}
            onChange={(e) => handleInputChange('6-btn', e.target.value)}
            placeholder="CTA button text"
          />
          <EnhancedImageUpload
            label="Background Image"
            value={formData?.section6?.bgImg}
            onClick={() => {
              setOpen(true)
              setPopupType('6-bg-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData((prev) => ({
                ...prev,
                section6: { ...prev.section6, bgImg: '' }
              }))
            }}
          />
        </EnhancedSection>

        {/* Seventh Section - Client Stories */}
        <EnhancedSection title="Client Stories" icon={MessageSquare}>
          <EnhancedListManager
            items={formData?.section7?.stories || []}
            itemLabel="Story"
            onAdd={handleAddStory}
            onRemove={(index) => {
              setFormData((prev) => ({
                ...prev,
                section7: {
                  ...prev.section7,
                  stories: prev.section7.stories.filter((_, i) => i !== index),
                },
              }))
            }}
            onEdit={(index, value) => {
              setFormData((prev) => {
                const updatedStories = [...prev.section7.stories]
                updatedStories[index] = value
                return {
                  ...prev,
                  section7: {
                    ...prev.section7,
                    stories: updatedStories,
                  },
                }
              })
            }}
            renderItem={(story, index) => (
              <div className="grid grid-cols-1 gap-2">
                <EnhancedInput
                  id={`story-name-${index}`}
                  label="Name"
                  value={story?.name || ''}
                  onChange={(e) => {
                    const updatedStories = [...formData.section7.stories]
                    updatedStories[index] = { ...updatedStories[index], name: e.target.value }
                    setFormData((prev) => ({
                      ...prev,
                      section7: { ...prev.section7, stories: updatedStories },
                    }))
                  }}
                  placeholder="Client name"
                />
                <EnhancedInput
                  id={`story-heading-${index}`}
                  label="Heading"
                  value={story?.heading || ''}
                  onChange={(e) => {
                    const updatedStories = [...formData.section7.stories]
                    updatedStories[index] = { ...updatedStories[index], heading: e.target.value }
                    setFormData((prev) => ({
                      ...prev,
                      section7: { ...prev.section7, stories: updatedStories },
                    }))
                  }}
                  placeholder="Story heading"
                />
                <EnhancedTextarea
                  id={`story-desc-${index}`}
                  label="Description"
                  value={story?.description || ''}
                  onChange={(e) => {
                    const updatedStories = [...formData.section7.stories]
                    updatedStories[index] = { ...updatedStories[index], description: e.target.value }
                    setFormData((prev) => ({
                      ...prev,
                      section7: { ...prev.section7, stories: updatedStories },
                    }))
                  }}
                  placeholder="Story description"
                  rows={2}
                  fullWidth={false}
                />
              </div>
            )}
          />
          
          {/* Add New Story Form */}
          <div className="md:col-span-2 lg:col-span-3 bg-gray-50 p-3 rounded-lg">
            <h4 className="text-xs font-medium text-gray-700 mb-2">Add New Story</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <EnhancedInput
                id="new-story-name"
                label="Name"
                value={formData?.section7.form.name || ''}
                onChange={(e) => handleStoryChange('name', e.target.value)}
                placeholder="Client name"
              />
              <EnhancedInput
                id="new-story-heading"
                label="Heading"
                value={formData?.section7.form.heading || ''}
                onChange={(e) => handleStoryChange('heading', e.target.value)}
                placeholder="Story heading"
              />
              <EnhancedTextarea
                id="new-story-desc"
                label="Description"
                value={formData?.section7.form.description || ''}
                onChange={(e) => handleStoryChange('description', e.target.value)}
                placeholder="Story description"
                rows={1}
                fullWidth={false}
              />
            </div>
          </div>
        </EnhancedSection>

        {/* Eighth Section - Info Card */}
        <EnhancedSection title="Info Card Section" icon={Grid}>
          <EnhancedInput
            id="8-Heading"
            label="Heading"
            value={getFieldValue('8-Heading')}
            onChange={(e) => handleInputChange('8-Heading', e.target.value)}
            placeholder="Card heading"
          />
          <EnhancedTextarea
            id="8-description"
            label="Description"
            value={getFieldValue('8-description')}
            onChange={(e) => handleInputChange('8-description', e.target.value)}
            placeholder="Card description"
            rows={2}
          />
          <EnhancedImageUpload
            label="Background Image"
            value={formData?.section8?.bgImg}
            onClick={() => {
              setOpen(true)
              setPopupType('8-bg-img')
              setSelectedMediaId(null)
            }}
            onRemove={() => {
              setFormData((prev) => ({
                ...prev,
                section8: { ...prev.section8, bgImg: '' }
              }))
            }}
          />
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs font-medium text-gray-700 mb-1 block">Data Points</label>
            <div className="grid grid-cols-2 gap-2">
              <EnhancedInput
                id="8-label1"
                label="Data 1"
                value={formData?.section8?.label1 || ''}
                onChange={(e) => handleInputChange('8-label1', e.target.value)}
                placeholder="First data point"
              />
              <EnhancedInput
                id="8-label2"
                label="Data 2"
                value={formData?.section8?.label2 || ''}
                onChange={(e) => handleInputChange('8-label2', e.target.value)}
                placeholder="Second data point"
              />
              <EnhancedInput
                id="8-label3"
                label="Data 3"
                value={formData?.section8?.label3 || ''}
                onChange={(e) => handleInputChange('8-label3', e.target.value)}
                placeholder="Third data point"
              />
              <EnhancedInput
                id="8-label4"
                label="Data 4"
                value={formData?.section8?.label4 || ''}
                onChange={(e) => handleInputChange('8-label4', e.target.value)}
                placeholder="Fourth data point"
              />
            </div>
          </div>
        </EnhancedSection>

        {/* Ninth Section - Ready to Start */}
        <EnhancedSection title="Ready to Start" icon={Activity}>
          <EnhancedInput
            id="9-Heading"
            label="Heading"
            value={getFieldValue('9-Heading')}
            onChange={(e) => handleInputChange('9-Heading', e.target.value)}
            placeholder="Section heading"
          />
          <EnhancedTextarea
            id="9-description"
            label="Description"
            value={getFieldValue('9-description')}
            onChange={(e) => handleInputChange('9-description', e.target.value)}
            placeholder="Section description"
            rows={2}
          />
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs font-medium text-gray-700 mb-2 block">Gallery Images</label>
            <div className="grid grid-cols-3 gap-2">
              <EnhancedImageUpload
                label="Image 1"
                value={formData?.section9?.bgImg1}
                onClick={() => {
                  setOpen(true)
                  setPopupType('9-bg-img1')
                  setSelectedMediaId(null)
                }}
                onRemove={() => {
                  setFormData((prev) => ({
                    ...prev,
                    section9: { ...prev.section9, bgImg1: '' }
                  }))
                }}
              />
              <EnhancedImageUpload
                label="Image 2"
                value={formData?.section9?.bgImg2}
                onClick={() => {
                  setOpen(true)
                  setPopupType('9-bg-img2')
                  setSelectedMediaId(null)
                }}
                onRemove={() => {
                  setFormData((prev) => ({
                    ...prev,
                    section9: { ...prev.section9, bgImg2: '' }
                  }))
                }}
              />
              <EnhancedImageUpload
                label="Image 3"
                value={formData?.section9?.bgImg3}
                onClick={() => {
                  setOpen(true)
                  setPopupType('9-bg-img3')
                  setSelectedMediaId(null)
                }}
                onRemove={() => {
                  setFormData((prev) => ({
                    ...prev,
                    section9: { ...prev.section9, bgImg3: '' }
                  }))
                }}
              />
            </div>
          </div>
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

export default HomeContent

