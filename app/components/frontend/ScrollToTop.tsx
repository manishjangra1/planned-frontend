"use client";

import React, { useEffect, useState } from "react";

const ScrollToTop = () => {
  const [showButton, setShowButton] = useState(false);
  const [animationClass, setAnimationClass] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setAnimationClass("animate-slide-up");
        setShowButton(true);
      } else {
        if (showButton) {
          setAnimationClass("animate-slide-down");
          setTimeout(() => setShowButton(false), 400);
        }
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [showButton]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      {showButton && (
        <span
          onClick={scrollToTop}
          className={`fixed z-30 bottom-5 right-5 w-[40px] h-[40px] rounded-full flex items-center justify-center bg-[#425586]/90 text-white backdrop-blur-[30px] cursor-pointer hover:bg-[#2d3c5b] transition-all duration-300 ${animationClass}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="21"
            height="21"
            viewBox="0 0 21 21"
            fill="none"
            className="rotate-[-90deg]"
          >
            <path d="M4.66669 10.5H16.3333" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.3333 15.5L16.3333 10.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.3333 5.5L16.3333 10.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
    </>
  );
};

export default ScrollToTop;
