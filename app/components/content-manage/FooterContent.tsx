'use client'

import { toast } from 'sonner'
import { useEffect, useState } from 'react'
import appServiceInstance from '@/app/services/AppServices'
import { Link, Tag, Copyright, Globe, Facebook, Instagram, Twitter, Linkedin, Youtube } from 'lucide-react'
import { 
  EnhancedSection, 
  EnhancedInput, 
  EnhancedSelect,
  EnhancedListManager,
  QuickActions
} from './EnhancedFormComponents'

interface FormData {
  section1: { // Social media links
    socialMedia: {
      platform: string
      url: string
    }[]
  }
  section2: { // Footer labels/links
    labels: {
      text: string
      url?: string
    }[]
  }
  section3: { // Copyright and additional info
    copyrightText: string
    additionalText: string
  }
}

const FooterContent = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pageId, setPageId] = useState<string | null>(null)

  const [formData, setFormData] = useState<FormData>({
    section1: {
      socialMedia: [
        { platform: 'facebook', url: '' },
        { platform: 'instagram', url: '' },
        { platform: 'twitter', url: '' },
      ],
    },
    section2: {
      labels: [
        { text: 'Privacy Policy', url: '/privacy-policy' },
        { text: 'Terms of Service', url: '/terms-of-service' },
        { text: 'Contact Us', url: '/contact-us' },
        { text: 'About Us', url: '/about-us' },
      ],
    },
    section3: {
      copyrightText: 'Copyright © 2025. mylifemyStory',
      additionalText: 'Obituary Services',
    },
  })

  const handleInputChange = (sectionKey: keyof FormData, fieldPath: string, value: string) => {
    setFormData((prev) => {
      const updatedFormData = JSON.parse(JSON.stringify(prev))
      const currentSection: any = updatedFormData[sectionKey]

      const pathParts = fieldPath.split('.')
      let currentPathRef = currentSection

      for (let i = 0; i < pathParts.length - 1; i++) {
        const part = pathParts[i]
        const arrayMatch = part.match(/(\w+)\[(\d+)\]/)

        if (arrayMatch) {
          const arrayName = arrayMatch[1]
          const index = parseInt(arrayMatch[2])
          currentPathRef = currentPathRef[arrayName][index]
        } else {
          currentPathRef = currentPathRef[part]
        }
      }

      const lastPart = pathParts[pathParts.length - 1]
      const lastArrayMatch = lastPart.match(/(\w+)\[(\d+)\]\.(\w+)/)

      if (lastArrayMatch) {
        const arrayName = lastArrayMatch[1]
        const index = parseInt(lastArrayMatch[2])
        const propName = lastArrayMatch[3]
        currentSection[arrayName][index][propName] = value
      } else {
        currentPathRef[lastPart] = value
      }

      return updatedFormData
    })
  }

  const handleSubmit = async () => {
    const payload = {
      title: 'footer',
      slug: 'footer',
      content: formData,
      pageType: 'other',
    }
    try {
      setLoading(true)
      const response = pageId
        ? await appServiceInstance.updateContentAdmin(pageId, payload)
        : await appServiceInstance.addContentAdmin(payload)

      if (response.status === 200 || response.status === 201) {
        toast.success('Footer content updated successfully!')
        if (!pageId && response.data?.data?._id) {
          setPageId(response.data.data._id)
        }
      } else {
        toast.error(response?.data?.message || 'Failed to update footer content.')
      }
    } catch (err: any) {
      console.error('Failed to update footer content:', err.message)
      toast.error(err.message || 'Failed to update footer content')
    } finally {
      setLoading(false)
    }
  }

  const getContentData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await appServiceInstance.getContentDataBySlug('footer')

      if (response.status === 200 && response.data?.data?.page) {
        setPageId(response.data.data.page._id)
        const fetchedContent = response.data.data.page.content || {}

        setFormData((prev: any) => ({
          ...prev,
          section1: {
            ...prev.section1,
            socialMedia: fetchedContent.section1?.socialMedia || fetchedContent.section2?.socialMedia || prev.section1.socialMedia,
          },
          section2: {
            ...prev.section2,
            labels: fetchedContent.section2?.labels || fetchedContent.section3?.labels || prev.section2.labels,
          },
          section3: {
            ...prev.section3,
            ...(fetchedContent.section3 || fetchedContent.section4 || {}),
          },
        }))
      } else {
        setPageId(null)
        setError('No existing footer content found. Creating new page.')
      }
    } catch (err: any) {
      console.error('Error fetching footer content:', err.message || 'Something went wrong')
      setError(err.message || 'Something went wrong')
      setPageId(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getContentData()
  }, [])

  const getFieldValue = (sectionKey: keyof FormData, fieldPath: string): string => {
    let value: any = formData[sectionKey]
    if (!value) return ''

    const pathParts = fieldPath.split('.')
    for (const part of pathParts) {
      const arrayMatch = part.match(/(\w+)\[(\d+)\]/)
      if (arrayMatch) {
        const arrayName = arrayMatch[1]
        const index = parseInt(arrayMatch[2])
        if (value && typeof value === 'object' && Array.isArray(value[arrayName]) && value[arrayName].length > index) {
          value = value[arrayName][index]
        } else {
          return ''
        }
      } else {
        if (value && typeof value === 'object' && part in value) {
          value = value[part]
        } else {
          return ''
        }
      }
    }
    return typeof value === 'string' ? value : typeof value === 'undefined' ? '' : value
  }

  const socialMediaOptions = [
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'twitter', label: 'Twitter' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'tiktok', label: 'TikTok' },
  ]

  const getSocialIcon = (platform: string) => {
    switch(platform) {
      case 'facebook': return Facebook
      case 'instagram': return Instagram
      case 'twitter': return Twitter
      case 'linkedin': return Linkedin
      case 'youtube': return Youtube
      default: return Globe
    }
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
        
        {loading && <div className="text-center text-blue-600 text-sm">Loading footer content...</div>}
        {error && <div className="text-red-500 text-center text-sm">{error}</div>}

        {/* Section 1: Social Media Links */}
        <EnhancedSection title="Social Media Links" icon={Globe}>
          <EnhancedListManager
            items={formData.section1.socialMedia}
            itemLabel="Social Media"
            onAdd={() => {
              setFormData(prev => ({
                ...prev,
                section1: {
                  ...prev.section1,
                  socialMedia: [...prev.section1.socialMedia, { platform: 'facebook', url: '' }]
                }
              }))
            }}
            onRemove={(index) => {
              setFormData(prev => ({
                ...prev,
                section1: {
                  ...prev.section1,
                  socialMedia: prev.section1.socialMedia.filter((_, i) => i !== index)
                }
              }))
            }}
            onEdit={(index, value) => {
              const updatedSocialMedia = [...formData.section1.socialMedia]
              updatedSocialMedia[index] = value
              setFormData(prev => ({
                ...prev,
                section1: { ...prev.section1, socialMedia: updatedSocialMedia }
              }))
            }}
            renderItem={(social, index) => {
              const Icon = getSocialIcon(social?.platform || 'facebook')
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <EnhancedSelect
                    id={`social-platform-${index}`}
                    label="Platform"
                    value={social?.platform || 'facebook'}
                    onChange={(e) => handleInputChange('section1', `socialMedia[${index}].platform`, e.target.value)}
                    options={socialMediaOptions}
                    icon={Icon}
                  />
                  <EnhancedInput
                    id={`social-url-${index}`}
                    label="URL"
                    value={social?.url || ''}
                    onChange={(e) => handleInputChange('section1', `socialMedia[${index}].url`, e.target.value)}
                    placeholder="https://facebook.com/yourpage"
                    icon={Link}
                  />
                </div>
              )
            }}
          />
        </EnhancedSection>

        {/* Section 2: Footer Navigation Links */}
        <EnhancedSection title="Footer Navigation Links" icon={Link}>
          <EnhancedListManager
            items={formData.section2.labels}
            itemLabel="Link"
            onAdd={() => {
              setFormData(prev => ({
                ...prev,
                section2: {
                  ...prev.section2,
                  labels: [...prev.section2.labels, { text: '', url: '' }]
                }
              }))
            }}
            onRemove={(index) => {
              setFormData(prev => ({
                ...prev,
                section2: {
                  ...prev.section2,
                  labels: prev.section2.labels.filter((_, i) => i !== index)
                }
              }))
            }}
            onEdit={(index, value) => {
              const updatedLabels = [...formData.section2.labels]
              updatedLabels[index] = value
              setFormData(prev => ({
                ...prev,
                section2: { ...prev.section2, labels: updatedLabels }
              }))
            }}
            renderItem={(label, index) => (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <EnhancedInput
                  id={`label-text-${index}`}
                  label="Link Text"
                  value={label?.text || ''}
                  onChange={(e) => handleInputChange('section2', `labels[${index}].text`, e.target.value)}
                  placeholder="Privacy Policy"
                  icon={Tag}
                />
                <EnhancedInput
                  id={`label-url-${index}`}
                  label="URL (Optional)"
                  value={label?.url || ''}
                  onChange={(e) => handleInputChange('section2', `labels[${index}].url`, e.target.value)}
                  placeholder="/privacy-policy"
                  icon={Link}
                />
              </div>
            )}
          />
        </EnhancedSection>

        {/* Section 3: Copyright & Additional Info */}
        <EnhancedSection title="Copyright & Additional Information" icon={Copyright}>
          <EnhancedInput
            id="copyright-text"
            label="Copyright Text"
            value={getFieldValue('section3', 'copyrightText')}
            onChange={(e) => handleInputChange('section3', 'copyrightText', e.target.value)}
            placeholder="Copyright © 2025. mylifemyStory"
            fullWidth
            icon={Copyright}
          />
          <EnhancedInput
            id="additional-text"
            label="Additional Text"
            value={getFieldValue('section3', 'additionalText')}
            onChange={(e) => handleInputChange('section3', 'additionalText', e.target.value)}
            placeholder="Obituary Services"
            fullWidth
            icon={Tag}
          />
        </EnhancedSection>
      </div>
    </>
  )
}

export default FooterContent