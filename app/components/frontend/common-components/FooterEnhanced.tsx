"use client";
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Mail, Phone, MapPin, Heart, Shield, Award, Clock, Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';

const PinterestIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}><path d="M12 0a12 12 0 0 0-4.37 23.17c-.1-.94-.2-2.4.04-3.44l1.4-5.96s-.36-.72-.36-1.78c0-1.67.97-2.92 2.17-2.92 1.02 0 1.52.77 1.52 1.7 0 1.03-.66 2.58-1 4.01-.28 1.2.6 2.17 1.78 2.17 2.13 0 3.77-2.25 3.77-5.5 0-2.87-2.06-4.88-5.01-4.88-3.41 0-5.42 2.56-5.42 5.2 0 1.03.4 2.13.89 2.73a.36.36 0 0 1 .08.35l-.33 1.36c-.05.22-.18.27-.4.16-1.5-.7-2.43-2.9-2.43-4.67 0-3.8 2.76-7.3 7.96-7.3 4.18 0 7.43 2.98 7.43 6.96 0 4.15-2.62 7.5-6.25 7.5-1.22 0-2.37-.63-2.76-1.38l-.75 2.86c-.27 1.05-1 2.36-1.5 3.16A12 12 0 1 0 12 0z"/></svg>
);
const TiktokIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78c.27 0 .54.04.8.1V9a6.33 6.33 0 1 0 5.44 6.28V9.87a8.16 8.16 0 0 0 3.86.97V7.39a4.85 4.85 0 0 1-1-.7z"/></svg>
);
import appServiceInstance from '@/app/services/AppServices';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';

const socialIcons = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  linkedin: Linkedin,
  youtube: Youtube,
  tiktok: TiktokIcon,
  pinterest: PinterestIcon,
};

const quickLinks = [
  { name: 'How It Works', href: '/how-it-works' },
  { name: 'Our Services', href: '#services' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'About Us', href: '/about-us' },
  { name: 'Contact', href: '/contact-us' },
  // { name: 'Blog', href: '/blog' }
];

const supportLinks = [
  // { name: 'Help Center', href: '/help' },
  // { name: 'Getting Started', href: '/getting-started' },
  // { name: 'Video Tutorials', href: '/tutorials' },
  // { name: 'Community Forum', href: '/community' },
  // { name: 'Contact Support', href: '/support' },
  { name: 'FAQs', href: '/faqs' }

];

const trustIndicators = [
  { icon: Shield, text: '100% Secure', color: 'text-green-600' },
  { icon: Award, text: 'Award Winning', color: 'text-yellow-600' },
  { icon: Clock, text: '24/7 Support', color: 'text-blue-600' },
  { icon: Heart, text: '10K+ Families', color: 'text-pink-600' }
];

