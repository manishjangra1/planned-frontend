"use client";

import React from "react";
import { getSidebarContainerClasses } from "@/app/helper/sidebar.helper";
import { useSidebar } from "@/app/hooks/useSidebar";
import SidebarHeader from "./SidebarHeader";
import SidebarNavigation from "./SidebarNavigation";
import LogoutDialog from "../popups/LogoutDialog";

const Sidebar: React.FC<SidebarProps> = ({
  showLogoutDialog,
  setShowLogoutDialog,
}) => {
  const {
    state,
    userInfo,
    displayItems,
    handleLogoutConfirm,
    toggleSidebar,
    handleSectionClick,
    handleSubSectionClick,
    closeSidebar,
  } = useSidebar(setShowLogoutDialog);


  // Don't render during hydration
  if (!state.isHydrated) return null;

  return (
    <div className="h-full">
      <div className={getSidebarContainerClasses(state.sidebarCollapsed)}>
        <SidebarHeader
          isCollapsed={state.sidebarCollapsed}
          onToggle={toggleSidebar}
        />

        <SidebarNavigation
          items={displayItems}
          isCollapsed={state.sidebarCollapsed}
          activeSection={state.activeSection}
          activeSubSection={state.activeSubSection}
          onItemClick={handleSectionClick}
          onSubItemClick={handleSubSectionClick}
          onLogoutClick={() => setShowLogoutDialog(true)}
          closeSidebar={closeSidebar}
        />

        <LogoutDialog
          isOpen={showLogoutDialog}
          isLoggingOut={state.isLoggingOut}
          userInfo={userInfo}
          onClose={() => setShowLogoutDialog(false)}
          onConfirm={handleLogoutConfirm}
        />
      </div>
    </div>
  );
};

export default Sidebar;