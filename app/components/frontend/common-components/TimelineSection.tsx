"use client"

import { useEffect, useRef, useState } from "react"

export default function TimelineSection({data}) {
   const [visibleSteps, setVisibleSteps] = useState<number[]>([])
   const [timelineProgress, setTimelineProgress] = useState(0) // 0 to 4 (number of segments)
   const [animationStarted, setAnimationStarted] = useState(false)
   const stepRefs = useRef<(HTMLDivElement | null)[]>([])
   const timelineRef = useRef<HTMLDivElement | null>(null)


   const timelineSteps = [
      {
         step: "Step 1",
         position: "bottom",
         title: "Introduction & Collection",
         description: data?.label1,
      },
      {
         step: "Step 2",
         position: "top",
         title: "Review & Record",
         description: data?.label2,
      },
      {
         step: "Step 3",
         position: "bottom",
         title: "Final Approval",
         description: data?.label3,
      },
      {
         step: "Step 4",
         position: "top",
         title: "Legacy Activation",
         description: data?.label4,
      },
   ]

   const startSequentialAnimation = () => {
      setAnimationStarted(true)
      setTimelineProgress(0)
      setVisibleSteps([])

      setTimeout(() => setTimelineProgress(1), 300)
      setTimeout(() => setVisibleSteps([0]), 800)

      setTimeout(() => setTimelineProgress(2), 1400)
      setTimeout(() => setVisibleSteps((prev) => [...prev, 1]), 1900)

      setTimeout(() => setTimelineProgress(3), 2500)
      setTimeout(() => setVisibleSteps((prev) => [...prev, 2]), 3000)

      setTimeout(() => setTimelineProgress(4), 3600)
      setTimeout(() => setVisibleSteps((prev) => [...prev, 3]), 4100)
   }


   const resetAnimation = () => {
      setAnimationStarted(false)
      setTimelineProgress(0)
      setVisibleSteps([])
   }

   useEffect(() => {
      if (timelineRef.current) {
         const timelineObserver = new IntersectionObserver(
            (entries) => {
               entries.forEach((entry) => {
                  if (entry.isIntersecting && !animationStarted) {
                     startSequentialAnimation()
                  } else if (!entry.isIntersecting && animationStarted) {
                     resetAnimation()
                  }
               })
            },
            { threshold: 0.3 },
         )
         timelineObserver.observe(timelineRef.current)

         return () => timelineObserver.disconnect()
      }
   }, [animationStarted])


   const getTimelineWidth = () => {
      return `${(timelineProgress / 4) * 100}%`
   }

   return (
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 md:py-20 py-16">
         <div className="flex flex-col items-center text-center justify-center md:mb-10">
            <h1 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] mb-6 text-[#425586]">
               {data?.Heading || `How It Works - 4 Simple Steps`}
            </h1>
            <p className="text-[#0F1419] text-base font-[700] md:text-[18px] mb-10 font-custom-sans">
               {data?.description || `Preserve your voice. Share your story. Leave a legacy—on your terms.`}
            </p>
         </div>

         <div
            ref={timelineRef}
            className="relative flex flex-col md:flex-row md:justify-between md:items-center md:min-h-[250px]"
         >
            <div
               className="hidden md:block absolute top-1/2 left-0 border-t border-[#425586] z-0"
               style={{
                  width: getTimelineWidth(),
                  transition: "width 0.6s ease-out",
               }}
            ></div>

            {timelineSteps.map((step, index) => {
               const isTop = step.position === "top"
               const isBottom = step.position === "bottom"
               const isVisible = visibleSteps.includes(index)

               return (
                  <div
                     key={index}
                     ref={(el) => {
                        stepRefs.current[index] = el
                     }}
                     className="relative flex flex-col md:w-1/4 items-center"
                  >
                     {isTop && (
                        <div
                           className="hidden md:block pb-14 mb-2 text-center w-full text-[#0F1419] relative h-full"
                           style={{
                              transform: isVisible ? "translateX(0)" : "translateX(-20px)",
                              opacity: isVisible ? 1 : 0,
                              transition: "all 0.5s ease-out",
                           }}
                        >
                           <p className="font-custom-sans text-[14px] md:text-[16px] md:line-clamp-1 min-h-[27px]">{step.title}</p>
                           <p className="font-custom-sans text-[14px] md:text-[16px] md:line-clamp-4 min-h-[45px]">{step.description}</p>
                           <div className="relative left-1/2 -bottom-2">
                              <div className="w-2 h-2 rounded-full bg-gray-300 relative  bottom-[45px] translate-y-10 -translate-x-1/2"></div>
                              <div className="w-px h-10 bg-gray-300 relative -translate-x-1/2 -translate-y-1"></div>
                           </div>
                        </div>
                     )}

                     <div
                        className="hidden md:flex absolute left-[55%] top-[55%] -translate-x-1/2 -translate-y-1/2 z-10"
                        style={{
                           transform: isVisible
                              ? "translateX(-50%) translateY(-50%) scale(1)"
                              : "translateX(-50%) translateY(-50%) scale(0)",
                           opacity: isVisible ? 1 : 0,
                           transition: "all 0.4s ease-out 0.1s",
                        }}
                     >
                        <div className="w-6 h-6 rounded-full border-2 border-[#425586] bg-white flex items-center justify-center">
                           <div className="w-3.5 h-3.5 rounded-full bg-[#425586]"></div>
                        </div>
                     </div>

                     <p
                        className={`hidden md:block text-[#425586] font-bold text-[16px] md:text-[20px] ${isTop ? "mb-24" : "mt-8"}`}
                        style={{
                           transform: isVisible ? "translateX(0)" : "translateX(-10px)",
                           opacity: isVisible ? 1 : 0,
                           transition: "all 0.4s ease-out 0.2s",
                        }}
                     >
                        {step.step}
                     </p>

                     {isBottom && (
                        <div
                           className="hidden md:block pt-8 text-center w-full text-[#0F1419] relative h-full"
                           style={{
                              transform: isVisible ? "translateX(0)" : "translateX(-20px)",
                              opacity: isVisible ? 1 : 0,
                              transition: "all 0.5s ease-out",
                           }}
                        >
                           <div className="relative left-1/2 -top-2">
                              <div className="w-px h-10 bg-gray-300 relative top-0 translate-y-4"></div>
                              <div className="w-2 h-2 rounded-full bg-gray-300 relative top-[40px] -translate-y-8 -translate-x-1/2"></div>
                           </div>
                           <p className="font-custom-sans text-[14px] md:text-[16px] md:line-clamp-1 min-h-[27px]">{step.title}</p>
                           <p className="font-custom-sans text-[14px] md:text-[16px] md:line-clamp-4 min-h-[45px] absolute">{step.description}</p>
                        </div>
                     )}

                     <div
                        className="block md:hidden mt-4 text-center text-[#425586] w-full max-w-[350px]"
                        style={{
                           transform: isVisible ? "translateY(0)" : "translateY(-30px)",
                           opacity: isVisible ? 1 : 0,
                           transition: "all 0.5s ease-out",
                        }}
                     >
                        <p className="text-[#425586] font-bold text-[18px]">{step.step}</p>
                        <div className="flex justify-center md:hidden left-1/2 w-full">
                           <span className="border-l border-[#425586] h-10 w-1 block"></span>
                        </div>
                        <div className="w-6 h-6 rounded-full border-2 border-[#425586] bg-white flex items-center justify-center mb-3 mx-auto">
                           <div className="w-2 h-2 rounded-full bg-[#425586]"></div>
                        </div>
                        <p className="font-bold font-custom-sans text-[16px] mb-1">{step.title}</p>
                        <p className="font-custom-sans text-[14px] text-[#0F1419]">{step.description}</p>
                     </div>
                  </div>
               )
            })}
         </div>
      </div>
   )
}
