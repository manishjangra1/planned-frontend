// import { NextRequest, NextResponse } from "next/server";

// const protectedPaths = [
//   "/dashboard",
//   "/profile-settings",
//   "/my-preview",
//   "/slideshow",
//   "/timeline",
//   "/plans",
//   "/trusted-contacts",
//   "/update-password",
//   "/payment-settings",
//   "/support-tickets",
//   "/gallery",
//   "/user-transactions",
// ];

// const adminPaths = [
//   "/admin",
//   "/content-manage",
//   "/users",
//   "/trustees",
//   "/manage-plan",
//   "/all-transactions",
//   "/reports",
//   "/feature-management"
// ];
// const trustedContactsPath = [
//   "/trusted", 
//   "/legacy-creators", 
//   "/legacy-creator",
//   "/request"
// ];

// const shouldRefreshToken = (expiryTime: string | undefined): boolean => {
//   if (!expiryTime) return true;
//   try {
//     let expiryDate: Date;

//     if (expiryTime.endsWith("d")) {
//       const days = parseInt(expiryTime.slice(0, -1));
//       expiryDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
//     } else if (/^\d+$/.test(expiryTime)) {
//       expiryDate = new Date(parseInt(expiryTime) * 1000);
//     } else {
//       expiryDate = new Date(expiryTime);
//       if (isNaN(expiryDate.getTime())) throw new Error("Invalid expiry");
//     }

//     const buffer = new Date(Date.now() + 30 * 60 * 1000); // 30 min buffer
//     return expiryDate < buffer;
//   } catch {
//     return true;
//   }
// };

// const refreshToken = async (
//   token: string,
//   retries = 2
// ): Promise<{ newToken: string; expiryTime: string } | null> => {
//   try {
//     const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
//     if (!baseURL) throw new Error("Missing BASE_URL");

//     const response = await fetch(`${baseURL}/api/v1/auth/refresh-token`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//     });

//     if (response.ok) {
//       const data = await response.json();
//       return {
//         newToken: data.data.accessToken,
//         expiryTime: data.data.expiresIn,
//       };
//     }

//     if (response.status === 429 && retries > 0) {
//       await new Promise(res => setTimeout(res, 1000 * (3 - retries)));
//       return refreshToken(token, retries - 1);
//     }

//     return null;
//   } catch {
//     return null;
//   }
// };

// export async function middleware(request: NextRequest) {
//   const { pathname } = request.nextUrl;

//   const token = request.cookies.get("token")?.value;
//   const expiryTime = request.cookies.get("expiryTime")?.value;
//   const role = request.cookies.get("role")?.value;

//   // Check if this is a public path that should not require authentication
//   const isPublicObituary = pathname.startsWith('/public/obituary/');
//   const isPublicProfile = pathname.startsWith('/public/profiles/');
//   const isPublicPage = pathname.startsWith('/about-us') || 
//                       pathname.startsWith('/contact-us') || 
//                       pathname.startsWith('/faqs') || 
//                       pathname.startsWith('/how-it-works') || 
//                       pathname.startsWith('/pricing') || 
//                       pathname.startsWith('/privacy-policy') || 
//                       pathname.startsWith('/terms-and-conditions') ||
//                       pathname === '/';
  
//   const isPublicPath = isPublicObituary || isPublicProfile || isPublicPage;
  
//   const isProtected = protectedPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));
//   const isAdminPath = adminPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));
//   const isTrustedPath = trustedContactsPath.some(path => pathname === path || pathname.startsWith(`${path}/`));
  
//   // Check for private obituary paths that should require authentication
//   const isPrivateObituary = pathname === '/obituary' || pathname.startsWith('/obituary/');

//   // Debug logging for public obituary paths
//   if (pathname.includes('/public/obituary/')) {
//     console.log('🔍 Middleware Debug for public obituary:', {
//       pathname,
//       isPublicObituary,
//       isPublicPath,
//       isProtected,
//       isPrivateObituary,
//       hasToken: !!token,
//       shouldRedirect: (isProtected || isAdminPath || isTrustedPath || isPrivateObituary) && !isPublicPath && !token
//     });
//   }

