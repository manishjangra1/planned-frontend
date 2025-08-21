"use client";
import Image from "next/image";
import PrimaryButton from "../ButtonHoverEffect";



export default function MyLifeMyStorySection({data}:any) {
   console.log(data,"ASdf")

   const services = [
   {
      title: data?.label1,
      icon: "/img/video-icon.gif",
   },
   {
      title: data?.label2,
      icon: "/img/mic-icon.gif",
   },
   {
      title: data?.label3,
      icon: "/img/card-icon.gif",
   },
   {
      title: data?.label4,
      icon: "/img/photo-icon.gif",
   },
];
   return (
      <section className="md:py-20 py-14 relative">
         <div className="mx-auto w-full max-w-[1200px] px-[20px] md:px-[30px] relative">
            <div className="grid xl:grid-cols-[500px_auto] lg:grid-cols-2 gap-20 ">
               <div>
                  <h1 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] mb-10 text-[#425586] md:max-w-[370px] max-w-[280px]">
                     {data?.Heading || 'What is “My Life, My Story”?'}
                  </h1>
                  <p className="text-[#0F1419] text-base md:text-[16px] mb-10 font-custom-sans">
                     {data?.description}
                     {/* Obituaries and eulogies often speak from others' <br className="hidden md:block" /> perspectives.We gives you the opportunity to tell your own <br className="hidden md:block" /> story — authentically, beautifully, and in your voice. Our <br className="hidden md:block" /> service allows you to create self-written, voice-recorded, or <br className="hidden md:block" />video-recorded memorials that reflect your values,<br className="hidden md:block" /> achievements, and cherished memories. */}
                  </p>

                  <div className="relative inline-block">
                     <PrimaryButton text={data?.btn} url='/signup' />
                  </div>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {services.map((service,index) => (
                     <div
                        key={index}
                        className="  bg-[#FBFCFD]  rounded-[10px] grid justify-center items-center text-center px-[20px] md:py-[15px] py-[20px] hover:shadow-lg transition " style={{
                           boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px",
                        }}
                     >
                        <Image
                           src={service.icon}
                           alt={"loading.."}
                           width={60}
                           height={60}
                           className="mx-auto"
                        />
                        <h4 className="font-[700] font-custom-sans text-[18px] text-[#425586] max-w-[195px] mx-auto">
                           {service?.title}
                        </h4>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      </section>
   );
}
