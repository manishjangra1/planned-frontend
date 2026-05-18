'use client';
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { useAppSelector } from '@/app/store/hooks';
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';

const PinterestIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}><path d="M12 0a12 12 0 0 0-4.37 23.17c-.1-.94-.2-2.4.04-3.44l1.4-5.96s-.36-.72-.36-1.78c0-1.67.97-2.92 2.17-2.92 1.02 0 1.52.77 1.52 1.7 0 1.03-.66 2.58-1 4.01-.28 1.2.6 2.17 1.78 2.17 2.13 0 3.77-2.25 3.77-5.5 0-2.87-2.06-4.88-5.01-4.88-3.41 0-5.42 2.56-5.42 5.2 0 1.03.4 2.13.89 2.73a.36.36 0 0 1 .08.35l-.33 1.36c-.05.22-.18.27-.4.16-1.5-.7-2.43-2.9-2.43-4.67 0-3.8 2.76-7.3 7.96-7.3 4.18 0 7.43 2.98 7.43 6.96 0 4.15-2.62 7.5-6.25 7.5-1.22 0-2.37-.63-2.76-1.38l-.75 2.86c-.27 1.05-1 2.36-1.5 3.16A12 12 0 1 0 12 0z"/></svg>
);
const TiktokIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78c.27 0 .54.04.8.1V9a6.33 6.33 0 1 0 5.44 6.28V9.87a8.16 8.16 0 0 0 3.86.97V7.39a4.85 4.85 0 0 1-1-.7z"/></svg>
);
import appServiceInstance from '@/app/services/AppServices';
import { ChevronRight } from 'lucide-react';

