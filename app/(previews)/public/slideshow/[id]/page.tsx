'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import appServiceInstance from '@/app/services/AppServices';
import PublicBar from '@/app/components/memorial/PublicBar';
import { ExternalLink } from 'lucide-react';
import dynamic from 'next/dynamic';

const SlideShowPreview = dynamic(
  () => import('@/app/(previews)/(private)/my-preview/SlideShowPreview'),
  { ssr: false }
);

export default function PublicSlideshowPage() {
  const params = useParams();
  const router = useRouter();
  const [slideshowData, setSlideshowData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notPublished, setNotPublished] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!params.id) return;
      setLoading(true);
      try {
        const response = await appServiceInstance.handleFetchFromSlug(params.id as string);

        if (response?.status === 200) {
          const slideshow = response?.data?.data?.content?.find(
            (e: any) => e.type === 'slideshow'
          );
          if (slideshow) {
            setSlideshowData({
              title: slideshow.title || '',
              description: slideshow.description || '',
              mediaIds: slideshow.mediaIds || [],
              slideShowMetaData:
                slideshow.slideshowMetaData || slideshow.slideShowMetaData || {},
            });
          }
        } else if (response?.status === 404 || response?.status === 403) {
          setNotPublished(true);
        }
      } catch (error: any) {
        console.error('Error fetching public slideshow:', error?.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-gray-700"></div>
            <div className="absolute inset-0 rounded-full border-4 border-[#425586] border-t-transparent animate-spin"></div>
          </div>
          <p className="text-sm text-gray-400 font-medium">Loading slideshow...</p>
        </div>
      </div>
    );
  }

  if (notPublished || !slideshowData) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <PublicBar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
            <div className="flex justify-center mb-4">
              <svg
                className="w-[120px] h-[120px] text-[#425586]"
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
            <h2 className="text-2xl font-bold text-[#425586] mb-4">
              {notPublished ? 'Page Not Published' : 'No Slideshow Found'}
            </h2>
            <p className="text-gray-700 my-6 text-sm">
              {notPublished
                ? 'This memorial page is not yet published. Please check back later.'
                : 'No slideshow is available for this profile.'}
            </p>
            <button
              onClick={() => router.push('/')}
              className="bg-[#425586] text-white px-5 py-2.5 rounded-lg inline-flex items-center justify-center gap-2 hover:bg-[#2f3f5a] transition-colors text-sm"
            >
              Go to Homepage <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <PublicBar />
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-6xl mx-auto">
          <SlideShowPreview
            slideshowData={slideshowData}
            currentSlides={slideshowData.mediaIds || []}
            backgroundMusic={slideshowData.slideShowMetaData?.backgroundMusic || []}
          />
        </div>
      </div>
    </div>
  );
}
