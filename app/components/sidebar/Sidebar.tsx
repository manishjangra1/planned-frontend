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
  onCloseOverlay,
}) => {
  const {
    state,
    userInfo,
    displayItems,
    handleLogoutConfirm,
    toggleSidebar,
    handleSectionClick,
    handleSubSectionClick,
  } = useSidebar(setShowLogoutDialog);

  // Don't render during hydration
  if (!state.isHydrated) return null;

  // On small screens (sidebar overlay), chevron closes the overlay; on xl+, it toggles collapse
  const handleChevronClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      onCloseOverlay();
    } else {
      toggleSidebar();
    }
  };

  return (
    <div className="h-full">
      <div className={getSidebarContainerClasses(state.sidebarCollapsed)}>
        <SidebarHeader
          isCollapsed={state.sidebarCollapsed}
          onToggle={handleChevronClick}
        />

        <SidebarNavigation
          items={displayItems}
          isCollapsed={state.sidebarCollapsed}
          activeSection={state.activeSection}
          activeSubSection={state.activeSubSection}
          expandedSections={state.expandedSections}
          onItemClick={handleSectionClick}
          onSubItemClick={handleSubSectionClick}
          onLogoutClick={() => setShowLogoutDialog(true)}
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