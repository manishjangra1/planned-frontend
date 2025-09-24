'use client';

import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { ChevronRight, User, LogIn } from 'lucide-react';
import { getImageSrc, handleImageError } from '@/app/utils/imageHelpers';

type NavProps = {
  className?: string;
  menuColorClass?: string;
};

const NavEnhanced = ({ className = '', menuColorClass = '' }: NavProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const userInfo = useAppSelector(getUserInfoData);

  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);
      setIsScrolled(currentScrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about-us' },
    { label: 'How it works', href: '/how-it-works' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'FAQs', href: '/faqs' },
    { label: 'Contact', href: '/contact-us' },
  ];

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const handleNavigateDashboard = () => {
    const role = userInfo?.role;
    if (role === 'legacy_creator') {
      router.push('/dashboard');
    } else if (role === 'admin') {
      router.push('/content-manage');
    } else {
      router.push('/legacy-creators');
    }
  };

  // Clean white background with subtle elevation
  const navStyle = isScrolled 
    ? {
        backdropFilter: 'blur(20px)',
        background: 'rgba(255, 255, 255, 0.98)',
        borderBottom: '1px solid rgba(229, 231, 235, 0.25)',
        boxShadow: `0 4px 30px rgba(0, 0, 0, ${Math.min(scrollY / 500, 0.08)})`
      }
    : {
        background: 'rgba(255, 255, 255, 1)',
        borderBottom: '1px solid rgba(229, 231, 235, 0.12)',
        boxShadow: '0 1px 15px rgba(66, 85, 134, 0.04)'
      };

  return (
    <>
      {/* Fixed Navigation - Absolutely positioned, no document flow */}
      <div 
        ref={navRef} 
        className={`fixed w-full top-0 z-50 transition-all duration-500 ease-in-out ${className}`}
        style={navStyle}
      >
        <div className="mx-auto w-full max-w-[1400px] px-[20px] md:px-[40px]">
          <header className={`flex items-center justify-between transition-all duration-500 ease-out ${
            isScrolled ? 'py-1 md:py-1.5' : 'py-2 md:py-3'
          }`}>
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="group">
                <div className="relative">
                  <Image
                    src="/img/logo.png"
                    width={isScrolled ? 50 : 70}
                    height={isScrolled ? 50 : 70}
                    alt="My Life My Story Logo"
                    priority
                    placeholder="blur"
                    blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                    className={`transition-all duration-300 ease-out filter drop-shadow-sm group-hover:drop-shadow-md group-hover:scale-110 ${
                      isScrolled ? 'md:w-[50px] md:h-[50px] w-[40px] h-[40px]' : 'md:w-[70px] md:h-[70px] w-[55px] h-[55px]'
                    }`}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r from-[#4A90E2]/30 to-[#7B68EE]/30 rounded-full blur-2xl transition-all duration-300 ${
                    isScrolled ? 'opacity-0 scale-0' : 'opacity-0 group-hover:opacity-100 scale-100'
                  }`} />
                  <div className="absolute -inset-1 bg-gradient-to-r from-pink-500/20 to-blue-500/20 rounded-full blur-lg opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className={`hidden xl:flex items-center transition-all duration-500 ease-in-out ${
              isScrolled ? 'gap-4' : 'gap-8'
            }`}>
              <nav>
                <ul className={`flex justify-center items-center transition-all duration-500 ease-in-out ${
                  isScrolled ? 'gap-2' : 'gap-6'
                }`}>
                  {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          className={`group relative px-3 py-2 font-custom-sans font-medium transition-all duration-400 ease-out rounded-xl overflow-hidden ${
                            isScrolled 
                              ? 'text-[12px]' + (isActive 
                                ? ' text-[#425586] font-bold bg-gradient-to-br from-blue-50/90 via-purple-50/50 to-pink-50/30' 
                                : ' text-gray-700 hover:text-[#425586] hover:bg-gradient-to-br hover:from-gray-50/80 hover:to-blue-50/40')
                              : 'text-[13px]' + (isActive 
                                ? ' text-[#425586] font-bold bg-gradient-to-br from-blue-50 via-purple-50/60 to-pink-50/40' 
                                : ' text-gray-700 hover:text-[#425586] hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50/50')
                          } ${menuColorClass}`}
                        >
                          <span className="relative z-10">{item.label}</span>
                          {isActive && (
                            <>
                              <span className="absolute inset-0 bg-gradient-to-r from-[#425586]/5 to-[#4A90E2]/5 rounded-xl" />
                              <span className="absolute -inset-1 bg-gradient-to-r from-[#425586]/10 to-[#4A90E2]/10 rounded-xl blur-sm opacity-60" />
                            </>
                          )}
                          <span className={`absolute bottom-0 left-3 right-3 h-[2px] bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] rounded-full transition-all duration-500 ${
                            isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0 group-hover:opacity-70 group-hover:scale-x-100'
                          }`} />
                          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%]" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Auth Section */}
              <div className={`flex items-center transition-all duration-500 ease-in-out ${
                isScrolled ? 'gap-2' : 'gap-4'
              }`}>
                {!mounted ? null : userInfo ? (
                  <div className={`flex items-center transition-all duration-500 ease-in-out ${
                    isScrolled ? 'gap-2' : 'gap-4'
                  }`}>
                    <div className={`flex items-center rounded-full transition-all duration-500 ease-in-out transform border ${
                      isScrolled 
                        ? 'gap-2 px-2 py-1 bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200 scale-90' 
                        : 'gap-2.5 px-3 py-1.5 bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200 scale-100'
                    }`}>
                      <Image
                        src={getImageSrc(userInfo?.profileImage, '/img/default-avatar.jpg')}
                        onError={(e) => handleImageError(e, '/img/default-avatar.jpg')}
                        alt="User Avatar"
                        width={isScrolled ? 24 : 32}
                        height={isScrolled ? 24 : 32}
                        className="rounded-full object-cover transition-all duration-500 ease-in-out ring-2 ring-[#425586]/20 shadow-sm"
                      />
                      {!isScrolled && (
                        <div className="flex flex-col">
                          <span className="font-semibold transition-all duration-500 ease-in-out leading-tight text-[13px] text-gray-800">
                            {userInfo.name}
                          </span>
                          <span className="transition-all duration-500 ease-in-out text-[10px] text-gray-500">
                            {typeof userInfo.role === 'string' ? userInfo.role.replace('_', ' ') : userInfo.role || 'User'}
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleNavigateDashboard}
                      className={`group relative overflow-hidden rounded-full font-semibold text-white flex items-center gap-1.5 bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] hover:from-[#7B68EE] hover:via-[#4A90E2] hover:to-[#425586] hover:shadow-xl transform hover:scale-105 transition-all duration-400 ease-out ${
                        isScrolled 
                          ? 'px-3 py-1 text-[11px] shadow-md' 
                          : 'px-4 py-1.5 text-[12px] shadow-lg'
                      }`}
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                      <span className="relative z-10">Dashboard</span>
                      <ChevronRight size={isScrolled ? 10 : 12} className="relative z-10 transition-all duration-300 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                ) : (
                  <div className={`flex items-center transition-all duration-500 ease-in-out ${
                    isScrolled ? 'gap-2' : 'gap-3'
                  }`}>
                    <button 
                      onClick={() => {
                        console.log('Login button clicked');
                        router.push('/login');
                      }}
                      className={`rounded-full font-semibold inline-flex items-center gap-1.5 border-2 transition-all duration-300 hover:scale-105 shadow-sm hover:shadow-md cursor-pointer ${
                        isScrolled 
                          ? 'px-3 py-1 text-[11px] border-gray-200 text-gray-700 hover:border-[#425586]/50 hover:text-[#425586]' 
                          : 'px-4 py-1.5 text-[12px] border-gray-200 text-gray-700 hover:border-[#425586]/50 hover:text-[#425586]'
                      }`}
                    >
                      <LogIn size={isScrolled ? 12 : 14} className="transition-all duration-300" />
                      <span>Login</span>
                    </button>
                    <button 
                      onClick={() => {
                        console.log('Signup button clicked');
                        router.push('/signup');
                      }}
                      className={`rounded-full font-bold text-white inline-flex items-center gap-1.5 bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] hover:from-[#7B68EE] hover:via-[#4A90E2] hover:to-[#425586] shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer ${
                        isScrolled 
                          ? 'px-3 py-1 text-[11px]' 
                          : 'px-4 py-1.5 text-[12px]'
                      }`}
                    >
                      <User size={isScrolled ? 12 : 14} className="transition-all duration-300" />
                      <span>Sign Up</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="xl:hidden">
              <button 
                onClick={toggleMenu} 
                className="p-2 rounded-lg transition-all duration-300 hover:bg-gray-100"
              >
                <svg
                  className={`transition-all duration-300 ${
                    isScrolled 
                      ? 'w-6 h-6 text-[#425586]' 
                      : 'w-7 h-7 text-[#425586]'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  {menuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </header>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`fixed inset-0 z-[60] ${menuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
        {menuOpen && (
          <div 
            className="absolute inset-0 bg-black/60 transition-opacity duration-300"
            onClick={toggleMenu}
          />
        )}
        <div
          className={`fixed top-0 right-0 h-full w-[85%] max-w-[320px] bg-white shadow-2xl transform transition-transform duration-300 ${
            menuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="p-6">
            <div className="flex justify-between items-center mb-8">
              <Image
                src="/img/logo.png"
                width={80}
                height={80}
                alt="Logo"
                priority
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                className="rounded-full"
              />
              <button 
                onClick={toggleMenu}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav className="mb-8">
              <ul className="space-y-4">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={toggleMenu}
                        className={`block py-3 px-4 rounded-lg font-medium text-[16px] transition-all ${
                          isActive 
                            ? 'bg-[#425586] text-white' 
                            : 'text-[#0F1419] hover:bg-gray-50'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Mobile Auth Section */}
            <div className="pt-6 border-t border-gray-200">
              {!mounted ? null : userInfo ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Image
                      src={getImageSrc(userInfo?.profileImage, '/img/default-avatar.jpg')}
                      onError={(e) => handleImageError(e, '/img/default-avatar.jpg')}
                      alt="User"
                      width={45}
                      height={45}
                      className="rounded-full"
                    />
                    <div>
                      <p className="font-semibold text-[15px]">{userInfo.name}</p>
                      <p className="text-[13px] text-gray-600">{typeof userInfo.role === 'string' ? userInfo.role.replace('_', ' ') : userInfo.role || 'User'}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      handleNavigateDashboard();
                      toggleMenu();
                    }}
                    className="w-full py-3 rounded-lg bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold flex items-center justify-center gap-2"
                  >
                    Go to Dashboard <ChevronRight size={18} />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      router.push('/login');
                      toggleMenu();
                    }}
                    className="w-full py-3 rounded-lg border-2 border-[#425586] text-[#425586] font-semibold hover:bg-[#425586] hover:text-white transition-all text-center cursor-pointer"
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => {
                      router.push('/signup');
                      toggleMenu();
                    }}
                    className="w-full py-3 rounded-lg bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold text-center cursor-pointer"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NavEnhanced;