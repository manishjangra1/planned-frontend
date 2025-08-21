import React from 'react'
import PrimaryButton from '../ButtonHoverEffect';

const LeagacyPlans = ({data}:any) => {
   console.log("asdf", data)
   return (
      <div className="relative w-full py-[80px]">
         <img
            src={ data?.bgImg ? data?.bgImg :  "/img/hero-background.png"}
            alt="Group of people embracing"
            className="w-full h-full object-cover absolute top-0 left-0"
         />
         <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-black/10"></div>

         <div className="relative inset-0 flex flex-col items-center justify-center px-4 text-center">
            <h1 className="text-white font-custom-playfair font-bold text-[33px] md:text-[47px] leading-tight md:leading-tight md:max-w-[650px] max-w-[400px] mb-5 line-clamp-3">
               {data?.Heading || "Plan your legacy your way.Let your voice be heard."} 
            </h1>
            <p className="text-white font-custom-sans text-[15px] md:text-[18px] max-w-[540px] font-semibold mb-8 line-clamp-8">
              {data?.description ||" You deserve to be remembered the way you want—through your own words, stories, and memories. Our service helps you create a lasting tribute that truly reflects who you are."}
            </p>
            <PrimaryButton text={data?.btn || 'Start Your Journey'} url='/signup' />
         </div>
      </div>
   )
}

export default LeagacyPlans