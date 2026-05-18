import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { getHeaderContainerClasses, getLogoContainerClasses } from "@/app/helper/sidebar.helper";

interface SidebarHeaderProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const SidebarHeader: React.FC<SidebarHeaderProps> = ({
  isCollapsed,
  onToggle
}) => {
  return (
    <div className={`py-4 relative shrink-0 ${isCollapsed ? "px-3" : "px-6"}`}>
      <button
        onClick={onToggle}
        className=" absolute -right-3 top-8 w-8 h-8 bg-gradient-to-br from-white to-gray-100 rounded-full flex items-center justify-center text-[#425586] transition duration-300 shadow-lg hover:shadow-xl hover:scale-110 z-10 group"
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        ) : (
          <ChevronLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
        )}
      </button>

      <Link href="/dashboard" className={getHeaderContainerClasses(isCollapsed)}>
        <div className={getLogoContainerClasses(isCollapsed)}>
          <Image
            src="/img/logo1.png"
            fill
            alt="My Life My Story Logo"
            priority
            className="object-cover w-full h-full"
          />
        </div>

        {!isCollapsed && (
          <div className="text-center md:text-left">
            <h1 className="text-xl font-bold text-white tracking-wide">My Life</h1>
            <p className="text-sm text-blue-100 opacity-90">My Story</p>
          </div>
        )}
      </Link>
    </div>
  );
};

export default SidebarHeader;