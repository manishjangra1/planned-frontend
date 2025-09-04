'use client';
import React, { useEffect } from "react";
import SidebarItem from "./SidebarItems";
import { CreditCard, LogOut } from "lucide-react";
import { getLogoutButtonClasses } from "@/app/helper/sidebar.helper";
import { useAppSelector } from "@/app/store/hooks";
import { getUserInfoData, getUserPlan } from "@/app/store/reducers/life.selector";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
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
  const router = useRouter();
  const userPlan = useAppSelector(getUserPlan);
  const userRole = useAppSelector(getUserInfoData)?.role;
  // Redirect if user has no active plan
  const pathname = usePathname();
  console.log("User plan:", userPlan);

  useEffect(() => {
    // Don't run until userRole is loaded
    if (userRole !== 'legacy_creator') return;

    // Wait until we know for sure whether userPlan exists or not
    if (userPlan === undefined || userPlan === null) return;

    // If userRole is legacy_creator and has no plan, redirect
    if (!userPlan && pathname !== '/plans') {
      // Disable plans redirection for local development
      if (process.env.NODE_ENV === 'development') {
        console.log("Plans redirection disabled for local development");
        return;
      }
      toast.info('Please upgrade your plan to access this feature.');
      router.push('/plans');
    }
  }, [userPlan, userRole, router, pathname]);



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
            {userPlan || userRole !== 'legacy_creator' ? (
              items.map((item) => (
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
              ))
            ) : (
              <SidebarItem
                key="plans"
                item={{
                  id: "plans",
                  label: "Plans & Subscriptions",
                  icon: CreditCard,
                  url: "/plans",
                }}
                isCollapsed={isCollapsed}
                isActive={activeSection === "plans"}
                activeSubSection={activeSubSection}
                onItemClick={onItemClick}
                onSubItemClick={onSubItemClick}
                onCloseSidebar={closeSidebar}
              />
            )}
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
