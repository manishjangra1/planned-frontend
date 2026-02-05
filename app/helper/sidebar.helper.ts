import {
  clientRouteRoles,
  legacyCreatorItems,
  adminItems,
  trustedContactItems,
  defaultRoutes
} from "../config/sidebar.config";
import { setUserPlan } from "../store/reducers/life.reducer";

/**
 * Check if a route is allowed for a specific role and permissions
 */
export const isRouteAllowedForRole = (
  path: string,
  role: string | undefined,
  permissions: any[] = []
): boolean => {
  const normalizedRole = role?.toLowerCase();

  // Public routes - always allowed
  const allowedRoles = clientRouteRoles[path];
  if (!allowedRoles) return true;

  // Check role-based access
  const hasRoleAccess = role && (allowedRoles.includes(role) || allowedRoles.includes(normalizedRole || ''));
  if (!hasRoleAccess) return false;

  // For sub-admins, we need to check granular permissions
  if (normalizedRole === "sub_admin" || normalizedRole === "subadmin") {
    // Find the sidebar item associated with this path
    const item = adminItems.find(item => item.url === path);
    if (item) {
      const normalizedPermissions = permissions.map((p: any) => typeof p === 'string' ? p : p.name);

      // Special case for settings
      if (item.id === "settings") return true; // Settings container is usually allowed if any subitem is
      if (path === "/update-password") return true; // Password update is always allowed

      return normalizedPermissions.includes(item.id);
    }
  }

  return true;
};

/**
 * Get sidebar items based on user role
 */
export const getSidebarItemsByRole = (
  role: string | undefined,
  userPlan?: string,
  hasActivePlan?: boolean,
  permissions?: string[]
): SidebarItem[] => {
  console.log("getSidebarItemsByRole - Role:", role, "Plan:", userPlan, "Has Active Plan:", hasActivePlan);

  const normalizedRole = role?.toLowerCase();

  switch (normalizedRole) {
    case "admin":
      return adminItems;

    case "sub_admin":
    case "subadmin":
      // Normalize permissions to string array of names
      const normalizedPermissions = permissions ? permissions.map((p: any) => typeof p === 'string' ? p : p.name) : [];

      return adminItems
        .filter(item => {
          // Hide sub-admin management ALWAYS for sub-admins
          if (item.id === "manage-subadmins" || item.id === "manage_subadmins") return false;

          // "Settings" container is visible if it has at least one permitted sub-item
          if (item.id === "settings") {
            const hasPermittedSubItems = item.subItems?.some(si => si.id === "password" || normalizedPermissions.includes(si.id));
            return hasPermittedSubItems || false;
          }

          // Otherwise, only show if permitted
          return normalizedPermissions.includes(item.id);
        })
        .map(item => {
          // If it's settings, filter sub-items too
          if (item.id === "settings" && item.subItems) {
            return {
              ...item,
              subItems: item.subItems.filter(si => {
                if (si.id === "manage-subadmins" || si.id === "manage_subadmins") return false;
                return si.id === "password" || normalizedPermissions.includes(si.id);
              })
            };
          }
          return item;
        });

    case "legacy_creator":
      // Always show all items, but mark them as locked if no active plan
      if (!hasActivePlan) {
        return legacyCreatorItems.map(item => {
          // Items that should always be accessible (not locked)
          const alwaysAccessible = ["dashboard", "plans", "profile", "settings", "support-tickets", "trancations", "trustee", "vault", "financial-advisors"];

          if (alwaysAccessible.includes(item.id)) {
            return item;
          }

          // Lock all other items when no active plan
          const lockedItem = {
            ...item,
            isLocked: true,
            lockReason: "plan_required"
          };

          // Also lock sub-items if they exist
          if (item.subItems) {
            lockedItem.subItems = item.subItems.map(subItem => ({
              ...subItem,
              isLocked: true,
              lockReason: "plan_required"
            }));
          }

          return lockedItem;
        });
      }

      // If has active plan, show all items normally
      return legacyCreatorItems;

    case "trusted_contact":
      return trustedContactItems;

    default:
      console.warn("Unknown role:", role);
      return [];
  }
};

/**
 * Get default route for a specific role/permissions
 */
export const getDefaultRouteForRole = (
  role: string | undefined,
  permissions: any[] = []
): string => {
  if (!role) return defaultRoutes.legacy_creator;

  const normalizedRole = role.toLowerCase();

  if (normalizedRole === "sub_admin" || normalizedRole === "subadmin") {
    const normalizedPermissions = permissions.map((p: any) => typeof p === 'string' ? p : p.name);

    // Find first permitted item in admin items
    const firstPermittedItem = adminItems.find(item =>
      item.url &&
      item.id !== "settings" &&
      normalizedPermissions.includes(item.id)
    );

    return firstPermittedItem?.url || "/update-password"; // Fallback to password update if nothing else
  }

  // Use type casting to ensure the key is valid for defaultRoutes
  const userRole = (normalizedRole === 'sub_admin' || normalizedRole === 'subadmin')
    ? 'subadmin'
    : normalizedRole as keyof typeof defaultRoutes;

  return (defaultRoutes as any)[userRole] || defaultRoutes.legacy_creator;
};

