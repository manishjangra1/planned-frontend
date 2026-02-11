'use client';
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { useAppSelector } from '@/app/store/hooks';
import { FaFacebook, FaInstagram, FaLinkedin, FaPinterest, FaTiktok, FaTwitter, FaYoutube } from 'react-icons/fa';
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
                  <button className="px-8 py-2 font-custom-sans cursor-pointer text-[15px] leading-[100%] rounded-full h-[43px] flex justify-center items-center border border-[#425586] bg-custom-primary text-white transition-all duration-200">
                    Login
                  </button>
                </Link>
                <Link href="/signup" className="cursor-pointer">
                  <button className="px-8 py-2 font-custom-sans text-[15px] cursor-pointer leading-[100%] rounded-full h-[43px] flex justify-center items-center border-black border text-black transition-all duration-200">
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
                src="/img/logo.png"
                width={80}
                height={100}
                alt="My Life My Story Logo"
                className="md:w-[100px] md:h-[100px] w-[90px] h-[90px] transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex gap-3 items-center">
            {
              data?.section1?.socialMedia?.map((item: any, idx: number) => (
                <div key={idx} onClick={() => { window.open(item.url, '_blank') }} className="w-[50px] h-[50px] bg-white rounded-full cursor-pointer shadow-md flex items-center justify-center transform transition duration-300 hover:scale-103 hover:shadow-xl">
                  {item.platform === 'facebook' && <FaFacebook />}
                  {item.platform === 'instagram' && <FaInstagram />}
                  {item.platform === 'twitter' && <FaTwitter />}
                  {item.platform === 'linkedin' && <FaLinkedin />}
                  {item.platform === 'youtube' && <FaYoutube />}
                  {item.platform === 'tiktok' && <FaTiktok />}
                  {item.platform === 'pinterest' && <FaPinterest />}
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
