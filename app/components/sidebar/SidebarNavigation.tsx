'use client';
import React from "react";
import SidebarItem from "./SidebarItems";
import { LogOut } from "lucide-react";
import { getLogoutButtonClasses } from "@/app/helper/sidebar.helper";
import { useAppSelector } from "@/app/store/hooks";
import { getUserInfoData, getUserPlan } from "@/app/store/reducers/life.selector";
import { Tooltip } from "@mui/material";
import CurrentPlanBadge from "../shared/CurrentPlanBadge";

interface SidebarNavigationProps {
  items: SidebarItem[];
  isCollapsed: boolean;
  activeSection: string;
  activeSubSection: string;
  onItemClick: (item: SidebarItem) => void;
  onSubItemClick: (subItem: SidebarItem) => void;
  onLogoutClick: () => void;
  closeSidebar: any,
}

const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  items,
  isCollapsed,
  activeSection,
  activeSubSection,
  onItemClick,
  onSubItemClick,
  onLogoutClick,
  closeSidebar,
}) => {
  const userPlan = useAppSelector(getUserPlan);
  const userRole = useAppSelector(getUserInfoData)?.role;

  return (
    <nav
      className="px-4 max-h-[calc(100vh-1-30px)] relative"
      aria-label="Main navigation"
    >
      {!isCollapsed && (
        <>
          <div className="mx-4 mb-4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          <div className="w-full mb-5 flex gap-3 items-center justify-between">
            <p className="text-xs font-semibold text-blue-100 uppercase tracking-wider pl-4">
              GENERAL
            </p>
            {userRole === 'legacy_creator' && (
              <div>
                <CurrentPlanBadge planName={userPlan?.name} />
              </div>)}
          </div>
        </>
      )}

      <div className="flex justify-between  flex-col h-[calc(100vh-170px)]">
        <div className="flex flex-col h-[calc(100vh-265px)] overflow-x-hidden overflow-y-auto sidebar-scrollbar pr-2">
          <div className="space-y-2 mb-4 pr-1">
            {items.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                isCollapsed={isCollapsed}
                isActive={activeSection === item.id}
                activeSubSection={activeSubSection}
                onItemClick={onItemClick}
                onSubItemClick={onSubItemClick}
                onCloseSidebar={closeSidebar}
              />
            ))}
          </div>

        </div>
        <Tooltip
          title={isCollapsed ? "Logout" : ""}
          placement="right"
          arrow
        >
          <button
            onClick={onLogoutClick}
            className={getLogoutButtonClasses(isCollapsed)}
            aria-label="Logout"
          >
            <LogOut className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:text-red-300`} aria-hidden="true" />
            {!isCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </Tooltip>
      </div>
    </nav>
  );
};

export default SidebarNavigation;
