"use client";

import React, { useState } from "react";

const Accordian = ({ data }: any) => {
   const memorialSections = [
      data.section4,
      data.section5,
      data.section6,
   ];

   const [openItems, setOpenItems] = useState<Record<number, number | null>>({});
   const toggleItem = (sectionId: number, idx: number) => {
      setOpenItems((prev) => {
         const currentOpenIndex = prev[sectionId];
         return {
            ...prev,
            [sectionId]: currentOpenIndex === idx ? null : idx
         };
      });
   };

   return (
      <section className="pt-6 md:pt-10">
         <div className="grid grid-cols-1 md:gap-6">
            {memorialSections.filter(Boolean).map((section: any, index: number) => {
               if (!section) return null;
               const isBlue = index % 2 === 1;

               return (
                  <div
                     key={index}
                     className={`${isBlue ? "bg-[#425586]/40 text-white" : "bg-white text-[#0F1419]"
                        }  py-16`}
                  >
                     <div
                        className={`flex flex-col lg:flex-row ${index % 2 === 1
                           ? "lg:flex-row-reverse"
                           : ""
                           } gap-8 max-w-[1200px] mx-auto px-[20px] md:px-[30px]`}
                     >
                        <div className="flex flex-col justify-center flex-1 w-full lg:w-1/2">
                           <span
                              className={`inline-block w-fit ${isBlue
                                 ? "bg-[#425586] text-white"
                                 : "bg-[#425586] text-white"
                                 } text-[10px] px-3 py-1 rounded-full uppercase font-semibold tracking-wider mb-4`}
                           >
                              Step {index + 1}
                           </span>
                           <h2
                              className={`font-custom-playfair font-bold text-[28px] md:text-[42px] leading-tight mb-6 ${isBlue ? "text-white" : "text-[#0F1419]"
                                 }`}
                           >
                              {section?.heading || `Step ${index + 1} Process`}
                           </h2>
                           <div className="space-y-4">
                              {(section?.items || []).map((item: any, idx: number) => {
                                 const isOpen = openItems[section.id] === idx;

                                 return (
                                    <div
                                       key={idx}
                                       className={`border ${isBlue
                                          ? "border-white/10 bg-white/10"
                                          : "border-[#425586]/10 bg-[#425586]/4"
                                          } rounded-[10px] overflow-hidden transition-all duration-300 hover:scale-[1.01]`}
                                    >
                                       <button
                                          onClick={() => toggleItem(section.id, idx)}
                                          className={`w-full flex justify-between items-center p-4 text-left font-[500] font-custom-sans text-[16px] md:text-[18px] md:leading-[28px] transition ${isBlue ? "text-white" : "text-[#425586]"
                                             }`}
                                       >
                                          {item.label}
                                          <span className="font-normal text-[24px]">
                                             {isOpen ? "−" : "+"}
                                          </span>
                                       </button>
                                       <div
                                          className={`transition-all duration-500 ease-in-out overflow-hidden border-t ${isBlue
                                             ? "border-white/10"
                                             : "border-[#425586]/10"
                                             } ${isOpen ? "max-h-screen" : "max-h-0"}`}
                                       >
                                          <p
                                             className={`text-[14px] md:text-[15px] p-4 font-custom-sans max-h-[350px] overflow-y-auto overflow-x-hidden ${isBlue ? "text-white/80" : "text-[#0F1419]"
                                                }`}
                                          >
                                             {item.description}
                                          </p>
                                       </div>
                                    </div>
                                 );
                              })}

                           </div>
                        </div>

                        <div className="flex justify-center flex-1 w-full lg:w-1/2 self-start lg:sticky top-36">
                           <div className="relative w-full xl:h-[500px] h-[400px] rounded-[10px] overflow-hidden transition-all duration-300 hover:scale-[1.01]">
                              <img
                                 src={section.mainImg || "/img/gallery-9.png"}
                                 alt={"not found"}
                                 className="w-full h-full object-cover rounded-[10px]"
                              />
                              {/* <div className="absolute bottom-4 left-0 md:left-4 bg-white/80 backdrop-blur-sm px-4 py-2 md:rounded-[10px] rounded-r-[10px] shadow max-w-[90%] w-fit">
                                    <p className="text-sm font-custom-sans line-clamp-2  text-[#0F1419]">
                                    
                                    </p>
                                 </div> */}
                           </div>
                        </div>
                     </div>
                  </div>
               );
            })}
         </div>
      </section>
   );
};

export default Accordian;