//   // Check if any protected path needs authentication (excluding public paths)
//   if ((isProtected || isAdminPath || isTrustedPath || isPrivateObituary) && !isPublicPath && !token) {
//     const res = NextResponse.redirect(new URL("/login", request.url));
//     res.cookies.delete("token");
//     res.cookies.delete("expiryTime");
//     res.cookies.delete("role");
//     return res;
//   }

//   if (token && shouldRefreshToken(expiryTime)) {
//     const refreshResult = await refreshToken(token);

//     if (refreshResult) {
//       const response = NextResponse.next();

//       let maxAge = 7 * 24 * 60 * 60;
//       if (/^\d+$/.test(refreshResult.expiryTime)) {
//         maxAge = parseInt(refreshResult.expiryTime);
//       }

//       response.cookies.set("token", refreshResult.newToken, {
//         path: "/",
//         httpOnly: true,
//         sameSite: process.env.NODE_ENV === "production" ? "lax" : "strict",
//         secure: process.env.NODE_ENV === "production",
//         domain: process.env.NODE_ENV === "production" ? ".mlmh.dupleit.com" : undefined,
//         maxAge,
//       });

//       response.cookies.set("expiryTime", refreshResult.expiryTime, {
//         path: "/",
//         httpOnly: true,
//         sameSite: process.env.NODE_ENV === "production" ? "lax" : "strict",
//         secure: process.env.NODE_ENV === "production",
//         domain: process.env.NODE_ENV === "production" ? ".mlmh.dupleit.com" : undefined,
//         maxAge,
//       });

//       return response;
//     } else if ((isProtected || isPrivateObituary) && !isPublicPath) {
//       const res = NextResponse.redirect(new URL("/login", request.url));
//       res.cookies.delete("token");
//       res.cookies.delete("expiryTime");
//       res.cookies.delete("role");
//       return res;
//     }
//   }

//   // Role-based access control
//   if (isAdminPath && role !== "admin") {
//     return NextResponse.redirect(new URL("/", request.url));
//   }

//   if (isTrustedPath && role !== "trusted_contact") {
//     // Allow admin to access trusted contact paths
//     if (role !== "admin") {
//       return NextResponse.redirect(new URL("/", request.url));
//     }
//   }

//   // Only redirect away from login/signup if token is valid and not expired
//   if ((pathname === "/login" || pathname === "/signup") && token) {
//     // Check if token needs refresh or is expired
//     if (shouldRefreshToken(expiryTime)) {
//       const refreshResult = await refreshToken(token);
//       if (!refreshResult) {
//         // Token is expired/invalid, allow access to login/signup
//         const res = NextResponse.next();
//         res.cookies.delete("token");
//         res.cookies.delete("expiryTime");
//         res.cookies.delete("role");
//         return res;
//       }
//     }
//     // Token is valid, redirect to home
//     return NextResponse.redirect(new URL("/", request.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/((?!_next/static|_next/image|favicon.ico|img/|api/|_next/data).*)"],
// };


import { NextRequest, NextResponse } from "next/server";

const protectedPaths = [
  "/dashboard",
  "/profile-settings",
  "/my-preview",
  "/slideshow",
  "/timeline",
  "/plans",
  "/trusted-contacts",
  "/update-password",
  "/payment-settings",
  "/support-tickets",
  "/gallery",
  "/user-transactions",
  "/legacy-creators",
  "/request",
];

// Routes that require a plan to be purchased (locked when no active plan)
const planRequiredRoutes = [
  "/gallery",
  "/slideshow",
  "/timeline",
  "/obituary/trifold",
  "/obituary/booklet",
  "/obituary/voice",
  "/obituary/video",
];

// Routes that are always accessible even without a plan
const alwaysAccessibleRoutes = [
  "/dashboard",
  "/profile-settings",
  "/plans",
  "/trusted-contacts",
  "/update-password",
  "/user-transactions",
  "/support-tickets",
  "/legacy-creators",
  "/request"
];

