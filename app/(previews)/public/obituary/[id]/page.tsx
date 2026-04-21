'use client';

import React, { useEffect, useState } from 'react';
import HeaderEnhanced from '@/app/components/frontend/common-components/headerEnhanced';
import FooterEnhanced from '@/app/components/frontend/common-components/FooterEnhanced';
import appServiceInstance from '@/app/services/AppServices';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import GenerateQr from '@/app/components/shared/GenerateQr';
import dynamic from 'next/dynamic';

const EnhancedTrifold = dynamic(() => import('@/app/(previews)/(private)/my-preview/obituary/EnhancedTrifold'), { ssr: false });
const VideoObituary = dynamic(() => import('@/app/components/obituary/VideoObituary'), { ssr: false });
const VoiceObituary = dynamic(() => import('@/app/components/obituary/VoiceObituary'), { ssr: false });
const BookletObituary = dynamic(() => import('@/app/components/obituary/BookletObituary'), { ssr: false });
const BookletView = dynamic(() => import('@/app/components/obituary/BookletView'), { ssr: false });
const DeathNoticeTemplateRenderer = dynamic(() => import('@/app/components/obituary/templates/DeathNoticeTemplateRenderer'), { ssr: false });

const Page = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [obituary, setObituary] = useState<any>(null);
  const [unpublish, setUnpublish] = useState(false);
  const { id: slug } = useParams();
  const [showQr, setShowQr] = useState(false);
  const searchParams = useSearchParams();
  const typeParam = searchParams.get('type') || '';

  const fetchData = async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const response = await appServiceInstance.getObituaryContentPublic(slug as string, typeParam);
      if (response.status === 200) {
        setObituary(response.data.data.obituary);
      }
      if (response.status === 403) {
        setObituary(null);
        setUnpublish(true);
      }
    } catch (error: any) {
      console.error(error?.message || 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#00AFE5]"></div>
      </div>
    );
  }

  return (
    <div className="">
      {obituary?.type !== 'booklet' && <HeaderEnhanced />}

      {/* Spacer for header height */}
      {obituary?.type !== 'booklet' && (
        <div className="h-[80px] sm:h-[100px] md:h-[120px]" />
      )}

      <div className="relative">
        {obituary?.type === 'trifold' && (
          <EnhancedTrifold data={obituary} loading={loading} />
        )}
        {obituary?.type === 'video' && (
          <VideoObituary data={obituary} loading={loading} isPublic={true} />
        )}
        {obituary?.type === 'audio' && (
          <VoiceObituary data={obituary} loading={loading} isPublic={true} />
        )}
        {obituary?.type === 'booklet' && (
          <BookletView
            bookletData={obituary.content}
            obituaryId={obituary._id}
            publicSlug={obituary.publicSlug}
            type={obituary.type}
          />
        )}
        {obituary?.type === 'death-notice' && (
          <div className="flex justify-center items-center py-10 px-4">
            <div className="max-w-full overflow-auto shadow-2xl rounded-lg">
              <DeathNoticeTemplateRenderer 
                elements={obituary.content?.elements || []} 
                background={obituary.content?.background}
                scale={1.0}
              />
            </div>
          </div>
        )}
        {!obituary && !loading && (
          <div className="text-center text-gray-700 font-medium py-12 mb-10">
            No matching obituary found.
          </div>
        )}
        {/* <div className='fixed bottom-[50px] bg-white w-[130px] right-2 z-50  border-2 border-[#425586] p-2 rounded-lg'>
          <GenerateQr />
        </div> */}
        <div className="fixed bottom-[50px] right-0 z-50 flex items-center">
          <button
            onClick={() => setShowQr(!showQr)}
            className="bg-[#425586] text-white p-2 pr-[4px] rounded-l-lg shadow-md transition-transform"
            style={{
              clipPath: 'polygon(25% 0%, 100% 0%, 100% 100%, 25% 100%, 0% 50%)',
            }}
            aria-label="Toggle QR Panel"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`w-5 h-5 transition-transform duration-300 ${showQr ? '' : 'rotate-180'
                } animate-wiggle`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>


          <div
            className={`
      overflow-hidden
      bg-white border-2 border-[#425586] rounded-l-lg 
      transition duration-500 ease-in-out
      ${showQr ? 'max-w-[130px]' : 'max-w-0 p-0'}
    `}
            style={{ transitionProperty: 'max-width, padding' }}
          >
            <div className="w-[130px] p-2">
              <GenerateQr />
            </div>
          </div>
        </div>

      </div>

      {obituary?.type !== 'booklet' && (
        <FooterEnhanced useEnhancedDesign={true} />
      )}
      {unpublish && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
          <div className="bg-white rounded-[10px] shadow-2xl p-8 w-full max-w-md text-center animate-fade-in">

            <div className="flex justify-center mb-4">
              <svg
                className="w-[150px] h-[150px] text-[#425586]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-.01-12a9 9 0 100 18 9 9 0 000-18z"
                />
              </svg>
            </div>

            <h2 className="text-2xl font-bold text-[#425586]">Page Not Published</h2>
            <p className="text-gray-700 my-6">
              This memorial page is not yet published. It may still be under review or being updated by the family. Please check back later.
            </p>

            <button
              onClick={() => router.push('/')}
              className="bg-[#425586] text-white px-5 py-2 rounded-lg inline-flex items-center justify-center gap-2 hover:bg-[#2f3f5a] transition-colors"
            >
              Go to Homepage <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;
