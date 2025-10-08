"use client";
import Image from "next/image";
import GenerateQr from '@/app/components/shared/GenerateQr';
import FeatureGate from '../packages/FeatureGate';
import { PDFWatermark, ContentDisclaimer } from '../shared/Watermark';
import { useEffect, useState } from 'react';
import packageServiceInstance, { SubscriptionAccess } from '@/app/services/packageService';
import { urlService } from '@/app/utils/urlService';

export default function TriFoldObituary({ data, loading, isPublic = false }: any) {
  const [subscription, setSubscription] = useState<SubscriptionAccess | null>(null);

  useEffect(() => {
    // Only fetch subscription for non-public pages
    if (!isPublic) {
      fetchSubscription();
    }
  }, [isPublic]);

  // Generate the proper URL for QR code
  console.log('TrifoldObituary data:', data);
  const qrCodeUrl = data?.publicSlug && data?.type 
    ? urlService.getObituaryUrl(data.publicSlug, data.type)
    : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data?._id || 'preview'}`;
  console.log('Generated QR URL:', qrCodeUrl);

  const fetchSubscription = async () => {
    try {
      const sub = await packageServiceInstance.getCurrentSubscription();
      setSubscription(sub);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  if (loading)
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
      <div className="bg-white relative z-1 min-h-[calc(100vh-444px)] py-4 sm:py-6 md:py-8">

        {/* Page 1 - Outside (when folded) */}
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
                    src="/img/logo.png"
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
                    {data?.content?.page1?.section3?.name || data?.user?.name || "Test Person Namervrvr"}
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
                    {data?.content?.page1?.section1?.tagQuote || '"Test Quote from APlvrvr"'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page 2 - Inside (when opened) */}
        <div className="max-w-[1100px] mx-auto mb-8 sm:mb-10 md:mb-12 px-3 sm:px-4">
          <p className="text-center text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">INSIDE (when opened)</p>
          
          <div className="bg-white shadow-xl sm:shadow-2xl rounded-lg overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-3 min-h-[400px] sm:min-h-[500px] md:min-h-[600px]">
              {/* Left Panel - Order of Service */}
              <div className="p-4 sm:p-6 md:p-8 order-1 sm:order-1">
                <h2 className="text-[#425586] font-serif text-lg sm:text-xl md:text-2xl mb-4 sm:mb-6 text-center">Order of Service</h2>
                
                <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                  <div>
                    <p className="font-semibold text-[#425586] text-sm sm:text-base">Date:</p>
                    <p className="text-gray-600 text-xs sm:text-sm">{data?.content?.page1?.section2?.date || "January 15, 2025"}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#425586] text-sm sm:text-base">Visitation:</p>
                    <p className="text-gray-600 text-xs sm:text-sm">{data?.content?.page1?.section2?.visitation || "10:00 AM - 11:40 AM"}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#425586] text-sm sm:text-base">Service:</p>
                    <p className="text-gray-600 text-xs sm:text-sm">{data?.content?.page1?.section2?.service || "11:20 AM - 12:03 PM"}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#425586] text-sm sm:text-base">Location:</p>
                    <p className="text-gray-600 text-xs sm:text-sm">{data?.content?.page1?.section2?.location || "Test Chapel, 125 Test Street"}</p>
                  </div>
                </div>

                <div className="border-t pt-4 sm:pt-6">
                  <h3 className="font-semibold text-[#425586] mb-3 sm:mb-4 text-sm sm:text-base">Program</h3>
                  <div className="space-y-2 sm:space-y-3">
                    {data?.content?.page1?.section2?.eventList?.map((item: any, index: number) => (
                      <div key={index}>
                        <p className="font-medium text-gray-800 text-xs sm:text-sm">{item.label || `fw${index === 0 ? 'Opening Prayer' : 'ewfewfw'}`}</p>
                        <p className="text-xs sm:text-sm text-gray-600 ml-2 sm:ml-4">{item.description || (index === 0 ? 'Reverend Smithfw' : 'eefwew')}</p>
                      </div>
                    )) || (
                      <>
                        <div>
                          <p className="font-medium text-gray-800 text-xs sm:text-sm">fwOpening Prayer</p>
                          <p className="text-xs sm:text-sm text-gray-600 ml-2 sm:ml-4">Reverend Smithfw</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-xs sm:text-sm">Eulogy</p>
                          <p className="text-xs sm:text-sm text-gray-600 ml-2 sm:ml-4">Family Members</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-xs sm:text-sm">ewfewfw</p>
                          <p className="text-xs sm:text-sm text-gray-600 ml-2 sm:ml-4">eefwew</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Center Panel - Early Life */}
              <div className="p-4 sm:p-6 md:p-8 bg-gray-50/30 order-2 sm:order-2">
                <h2 className="text-[#425586] font-serif text-lg sm:text-xl md:text-2xl mb-4 sm:mb-6 text-center">Early Life1</h2>
                
                <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 sm:mb-6">
                  <div className="aspect-square bg-gray-200 rounded overflow-hidden">
                    <Image
                      src={data?.content?.page2?.section1?.bgImg1 || ""}
                      alt="Early life photo"
                      width={150}
                      height={150}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div className="aspect-square bg-gray-200 rounded overflow-hidden">
                    <Image
                      src={data?.content?.page2?.section1?.bgImg2 || ""}
                      alt="Early life photo"
                      width={150}
                      height={150}
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>
                
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed mb-4 sm:mb-6">
                  {data?.content?.page2?.section1?.description || "Born and raised in Test City, they lived an exemplary life.1"}
                </p>

                <div className="border-t pt-4 sm:pt-6">
                  <h3 className="text-[#425586] font-serif text-base sm:text-lg md:text-xl mb-3 sm:mb-4 text-center">1Career</h3>
                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    {data?.content?.page2?.section2?.description || "A distinguished career spanning many years.1"}
                  </p>
                </div>
              </div>

              {/* Right Panel - Celebrating Life */}
              <div className="p-4 sm:p-6 md:p-8 order-3 sm:order-3">
                <h2 className="text-[#425586] font-serif text-lg sm:text-xl md:text-2xl mb-3 sm:mb-4 text-center">Celebrating a Beautiful Life</h2>
                
                <p className="text-center text-gray-600 italic text-xs sm:text-sm mb-4 sm:mb-6">
                  A beloved test person who lived a full life.fe
                </p>
                
                <div className="w-full h-32 sm:h-40 md:h-48 bg-gray-200 rounded overflow-hidden mb-4 sm:mb-6">
                  <Image
                    src={data?.content?.page2?.section3?.bgImg1 || "/img/gallery-17.png"}
                    alt="Family photo"
                    width={300}
                    height={200}
                    className="object-cover w-full h-full"
                  />
                </div>
                
                <div>
                  <h3 className="font-semibold text-[#425586] mb-2 sm:mb-3 text-sm sm:text-base">Survived By</h3>
                  <div className="text-xs sm:text-sm text-gray-600 space-y-1">
                    {/* <p>Her loving husband of 45 years,</p>
                    <p className="ml-4">Robert Thompson</p>
                    <p>Children: Michael (Lisa), Sarah</p>
                    <p className="ml-4">(James), Emily (David)</p>
                    <p>Five beloved grandchildren</p>
                    <p>Sister: Margaret Anderson</p>
                    <p>And many loving relatives and friends</p> */}
                    {data?.content.page1.section2.survivedBy || "Details of surviving family will appear here."}
                  </div>
                </div>
                
                {/* <div className="mt-8 pt-6 border-t text-center">
                  <p className="text-[#7B68EE] italic text-sm">
                    "Her memory will forever be<br />
                    a blessing to all who knew her"
                  </p>
                </div> */}
              </div>
            </div>
          </div>
        </div>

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
              src="/img/logo.png"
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