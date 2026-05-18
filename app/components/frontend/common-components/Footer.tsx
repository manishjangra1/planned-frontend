'use client';
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react'

const PinterestIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}><path d="M12 0a12 12 0 0 0-4.37 23.17c-.1-.94-.2-2.4.04-3.44l1.4-5.96s-.36-.72-.36-1.78c0-1.67.97-2.92 2.17-2.92 1.02 0 1.52.77 1.52 1.7 0 1.03-.66 2.58-1 4.01-.28 1.2.6 2.17 1.78 2.17 2.13 0 3.77-2.25 3.77-5.5 0-2.87-2.06-4.88-5.01-4.88-3.41 0-5.42 2.56-5.42 5.2 0 1.03.4 2.13.89 2.73a.36.36 0 0 1 .08.35l-.33 1.36c-.05.22-.18.27-.4.16-1.5-.7-2.43-2.9-2.43-4.67 0-3.8 2.76-7.3 7.96-7.3 4.18 0 7.43 2.98 7.43 6.96 0 4.15-2.62 7.5-6.25 7.5-1.22 0-2.37-.63-2.76-1.38l-.75 2.86c-.27 1.05-1 2.36-1.5 3.16A12 12 0 1 0 12 0z"/></svg>
);
const TiktokIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78c.27 0 .54.04.8.1V9a6.33 6.33 0 1 0 5.44 6.28V9.87a8.16 8.16 0 0 0 3.86.97V7.39a4.85 4.85 0 0 1-1-.7z"/></svg>
);
import appServiceInstance from '@/app/services/AppServices';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { ChevronRight } from 'lucide-react';

const socialIcons = {
   facebook: Facebook,
   instagram: Instagram,
   twitter: Twitter,
   linkedin: Linkedin,
   youtube: Youtube,
   tiktok: TiktokIcon,
   pinterest: PinterestIcon,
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
                     className="w-9 h-9 bg-white rounded-full shadow-sm hover:shadow-md flex items-center justify-center text-gray-600 hover:text-[#425586] transition duration-300"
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
                     src="/img/logo1.png"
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