export default function FooterEnhanced({ useEnhancedDesign = true }: any) {
  const userInfo = useAppSelector(getUserInfoData);
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchData = async () => {
    try {
      console.log('[FooterEnhanced] Fetching footer content...');
      const response = await appServiceInstance.getContentDataBySlug('footer');
      if (response?.status === 200 && response?.data?.data?.page?.content) {
        console.log('[FooterEnhanced] Footer content loaded successfully');
        setData(response.data.data.page.content);
      } else {
        // Use default footer data as fallback (404 is expected if footer page not created)
        console.log('[FooterEnhanced] No custom footer content found, using default data');
        setData({
          title: 'My Life, My Story',
          description: 'Preserving memories for generations to come.',
          copyright: `© ${new Date().getFullYear()} My Life, My Story. All rights reserved.`
        });
      }
    } catch (err: any) {
      // Use default footer data on error
      console.warn('[FooterEnhanced] Error loading footer, using default data:', err.message || err);
      setData({
        title: 'My Life, My Story',
        description: 'Preserving memories for generations to come.',
        copyright: `© ${new Date().getFullYear()} My Life, My Story. All rights reserved.`
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    setMounted(true);
  }, []);

  if (!mounted || loading) return null;

  const handleNavigateDashboard = () => {
    const routes = {
      legacy_creator: '/profile-settings',
      admin: '/content-manage',
      default: '/legacy-creators'
    };
    router.push(routes[userInfo?.role as keyof typeof routes] || routes.default);
  };

  if (!useEnhancedDesign) {
    // Original design
    return (
      <footer className="bg-[#4255860D] py-6 border-t border-gray-300">
        <div className="mx-auto max-w-[1200px] px-[20px] md:px-[30px] md:py-6 py-3">
          <div className="flex flex-col md:flex-row items-center justify-between">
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
                    <span className="text-[#0F1419] font-medium text-[15px]">
                      {userInfo.name}
                    </span>
                    <span className="text-[#0F1419] text-sm font-light">
                      {typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name}
                    </span>
                  </div>
                </div>
                <div
                  className="cursor-pointer text-left font-custom-sans font-[600] text-[14px] border px-[16px] rounded-[30px] h-[45px] flex items-center hover:bg-[#425586] hover:border-[#425586] hover:text-white transition duration-300 bg-[#425586] text-[#fff] border-[#fff]"
                  onClick={handleNavigateDashboard}
                >
                  Dashboard <ChevronRight />
                </div>
              </div>
            )}
            <div className="mb-4 md:mb-0">
              <div className='rounded-full overflow-hidden'>
                <Link href={"/"}>
                  <Image
                    src="/img/logo1.png"
                    width={113}
                    height={113}
                    alt="My Life My Story Logo"
                    className="md:w-[113px] md:h-[113px] w-[90px] h-[90px] transition duration-200"
                  />
                </Link>
              </div>
            </div>
            <div className="flex gap-3 items-center">
              {data?.section1?.socialMedia?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  onClick={() => { window.open(item.url, '_blank') }}
                  className="w-[50px] h-[50px] bg-white rounded-full cursor-pointer shadow-md flex items-center justify-center transform transition duration-300 hover:scale-105 hover:shadow-xl"
                >
                  {item.platform === 'facebook' && <Facebook className="w-4 h-4" />}
                  {item.platform === 'instagram' && <Instagram className="w-4 h-4" />}
                  {item.platform === 'twitter' && <Twitter className="w-4 h-4" />}
                  {item.platform === 'linkedin' && <Linkedin className="w-4 h-4" />}
                  {item.platform === 'youtube' && <Youtube className="w-4 h-4" />}
                  {item.platform === 'tiktok' && <TiktokIcon className="w-4 h-4" />}
                  {item.platform === 'pinterest' && <PinterestIcon className="w-4 h-4" />}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 text-[12px] text-[#425586] font-custom-sans items-center md:gap-16 gap-4 grid-cols-1 md:flex grid justify-center md:justify-between px-4 md:px-0 mx-auto">
            <span className='min-w-fit md:text-left text-center'>{data?.section3?.copyrightText || 'Copyright © 2025. mylifeismyStory'}</span>
            <hr className='w-full border-[#565B58]' />
            <span className="md:text-right text-center min-w-fit">{data?.section3?.additionalText || 'Obituary Services'}</span>
          </div>
          <div className="md:mt-6 mt-4 text-[12px] max-w-fit text-[#425586] font-custom-sans items-center md:gap-16 gap-4 grid-cols-1 flex justify-center md:justify-between px-4 mx-auto">
            <div className="flex gap-4 items-center justify-center md:justify-end">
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
  }

  return (
    <footer className="bg-gradient-to-b from-gray-50 to-white border-t border-gray-200">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-block mb-4">
            <Image src="/img/logo1.png" width={80} height={80} alt="My Life My Story Logo" className="hover:opacity-90 transition-opacity" />
          </Link>
          <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-[#425586] to-blue-600 bg-clip-text text-transparent">
            Preserving Memories, Creating Legacies
          </h3>
          <p className="text-gray-600 max-w-xl mx-auto text-sm leading-relaxed">
            Help families preserve their most precious memories and stories for future generations. Your legacy matters, and we're here to help you tell it.
          </p>
        </div>

        {/* Compact Links Grid */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-8 mb-10">
          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-[#425586] transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
            <ul className="space-y-2">
              {supportLinks.map((link, index) => (
                <li key={index}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-[#425586] transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Get in Touch</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600 min-w-0">
                <Mail size={16} className="text-[#425586] flex-shrink-0" />
                <span className="break-all">hello@mylifemystory.com</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={16} className="text-green-600 flex-shrink-0" />
                1-800-LEGACY
              </div>
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                <span>Available Nationwide<br />United States</span>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Why Choose Us</h4>
            <div className="space-y-2">
              {trustIndicators.map((indicator, index) => {
                const Icon = indicator.icon;
                return (
                  <div key={index} className="flex items-center gap-2">
                    <Icon size={16} className={indicator.color} />
                    <span className="text-sm text-gray-600">{indicator.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* User Action Section */}
        {userInfo ? (
          <div className="border-t border-gray-200 pt-6 mb-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Image
                  src={userInfo?.profileImage || '/img/default-avatar.jpg'}
                  alt="User Avatar"
                  width={40}
                  height={40}
                  className="rounded-full object-cover border-2 border-[#425586]"
                />
                <div>
                  <div className="font-medium text-gray-900 text-sm">{userInfo.name}</div>
                  <div className="text-xs text-gray-600 capitalize">
                    {(typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name || '').replace('_', ' ')}
                  </div>
                </div>
              </div>
              <button
                onClick={handleNavigateDashboard}
                className="group flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-[#425586] to-blue-600 text-white rounded-full text-sm font-medium hover:shadow-lg transform hover:scale-105 transition"
              >
                Dashboard <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-gray-200 pt-6 mb-6">
            <div className="text-center">
              <p className="text-gray-600 mb-4 text-sm">Ready to Start Your Legacy?</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/signup" className="px-6 py-2 bg-gradient-to-r from-[#425586] to-blue-600 text-white rounded-full text-sm font-medium hover:shadow-lg transform hover:scale-105 transition">
                  Get Started Free
                </Link>
                <Link href="/login" className="px-6 py-2 border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:border-[#425586] hover:bg-gray-50 transition">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Section */}
        <div className="border-t border-gray-200 pt-6">
          {/* Social Media */}
          <div className="flex justify-center gap-3 mb-6">
            {data?.section1?.socialMedia?.map((item: any, idx: number) => {
              const IconComponent = socialIcons[item.platform as keyof typeof socialIcons];
              if (!IconComponent) return null;
              return (
                <button
                  key={idx}
                  onClick={() => window.open(item.url, '_blank')}
                  className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:text-white hover:bg-[#425586] hover:border-[#425586] transition"
                >
                  <IconComponent size={16} />
                </button>
              );
            })}
          </div>

          {/* Copyright */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Heart size={14} className="text-red-500" />
              <span>{data?.section3?.copyrightText || 'Copyright © 2025. mylifemyStory'}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/privacy-policy" className="hover:text-[#425586] transition-colors">Privacy Policy</Link>
              <span>•</span>
              <Link href="/terms-and-conditions" className="hover:text-[#425586] transition-colors">Terms & Conditions</Link>
              <span>•</span>
              <Link href="/cookies" className="hover:text-[#425586] transition-colors">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}