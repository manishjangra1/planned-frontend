'use client';

import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { ChevronRight } from 'lucide-react';
import { getImageSrc, handleImageError } from '@/app/utils/imageHelpers';

type NavProps = {
  className?: string;
  menuColorClass?: string;
};

const Nav = ({ className = '', menuColorClass = '' }: NavProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const userInfo = useAppSelector(getUserInfoData);

  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll);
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
    { label: 'FAQs', href: '/faqs' },
    { label: 'Contact', href: '/contact-us' },
  ];

  const toggleMenu = () => setMenuOpen(!menuOpen);
  // const toggleDropdown = (label: string) => {
  //   setOpenDropdown((prev) => (prev === label ? null : label));
  // };

  const handleNavigateDashboard = () => {
    const roleValue = userInfo?.role;
    const role = typeof roleValue === 'string' ? roleValue : roleValue?.name;
    if (role === 'legacy_creator') {
      router.push('/dashboard');
    } else if (role === 'admin' || role === 'sub_admin') {
      router.push('/content-manage');
    } else {
      router.push('/legacy-creators');
    }
  };

  const scrollClass = isScrolled ? 'fixed bg-white shadow' : 'absolute';

  return (
    <div ref={navRef}>
      <div className={`w-full top-0 z-50 transition duration-200 ${scrollClass} ${className}`}>
        <div className="mx-auto w-full max-w-[1200px] px-[20px] md:px-[30px]">
          <header className="flex items-center justify-between py-2">
            <div className="flex items-center rounded-full overflow-hidden">
              <Link href="/">
                <Image
                  src="/img/logo1.png"
                  width={80}
                  height={100}
                  alt="My Life My Story Logo"
                  priority
                  className="transition duration-200 md:w-[120px] md:h-[120px] w-[70px] h-[70px]"
                />
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden xl:flex">
              <ul className="flex justify-center gap-10 py-2">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.label} className="relative font-custom-sans font-[500] text-[15px]">
                      <Link
                        href={item.href}
                        className={`group relative flex items-center ${isScrolled ? 'text-[#0F1419]' : 'text-white'} ${menuColorClass}`}
                      >
                        {item.label}
                        <span
                          className={`absolute left-0 -bottom-1 w-full h-[2px] bg-[#425586] transform ${isActive ? 'scale-x-100' : 'scale-x-0'
                            } group-hover:scale-x-100 transition duration-300 ease-out origin-left`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right Side */}
            <div className="hidden xl:flex items-center space-x-6">
              {!mounted ? null : userInfo ? (
                <div className="flex gap-4">
                  <div className="flex items-center space-x-3 rounded-2xl">
                    <Image
                      src={getImageSrc(userInfo?.profileImage, '/img/default-avatar.jpg')}
                      onError={(e) => handleImageError(e, '/img/default-avatar.jpg')}
                      alt="User Avatar"
                      width={45}
                      height={45}
                      className="rounded-full object-cover"
                    />
                    <div className="flex flex-col">
                      <span className={`${isScrolled ? 'text-[#0F1419]' : 'text-white'} font-medium text-[15px] ${menuColorClass}`}>
                        {userInfo.name}
                      </span>
                      <span className={`${isScrolled ? 'text-[#0F1419]' : 'text-white'} text-sm font-light ${menuColorClass}`}>
                        {typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`cursor-pointer text-left font-custom-sans font-[600] text-[14px] border px-[16px] rounded-[30px] h-[45px] flex items-center hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] hover:bg-[#425586] hover:border-[#425586] hover:text-white transition-shadow duration-300 ease-in-out ${isScrolled ? 'bg-[#425586] text-white border-[#425586]' : 'bg-[#fff] text-[#425586] border-[#fff]'
                      }`}
                    onClick={handleNavigateDashboard}
                  >
                    Dashboard <ChevronRight />
                  </div>
                </div>
              ) : (
                <>
                  <Link href="/login" className="cursor-pointer">
                    <button
                      className={`w-full font-custom-sans font-[600] text-[15px] h-[45px] flex items-center ${isScrolled ? 'text-[#0F1419]' : 'text-white'
                        } ${menuColorClass}`}
                    >
                      Login
                    </button>
                  </Link>
                  <Link href="/signup" className="cursor-pointer">
                    <button
                      className={`w-full font-custom-sans font-[600] text-[15px] border px-[30px] rounded-[30px] h-[45px] min-w-[100px] flex items-center hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] hover:bg-[#425586] hover:border-[#425586] hover:text-white transition-shadow duration-300 ease-in-out ${isScrolled ? 'bg-[#425586] text-white border-[#425586]' : 'bg-[#fff] text-[#425586] border-[#fff]'
                        }`}
                    >
                      Sign Up
                    </button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="xl:hidden">
              <button onClick={toggleMenu} className="focus:outline-none">
                <svg
                  className={`w-8 h-8 ${isScrolled ? 'text-black' : 'text-white'} ${menuColorClass}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>

            {/* Mobile Drawer */}
            <div className="fixed inset-0 z-40 pointer-events-none">
              {menuOpen && <div className="absolute inset-0 bg-black/60 transition-opacity duration-300 pointer-events-auto" />}
              <div
                className={`fixed top-0 left-0 h-full w-[80%] max-w-[300px] bg-white p-6 shadow-lg z-50 transform transition-transform duration-300 pointer-events-auto ${menuOpen ? 'translate-x-0' : '-translate-x-full'
                  }`}
              >
                <div className="pt-10">
                  <div className="max-h-[calc(100vh-100px)] overflow-x-hidden overflow-y-auto">
                    <ul className="flex flex-col justify-center gap-8 pt-2">
                      {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <li key={item.label} className="relative w-fit font-custom-sans font-medium text-[18px]">
                            <Link
                              href={item.href}
                              className={`flex items-center ${isActive ? 'font-[700] text-[#425586]' : 'text-[#0F1419] font-medium'
                                }`}
                            >
                              {item.label}
                              <span
                                className={`absolute left-0 -bottom-1 w-full h-[2px] bg-[#425586] transform ${isActive ? 'scale-x-100' : 'scale-x-0'
                                  } group-hover:scale-x-100 transition duration-300 ease-out origin-left`}
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>

                    {/* <nav className="mt-7">
                      {userInfo?.firstname ? (
                        <div className="flex items-center space-x-3 mt-4">
                          <Image
                            src={userInfo?.profileImage || '/img/default-avatar.png'}
                            alt="User Avatar"
                            width={40}
                            height={40}
                            className="rounded-full object-cover"
                          />
                          <span className="text-[#0F1419] text-[16px] font-semibold">{userInfo.firstname}</span>
                        </div>
                      ) : (
                        <>
                          <Link href="/login">
                            <button className="block w-full font-medium text-left font-custom-sans text-[18px] text-[#0F1419]">
                              Log in
                            </button>
                          </Link>
                          <Link href="/signup">
                            <button className="block w-full font-medium text-left mt-8 font-custom-sans text-[18px] text-[#0F1419]">
                              Sign Up
                            </button>
                          </Link>
                        </>
                      )}
                    </nav> */}

                    {/* Right Side */}
                    <div className="items-center space-x-6 mt-7">
                      {!mounted ? null : userInfo ? (
                        <div className="flex flex-col gap-6">
                          <div className="flex items-center space-x-3 rounded-2xl">
                            <Image
                              src={getImageSrc(userInfo?.profileImage, '/img/default-avatar.jpg')}
                              onError={(e) => handleImageError(e, '/img/default-avatar.jpg')}
                              alt="User Avatar"
                              width={55}
                              height={55}
                              className="rounded-full object-cover"
                            />
                            <div className="flex flex-col">
                              <span className={`${isScrolled ? 'text-[#0F1419]' : 'text-white'} font-medium text-[18px] ${menuColorClass}`}>
                                {userInfo.name}
                              </span>
                              <span className={`${isScrolled ? 'text-[#0F1419]' : 'text-white'} text-[16px] font-light ${menuColorClass}`}>
                                {typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name}
                              </span>
                            </div>
                          </div>
                          <div
                            className={`cursor-pointer w-fit text-left font-custom-sans font-[600] text-[18px] border px-[25px] rounded-[30px] h-[45px] flex items-center hover:bg-[#425586] hover:border-[#425586] hover:text-white transition-shadow duration-300 ease-in-out `}
                            onClick={handleNavigateDashboard}
                          >
                            Dashboard <ChevronRight />
                          </div>
                        </div>
                      ) : (
                        <>
                          <Link href="/login" className="cursor-pointer">
                            <button
                              className={`block w-full font-medium text-left font-custom-sans text-[18px] text-[#0F1419] ${menuColorClass}`}
                            >
                              Login
                            </button>
                          </Link>
                          <Link href="/signup" className="cursor-pointer">
                            <button
                              className={`block w-full font-medium text-left font-custom-sans text-[18px] text-[#0F1419] `}
                            >
                              Sign Up
                            </button>
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button onClick={toggleMenu} className="absolute top-4 right-4 hover:text-black">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </header>
        </div>
      </div>
    </div>
  );
};

export default Nav;
