"use client"
import type React from "react"

interface DateInfoProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
}

const DateInfo = ({ icon, label, value, color = "#425586" }: DateInfoProps) => (
  <div className="flex items-center gap-3 group">
    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-50/50 backdrop-blur-sm flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 border border-blue-100/50">
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-[10px] text-[#425586]/60 uppercase tracking-[0.15em] font-black">
        {label}
      </span>
      <span className="font-custom-sans text-[15px] font-black" style={{ color }}>
        {value}
      </span>
    </div>
  </div>
)

export default DateInfo
