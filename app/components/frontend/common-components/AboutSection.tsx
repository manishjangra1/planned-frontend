'use client';

import React from 'react';
import { Pen, Heart, BookOpen, Gift, CalendarCheck, CheckCircle } from 'lucide-react';
import PrimaryButton from '../ButtonHoverEffect';

const AboutSection = ({data, section4}:any) => {
  console.log(section4);
  const leftFeatures = [
    {
      icon: <Pen className="w-6 h-6 text-[#425586]" />,
      title: data?.feature1?.label || 'Stories',
      desc:  data?.feature1?.description || 'Capture meaningful life stories in words, preserving memories and emotions for generations to come.',
    },
    {
      icon: <Heart className="w-6 h-6 text-[#425586]" />,
      title:  data?.feature2?.label || 'Tributes',
      desc: data?.feature2?.description || 'Create heartfelt tributes for loved ones, celebrating their life, legacy, and the joy they brought.',
    },
    {
      icon: <BookOpen className="w-6 h-6 text-[#425586]" />,
      title: data?.feature3?.label || 'Life Timelines',
      desc: data?.feature3?.description || 'Chronicle life’s journey through visual timelines, highlighting key milestones and cherished moments.',
    },
  ];

  const rightFeatures = [
    {
      icon: <Gift className="w-6 h-6 text-[#425586]" />,
      title: data?.feature4?.label || 'Memorial Gifts',
      desc:  data?.feature4?.description || 'Curate virtual keepsakes or memory gifts that symbolize love, remembrance, and gratitude.',
    },
    {
      icon: <CalendarCheck className="w-6 h-6 text-[#425586]" />,
      title: data?.feature5?.label || 'Milestone Planning',
      desc:  data?.feature5?.description || 'Plan and commemorate significant dates with special messages, photos, or virtual events.',
    },
    {
      icon: <CheckCircle className="w-6 h-6 text-[#425586]" />,
      title: data?.feature6?.label || 'Seamless Sharing',
      desc:   data?.feature6?.description || 'Share your memorial pages privately or publicly, with easy controls for privacy and collaboration.',
    },
  ];


  return (
    <section className=" bg-white py-16 md:py-20">
      <div className="px-[20px] md:px-[30px] max-w-[1200px] mx-auto relative">
        <p className="text-center text-[#425586] w-fit mx-auto text-lg mb-4 px-4 py-1 text-[10px] font-custom-sans font-medium border rounded-[30px]">
         {data?.label || 'My Life, My Story'}
        </p>
        <h2 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] text-center mb-10 text-[#425586] mx-auto md:mb-16">
         {data?.heading || 'Preserving Stories. Celebrating Lives.'}
        </h2>

        <div className="grid grid-cols-1 xl:grid-cols-[auto_400px_auto] lg:grid-cols-3 gap-10">
          <div className="space-y-10 h-full flex flex-col justify-between">
            {leftFeatures.map((feature, i) => (
              <div
                key={i}
                className="flex items-start gap-4"
              >
                <div className="p-2 rounded-[5px] w-[50px] h-[50px] min-w-[50px] flex justify-center items-center bg-[#425586]/10 hover:shake">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-[#425586] font-custom-playfair text-[20px] md:text-[26px] md:leading-[36px]  line-clamp-2">{feature.title}</h3>
                  <p className="text-[#0F1419] text-[15px] font-custom-sans mt-2  line-clamp-4">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <div className="relative w-full xl:min-h-[550px] md:min-h-[450px] min-h-[500px] h-full group overflow-hidden rounded-lg">
              <img
                src={ data?.centerImg ? data?.centerImg : "/img/tree-memorial.png"}
                alt="Memorial Tree"
                // fill
                className="rounded-lg shadow-lg object-fill w-full h-full"
              />
              <PrimaryButton text='View Memories' className='absolute left-1/2 transform -translate-x-1/2 w-fit md:min-w-[200px] px-6 bottom-4 transition-all z-1 min-w-[195px]'/>
              <div className='group-hover:top-0 bg-gradient-to-b from-[#061333d0]/60 to-[#08102690]/60 absolute w-full h-full top-full transition-all duration-300 ease-in-out' />
            </div>
          </div>

          <div className="space-y-10 h-full flex flex-col justify-between">
            {rightFeatures.map((feature, i) => (
              <div
                key={i}
                className="flex items-start gap-4"
              >
                <div className="p-2 rounded-[5px] w-[50px] h-[50px] min-w-[50px] flex justify-center items-center bg-[#425586]/10 hover:shake">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-[#425586] font-custom-playfair text-[20px] md:text-[26px] md:leading-[36px] line-clamp-2">{feature.title}</h3>
                  <p className="text-[#0F1419] text-[15px] font-custom-sans mt-2  line-clamp-4">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-16">
          {section4?.data?.map((item:any, i:number) => (
            <div
              key={i}
              className="text-center bg-white rounded-lg md:p-6 py-4 px-3 shadow hover:scale-[1.05] transition-all"
            >
              <p className="text-[#425586] font-custom-playfair text-[24px] md:text-[30px] md:leading-[40px] font-[700] mb-2">{item.title}</p>
              <p className="text-[#0F1419] text-[15px] font-custom-sans">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
