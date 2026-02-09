'use client';

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { X, HelpCircle, FileText } from 'lucide-react';

import Button from "../ui/Button";
import InputWithLabel from "../ui/InputWithLabel";
import AdminMediaDialog from "./AdminMediaDialog";
import appServiceInstance from "@/app/services/AppServices";
import { 
  EnhancedSection, 
  EnhancedInput, 
  EnhancedTextarea, 
  EnhancedImageUpload, 
  QuickActions,
  EnhancedListManager
} from './EnhancedFormComponents';

// Types
interface FAQFormData {
  section1: {
    subHeading: string;
    heading: string;
    btnText: string;
    bgImg?: string;
  };
  faqItems: {
    question: string;
    answer: string;
  }[];
}

// Components removed - using EnhancedFormComponents instead

const AdminFAQContent = () => {
  const [faqFormData, setFaqFormData] = useState<FAQFormData>({
    section1: { subHeading: '', heading: '', btnText: '', bgImg: '' },
    faqItems: [
      { question: '', answer: '' },
      { question: '', answer: '' },
      { question: '', answer: '' },
    ],
  });

  const [open, setOpen] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [popupType, setPopupType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageId, setPageId] = useState<string | null>(null);

  // For section1
  const handleInputChange = (field: keyof FAQFormData['section1'], value: string) => {
    setFaqFormData((prev) => ({
      ...prev,
      section1: {
        ...prev.section1,
        [field]: value,
      },
    }));
  };

  // For FAQ items
  const handleFAQChange = (index: number, field: 'question' | 'answer', value: string) => {
    setFaqFormData((prev) => {
      const updatedItems = [...prev.faqItems];
      updatedItems[index] = { ...updatedItems[index], [field]: value };
      return { ...prev, faqItems: updatedItems };
    });
  };

  const handleRemoveItem = (index: number) => {
    setFaqFormData((prev) => ({
      ...prev,
      faqItems: prev.faqItems.filter((_, i) => i !== index),
    }));
  };

  const handleAddItem = () => {
    setFaqFormData((prev) => ({
      ...prev,
      faqItems: [...prev.faqItems, { question: '', answer: '' }],
    }));
  };

  const handleSubmit = async () => {
    const payload = {
      title: 'faq-page',
      slug: 'faq',
      content: faqFormData,
      pageType: 'faq',
    };
    try {
      setLoading(true);
      
      // If pageId is not set, try to fetch the page by slug first
      let currentPageId = pageId;
      if (!currentPageId) {
        try {
          const fetchResponse = await appServiceInstance.getContentDataBySlug('faq');
          if (fetchResponse.status === 200 && fetchResponse.data?.data?.page?._id) {
            currentPageId = fetchResponse.data.data.page._id;
            setPageId(currentPageId);
          }
        } catch (fetchErr) {
          // If fetch fails, we'll try to create (might be a new page)
          console.log('No existing page found, will create new one');
        }
      }

      const response = currentPageId
        ? await appServiceInstance.updateContentAdmin(currentPageId, payload)
        : await appServiceInstance.addContentAdmin(payload);

      if (response.status === 200 || response.status === 201) {
        toast.success('FAQ content saved successfully!');
        if (response.data?.data?._id || response.data?.data?.page?._id) {
          const newPageId = response.data.data._id || response.data.data.page._id;
          setPageId(newPageId);
        }
      } else {
        const errorMessage = response?.data?.message || 'Failed to update FAQ content.';
        toast.error(errorMessage);
        // If error is about duplicate slug and we don't have pageId, try to fetch and update
        if (errorMessage.includes('slug already exists') && !currentPageId) {
          try {
            const retryResponse = await appServiceInstance.getContentDataBySlug('faq');
            if (retryResponse.status === 200 && retryResponse.data?.data?.page?._id) {
              const existingPageId = retryResponse.data.data.page._id;
              setPageId(existingPageId);
              const updateResponse = await appServiceInstance.updateContentAdmin(existingPageId, payload);
              if (updateResponse.status === 200) {
                toast.success('FAQ content saved successfully!');
              }
            }
          } catch (retryErr) {
            console.error('Retry failed:', retryErr);
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const getContentData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await appServiceInstance.getContentDataBySlug('faq');
      if (response.status === 200 && response.data?.data?.page) {
        const content = response.data.data.page.content || {};
        setFaqFormData({
          section1: { ...faqFormData.section1, ...(content.section1 || {}) },
          faqItems: content.faqItems || faqFormData.faqItems,
        });
        setPageId(response.data.data.page._id);
      } else {
        setPageId(null);
        toast.info('No existing content found. You can create new content.');
      }
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message || 'Error fetching FAQ content');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getContentData();
  }, []);

  useEffect(() => {
    if (!selectedMediaId || !popupType) return;
    if (popupType === '1-bg-img') {
      setFaqFormData((prev) => ({
        ...prev,
        section1: {
          ...prev.section1,
          bgImg: selectedMediaId,
        },
      }));
    }
    setSelectedMediaId(null);
    setPopupType(null);
  }, [selectedMediaId, popupType]);

  return (
    <>
      <div className="space-y-3">
        {/* Quick Actions Bar */}
        <QuickActions 
          onSave={handleSubmit}
          onReset={() => getContentData()}
          isSaving={loading}
        />
        
        {loading && <div className="text-center text-blue-600 text-sm">Loading FAQ content...</div>}
        {error && <div className="text-red-500 text-center text-sm">{error}</div>}

        {/* Section 1: Header */}
        <EnhancedSection title="FAQ Header" icon={FileText}>
          <EnhancedInput
            id="faq-subHeading"
            label="SubHeading"
            value={faqFormData.section1.subHeading}
            onChange={(e) => handleInputChange('subHeading', e.target.value)}
            placeholder="Enter subheading text"
          />
          <EnhancedInput
            id="faq-heading"
            label="Main Heading"
            value={faqFormData.section1.heading}
            onChange={(e) => handleInputChange('heading', e.target.value)}
            placeholder="FAQ page heading"
          />
          <EnhancedInput
            id="faq-btnText"
            label="Button Text"
            value={faqFormData.section1.btnText}
            onChange={(e) => handleInputChange('btnText', e.target.value)}
            placeholder="CTA button text"
          />
          <EnhancedImageUpload
            label="Background Image"
            value={faqFormData.section1.bgImg}
            onClick={() => {
              setOpen(true);
              setPopupType('1-bg-img');
            }}
            onRemove={() => {
              setFaqFormData((prev) => ({
                ...prev,
                section1: { ...prev.section1, bgImg: '' }
              }))
            }}
          />
        </EnhancedSection>

        {/* FAQ Items */}
        <EnhancedSection title="Frequently Asked Questions" icon={HelpCircle}>
          <EnhancedListManager
            items={faqFormData.faqItems}
            itemLabel="FAQ"
            onAdd={handleAddItem}
            onRemove={(index) => handleRemoveItem(index)}
            onEdit={(index, value) => {
              const updatedItems = [...faqFormData.faqItems]
              updatedItems[index] = value
              setFaqFormData((prev) => ({
                ...prev,
                faqItems: updatedItems,
              }))
            }}
            renderItem={(item, index) => (
              <div className="grid grid-cols-1 gap-2">
                <EnhancedInput
                  id={`faq-q-${index}`}
                  label="Question"
                  value={item.question}
                  onChange={(e) => handleFAQChange(index, 'question', e.target.value)}
                  placeholder="Enter FAQ question"
                  fullWidth
                />
                <EnhancedTextarea
                  id={`faq-a-${index}`}
                  label="Answer"
                  value={item.answer}
                  onChange={(e) => handleFAQChange(index, 'answer', e.target.value)}
                  placeholder="Enter detailed answer"
                  rows={3}
                  fullWidth={false}
                />
              </div>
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
  );
};

export default AdminFAQContent;
