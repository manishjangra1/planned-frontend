"use client";
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaFacebook, FaInstagram, FaLinkedin, FaPinterest, FaTiktok, FaTwitter, FaYoutube } from 'react-icons/fa';
import { ChevronRight, Mail, Phone, MapPin, Heart, Shield, Award, Clock } from 'lucide-react';
import appServiceInstance from '@/app/services/AppServices';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';

const socialIcons = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  twitter: FaTwitter,
  linkedin: FaLinkedin,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  pinterest: FaPinterest,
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
      const response = await appServiceInstance.getContentDataBySlug('footer');
      if (response?.status === 200 && response?.data?.data?.page?.content) {
        setData(response.data.data.page.content);
      } else {
        // Use default footer data as fallback
        setData({
          title: 'My Life, My Story',
          description: 'Preserving memories for generations to come.',
          copyright: `© ${new Date().getFullYear()} My Life, My Story. All rights reserved.`
        });
      }
    } catch (err: any) {
      // Use default footer data on error
      setData({
        title: 'My Life, My Story',
        description: 'Preserving memories for generations to come.',
        copyright: `© ${new Date().getFullYear()} My Life, My Story. All rights reserved.`
      });
      // Only log error in development
      if (process.env.NODE_ENV === 'development') {
        console.warn('Footer data fetch failed, using defaults:', err.message || "Something went wrong");
      }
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
                  <button className="px-8 py-2 font-custom-sans cursor-pointer text-[15px] leading-[100%] rounded-full h-[43px] flex justify-center items-center border border-[#425586] bg-[#425586] text-white transition-all duration-200">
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
                    <span className="text-[#0F1419] font-medium text-[15px]">
                      {userInfo.name}
                    </span>
                    <span className="text-[#0F1419] text-sm font-light">
                      {typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name}
                    </span>
                  </div>
                </div>
                <div
                  className="cursor-pointer text-left font-custom-sans font-[600] text-[14px] border px-[16px] rounded-[30px] h-[45px] flex items-center hover:bg-[#425586] hover:border-[#425586] hover:text-white transition-all duration-300 bg-[#425586] text-[#fff] border-[#fff]"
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
                    src="/img/logo.png"
                    width={113}
                    height={113}
                    alt="My Life My Story Logo"
                    className="md:w-[113px] md:h-[113px] w-[90px] h-[90px] transition-all duration-200"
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
                  {item.platform === 'facebook' && <FaFacebook />}
                  {item.platform === 'instagram' && <FaInstagram />}
                  {item.platform === 'twitter' && <FaTwitter />}
                  {item.platform === 'linkedin' && <FaLinkedin />}
                  {item.platform === 'youtube' && <FaYoutube />}
                  {item.platform === 'tiktok' && <FaTiktok />}
                  {item.platform === 'pinterest' && <FaPinterest />}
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
            <Image src="/img/logo.png" width={80} height={80} alt="My Life My Story Logo" className="hover:opacity-90 transition-opacity" />
          </Link>
          <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-[#425586] to-blue-600 bg-clip-text text-transparent">
            Preserving Memories, Creating Legacies
          </h3>
          <p className="text-gray-600 max-w-xl mx-auto text-sm leading-relaxed">
            Help families preserve their most precious memories and stories for future generations. Your legacy matters, and we're here to help you tell it.
          </p>
        </div>

        {/* Compact Links Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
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
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={16} className="text-[#425586] flex-shrink-0" />
                hello@mylifemystory.com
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
                className="group flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-[#425586] to-blue-600 text-white rounded-full text-sm font-medium hover:shadow-lg transform hover:scale-105 transition-all"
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
                <Link href="/signup" className="px-6 py-2 bg-gradient-to-r from-[#425586] to-blue-600 text-white rounded-full text-sm font-medium hover:shadow-lg transform hover:scale-105 transition-all">
                  Get Started Free
                </Link>
                <Link href="/login" className="px-6 py-2 border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:border-[#425586] hover:bg-gray-50 transition-all">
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
                  className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:text-white hover:bg-[#425586] hover:border-[#425586] transition-all"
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