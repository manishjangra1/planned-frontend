"use client";

import Link from "next/link";
import React from "react";

interface PrimaryButtonProps {
  text: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  url?: string;
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  text,
  onClick,
  type = "button",
  className = "",
  url = ""
}) => {
  return (

    <Link href={`${url}`}>
      <button
        type={type}
        onClick={onClick}
        className={`w-fit mx-auto cursor-pointer text-left font-custom-sans font-bold text-[15px] 
    bg-[#425586] border border-[#425586] text-[#fff] p-[20px_30px] rounded-[30px] 
    h-[45px] min-w-[100px] 
    hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] 
    transition-shadow duration-300 ease-in-out flex items-center gap-3 ${className}`}
      >
        {text}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="21"
          height="21"
          viewBox="0 0 21 21"
          fill="none"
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
      </button>
    </Link>
  );
};

export default PrimaryButton;
