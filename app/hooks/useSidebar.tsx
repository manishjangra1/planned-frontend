"use client";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { getUserInfoData, getUserPlan } from "@/app/store/reducers/life.selector";
import { setRole, setUserInfo } from "@/app/store/reducers/life.reducer";
import { toast } from "sonner";
import Cookies from "js-cookie";
import appServiceInstance from "@/app/services/AppServices";
import { clearAuthData, getSidebarItemsByRole, handleRouteRedirection, getDefaultRouteForRole } from "../helper/sidebar.helper";
import { usePackageFeatures } from "./usePackageFeatures";



export const useSidebar = (setShowLogoutDialog: (show: boolean) => void) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const userInfo = useAppSelector(getUserInfoData);
  const userPlan = useAppSelector(getUserPlan);
  const searchParams = useSearchParams();
  const { status: subscriptionStatus } = usePackageFeatures(searchParams?.get('userId') || undefined);

  // Check if user has an active subscription or plan (consistent with plans page)
  // This should match the logic in plans/page.tsx
  const isEditingAsTrustee = Boolean(searchParams?.get('userId'));
  const hasActivePlan = Boolean(userPlan?._id || userPlan?.activePlan?._id || isEditingAsTrustee || subscriptionStatus === 'deceased');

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
      '/manage-subadmins': { section: 'manage-subadmins' },
      '/manage-templates': { section: 'manage_templates' },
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
    const userRoleStr = typeof userInfo?.role === 'string' ? userInfo?.role : userInfo?.role?.name;

    // Combine role-based permissions and direct user permissions
    const rolePermissions = (userInfo?.role as any)?.permissions || [];
    const directPermissions = userInfo?.permissions || [];

    // For sub-admins, we prioritize direct permissions (assigned via UI)
    // over role permissions (defaults from seeder) to ensure granular control.
    const normalizedRole = userRoleStr?.toLowerCase();
    const isSubAdmin = normalizedRole === "sub_admin" || normalizedRole === "subadmin";

    const allPermissions = isSubAdmin ? directPermissions : [...rolePermissions, ...directPermissions];

    return getSidebarItemsByRole(userRoleStr, userPlan?.name, hasActivePlan, allPermissions);
  }, [userInfo?.role, userPlan, hasActivePlan, userInfo?.permissions]);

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
    const alwaysAccessiblePages = [
      '/dashboard',
      '/request',
      '/legacy-creators',
      '/profile-settings',
      '/plans',
      '/trusted-contacts',
      '/update-password',
      '/user-transactions',
      '/support-tickets',
      '/vault',
      '/financial-advisors',
      '/financial-advisor-requests',
      '/invite-financial-advisor'
    ];

    // Check if the current pathname matches any always accessible route (including dynamic routes)
    const isAlwaysAccessible = alwaysAccessiblePages.some(route =>
      pathname === route || pathname.startsWith(`${route}/`)
    );

    const currentUserRole = typeof userInfo?.role === 'string' ? userInfo?.role : userInfo?.role?.name;
    const normalizedRole = currentUserRole?.toLowerCase();

    if (normalizedRole === "legacy_creator" && !hasActivePlan && !isAlwaysAccessible) {
      console.log("Redirecting to plans - no active plan");
      if (process.env.NODE_ENV !== 'development') {
        router.push('/plans');
        toast.info('Please upgrade your plan to access this feature.');
      }
    }

    handleRouteRedirection(pathname, currentUserRole, router, userInfo?.permissions || []);

    const isAdmin = normalizedRole === "admin" || normalizedRole === "sub_admin" || normalizedRole === "subadmin";
    if (pathname === "/dashboard" && normalizedRole === "trusted_contact") {
      router.push("/legacy-creators");
    } else if ((pathname === "/dashboard" || pathname === "/admin") && isAdmin) {
      // For admins/subadmins, redirect to their default permitted route
      const defaultRoute = getDefaultRouteForRole(currentUserRole, userInfo?.permissions || []);
      router.push(defaultRoute);
    }
  }, [pathname, userInfo?.role, userInfo?.permissions, router, state.isHydrated, hasActivePlan]);

  // Memoize the user role string to avoid unnecessary effect triggers
  const userRoleStr = useMemo(() => {
    return typeof userInfo?.role === 'string' ? userInfo?.role : userInfo?.role?.name;
  }, [userInfo?.role]);

  // Track last sync to prevent loops
  const lastSyncRef = useRef<{ path: string; dataHash: string | null }>({
    path: '',
    dataHash: null
  });

  // Synchronize permissions and role info on navigation (especially for sub-admins)
  useEffect(() => {
    const normalizedRole = userRoleStr?.toLowerCase();
    if (!state.isHydrated || !userInfo || (normalizedRole !== "sub_admin" && normalizedRole !== "subadmin")) return;

    // Prevent syncing if we just synced this specific pathname and data combo
    const currentDataHash = JSON.stringify(userInfo?.permissions || []);
    if (lastSyncRef.current.path === pathname && lastSyncRef.current.dataHash === currentDataHash) {
      return;
    }

    const syncUserData = async () => {
      try {
        console.log("Checking for sub-admin data updates...");
        const response = await appServiceInstance.getUserInfo();
        if (response?.status === 200) {
          const latestData = response.data?.data;

          // Compare only relevant fields to determine if update is needed
          const latestPermissions = latestData?.permissions || [];
          const currentPermissions = userInfo?.permissions || [];

          const hasPermissionsChanged = JSON.stringify(latestPermissions) !== JSON.stringify(currentPermissions);
          const hasNameChanged = latestData?.name !== userInfo?.name;
          const hasEmailChanged = latestData?.email !== userInfo?.email;

          // Update ref regardless of whether we dispatch, to mark this path as checked
          lastSyncRef.current = {
            path: pathname,
            dataHash: JSON.stringify(latestPermissions)
          };

          if (hasPermissionsChanged || hasNameChanged || hasEmailChanged) {
            console.log("Sub-admin data changed, updating state");
            dispatch(setUserInfo(latestData));

            const nextRoleName = typeof latestData?.role === 'string' ? latestData.role : latestData?.role?.name;
            if (nextRoleName && nextRoleName !== userRoleStr) {
              dispatch(setRole(nextRoleName));
            }
          }
        }
      } catch (error) {
        console.error("Failed to sync sub-admin data:", error);
      }
    };

    syncUserData();
  }, [pathname, state.isHydrated, userRoleStr, userInfo?.permissions, userInfo?.name, userInfo?.email]);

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
