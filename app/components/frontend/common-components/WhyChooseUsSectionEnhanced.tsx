"use client";
import PrimaryButton from "../ButtonHoverEffectEnhanced";

export default function WhyChooseUsSectionEnhanced({ data }: any) {

   const features = [
      data?.label1,
      data?.label2,
      data?.label3,
      data?.label4,
   ];

   return (
      <section className="relative w-full overflow-hidden py-[80px]">
         <img
            src={data?.bgImg ? data?.bgImg : "/img/why-choose-us.png"}
            alt="Grandmother and child"
            className="absolute inset-0 w-full h-full object-cover top-0 left-0"
         />

         {/* Enhanced warm gradient overlay */}
         <div className="absolute inset-0" style={{
            background: 'linear-gradient(135deg, rgba(255, 248, 243, 0.3) 0%, rgba(255, 181, 160, 0.4) 50%, rgba(184, 169, 217, 0.5) 100%)'
         }}></div>

         <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 md:px-10 h-full flex items-center">
            <div className="backdrop-blur-[12px] rounded-[20px] md:p-8 p-6 max-w-[532px] text-white animate-fadeInSlide"
                 style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 181, 160, 0.15) 50%, rgba(184, 169, 217, 0.15) 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                 }}>
               <h2 className="font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] md:mb-6 mb-2">
                  <span style={{
                     background: 'linear-gradient(135deg, #FFFFFF 0%, #FFD4A3 100%)',
                     WebkitBackgroundClip: 'text',
                     WebkitTextFillColor: 'transparent',
                     backgroundClip: 'text',
                     filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
                  }}>
                     {data?.Heading || 'Why Choose Us?'}
                  </span>
               </h2>
               <ul className="md:space-y-3 space-y-2 md:mb-8 mb-6">
                  {features.map((feature, index) => (
                     <li
                        key={index}
                        className="flex gap-3 leading-[26px] items-center text-white font-[600] text-[16px] md:text-[18px] font-custom-sans animate-fadeInSlide"
                        style={{ animationDelay: `${0.1 + index * 0.1}s` }}
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" className="min-w-[24px]" viewBox="0 0 24 24" fill="none">
                           <circle cx="12" cy="12" r="10" fill="url(#gradient-check)" opacity="0.9"/>
                           <path d="M8 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                           <defs>
                              <linearGradient id="gradient-check" x1="0%" y1="0%" x2="100%" y2="100%">
                                 <stop offset="0%" stopColor="#FF9B85" />
                                 <stop offset="100%" stopColor="#FFB5A0" />
                              </linearGradient>
                           </defs>
                        </svg>
                        <span className="text-[#FFF8F3] drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]">{feature}</span>
                     </li>
                  ))}
               </ul>
               <div className="w-fit animate-fadeInSlide" style={{ animationDelay: '0.5s' }}>
                  <PrimaryButton 
                     text={data?.btn} 
                     url='/signup' 
                     variant="coral"
                     glow={true}
                  />
               </div>
            </div>
         </div>
      </section>
   );
}