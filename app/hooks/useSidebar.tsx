"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { getUserInfoData, getUserPlan } from "@/app/store/reducers/life.selector";
import { setRole, setUserInfo } from "@/app/store/reducers/life.reducer";
import { toast } from "sonner";
import Cookies from "js-cookie";
import appServiceInstance from "@/app/services/AppServices";
import { clearAuthData, getSidebarItemsByRole, handleRouteRedirection } from "../helper/sidebar.helper";


export const useSidebar = (setShowLogoutDialog: (show: boolean) => void) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const userInfo = useAppSelector(getUserInfoData);
  const userPlan = useAppSelector(getUserPlan);

  // Check if user has an active subscription or plan (consistent with plans page)
  // This should match the logic in plans/page.tsx
  const hasActivePlan = Boolean(userPlan?._id || userPlan?.activePlan?._id);

  const [state, setState] = useState<SidebarState>({
    isLoggingOut: false,
    sidebarCollapsed: false,
    activeSection: "profile",
    activeSubSection: "contacts",
    isHydrated: false,
  });

  // Hydration effect
  useEffect(() => {
    setState(prev => ({ ...prev, isHydrated: true }));
  }, []);

  // Update active section based on current pathname
  useEffect(() => {
    if (!state.isHydrated) return;
    
    // Map pathnames to sidebar sections
    const pathToSection: Record<string, { section: string; subSection?: string }> = {
      '/dashboard': { section: 'dashboard' },
      '/profile-settings': { section: 'profile' },
      '/gallery': { section: 'gallery' },
      '/slideshow': { section: 'slideshow' },
      '/timeline': { section: 'timeline' },
      '/plans': { section: 'plans' },
      '/user-transactions': { section: 'trancations' },
      '/support-tickets': { section: 'support-tickets' },
      '/vault': { section: 'vault' },
      '/obituary/trifold': { section: 'obituary', subSection: 'trifold-obituary' },
      '/obituary/booklet': { section: 'obituary', subSection: 'booklet' },
      '/obituary/voice': { section: 'obituary', subSection: 'voice-obituary' },
      '/obituary/video': { section: 'obituary', subSection: 'video-obituary' },
      '/trusted-contacts': { section: 'trustee', subSection: 'trusted_contacts' },
      '/legacy-creators': { section: 'trustee', subSection: 'legacy_creators' },
      '/request': { section: 'trustee', subSection: 'requests' },
      '/update-password': { section: 'settings', subSection: 'password' },
      // Admin routes
      '/content-manage': { section: 'content' },
      '/users': { section: 'Legacy Creators' },
      '/trustees': { section: 'trustees' },
      '/manage-plan': { section: 'mangae-plan' },
      '/all-transactions': { section: 'allTransaction' },
      '/reports': { section: 'reports' },
      // Financial advisors routes
      '/financial-advisors': { section: 'financial-advisors', subSection: 'financial-advisors-list' },
      '/financial-advisor-requests': { section: 'financial-advisors', subSection: 'financial-advisor-requests' },
    };
    
    const mapping = pathToSection[pathname];
    if (mapping) {
      setState(prev => ({
        ...prev,
        activeSection: mapping.section,
        activeSubSection: mapping.subSection || '',
      }));
    }
  }, [pathname, state.isHydrated]);

  // Get display items based on role and plan
  const displayItems = useMemo(() => {
    console.log("User plan:", userPlan);
    console.log("Has active plan:", hasActivePlan);
    console.log("User role:", userInfo?.role);
    return getSidebarItemsByRole(userInfo?.role, userPlan?.name, hasActivePlan);
  }, [userInfo?.role, userPlan, hasActivePlan]);

  // Update state helper
  const updateState = useCallback((updates: Partial<SidebarState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  // Handle logout confirmation
  const handleLogoutConfirm = useCallback(async () => {
    try {
      updateState({ isLoggingOut: true });

      // 1. Call API to invalidate session on server
      await appServiceInstance.signOut();

      // 2. Wait for local cleanup: cookies + Redux state + Redux Persist
      await clearAuthData(Cookies, dispatch, setUserInfo, setRole);

      // 3. Small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 100));

      // 4. Show success toast
      toast.success("Logged out successfully");

      // 5. Force page reload to reset all state and navigate to login
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("An error occurred during logout");
      // Even if logout API fails, clear local state
      try {
        await clearAuthData(Cookies, dispatch, setUserInfo, setRole);
        window.location.href = "/login";
      } catch (clearError) {
        console.error("Failed to clear local data:", clearError);
      }
    } finally {
      updateState({ isLoggingOut: false });
      setShowLogoutDialog(false);
    }
  }, [dispatch, router, setShowLogoutDialog, updateState]);

  // Handle sidebar toggle
  // const toggleSidebar = useCallback(() => {
  //   updateState({ sidebarCollapsed: !state.sidebarCollapsed });
  // }, [state.sidebarCollapsed, updateState]);

  // Handle sidebar toggle
  const toggleSidebar = useCallback(() => {
    if (window.innerWidth < 768) return; // Prevent collapse on small screens
    updateState({ sidebarCollapsed: !state.sidebarCollapsed });
  }, [state.sidebarCollapsed, updateState]);

  // Handle section click
  // const handleSectionClick = useCallback((item: any) => {
  //   updateState({ activeSection: item.id });
  //   if (item.id === "settings") {
  //     updateState({ activeSubSection: "" });
  //   } else if (item.url) {
  //     router.push(item.url);
  //   }
  // }, [router, updateState]);

  // Close sidebar (force expanded state offscreen only for < md)
  const closeSidebar = useCallback(() => {
    if (window.innerWidth < 768) {
      updateState({ sidebarCollapsed: false }); // or track "sidebarOpen" separately if using overlay
    }
  }, [updateState]);


  // Handle subsection click
  const handleSubSectionClick = useCallback((subItem: any) => {
    updateState({ activeSubSection: subItem.id });
    if (subItem.url) {
      router.push(subItem.url);
    }
  }, [router, updateState]);

  // Redirect to plans if no active plan (but allow access to certain pages)
  useEffect(() => {
    if (!state.isHydrated) return;

    // Pages that are always accessible even without a plan
    const alwaysAccessiblePages = ['/dashboard', '/request', '/legacy-creators', '/profile-settings', '/plans', '/trusted-contacts', '/update-password', '/user-transactions', '/support-tickets', '/vault'];
    
    // Check if the current pathname matches any always accessible route (including dynamic routes)
    const isAlwaysAccessible = alwaysAccessiblePages.some(route => 
      pathname === route || pathname.startsWith(`${route}/`)
    );
    
    if (userInfo?.role === "legacy_creator" && !hasActivePlan && !isAlwaysAccessible) {
      console.log("Redirecting to plans - no active plan");
      // Disable plans redirection for local development
      if (process.env.NODE_ENV === 'development') {
        console.log("Plans redirection disabled for local development");
        return;
      }
      router.push('/plans');
      console.log("Redirecting to plans - no active plan");
      toast.info('Please upgrade your plan to access this feature.');
    }

    handleRouteRedirection(pathname, userInfo?.role, router);
    
    // Additional redirect logic for dashboard access
    if (pathname === "/dashboard" && userInfo?.role === "trusted_contact") {
      router.push("/legacy-creators");
    } else if (pathname === "/dashboard" && userInfo?.role === "admin") {
      router.push("/content-manage");
    }
  }, [pathname, userInfo?.role, router, state.isHydrated, hasActivePlan]);

  // Ensure expanded on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768 && state.sidebarCollapsed) {
        updateState({ sidebarCollapsed: false });
      }
    };

    handleResize(); // Run once on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [state.sidebarCollapsed, updateState]);

  // Handle section click
  const handleSectionClick = useCallback((item: any) => {
    updateState({ activeSection: item.id });
    if (item.id === "settings") {
      updateState({ activeSubSection: "" });
    } else if (item.url) {
      router.push(item.url);
    }
  }, [router, updateState]);

  return {
    state,
    userInfo,
    displayItems,
    handleLogoutConfirm,
    toggleSidebar,
    closeSidebar,
    handleSectionClick,
    handleSubSectionClick,
    updateState,
  };
};
