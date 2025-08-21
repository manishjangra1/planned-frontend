"use client";
import PrimaryButton from "../ButtonHoverEffect";



export default function WhyChooseUsSection({ data }: any) {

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

         {/* <div className="absolute inset-0 bg-/[#061333B2]"></div> */}

         <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 md:px-10 h-full flex items-center">
            <div className="bg-[#FFFFFF40] backdrop-blur-[10px] rounded-lg md:p-6 p-4 max-w-[532px] text-white">
               <h2 className="font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] md:mb-6 mb-2">
                  {data?.Heading || 'Why Choose Us?'}
               </h2>
               <ul className="md:space-y-2 space-y-1 md:mb-6 mb-4">
                  {features.map((feature, index) => (
                     <li
                        key={index}
                        className="flex gap-3 leading-[26px] items-center text-white font-[700] text-[16px] md:text-[18px] font-custom-sans"
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="27" className="min-w-[20px]" viewBox="0 0 20 27" fill="none">
                           <path fillRule="evenodd" clipRule="evenodd" d="M9.07358 6.02301C6.73043 6.25084 4.58712 7.26043 2.92331 8.92005C1.3687 10.4708 0.420247 12.3711 0.0727073 14.6315C-0.0242358 15.2619 -0.0242358 16.7404 0.0727073 17.3708C0.420012 19.6297 1.36056 21.5159 2.91811 23.077C4.469 24.6315 6.36955 25.5798 8.6302 25.9273C9.2607 26.0242 10.7393 26.0242 11.3698 25.9273C13.629 25.58 15.5154 24.6396 17.0767 23.0822C18.6313 21.5315 19.5798 19.6312 19.9273 17.3708C20.0242 16.7404 20.0242 15.2619 19.9273 14.6315C19.58 12.3726 18.6394 10.4864 17.0819 8.92526C15.5415 7.38135 13.6184 6.41755 11.4089 6.0821C10.9199 6.00787 9.57857 5.97394 9.07358 6.02301ZM11.272 7.64483C13.0786 7.92706 14.6714 8.7373 15.968 10.0338C17.2748 11.3405 18.0754 12.9222 18.3643 14.7685C18.4119 15.0722 18.4317 15.435 18.4317 16.0011C18.4317 16.5673 18.4119 16.93 18.3643 17.2338C18.0754 19.0801 17.2748 20.6618 15.968 21.9685C14.6612 23.2751 13.0793 24.0756 11.2328 24.3645C10.6399 24.4573 9.36007 24.4573 8.76718 24.3645C6.92072 24.0756 5.33879 23.2751 4.03199 21.9685C2.7252 20.6618 1.92461 19.0801 1.63566 17.2338C1.54286 16.641 1.54286 15.3613 1.63566 14.7685C1.92461 12.9222 2.7252 11.3405 4.03199 10.0338C5.47342 8.59251 7.18251 7.79628 9.3151 7.57252C9.63348 7.5391 10.893 7.58566 11.272 7.64483ZM13.5615 12.6585C13.4742 12.696 12.5554 13.5855 11.028 15.1115L8.63145 17.5056L7.62304 16.504C7.06842 15.953 6.56116 15.4752 6.49584 15.442C6.09355 15.2378 5.64026 15.3846 5.43984 15.7838C5.32231 16.0179 5.31577 16.2339 5.41972 16.4486C5.46958 16.5516 5.9772 17.086 6.85802 17.9628C7.93148 19.0312 8.25142 19.328 8.37142 19.3665C8.57067 19.4304 8.87308 19.3929 9.03272 19.2844C9.22117 19.1564 14.3695 14.0135 14.5133 13.8097C14.6227 13.6546 14.6375 13.6026 14.6377 13.3728C14.6378 13.1461 14.6224 13.0903 14.5204 12.9454C14.3024 12.6359 13.8966 12.5145 13.5615 12.6585Z" fill="white" />
                        </svg>
                        <span>{feature}</span>
                     </li>
                  ))}
               </ul>
               <div className="w-fit">
                  <PrimaryButton text={data?.btn} url='/signup' />
               </div>

            </div>
         </div>
      </section>
   );
}