const Footer = () => {

  const userInfo = useAppSelector(getUserInfoData);
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await appServiceInstance.getContentDataBySlug('footer');
      if (response.status === 200) {
        setData(response.data.data.page.content);
      }
    } catch (err: any) {
      console.error(err.message || "Something went wrong");
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, [])
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null; // Prevent mismatched server/client renderif

  if (loading) return null;

  const handleNavigateDashboard = () => {
    if (userInfo.role === 'legacy_creator') {
      router.push('/profile-settings');
    } else if (userInfo.role === 'admin') {
      router.push('/content-manage');
    } else {
      router.push('/legacy-creators');
    }
  };

  return (
    <footer className="bg-[#4255860D] py-6 border-t border-gray-300">
      <div className="mx-auto max-w-[1630px] px-[20px] md:px-[30px] md:py-6 py-3">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="flex gap-2 mb-4 md:mb-0">
            {!userInfo ? (
              <div className='flex gap-4 md:mb-0 mb-4 items-center'>
                <Link href="/login" className="cursor-pointer">
                  <button className="px-8 py-2 font-custom-sans cursor-pointer text-[15px] leading-[100%] rounded-full h-[43px] flex justify-center items-center border border-[#425586] bg-[#425586] text-white transition duration-200">
                    Login
                  </button>
                </Link>
                <Link href="/signup" className="cursor-pointer">
                  <button className="px-8 py-2 font-custom-sans text-[15px] cursor-pointer leading-[100%] rounded-full h-[43px] flex justify-center items-center border-black border text-black transition duration-200">
                    Sign Up
                  </button>
                </Link>
              </div>
            ) : (
              <div className="flex gap-4 md:mb-0 mb-4">
                <div className="flex items-center space-x-3 rounded-2xl">
                  <Image
                    src={userInfo?.profileImage || '/img/default-avatar.jpg'}
                    alt="User Avatar"
                    width={45}
                    height={45}
                    className="rounded-full object-cover"
                  />
                  <div className="flex flex-col">
                    <span className={` 'text-[#0F1419] font-medium text-[15px]`}>
                      {userInfo.name}
                    </span>
                    <span className={` 'text-[#0F1419] text-sm font-light`}>
                      {typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name}
                    </span>
                  </div>
                </div>
                <div
                  className={`cursor-pointer text-left font-custom-sans font-[600] text-[14px] border px-[16px] rounded-[30px] h-[45px] flex items-center hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] hover:bg-custom-primary hover:border-[#425586] hover:text-white transition-shadow duration-300 ease-in-out bg-custom-primary text-[#fff] border-[#fff]`}
                  onClick={handleNavigateDashboard}
                >
                  Dashboard <ChevronRight />
                </div>
              </div>
            )}
          </div>

          <div className="mb-4 md:mb-0">
            <div className="rounded-full overflow-hidden">
              <Image
                src="/img/logo1.png"
                width={80}
                height={100}
                alt="My Life My Story Logo"
                className="md:w-[100px] md:h-[100px] w-[90px] h-[90px] transition duration-200"
              />
            </div>
          </div>

          <div className="flex gap-3 items-center">
            {
              data?.section1?.socialMedia?.map((item: any, idx: number) => (
                <div key={idx} onClick={() => { window.open(item.url, '_blank') }} className="w-[50px] h-[50px] bg-white rounded-full cursor-pointer shadow-md flex items-center justify-center transform transition duration-300 hover:scale-103 hover:shadow-xl">
                  {item.platform === 'facebook' && <Facebook className="w-4 h-4" />}
                  {item.platform === 'instagram' && <Instagram className="w-4 h-4" />}
                  {item.platform === 'twitter' && <Twitter className="w-4 h-4" />}
                  {item.platform === 'linkedin' && <Linkedin className="w-4 h-4" />}
                  {item.platform === 'youtube' && <Youtube className="w-4 h-4" />}
                  {item.platform === 'tiktok' && <TiktokIcon className="w-4 h-4" />}
                  {item.platform === 'pinterest' && <PinterestIcon className="w-4 h-4" />}
                </div>
              ))
            }
          </div>
        </div>

        {/* <div className="mt-6 text-[12px] text-[#425586] font-custom-sans items-center md:gap-16 gap-4 grid-cols-1 md:flex grid justify-center md:justify-between px-4 mx-auto">
          <span className="min-w-fit md:text-left text-center">
            Copyright © 2025. <span className="text-[#425586]">{data?.section2?.copyrightText || 'Copyright © 2025. mylifeismyStory'}</span>
          </span>
          <hr className="w-full border-[#565B58]" />
          <div className="flex gap-4 items-center justify-center md:justify-end">
            <Link href="/privacy-policy" className="hover:underline">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms-and-conditions" className="hover:underline">
              Terms & Conditions
            </Link>
          </div>
          <span className="md:text-right text-center min-w-fit">
            {data?.section3?.additionalText || 'Obituary Services'}
          </span>
        </div> */}
        <div className="mt-6 text-[12px] text-[#425586] font-custom-sans items-center md:gap-16 gap-4 grid-cols-1 md:flex grid justify-center md:justify-between px-4 md:px-0 mx-auto">
          <span className='min-w-fit md:text-left text-center'>{data?.section3?.copyrightText || 'Copyright © 2025. mylifeismyStory'}</span>
          <hr className='w-full border-[#565B58]' />

          <span className="md:text-right text-center min-w-fit">{data?.section3?.additionalText || 'Obituary Services'}</span>
          {/* <div className="flex gap-4 items-center justify-center md:justify-end">
                  <span>•</span>
                  <Link href="/terms-and-conditions" className="hover:underline">
                     Terms & Conditions
                  </Link>
               </div> */}
          {/* <span className="md:text-right text-center min-w-fit">{data?.section3?.additionalText || 'Obituary Services'}</span> */}
        </div>
        <div className="md:mt-6 mt-4 text-[12px] max-w-fit text-[#425586] font-custom-sans items-center md:gap-16 gap-4 grid-cols-1 flex justify-center md:justify-between px-4 mx-auto">
          {/* <span className='min-w-fit md:text-left text-center'>{data?.section3?.copyrightText || 'Copyright © 2025. mylifeismyStory'}</span>
               <hr className='w-full border-[#565B58]' /> */}
          <div className="flex gap-4 items-center justify-center md:justify-end">
            {/* <Link href="/privacy-policy" className="hover:underline">
                     Privacy Policy
                  </Link> */}
            <span>•</span>
            <Link href="/privacy-policy" className="hover:underline min-w-fit text-center">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms-and-conditions" className="hover:underline">
              Terms & Conditions
            </Link>
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
