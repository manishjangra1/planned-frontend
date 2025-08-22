import React from 'react'
import PrimaryButton from '../ButtonHoverEffect';

const Services = ({ data }: any) => {
   // Handle both data structures - from API and from static content
   const services = data?.data || data?.services || [];
   const heading = data?.section5?.heading || data?.Heading || "Our Services";
   const description = data?.section5?.description || data?.description || "";

   return (
      <>
         <div id='services' className="w-full max-w-[1200px] mx-auto px-[20px] md:px-[30px] pb-16 md:pb-20">
            <h2 className="text-center text-[#425586] font-[700] font-custom-playfair text-[33px] md:text-[47px] mb-6">
               {heading}
            </h2>
            {description && (
               <p className="text-center text-[#0F1419] text-[16px] mb-8 max-w-[800px] mx-auto">
                  {description}
               </p>
            )}
            <div className="grid grid-cols-1 xl:grid-cols-3 md:grid-cols-2 gap-4">
               {services.length > 0 ? services.map((service: any, index: number) => {
                  const isVideo = service.image?.endsWith(".mp4");

                  return (
                     <div
                        key={index}
                        className="bg-[#FBFCFD] rounded-[10px] border border-[#EFEFEF] overflow-hidden p-4 shadow hover:shadow-lg transition-all duration-300"
                     >
                        {isVideo ? (
                           <video
                              src={service.img}
                              autoPlay
                              muted
                              loop
                              playsInline
                              controls={false}
                              className="w-full md:h-[194px] max-h-[500px] rounded-[10px] object-cover"
                           />
                        ) : (
                           <img
                              src={service.img || "/img/self-written.png"}
                              alt={service.title}
                              className="w-full md:h-[194px] max-h-[500px] rounded-[10px] object-cover"
                           />
                        )}

                        <div className="py-5 px-3 flex flex-col justify-between">
                           <h3 className="text-[#425586] font-bold text-[18px] md:text-[20px] mb-1 font-custom-sans">
                              {service.label || service.title}
                           </h3>
                           <p className="text-[#0F1419] text-[15px] md:text-[16px] font-custom-sans mb-5">
                              {service.description}
                           </p>
                           <div className="w-fit">
                              <PrimaryButton text="Learn More" url='/signup' />
                           </div>
                        </div>
                     </div>
                  );
               }) : (
                  // Fallback content when no services are available
                  <div className="col-span-full text-center py-10">
                     <p className="text-gray-500">Services information coming soon...</p>
                  </div>
               )}
            </div>
         </div>
      </>
   )
}

export default Services