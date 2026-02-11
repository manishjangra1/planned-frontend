'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/navigation';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { useRouter } from 'next/navigation';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

const Nav = ({ profileData, loading, login = true }: { profileData?: any, loading?: any, login?: boolean }) => {
  const router = useRouter();
  const userInfo = useAppSelector(getUserInfoData);

  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const handleScroll = () => setIsScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  if (!hasMounted) return null; // Avoid hydration error

  return (
    <>
      <div className={`w-full top-0 z-50 ${isScrolled ? "fixed bg-white shadow" : "absolute"} transition-all duration-200`}>
        <div className="mx-auto w-full max-w-[1630px] px-[20px] md:px-[30px]">
          <header className="flex items-center justify-between py-2">
            <div className="flex items-center rounded-full overflow-hidden cursor-pointer" onClick={() => router.push('/')}>
              <Image
                src="/img/logo.png"
                width={80}
                height={100}
                alt="My Life My Story Logo"
                className={`${isScrolled ? "md:w-[80px] md:h-[80px] w-[40px] h-[40px]" : "md:w-[90px] md:h-[90px] w-[60px] h-[60px]"} transition-all duration-200`}
              />
            </div>

            {/* Desktop Buttons */}
            <div className="hidden md:flex items-center space-x-6">
              {!userInfo ? (
                <>
                  <Link href="/login" className='cursor-pointer'>
                    <button className="w-full cursor-pointer text-left font-custom-sans text-[15px] bg-custom-primary border border-[#425586] text-white p-[8px_30px] rounded-[30px] h-[40px] min-w-[100px] flex items-center">Log in</button>
                  </Link>
                  <Link href="/signup" className='cursor-pointer'>
                    <button className={`${isScrolled ? "text-[#000] border-[#000]" : "text-[#fff] border-[#fff]"} w-full border cursor-pointer text-left my-4 font-custom-sans text-[15px] rounded-[30px] h-[40px] min-w-[100px] flex items-center p-[8px_30px]`}>Sign Up</button>
                  </Link>
                </>
              ) : (
                <div className="flex items-center space-x-3 bg-white px-5 py-2.5 md:rounded-2xl rounded-[12px] shadow-md">
                  <div className="relative">
                    <div className="w-12 h-12 bg-custom-primary rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {userInfo?.name?.charAt(0).toUpperCase() ?? 'U'}{' '}
                        {userInfo?.name?.split(' ')[1]?.charAt(0).toUpperCase() ?? ''}
                      </span>
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 line-clamp-2 max-w-[145px] leading-tight">
                      {userInfo?.name?.toUpperCase() ?? 'User'}
                    </div>
                    <div className="text-xs text-gray-500 line-clamp-1 max-w-[145px] leading-tight break-words">
                      {typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={toggleMenu} className="focus:outline-none">
                <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>

            {/* Mobile Side Drawer */}
            <div className={`fixed inset-0 z-40 pointer-events-none`}>
              {menuOpen && <div className="absolute inset-0 bg-black/60 transition-opacity duration-300 pointer-events-auto"></div>}
              <div className={`fixed top-0 left-0 h-full w-[80%] max-w-[300px] bg-white p-6 shadow-lg z-50 transform transition-transform duration-300 pointer-events-auto ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
                <button onClick={toggleMenu} className="absolute top-4 right-4 text-gray-600 hover:text-black">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <nav className="mt-10">
                  {!userInfo ? (
                    <>
                      <Link href="/login" className="block w-full">
                        <button className="w-full text-left font-custom-sans text-[16px] text-[#425586]">
                          Log in
                        </button>
                      </Link>
                      <Link href="/signup" className="block w-full my-4">
                        <button className="w-full text-left font-custom-sans text-[16px] text-[#425586]">
                          Sign Up
                        </button>
                      </Link>
                    </>
                  ) : (
                    <div className="flex items-center space-x-3 bg-white px-5 py-2.5 md:rounded-2xl rounded-[12px] shadow-md">
                      <div className="relative">
                        <div className="w-12 h-12 bg-custom-primary rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold">
                            {userInfo?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                            {userInfo?.name?.split(' ')[1]?.charAt(0)?.toUpperCase() ?? ''}
                          </span>
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800 line-clamp-2 max-w-[145px] leading-tight">
                          {userInfo?.name?.toUpperCase() ?? 'USER'}
                        </div>
                        <div className="text-xs text-gray-500 line-clamp-1 max-w-[145px] leading-tight break-words">
                          {typeof userInfo.role === 'string' ? userInfo.role : (userInfo.role as any)?.name}
                        </div>
                      </div>
                    </div>
                  )}

                </nav>
              </div>
            </div>
          </header>
        </div>
      </div>

      {/* Swiper Section */}
      {login && (
        <div className="relative w-full h-[310px] overflow-hidden mx-auto bg-gray-100">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center animate-pulse bg-gradient-to-r from-blue-100 via-blue-200 to-blue-100">
              <div className="w-full h-full max-h-[480px] bg-gray-200 animate-pulse rounded-lg" />
            </div>
          ) : (
            <Swiper
              modules={[Autoplay, Navigation]}
              spaceBetween={3}
              loop={true}
              speed={3000}
              autoplay={{
                delay: 5000,
                disableOnInteraction: false,
              }}
              navigation={false}
              className="mySwiper h-full !z-0"
            >
              {profileData?.backgroundImages?.length > 0 ? (
                profileData.backgroundImages.map((src: any, index: number) => (
                  <SwiperSlide key={index}>
                    <img
                      src={getAccessibleImageUrl(src.downloadUrl) || null}
                      alt={`Slide ${index + 1}`}
                      width={1600}
                      height={300}
                      className="w-full h-full object-cover object-center"
                    />
                  </SwiperSlide>
                ))
              ) : (
                <SwiperSlide>
                  <div className="w-full h-full flex items-center justify-center bg-[#425586ab] text-gray-500 font-semibold" />
                </SwiperSlide>
              )}
            </Swiper>
          )}
        </div>
      )}
    </>
  );
};

export default Nav;
