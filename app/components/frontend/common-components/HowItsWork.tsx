"use client";

import React from "react";
import Image from "next/image"; // Make sure this import is correct
import Accordian from "./HowItsWorkAccordian";

const HowItsWork = ({ data }: any) => {
   return (
      <section className="pt-16 md:pt-20 bg-white">
         <div className="px-[20px] md:px-[30px] max-w-[1200px] mx-auto relative text-center">
            <h2 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] text-center mb-5 text-[#425586]">
               {data?.section2?.heading || "Create a memory legacy that lasts forever"}
            </h2>
            <p className="text-[#0F1419] text-[16px] font-custom-sans md:mb-16 mb-10">
               {data?.section2?.description || "Preserve joy, reflect your journey, and share what matters most."}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-6">
               {(data?.section2?.features || []).map((step:any, index:number) => (
                  <div
                     key={index}
                     className="flex flex-col items-center text-center"
                  >
                     <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#425586] text-white font-bold mb-4">
                        {index + 1}
                     </div>
                     <h3 className="text-[#425586] font-custom-playfair text-[20px] md:text-[26px] md:leading-[36px] md:line-clamp-2 mb-2">
                        {step.title}
                     </h3>
                     <p className="text-[#0F1419] text-[15px] font-custom-sans mt-2  md:line-clamp-4">
                        {step.description}
                     </p>
                  </div>
               ))}
            </div>
         </div>
         <div className="mt-16 md:mt-22 relative">
            {/* FIX 1: Ensure background image covers its container */}
            <img
               src={data?.section3?.bgImg ? data?.section3?.bgImg : "/img/hero-background.png"}
               alt="How it Works Background" // Added descriptive alt text
               className="w-full h-full object-cover absolute top-0 left-0"
               style={{ zIndex: -1 }} // Ensure it stays behind content
            />
            <div className="px-[20px] md:px-[30px] max-w-[1200px] mx-auto relative py-16 md:py-20">
               <div className="grid md:grid-cols-2 gap-5">
                  <div className="w-full">
                     <h2 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] mb-5 text-[#425586]">
                        {data?.section3?.heading || "How it Works?"}
                     </h2>
                     <p className="text-[#0F1419] text-[16px] font-custom-sans mb-8 md:line-clamp-2">
                        {data?.section3?.description || "Capture your life’s best moments as photos, videos, and stories in beautiful memory cards."}
                     </p>

                     {(data?.section3?.items || []).slice(0, 1).map((item:any, idx:number) => (
                        <div key={item.title + idx}
                           className="bg-[#929aab] rounded-xl lg:p-6 p-4 shadow-lg hover:scale-[1.01] transition-all duration-500 ease">
                           <div className="relative xl:h-[700px] md:h-[500px] h-[350px] w-full mb-3 transition-all duration-500 ease group">
                              {/* FIX 2: Use Next.js Image with fill prop */}
                              <Image
                                 src={item.imageUrl || "/img/gallery-13.png"}
                                 alt={item.title || `How It Works Step ${idx + 1}`} // Better alt text
                                 fill // This makes the image fill its parent
                                 className="object-cover rounded-[10px]" // Ensure it covers and is rounded
                                 sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" // Optimize image loading
                              />
                           </div>
                           <div className="font-custom-playfair text-[20px] md:text-[26px] md:leading-[36px] text-white md:line-clamp-1 md:mb-3 mb-1 [overflow-wrap:anywhere]">
                              {item.title}
                           </div>
                           <p className="text-[16px] font-custom-sans text-white md:line-clamp-2">
                              {item.description}
                           </p>
                        </div>
                     ))}
                  </div>

                  <div className="w-full flex flex-col gap-5">
                     {(data?.section3?.items || []).slice(1).map((item:any, idx:number) => (
                        <div
                           key={item.title + idx}
                           className="bg-[#929aab] rounded-xl lg:p-6 p-4 shadow-lg hover:scale-[1.01] transition-all"
                        >
                           <div className="relative xl:h-[340px] md:h-[241px] h-[350px] mb-3 w-full">
                              {/* FIX 3: Use Next.js Image with fill prop for other items */}
                              <Image
                                 src={item.imageUrl || "/img/gallery-14.png"}
                                 alt={item.title || `How It Works Step ${idx + 2}`} // Better alt text
                                 fill // This makes the image fill its parent
                                 className="object-cover rounded-[10px]" // Ensure it covers and is rounded
                                 sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" // Optimize image loading
                              />
                           </div>
                           <div className="font-custom-playfair text-[20px] md:text-[26px] md:leading-[36px] text-white md:line-clamp-1 md:mb-3 mb-1  [overflow-wrap:anywhere]">
                              {item.title}
                           </div>
                           <p className="text-[16px] font-custom-sans text-white md:line-clamp-2">
                              {item.description}
                           </p>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>

         <Accordian data={data} />

      </section>
   );
};

export default HowItsWork;