'use client';
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import { FaFacebook, FaInstagram, FaLinkedin, FaPinterest, FaTiktok, FaTwitter, FaYoutube } from 'react-icons/fa'
import appServiceInstance from '@/app/services/AppServices';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { ChevronRight } from 'lucide-react';

const socialIcons = {
   facebook: FaFacebook,
   instagram: FaInstagram,
   twitter: FaTwitter,
   linkedin: FaLinkedin,
   youtube: FaYoutube,
   tiktok: FaTiktok,
   pinterest: FaPinterest,
};

const Footer = () => {
   const userInfo = useAppSelector(getUserInfoData);
   const [mounted, setMounted] = useState(false);
   const [data, setData] = useState<any>({});
   const [loading, setLoading] = useState(true);
   const router = useRouter();

   const fetchData = async () => {
      try {
         const response = await appServiceInstance.getContentDataBySlug('footer');
         if (response.status === 200) {
            setData(response.data.data.page.content);
         }
      } catch (err: any) {
         console.error(err.message || "Something went wrong");
      } finally {
         setLoading(false);
      }
   }

   useEffect(() => {
      fetchData();
      setMounted(true);
   }, [])

   if (!mounted || loading) return null;

   const handleNavigateDashboard = () => {
      const routes = {
         legacy_creator: '/profile-settings',
         admin: '/content-manage',
         default: '/legacy-creators'
      };
      router.push(routes[userInfo?.role as keyof typeof routes] || routes.default);
   };

   const UserSection = () => {
      if (!userInfo) {
         return (
            <div className='flex gap-3'>
               <Link href="/login">
                  <button className="px-6 py-2 text-sm rounded-full bg-[#425586] text-white hover:bg-[#3a4a75] transition-colors">
                     Login
                  </button>
               </Link>
               <Link href="/signup">
                  <button className="px-6 py-2 text-sm rounded-full border border-gray-800 text-gray-800 hover:bg-gray-50 transition-colors">
                     Sign Up
                  </button>
               </Link>
            </div>
         );
      }

      return (
         <div className="flex items-center gap-3">
            <div className="flex items-center gap-3">
               <Image
                  src={userInfo?.profileImage || '/img/default-avatar.jpg'}
                  alt="User Avatar"
                  width={36}
                  height={36}
                  className="rounded-full object-cover"
               />
               <div>
                  <div className="text-sm font-medium text-gray-900">{userInfo.name}</div>
                  <div className="text-xs text-gray-600 capitalize">
                     {(typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name || 'User').replace('_', ' ')}
                  </div>
               </div>
            </div>
            <button
               onClick={handleNavigateDashboard}
               className="flex items-center gap-1 px-4 py-2 text-sm bg-[#425586] text-white rounded-full hover:bg-[#3a4a75] transition-colors"
            >
               Dashboard <ChevronRight size={16} />
            </button>
         </div>
      );
   };

   const SocialLinks = () => {
      if (!data?.section1?.socialMedia?.length) return null;

      return (
         <div className="flex gap-2">
            {data.section1.socialMedia.map((item: any, idx: number) => {
               const IconComponent = socialIcons[item.platform as keyof typeof socialIcons];
               if (!IconComponent) return null;

               return (
                  <button
                     key={idx}
                     onClick={() => window.open(item.url, '_blank')}
                     className="w-9 h-9 bg-white rounded-full shadow-sm hover:shadow-md flex items-center justify-center text-gray-600 hover:text-[#425586] transition-all duration-300"
                  >
                     <IconComponent size={16} />
                  </button>
               );
            })}
         </div>
      );
   };

   return (
      <footer className="bg-gray-50 border-t border-gray-200">
         <div className="max-w-6xl mx-auto px-5 py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
               <UserSection />

               <Link href="/" className="flex-shrink-0">
                  <Image
                     src="/img/logo.png"
                     width={80}
                     height={80}
                     alt="My Life My Story Logo"
                     className="w-20 h-20 hover:opacity-90 transition-opacity"
                  />
               </Link>

               <SocialLinks />
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600">
               <span className="text-center md:text-left">
                  {data?.section3?.copyrightText || 'Copyright © 2025. mylifeismyStory'}
               </span>

               <div className="flex items-center gap-4">
                  <Link href="/privacy-policy" className="hover:text-[#425586] transition-colors">
                     Privacy Policy
                  </Link>
                  <span className="text-gray-400">•</span>
                  <Link href="/terms-and-conditions" className="hover:text-[#425586] transition-colors">
                     Terms & Conditions
                  </Link>
               </div>

               <span className="text-center md:text-right">
                  {data?.section3?.additionalText || 'Obituary Services'}
               </span>
            </div>
         </div>
      </footer>
   )
}

export default Footer
