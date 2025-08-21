'use client';

import { toast } from "sonner"
import { useEffect, useState } from "react"
import appServiceInstance from "@/app/services/AppServices"
import { Editor } from "primereact/editor"
import { Scale, FileText, Mail, Calendar, Globe, Building } from 'lucide-react'
import { 
  EnhancedSection, 
  EnhancedInput,
  QuickActions
} from './EnhancedFormComponents'

interface FormData {
  section1: { // Header section
    subHeading: string
    heading: string
    btnText: string
  }
  section2: { // Terms and Conditions Content
    lastUpdated: string
    content: string
    effectiveDate: string
    policyUrl: string
    contactEmail: string
    companyName: string
  }
}

const TermAndConditionsContent = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pageId, setPageId] = useState<string | null>(null)
  const [editorKey, setEditorKey] = useState(0)

  const [formData, setFormData] = useState<FormData>({
    section1: {
      subHeading: 'Legal Agreement',
      heading: 'Terms and Conditions',
      btnText: 'Contact Us',
    },
    section2: {
      lastUpdated: new Date().toISOString().split('T')[0],
      content: '',
      effectiveDate: new Date().toISOString().split('T')[0],
      policyUrl: '/terms-and-conditions',
      contactEmail: '',
      companyName: '',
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

        if (isLastPart) {
          currentPathRef[part] = value;
        } else {
          if (!currentPathRef[part]) {
            currentPathRef[part] = {};
          }
          currentPathRef = currentPathRef[part];
        }
      }

      (updatedFormData[sectionKey] as any) = currentSection;
      return updatedFormData;
    });
  };

  const handleContentChange = (e: any) => {
    const content = e.htmlValue || '';
    setFormData((prev) => ({
      ...prev,
      section2: {
        ...prev.section2,
        content: content,
      },
    }));
  };

  const handleSubmit = async () => {
    if (!formData.section2.companyName.trim()) {
      toast.error('Company name is required')
      return
    }
    if (!formData.section2.contactEmail.trim()) {
      toast.error('Contact email is required')
      return
    }
    if (!formData.section2.content.trim()) {
      toast.error('Terms and Conditions content is required')
      return
    }

    const payload = {
      title: 'terms-and-conditions',
      slug: 'terms-and-conditions',
      content: formData,
      pageType: 'other',
    }
    try {
      setLoading(true)
      const response = pageId
        ? await appServiceInstance.updateContentAdmin(pageId, payload)
        : await appServiceInstance.addContentAdmin(payload);

      if (response.status === 200 || response.status === 201) {
        toast.success('Terms and Conditions content saved successfully!')
        if (!pageId && response.data?.data?._id) {
          setPageId(response.data.data._id);
        }
      } else {
        toast.error(response?.data?.message || 'Failed to save Terms and Conditions content.')
      }
    } catch (err: any) {
      console.error('Failed to save Terms and Conditions content:', err.message)
      toast.error(err.message || 'Failed to save Terms and Conditions content')
    } finally {
      setLoading(false)
    }
  }

  const getContentData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await appServiceInstance.getContentDataBySlug('terms-and-conditions')

      if (response.status === 200 && response.data?.data?.page) {
        setPageId(response.data.data.page._id)
        const fetchedContent = response.data.data.page.content || {}

        setFormData((prev: any) => {
          const newFormData = {
            ...prev,
            section1: { 
              ...prev.section1, 
              ...(fetchedContent.section1 || {}) 
            },
            section2: { 
              ...prev.section2, 
              ...(fetchedContent.section2 || {}) 
            },
          };
          
          if (fetchedContent.section2?.content && fetchedContent.section2.content !== prev.section2.content) {
            setTimeout(() => setEditorKey(prev => prev + 1), 100);
          }
          
          return newFormData;
        });
      } else {
        setPageId(null);
        setError('No existing Terms and Conditions content found. Creating new page.');
      }
    } catch (err: any) {
      console.error('Error fetching Terms and Conditions content:', err.message || 'Something went wrong')
      setError(err.message || 'Something went wrong')
      setPageId(null);
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getContentData()
  }, [])

  const getFieldValue = (sectionKey: keyof FormData, fieldPath: string): string => {
    let value: any = formData[sectionKey];
    if (!value) return '';

    const pathParts = fieldPath.split('.');
    for (const part of pathParts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part];
      } else {
        return '';
      }
    }
    return typeof value === 'string' ? value : '';
  };

  const handlePreview = () => {
    const preview = window.open('', '_blank');
    if (preview) {
      preview.document.write(`
        <html>
          <head>
            <title>Terms and Conditions Preview</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                max-width: 800px;
                margin: 0 auto;
                padding: 40px 20px;
                line-height: 1.6;
                color: #333;
              }
              h1 { color: #425586; margin-bottom: 10px; }
              .meta { 
                background: #f5f5f5;
                padding: 15px;
                border-radius: 8px;
                margin-bottom: 30px;
              }
              .meta p { margin: 5px 0; }
              hr { border: none; border-top: 1px solid #e5e5e5; margin: 30px 0; }
            </style>
          </head>
          <body>
            <h1>${formData.section1.heading}</h1>
            <div class="meta">
              <p><strong>Company:</strong> ${formData.section2.companyName}</p>
              <p><strong>Contact:</strong> ${formData.section2.contactEmail}</p>
              <p><strong>Last Updated:</strong> ${new Date(formData.section2.lastUpdated).toLocaleDateString()}</p>
              <p><strong>Effective Date:</strong> ${new Date(formData.section2.effectiveDate).toLocaleDateString()}</p>
            </div>
            <div>${formData.section2.content}</div>
          </body>
        </html>
      `);
      preview.document.close();
    }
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
        
        {loading && <div className="text-center text-blue-600 text-sm">Loading terms and conditions content...</div>}
        {error && <div className="text-red-500 text-center text-sm">{error}</div>}

        {/* Section 1: Header */}
        <EnhancedSection title="Header Section" icon={FileText}>
          <EnhancedInput
            id="1-subHeading"
            label="SubHeading"
            value={getFieldValue('section1', 'subHeading')}
            onChange={(e) => handleInputChange('section1', 'subHeading', e.target.value)}
            placeholder="Legal Agreement"
          />
          <EnhancedInput
            id="1-heading"
            label="Main Heading"
            value={getFieldValue('section1', 'heading')}
            onChange={(e) => handleInputChange('section1', 'heading', e.target.value)}
            placeholder="Terms and Conditions"
          />
          <EnhancedInput
            id="1-btnText"
            label="Button Text"
            value={getFieldValue('section1', 'btnText')}
            onChange={(e) => handleInputChange('section1', 'btnText', e.target.value)}
            placeholder="Contact Us"
          />
        </EnhancedSection>

        {/* Section 2: Terms and Conditions Details */}
        <EnhancedSection title="Terms and Conditions Details" icon={Scale}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <EnhancedInput
              id="2-companyName"
              label="Company Name"
              value={getFieldValue('section2', 'companyName')}
              onChange={(e) => handleInputChange('section2', 'companyName', e.target.value)}
              placeholder="Your Company Name"
              icon={Building}
            />
            <EnhancedInput
              id="2-contactEmail"
              label="Contact Email"
              value={getFieldValue('section2', 'contactEmail')}
              onChange={(e) => handleInputChange('section2', 'contactEmail', e.target.value)}
              placeholder="support@yourcompany.com"
              type="email"
              icon={Mail}
            />
            <EnhancedInput
              id="2-policyUrl"
              label="Terms URL"
              value={getFieldValue('section2', 'policyUrl')}
              onChange={(e) => handleInputChange('section2', 'policyUrl', e.target.value)}
              placeholder="/terms-and-conditions"
              icon={Globe}
            />
            <EnhancedInput
              id="2-lastUpdated"
              label="Last Updated"
              value={getFieldValue('section2', 'lastUpdated')}
              onChange={(e) => handleInputChange('section2', 'lastUpdated', e.target.value)}
              type="date"
              icon={Calendar}
            />
            <EnhancedInput
              id="2-effectiveDate"
              label="Effective Date"
              value={getFieldValue('section2', 'effectiveDate')}
              onChange={(e) => handleInputChange('section2', 'effectiveDate', e.target.value)}
              type="date"
              icon={Calendar}
            />
          </div>

          {/* Rich Text Editor */}
          <div className="mt-3">
            <label className="text-xs font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Terms and Conditions Content <span className="text-red-500">*</span>
            </label>
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
              <Editor
                key={editorKey}
                id="2-content"
                value={formData.section2.content || ''}
                onTextChange={handleContentChange}
                style={{ height: "320px" }}
                placeholder="Enter your terms and conditions content here..."
              />
            </div>
            <div className="mt-1.5 text-xs text-gray-500 space-y-0.5">
              <p>• Include sections: Acceptance, Use License, Disclaimer, Limitations, Termination</p>
              <p>• Use formatting tools to structure your content properly</p>
            </div>
          </div>
        </EnhancedSection>
      </div>
    </>
  )
}

export default TermAndConditionsContent