/**
 * Handle route redirection based on user role and permissions
 */
export const handleRouteRedirection = (
  pathname: string,
  role: string | undefined,
  router: any,
  permissions: any[] = []
): void => {
  if (!isRouteAllowedForRole(pathname, role, permissions)) {
    const defaultRoute = getDefaultRouteForRole(role, permissions);
    console.log(`🚫 Route ${pathname} not allowed for ${role}, redirecting to ${defaultRoute}`);
    router.push(defaultRoute);
  }
};

/**
 * Clear authentication data
 */
export const clearAuthData = async (Cookies: any, dispatch: any, setUserInfo: any, setRole: any): Promise<void> => {
  // Clear cookies
  // Cookies.remove("token");
  // Cookies.remove("expiryTime");  
  // Cookies.remove("role");

  Cookies.remove("token", { path: "/", domain: process.env.NEXT_PUBLIC_DOMAIN });
  Cookies.remove("expiryTime", { path: "/", domain: process.env.NEXT_PUBLIC_DOMAIN });
  Cookies.remove("role", { path: "/", domain: process.env.NEXT_PUBLIC_DOMAIN });

  // Clear Redux state
  dispatch(setUserInfo(null));
  dispatch(setRole(""));
  dispatch(setUserPlan(null));

  // Clear localStorage and Redux Persist storage
  localStorage.clear();

  // Clear Redux Persist specifically
  try {
    localStorage.removeItem('persist:root');
  } catch (error) {
    console.warn('Failed to clear persist storage:', error);
  }
};

/**
 * Get CSS classes for sidebar item
 */
export const getSidebarItemClasses = (
  isActive: boolean,
  isCollapsed: boolean,
  isSubItem: boolean = false,
  isLocked: boolean = false
): string => {
  const baseClasses = `w-full flex items-center transition-all duration-300 group ${isCollapsed ? "justify-center" : "justify-start gap-3"
    }`;

  let activeClasses: string;
  if (isLocked) {
    // Locked item styles
    activeClasses = isActive
      ? "bg-red-500/20 text-red-200 shadow-md border-l-4 border-red-400 cursor-not-allowed opacity-70"
      : "text-red-200/60 hover:bg-red-500/10 hover:text-red-200 cursor-not-allowed opacity-70";
  } else {
    // Normal item styles with modern gradient effect
    activeClasses = isActive
      ? "bg-gradient-to-r from-white/25 to-white/15 text-white shadow-md backdrop-blur-sm border-l-4 border-white cursor-pointer"
      : "text-white/90 hover:bg-white/10 hover:text-white hover:pl-5 cursor-pointer";
  }

  const sizeClasses = isSubItem
    ? "px-4 py-2.5 rounded-lg ml-2"
    : isCollapsed
      ? "p-3 rounded-xl mx-2"
      : "px-4 py-3 rounded-xl mx-3";

  return `${baseClasses} ${activeClasses} ${sizeClasses}`;
};

/**
 * Get CSS classes for logout button
 */
export const getLogoutButtonClasses = (isCollapsed: boolean): string => {
  return `w-full flex items-center text-white/80 hover:text-white hover:bg-red-500/20 rounded-xl transition-all duration-300 group ${isCollapsed ? "justify-center p-3 mx-2" : "gap-3 px-4 py-3 mx-3"
    }`;
};

// /**
//  * Get CSS classes for sidebar container
//  */
// export const getSidebarContainerClasses = (isCollapsed: boolean): string => {
//   return `bg-gradient-to-br from-[#425586] via-[#5165a6] to-[#4A90E2] h-screen sticky top-0 shadow-2xl transition-all duration-300 ease-in-out backdrop-blur-lg ${
//     isCollapsed ? "w-[80px]" : "w-72 md:w-80"
//   }`;
// };

// /**
//  * Get CSS classes for header container
//  */
// export const getHeaderContainerClasses = (isCollapsed: boolean): string => {
//   return `flex items-center transition-all duration-300 ${isCollapsed ? "justify-center" : "gap-4"}`;
// };

/**
 * Get CSS classes for sidebar container
 */
export const getSidebarContainerClasses = (isCollapsed: boolean): string => {
  return `
    bg-gradient-to-br from-[#425586] via-[#5165a6] to-[#4A90E2]
    h-screen sticky top-0 shadow-2xl transition-all duration-300 ease-in-out backdrop-blur-lg
    w-72               /* Default width for < md */
    ${isCollapsed ? "md:w-[80px]" : "md:w-80"} /* Collapse/expand only on md+ */
  `;
};

/**
 * Get CSS classes for header container
 */
export const getHeaderContainerClasses = (isCollapsed: boolean): string => {
  return `
    flex items-center transition-all duration-300
    ${isCollapsed ? "md:justify-center" : "md:gap-4"} /* Only adjust layout on md+ */
  `;
};

/**
 * Get CSS classes for logo container
 */
export const getLogoContainerClasses = (isCollapsed: boolean): string => {
  return `rounded-2xl overflow-hidden flex items-center justify-center backdrop-blur-sm bg-white/10 p-1 shadow-lg hover:shadow-xl transition-all duration-300 ${isCollapsed ? "w-12 h-12" : "w-16 h-16"
    }`;
};
