"use client";
import Image from "next/image";
import GenerateQr from '@/app/components/shared/GenerateQr';
import FeatureGate from '../packages/FeatureGate';
import { PDFWatermark, ContentDisclaimer, BrandingWatermark } from '../shared/Watermark';
import { useEffect, useState } from 'react';
import packageServiceInstance, { SubscriptionAccess } from '@/app/services/packageService';
import { urlService } from '@/app/utils/urlService';
import EditableTrifoldTemplate from './templates/EditableTrifoldTemplate';
import { TrifoldTemplateType, DEFAULT_TEMPLATE, TRIFOLD_TEMPLATES } from './templates/trifoldTemplates';
import TrifoldTemplateRenderer from './templates/TrifoldTemplateRenderer';
import { isCustomTemplate } from '@/app/utils/templateConverter';
import appServiceInstance from '@/app/services/AppServices';

export default function TriFoldObituary({ data, loading, isPublic = false }: any) {
  const [subscription, setSubscription] = useState<SubscriptionAccess | null>(null);
  const [customTemplateData, setCustomTemplateData] = useState<any>(null);
  const [isLoadingCustomTemplate, setIsLoadingCustomTemplate] = useState(false);

  useEffect(() => {
    // Only fetch subscription for non-public pages
    if (!isPublic) {
      fetchSubscription();
    }
  }, [isPublic]);

  const templateId = data?.content?.template || '';
  const isCustom = isCustomTemplate(templateId);

  useEffect(() => {
    const fetchCustomTemplate = async () => {
      if (isCustom && templateId) {
        setIsLoadingCustomTemplate(true);
        try {
          // Attempt to fetch the latest design for custom templates
          const response = await appServiceInstance.getCustomTemplateById(templateId);
          if (response?.status === 200) {
            const templateData = response?.data?.data?.customTemplate || response?.data?.customTemplate;
            setCustomTemplateData(templateData);
          }
        } catch (error) {
          console.error('Error fetching custom template:', error);
        } finally {
          setIsLoadingCustomTemplate(false);
        }
      }
    };
    fetchCustomTemplate();
  }, [isCustom, templateId]);

  // Generate the proper URL for QR code
  const qrCodeUrl = data?.publicSlug && data?.type
    ? urlService.getObituaryUrl(data.publicSlug, data.type)
    : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data?._id || 'preview'}`;
  const fetchSubscription = async () => {
    try {
      const sub = await packageServiceInstance.getCurrentSubscription();
      setSubscription(sub);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  // Get template from data or use default
  const template: TrifoldTemplateType = (data?.content?.template &&
    Object.keys(TRIFOLD_TEMPLATES).includes(data.content.template))
    ? data.content.template
    : DEFAULT_TEMPLATE;

  // Extract formatting from saved data
  const formatting = data?.content?.formatting || {};

  // Prepare content structure
  const content = {
    page1: {
      section1: {
        intermentTitle: data?.content?.page1?.section1?.intermentTitle || "",
        intermentLocationName: data?.content?.page1?.section1?.intermentLocationName || "",
        intermentAddress: data?.content?.page1?.section1?.intermentAddress || "",
        receptionDetails: data?.content?.page1?.section1?.receptionDetails || "",
        finalMessage: data?.content?.page1?.section1?.finalMessage || ""
      },
      section2: {
        heading: data?.content?.page1?.section2?.heading || "",
        date: data?.content?.page1?.section2?.date || "",
        visitation: data?.content?.page1?.section2?.visitation || "",
        service: data?.content?.page1?.section2?.service || "",
        location: data?.content?.page1?.section2?.location || "",
        eventList: (data?.content?.page1?.section2?.eventList && data.content.page1.section2.eventList.length > 0)
          ? data.content.page1.section2.eventList
          : [{ label: '', description: '' }],
        pallbearers: data?.content?.page1?.section2?.pallbearers || [],
        survivedBy: data?.content?.page1?.section2?.survivedBy || "",
        precededBy: data?.content?.page1?.section2?.precededBy || "",
        acknowledgement: data?.content?.page1?.section2?.acknowledgement || ""
      },
      section3: {
        name: data?.content?.page1?.section3?.name || "",
        bibleVerse: data?.content?.page1?.section3?.bibleVerse || "",
        bibleVerseReference: data?.content?.page1?.section3?.bibleVerseReference || "",
        bgImg: data?.content?.page1?.section3?.bgImg || "",
        DOB: data?.content?.page1?.section3?.DOB || "",
        DOD: data?.content?.page1?.section3?.DOD || ""
      }
    },
    page2: {
      section1: {
        bgImg1: data?.content?.page2?.section1?.bgImg1 || "",
        bgImg2: data?.content?.page2?.section1?.bgImg2 || "",
        heading: data?.content?.page2?.section1?.heading || "",
        description: data?.content?.page2?.section1?.description || ""
      },
      section2: {
        heading: data?.content?.page2?.section2?.heading || "",
        bgImg: data?.content?.page2?.section2?.bgImg || "",
        description: data?.content?.page2?.section2?.description || ""
      },
      section3: {
        title: data?.content?.page2?.section3?.title || "",
        content: data?.content?.page2?.section3?.content || "",
        author: data?.content?.page2?.section3?.author || ""
      }
    }
  };

  if (loading || isLoadingCustomTemplate)
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#425586] mx-auto" />
          <p className="mt-3 text-gray-600">Loading trifold obituary...</p>
        </div>
      </div>
    );

  return (
    <>
      <div className={`bg-white relative z-1 min-h-[calc(100vh-444px)] ${isPublic ? 'pt-8 sm:pt-12 md:pt-16' : 'py-4 sm:py-6 md:py-8'} pb-4 sm:pb-6 md:pb-8`}>
        {/* Use TrifoldTemplateRenderer for consistent rendering */}
        <div className="max-w-[1100px] mx-auto px-3 sm:px-4 flex justify-center">
          <TrifoldTemplateRenderer
            template={templateId || template}
            content={content}
            publicSlug={data?.publicSlug}
            type={data?.type || 'trifold'}
            showPage="both"
            customTemplateData={customTemplateData}
          />
          <BrandingWatermark className="fixed bottom-6 right-6" />
        </div>

        {/* Legacy rendering - can be removed after testing */}
        {false && (
          <div className="max-w-[1100px] mx-auto mb-8 sm:mb-10 md:mb-12 px-3 sm:px-4">
            <p className="text-center text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">OUTSIDE (when folded)</p>
            <p className="text-center text-xs text-gray-400 mb-4 sm:mb-6">Scroll down to see both sides of the trifold</p>

            <div className="bg-white shadow-xl sm:shadow-2xl rounded-lg overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-3 min-h-[400px] sm:min-h-[500px] md:min-h-[600px]">
                {/* Left Panel - Acknowledgments (Back when folded) */}
                <div className="bg-blue-50/30 p-4 sm:p-6 md:p-8 flex flex-col order-1 sm:order-1">
                  <h3 className="text-[#425586] font-serif text-lg sm:text-xl md:text-2xl mb-4 sm:mb-6">Acknowledgments</h3>
                  <p className="text-gray-700 text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8">
                    {data?.content?.page1?.section2?.acknowledgement || "The family wishes to express their heartfelt gratitude for the love, support, and kindness shown during this difficult time."}
                  </p>

                  <div className="mb-auto">
                    <h4 className="text-[#425586] font-semibold mb-2 sm:mb-3 text-sm sm:text-base">Pallbearers</h4>
                    <div className="text-xs sm:text-sm text-gray-600 space-y-1">
                      <p>fws</p>
                      <p>fsdf</p>
                      <p>sdfsd</p>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 italic mt-6 sm:mt-8 mb-4 sm:mb-6">
                    Survived by loving family members.1
                  </div>

                  {/* QR Code */}
                  <div className="bg-white rounded-lg p-3 sm:p-4 border border-gray-200">
                    <p className="text-center text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">View Online Memorial</p>
                    <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 mx-auto bg-gray-50 rounded flex items-center justify-center">
                      <GenerateQr targetUrl={qrCodeUrl} size="128x128" />
                    </div>
                    <p className="text-center text-xs text-gray-500 mt-2">Scan to view online</p>
                  </div>

                  {/* Platform Branding */}
                  <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-gray-300 text-center">
                    <Image
                      src="/img/logo1.png"
                      alt="My Life My Story"
                      width={40}
                      height={40}
                      className="mx-auto opacity-50 sm:w-[50px] sm:h-[50px] md:w-[60px] md:h-[60px]"
                    />
                    <p className="text-xs text-gray-400 mt-2">Created with My Life, My Story</p>
                  </div>
                </div>

                {/* Center Panel - Inside fold text */}
                <div className="bg-gray-50/50 p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center text-center order-2 sm:order-2">
                  <p className="text-xs text-gray-400 mb-3 sm:mb-4">This panel folds inside</p>
                  <div className="text-gray-600 italic max-w-xs text-xs sm:text-sm">
                    {/* {data?.content?.memorial_quote || '"Her memory will forever be a blessing to all who knew her"'} */}
                    {data?.content?.page1?.section1?.tagQuote || '"Her memory will forever be a blessing to all who knew her"'}
                  </div>
                </div>

                {/* Right Panel - Front Cover */}
                <div className="bg-[#425586] text-white p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center text-center relative overflow-hidden order-3 sm:order-3">
                  {/* Background gradient effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#425586] to-[#7B68EE] opacity-90"></div>

                  <div className="relative z-10">
                    <p className="text-xs sm:text-sm tracking-wider mb-4 sm:mb-6 opacity-90">IN LOVING MEMORY OF</p>

                    <div className="w-32 h-40 sm:w-40 sm:h-52 md:w-48 md:h-64 mx-auto mb-4 sm:mb-6 bg-white/10 rounded-lg p-2">
                      <div className="w-full h-full bg-white rounded overflow-hidden">
                        <Image
                          src={data?.content?.page1?.section3?.bgImg || ""}
                          alt="Memorial photo"
                          width={200}
                          height={250}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    </div>

                    <h1 className="text-xl sm:text-2xl md:text-3xl font-serif mb-3 sm:mb-4">
                      {data?.content?.page1?.section3?.name || data?.user?.name || "Test Person Name"}
                    </h1>

                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm opacity-90">
                        {data?.content?.page1?.section3?.DOB || "January 1, 19511"}
                      </p>
                      <div className="w-6 sm:w-8 h-px bg-white/50 mx-auto"></div>
                      <p className="text-xs sm:text-sm opacity-90">
                        {data?.content?.page1?.section3?.DOD || "December 31, 20241"}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm italic mt-6 sm:mt-8 opacity-80 max-w-xs">
                      {data?.content?.page1?.section1?.tagQuote || '"Test Quote from API"'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Legacy inner pages rendering - DISABLED (template renderer handles this) */}
        {false && (
          <div className="max-w-[1100px] mx-auto mb-8 sm:mb-10 md:mb-12 px-3 sm:px-4">
            <p className="text-center text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">INSIDE (when opened)</p>
            {/* Legacy content removed - handled by TrifoldTemplateRenderer */}
          </div>
        )}

        {/* Printing Instructions */}
        <div className="max-w-[1100px] mx-auto mb-6 sm:mb-8 px-3 sm:px-4">
          <div className="bg-blue-50 rounded-lg p-4 sm:p-6 border border-blue-200">
            <h3 className="text-[#425586] font-bold text-base sm:text-lg mb-3">Printing Instructions:</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-gray-700">
              <li>• Print both pages on 8.5" × 11" (US Letter) paper in landscape orientation</li>
              <li>• For best results, print double-sided (flip on short edge)</li>
              <li>• Select "Actual Size" or "100%" scale (do not fit to page)</li>
              <li>• Use heavier paper stock (32 lb or 80 gsm) for a professional feel</li>
              <li>• Fold into thirds along the panel divisions</li>
              <li>• The front cover will be on the right panel when properly folded</li>
            </ul>
          </div>
        </div>

        {/* Footer Branding */}
        <div className="max-w-[1100px] mx-auto px-3 sm:px-4 pb-6 sm:pb-8">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 sm:p-8 text-center">
            <Image
              src="/img/logo1.png"
              alt="My Life My Story"
              width={60}
              height={60}
              className="mx-auto mb-3 sm:mb-4 sm:w-[70px] sm:h-[70px] md:w-[80px] md:h-[80px]"
            />
            <h3 className="text-[#425586] font-bold text-lg sm:text-xl mb-2">Preserving Memories, Creating Legacies</h3>
            <p className="text-gray-600 mb-2 text-sm sm:text-base">
              Help families preserve their most precious memories and stories for future generations.
            </p>
            <p className="text-gray-500 text-xs sm:text-sm">
              Your legacy matters, and we're here to help you tell it.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}