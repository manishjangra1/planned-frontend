'use client';

import React, { useRef, useState } from 'react';
import PrimaryButton from '../ButtonHoverEffect';

const HeroSection = ({ data }: any) => {
   const videoRef = useRef<HTMLVideoElement>(null);
   const [isPlaying, setIsPlaying] = useState(false);

   const togglePlay = () => {
      const video = videoRef.current;
      if (!video) return;

      if (video.paused) {
         video.play();
         setIsPlaying(true);
      } else {
         video.pause();
         setIsPlaying(false);
      }
   };

   return (
      <div className="relative w-full md:h-[calc(100vh-30px)] h-[calc(100vh-130px)] overflow-hidden mx-auto bg-gray-100">
         <video
            ref={videoRef}
            src={data?.bgImg ? data?.bgImg : '/img/banner-vid.mp4'}
            // autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
         />

         <div className="bg-gradient-to-b from-[#061333B2] to-[#08102680] absolute inset-0 z-0" />


         <div className="absolute top-1/2 w-full max-w-[625px] px-[20px] md:px-[30px] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 font-custom-sans text-center text-white">
            <h4 className="font-bold text-[18px] mb-3">{data?.subHeading}</h4>
            <h1 className="font-[700] font-custom-playfair text-[40px] md:text-[87px] md:leading-[89px] md:mb-10 mb-6">
               {data?.Heading}
            </h1>
            <p className="font-semibold md:text-[18px] text-[16px] mb-5">{data?.description}</p>
            <PrimaryButton text="Start Your Journey" url="/signup" />
         </div>

         <button
            onClick={togglePlay}
            className="absolute bottom-10 right-10 z-10 bg-[#919396]/80 text-white w-[60px] h-[60px] flex justify-center items-center rounded-full transition"
            aria-label="Toggle Video"
         >
            {isPlaying ? (
               <svg xmlns="http://www.w3.org/2000/svg" className="w-[35px] h-[35px]" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
               </svg>
            ) : (
               <svg xmlns="http://www.w3.org/2000/svg" className="w-[35px] h-[35px]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M5 3v18l15-9L5 3z" />
               </svg>
            )}
         </button>

      </div>
   );
};

export default HeroSection;