const adminPaths = [
  "/admin",
  "/content-manage",
  "/users",
  "/trustees",
  "/manage-plan",
  "/all-transactions",
  "/reports",
  "/feature-management"
];

const trustedContactsPath = [
  "/trusted", 
  "/legacy-creators", 
  "/request"
];

// Paths that should only be accessible to legacy creators
const legacyCreatorOnlyPaths = [
  "/dashboard",
  "/profile-settings",
  "/my-preview",
  "/slideshow",
  "/timeline",
  // "/gallery",
  "/user-transactions",
  "/payment-settings",
  "/trusted-contacts"
];

// Cache for user plan status to avoid repeated API calls
const userPlanCache = new Map<string, { hasActivePlan: boolean; userRole: string; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Function to check if user has active plan via API (with caching)
const checkUserPlanStatus = async (token: string): Promise<{ hasActivePlan: boolean; userRole: string }> => {
  try {
    // Check cache first
    const cached = userPlanCache.get(token);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return { hasActivePlan: cached.hasActivePlan, userRole: cached.userRole };
    }

    const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    if (!baseURL) return { hasActivePlan: false, userRole: '' };

    // Use a timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

    try {
      // Check user info and plan status with timeout
      const [userResponse, planResponse] = await Promise.allSettled([
        fetch(`${baseURL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        }),
        fetch(`${baseURL}/subscription`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        })
      ]);

      clearTimeout(timeoutId);

      let userRole = '';
      let hasActivePlan = false;

      // Get user role
      if (userResponse.status === 'fulfilled' && userResponse.value.ok) {
        const userData = await userResponse.value.json();
        userRole = userData.data?.role?.name || userData.data?.role || '';
      }

      // Check plan status
      if (planResponse.status === 'fulfilled' && planResponse.value.ok) {
        const planData = await planResponse.value.json();
        hasActivePlan = Boolean(planData.data?.subscription?._id);
      }

      // Cache the result
      userPlanCache.set(token, { hasActivePlan, userRole, timestamp: Date.now() });

      return { hasActivePlan, userRole };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  } catch (error) {
    console.error('Error checking user plan status:', error);
    return { hasActivePlan: false, userRole: '' };
  }
};

const shouldRefreshToken = (expiryTime: string | undefined): boolean => {
  if (!expiryTime) return true;
  try {
    let expiryDate: Date;

    if (expiryTime.endsWith("d")) {
      const days = parseInt(expiryTime.slice(0, -1));
      expiryDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    } else if (/^\d+$/.test(expiryTime)) {
      expiryDate = new Date(parseInt(expiryTime) * 1000);
    } else {
      expiryDate = new Date(expiryTime);
      if (isNaN(expiryDate.getTime())) throw new Error("Invalid expiry");
    }

    const buffer = new Date(Date.now() + 30 * 60 * 1000); // 30 min buffer
    return expiryDate < buffer;
  } catch {
    return true;
  }
};

// Cache for token refresh to avoid repeated calls
const tokenRefreshCache = new Map<string, { newToken: string; expiryTime: string; timestamp: number }>();
const TOKEN_REFRESH_CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

const refreshToken = async (
  token: string,
  retries = 1 // Reduced retries
): Promise<{ newToken: string; expiryTime: string } | null> => {
  try {
    // Check cache first
    const cached = tokenRefreshCache.get(token);
    if (cached && Date.now() - cached.timestamp < TOKEN_REFRESH_CACHE_DURATION) {
      return { newToken: cached.newToken, expiryTime: cached.expiryTime };
    }

    const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    if (!baseURL) throw new Error("Missing BASE_URL");

    // Use timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    try {
      const response = await fetch(`${baseURL}/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const result = {
          newToken: data.data.accessToken,
          expiryTime: data.data.expiresIn,
        };
        
        // Cache the result
        tokenRefreshCache.set(token, { ...result, timestamp: Date.now() });
        
        return result;
      }

      if (response.status === 429 && retries > 0) {
        await new Promise(res => setTimeout(res, 1000)); // Reduced delay
        return refreshToken(token, retries - 1);
      }

      return null;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  } catch {
    return null;
  }
};

// Cache for trusted contact access validation
const trustedContactAccessCache = new Map<string, { hasAccess: boolean; timestamp: number }>();
const TRUSTED_ACCESS_CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

// Cache cleanup function to prevent memory leaks
const cleanupCache = () => {
  const now = Date.now();
  
  // Cleanup user plan cache
  for (const [key, value] of userPlanCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      userPlanCache.delete(key);
    }
  }
  
  // Cleanup token refresh cache
  for (const [key, value] of tokenRefreshCache.entries()) {
    if (now - value.timestamp > TOKEN_REFRESH_CACHE_DURATION) {
      tokenRefreshCache.delete(key);
    }
  }
  
  // Cleanup trusted contact access cache
  for (const [key, value] of trustedContactAccessCache.entries()) {
    if (now - value.timestamp > TRUSTED_ACCESS_CACHE_DURATION) {
      trustedContactAccessCache.delete(key);
    }
  }
};

// Run cleanup every 5 minutes
setInterval(cleanupCache, 5 * 60 * 1000);

// Function to validate if trusted contact has access to a specific legacy creator (with caching)
const validateTrustedContactAccess = async (token: string, creatorId: string): Promise<boolean> => {
  try {
    console.log('🔍 validateTrustedContactAccess: Starting validation');
    console.log('🔍 validateTrustedContactAccess: Creator ID:', creatorId);
    console.log('🔍 validateTrustedContactAccess: Token length:', token?.length);
    
    const cacheKey = `${token}:${creatorId}`;
    
    // Check cache first
    const cached = trustedContactAccessCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < TRUSTED_ACCESS_CACHE_DURATION) {
      console.log('🔍 validateTrustedContactAccess: Using cached result:', cached.hasAccess);
      return cached.hasAccess;
    }

    const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    console.log('🔍 validateTrustedContactAccess: Base URL:', baseURL);
    
    if (!baseURL) {
      console.log('❌ validateTrustedContactAccess: No base URL found');
      return false;
    }

    const apiUrl = `${baseURL}/trusted-contacts/legacy-creators/${creatorId}/profile`;
    console.log('🔍 validateTrustedContactAccess: API URL:', apiUrl);

    // Use timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

    try {
      console.log('📡 validateTrustedContactAccess: Making API request...');
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('📡 validateTrustedContactAccess: Response status:', response.status);
      console.log('📡 validateTrustedContactAccess: Response ok:', response.ok);
      
      const hasAccess = response.ok;
      
      // Cache the result
      trustedContactAccessCache.set(cacheKey, { hasAccess, timestamp: Date.now() });
      console.log('🔍 validateTrustedContactAccess: Cached result:', hasAccess);

      return hasAccess;
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('❌ validateTrustedContactAccess: API request error:', error);
      throw error;
    }
  } catch (error) {
    console.error('❌ validateTrustedContactAccess: General error:', error);
    return false;
  }
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("token")?.value;
  const expiryTime = request.cookies.get("expiryTime")?.value;
  const role = request.cookies.get("role")?.value;

  // Early return for public paths - no authentication needed
  const isPublicPath = pathname.startsWith('/public/') || 
                      pathname.startsWith('/about-us') || 
                      pathname.startsWith('/contact-us') || 
                      pathname.startsWith('/faqs') || 
                      pathname.startsWith('/how-it-works') || 
                      pathname.startsWith('/pricing') || 
                      pathname.startsWith('/privacy-policy') || 
                      pathname.startsWith('/terms-and-conditions') ||
                      pathname === '/';
  
  if (isPublicPath) {
    return NextResponse.next();
  }

  // Quick path classification
  const isProtected = protectedPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));
  const isAdminPath = adminPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));
  const isTrustedPath = trustedContactsPath.some(path => pathname === path || pathname.startsWith(`${path}/`));
  const isPrivateObituary = pathname === '/obituary' || pathname.startsWith('/obituary/');

  // Check if any protected path needs authentication
  if ((isProtected || isAdminPath || isTrustedPath || isPrivateObituary) && !token) {
    const res = NextResponse.redirect(new URL("/login", request.url));
    res.cookies.delete("token");
    res.cookies.delete("expiryTime");
    res.cookies.delete("role");
    return res;
  }

  if (token && shouldRefreshToken(expiryTime)) {
    const refreshResult = await refreshToken(token);

    if (refreshResult) {
      const response = NextResponse.next();

      let maxAge = 7 * 24 * 60 * 60;
      if (/^\d+$/.test(refreshResult.expiryTime)) {
        maxAge = parseInt(refreshResult.expiryTime);
      }

      response.cookies.set("token", refreshResult.newToken, {
        path: "/",
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "lax" : "strict",
        secure: process.env.NODE_ENV === "production",
        domain: process.env.NODE_ENV === "production" ? ".mlmh.dupleit.com" : undefined,
        maxAge,
      });

      response.cookies.set("expiryTime", refreshResult.expiryTime, {
        path: "/",
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "lax" : "strict",
        secure: process.env.NODE_ENV === "production",
        domain: process.env.NODE_ENV === "production" ? ".mlmh.dupleit.com" : undefined,
        maxAge,
      });

      return response;
    } else if ((isProtected || isPrivateObituary) && !isPublicPath) {
      const res = NextResponse.redirect(new URL("/login", request.url));
      res.cookies.delete("token");
      res.cookies.delete("expiryTime");
      res.cookies.delete("role");
      return res;
    }
  }

  // Role-based access control
  if (isAdminPath && role !== "admin") {
    // Redirect to appropriate default page based on role
    const redirectUrl = role === "trusted_contact" ? "/legacy-creators" : 
                       role === "legacy_creator" ? "/dashboard" : "/";
    console.log('🚫 Non-admin blocked from admin path, redirecting:', {
      pathname,
      role,
      redirectUrl
    });
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  if (isTrustedPath && role !== "trusted_contact" && role !== "admin" && role !== "legacy_creator") {
    // Allow admins and legacy creators to access trusted paths, but block others
    const redirectUrl = "/";
    console.log('🚫 Non-trusted contact/admin/legacy creator blocked from trusted path, redirecting:', {
      pathname,
      role,
      redirectUrl
    });
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // Check if this is a legacy creator only path
  const isLegacyCreatorOnlyPath = legacyCreatorOnlyPaths.some(path => 
    pathname === path || pathname.startsWith(`${path}/`)
  );

  // Block non-legacy creators from accessing legacy creator only paths (allow admins)
  if (isLegacyCreatorOnlyPath && role !== "legacy_creator" && role !== "admin") {
    // Redirect to appropriate default page based on role
    const redirectUrl = role === "trusted_contact" ? "/legacy-creators" : "/";
    console.log('🚫 Non-legacy creator blocked from legacy creator path, redirecting:', {
      pathname,
      role,
      redirectUrl
    });
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // Restrict trusted contacts from accessing paths outside their allowed scope
  if (role === "trusted_contact" && (isProtected || isPrivateObituary) && !isTrustedPath) {
    // Allow trusted contacts to access support-tickets and update-password
    if (pathname === "/support-tickets" || pathname === "/update-password") {
      // Allow access to these specific paths
    } else {
      console.log('🚫 Trusted contact blocked from accessing:', {
        pathname,
        isProtected,
        isPrivateObituary,
        isTrustedPath,
        role
      });
      // Trusted contacts can only access trusted contact paths
      return NextResponse.redirect(new URL("/legacy-creators", request.url));
    }
  }

  // Additional validation for trusted contacts accessing specific legacy creator profiles
  if ((role === "trusted_contact" || role === "legacy_creator") && pathname.startsWith("/legacy-creators/") && pathname !== "/legacy-creators") {
    // Extract the creator ID from the path
    const pathSegments = pathname.split('/');
    const creatorId = pathSegments[2]; // /legacy-creators/[id] -> pathSegments[2] is the ID
    
    console.log('🔍 Middleware: Validating trusted contact access');
    console.log('🔍 Middleware: Pathname:', pathname);
    console.log('🔍 Middleware: Creator ID:', creatorId);
    console.log('🔍 Middleware: Token exists:', !!token);
    
    // Temporary bypass for debugging - set to false to enable validation
    const BYPASS_MIDDLEWARE_VALIDATION = false;
    
    if (BYPASS_MIDDLEWARE_VALIDATION) {
      console.log('🚨 BYPASSING MIDDLEWARE VALIDATION FOR DEBUGGING');
      // Allow the request to proceed to client-side validation
    } else if (creatorId) {
      try {
        // Validate if the trusted contact has access to this specific creator
        console.log('🔍 Middleware: Calling validateTrustedContactAccess...');
        console.log('🔍 Middleware: Token:', token);
        console.log('🔍 Middleware: Creator ID:', creatorId);
        const hasAccess = await validateTrustedContactAccess(token, creatorId);
        console.log('🔍 Middleware: Access result:', hasAccess);
        
        if (!hasAccess) {
          console.log('❌ Middleware: Access denied, redirecting to legacy-creators');
          // Redirect to legacy-creators list if no access
          return NextResponse.redirect(new URL("/legacy-creators", request.url));
        } else {
          console.log('✅ Middleware: Access granted, allowing request');
        }
      } catch (error) {
        console.error('❌ Middleware: Error validating trusted contact access:', error);
        // On error, redirect to legacy-creators list for security
        return NextResponse.redirect(new URL("/legacy-creators", request.url));
      }
    }
  }

  // Redirect trusted contacts away from dashboard to legacy-creators
  if (pathname === "/dashboard" && role === "trusted_contact") {
    return NextResponse.redirect(new URL("/legacy-creators", request.url));
  }

  // Redirect admin away from dashboard to content-manage
  if (pathname === "/dashboard" && role === "admin") {
    return NextResponse.redirect(new URL("/content-manage", request.url));
  }

  // Plan-based access control for legacy_creator role (only when necessary)
  if (token && role === "legacy_creator") {
    const isPlanRequiredRoute = planRequiredRoutes.some(route => 
      pathname === route || pathname.startsWith(`${route}/`)
    );
    
    const isAlwaysAccessibleRoute = alwaysAccessibleRoutes.some(route => 
      pathname === route || pathname.startsWith(`${route}/`)
    );

    // Only check plan status for plan-required routes that are not always accessible
    if (isPlanRequiredRoute && !isAlwaysAccessibleRoute) {
      try {
        // Use a shorter timeout for plan checks
        const planCheckPromise = checkUserPlanStatus(token);
        const timeoutPromise = new Promise<{ hasActivePlan: boolean }>((_, reject) => 
          setTimeout(() => reject(new Error('Plan check timeout')), 2000)
        );
        
        const { hasActivePlan } = await Promise.race([planCheckPromise, timeoutPromise]);
        
        if (!hasActivePlan) {
          return NextResponse.redirect(new URL("/plans", request.url));
        }
      } catch (error) {
        console.error('Error checking plan status in middleware:', error);
        // On error, allow access to avoid blocking users
      }
    }
  }

  // Only redirect away from login/signup if token is valid and not expired
  if ((pathname === "/login" || pathname === "/signup") && token) {
    // Check if token needs refresh or is expired
    if (shouldRefreshToken(expiryTime)) {
      const refreshResult = await refreshToken(token);
      if (!refreshResult) {
        // Token is expired/invalid, allow access to login/signup
        const res = NextResponse.next();
        res.cookies.delete("token");
        res.cookies.delete("expiryTime");
        res.cookies.delete("role");
        return res;
      }
    }
    // Token is valid, redirect to home
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|img/|api/|_next/data).*)"],
};