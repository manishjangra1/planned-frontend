"use client";

import Link from "next/link";
import React from "react";

interface PrimaryButtonProps {
  text: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  url?: string;
  variant?: "coral" | "peach" | "sage" | "lavender" | "sky";
  glow?: boolean;
  size?: "small" | "medium" | "large";
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  text,
  onClick,
  type = "button",
  className = "",
  url = "",
  variant = "coral",
  glow = false,
  size = "medium"
}) => {
  
  const getVariantStyles = () => {
    switch(variant) {
      case "coral":
        return `bg-gradient-to-r from-[#FF9B85] to-[#FF7A5C] hover:from-[#FF7A5C] hover:to-[#FF9B85] ${glow ? 'shadow-[0_0_30px_rgba(255,155,133,0.3)]' : ''}`;
      case "peach":
        return `bg-gradient-to-r from-[#FFB5A0] to-[#FF9980] hover:from-[#FF9980] hover:to-[#FFB5A0] ${glow ? 'shadow-[0_0_30px_rgba(255,181,160,0.3)]' : ''}`;
      case "sage":
        return `bg-gradient-to-r from-[#9EBAA8] to-[#7FA38D] hover:from-[#7FA38D] hover:to-[#9EBAA8] ${glow ? 'shadow-[0_0_30px_rgba(158,186,168,0.3)]' : ''}`;
      case "lavender":
        return `bg-gradient-to-r from-[#B8A9D9] to-[#9F8BC7] hover:from-[#9F8BC7] hover:to-[#B8A9D9] ${glow ? 'shadow-[0_0_30px_rgba(184,169,217,0.3)]' : ''}`;
      case "sky":
        return `bg-gradient-to-r from-[#A8C4E1] to-[#8AB4DC] hover:from-[#8AB4DC] hover:to-[#A8C4E1] ${glow ? 'shadow-[0_0_30px_rgba(168,196,225,0.3)]' : ''}`;
      default:
        return `bg-gradient-to-r from-[#FF9B85] to-[#FF7A5C] hover:from-[#FF7A5C] hover:to-[#FF9B85]`;
    }
  };

  const getSizeStyles = () => {
    switch(size) {
      case "small":
        return "px-5 py-2 text-[14px] h-[40px] min-w-[90px]";
      case "large":
        return "px-8 py-6 text-[17px] h-[55px] min-w-[120px]";
      default:
        return "px-[30px] py-[20px] text-[15px] h-[45px] min-w-[100px]";
    }
  };

  const ButtonContent = () => (
    <button
      type={type}
      onClick={onClick}
      className={`
        w-fit mx-auto cursor-pointer text-left font-custom-sans font-bold
        text-white rounded-[30px] 
        flex items-center gap-3 justify-center
        transition-all duration-300 ease-in-out
        hover:transform hover:-translate-y-1
        hover:shadow-[0_8px_30px_rgba(255,155,133,0.25)]
        active:transform active:translate-y-0
        relative overflow-hidden
        ${getVariantStyles()}
        ${getSizeStyles()}
        ${className}
      `}
    >
      {/* Ripple effect container */}
      <span className="absolute inset-0 overflow-hidden rounded-[30px]">
        <span className="absolute inset-0 bg-white opacity-0 hover:opacity-20 transition-opacity duration-300" />
      </span>
      
      {/* Button content */}
      <span className="relative z-10 flex items-center gap-2">
        {text}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="21"
          height="21"
          viewBox="0 0 21 21"
          fill="none"
          className="transition-transform duration-300 group-hover:translate-x-1"
        >
          <path
            d="M4.66669 10.5H16.3333"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.3333 15.5L16.3333 10.5"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.3333 5.5L16.3333 10.5"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );

  if (url) {
    return (
      <Link href={url} className="inline-block">
        <ButtonContent />
      </Link>
    );
  }

  return <ButtonContent />;
};

export default PrimaryButton;