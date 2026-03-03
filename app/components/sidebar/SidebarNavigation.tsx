'use client';
import React from "react";
import SidebarItem from "./SidebarItems";
import { LogOut } from "lucide-react";
import { useAppSelector } from "@/app/store/hooks";
import { getUserRole, getUserPlanName, getUserName } from "@/app/store/reducers/life.selector";
import { Tooltip } from "@mui/material";
import CurrentPlanBadge from "../shared/CurrentPlanBadge";

interface SidebarNavigationProps {
  items: SidebarItem[];
  isCollapsed: boolean;
  activeSection: string;
  activeSubSection: string;
  expandedSections: string[];
  onItemClick: (item: SidebarItem) => void;
  onSubItemClick: (subItem: SidebarItem) => void;
  onLogoutClick: () => void;
}

const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  items,
  isCollapsed,
  activeSection,
  activeSubSection,
  expandedSections,
  onItemClick,
  onSubItemClick,
  onLogoutClick,
}) => {
  const userPlanName = useAppSelector(getUserPlanName);
  const userRole = useAppSelector(getUserRole);
  const userName = useAppSelector(getUserName);

  const initials = userName
    ? `${userName.charAt(0).toUpperCase()}${userName.split(' ')[1]?.charAt(0).toUpperCase() ?? ''}`
    : 'U';

  const displayRole = typeof userRole === 'string'
    ? userRole.replace(/_/g, ' ')
    : (userRole as any)?.name ?? 'User';

  return (
    <nav
      className="px-4 flex-1 min-h-0 flex flex-col"
      aria-label="Main navigation"
    >
      {!isCollapsed && (
        <div className="shrink-0">
          <div className="mx-4 mb-2 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          <div className="w-full mb-3 flex gap-3 items-center justify-between">
            <p className="text-xs font-semibold text-blue-100 uppercase tracking-wider pl-4">
              GENERAL
            </p>
            {userRole === 'legacy_creator' && (
              <div>
                <CurrentPlanBadge planName={userPlanName} />
              </div>)}
          </div>
        </div>
      )}

      {/* Scrollable nav items */}
      <div className="flex-1 min-h-0 overflow-x-hidden overflow-y-auto sidebar-scrollbar pr-2">
        <div className="space-y-1.5 pb-2 pr-1">
          {items.map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              isCollapsed={isCollapsed}
              isActive={activeSection === item.id}
              isExpanded={expandedSections.includes(item.id)}
              activeSubSection={activeSubSection}
              onItemClick={onItemClick}
              onSubItemClick={onSubItemClick}
            />
          ))}
        </div>
      </div>

      {/* User profile + Logout — pinned to bottom */}
      <div className="shrink-0 pt-1 pb-3">
        <div className="mx-2 mb-2.5 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Tooltip title={`${userName ?? 'User'} · ${displayRole}`} placement="right" arrow>
              <div className="w-10 h-10 bg-gradient-to-br from-white/20 to-white/5 rounded-full flex items-center justify-center border border-white/10 cursor-default">
                <span className="text-white text-sm font-semibold">{initials}</span>
              </div>
            </Tooltip>
            <Tooltip title="Logout" placement="right" arrow>
              <button
                onClick={onLogoutClick}
                className="w-10 h-10 flex items-center justify-center text-white/60 hover:text-red-300 hover:bg-red-500/20 rounded-xl transition duration-300"
                aria-label="Logout"
              >
                <LogOut className="w-5 h-5" aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
        ) : (
          <div className="flex items-center gap-3 mx-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-10 h-10 min-w-[40px] bg-gradient-to-br from-white/25 to-white/5 rounded-full flex items-center justify-center border border-white/15">
              <span className="text-white text-sm font-semibold">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate leading-tight">
                {userName ?? 'User'}
              </p>
              <p className="text-blue-100 text-xs truncate leading-tight capitalize">
                {displayRole}
              </p>
            </div>
            <Tooltip title="Logout" placement="top" arrow>
              <button
                onClick={onLogoutClick}
                className="w-8 h-8 min-w-[32px] flex items-center justify-center text-white/50 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition duration-300"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
        )}
      </div>
    </nav>
  );
};

export default SidebarNavigation;
