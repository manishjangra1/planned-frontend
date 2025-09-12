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
  "/support-tickets"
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
  "/legacy-creator",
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

// Function to check if user has active plan via API
const checkUserPlanStatus = async (token: string): Promise<{ hasActivePlan: boolean; userRole: string }> => {
  try {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    if (!baseURL) return { hasActivePlan: false, userRole: '' };

    // Check user info and plan status
    const [userResponse, planResponse] = await Promise.allSettled([
      fetch(`${baseURL}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      }),
      fetch(`${baseURL}/api/v1/subscription`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ]);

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

    return { hasActivePlan, userRole };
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

const refreshToken = async (
  token: string,
  retries = 2
): Promise<{ newToken: string; expiryTime: string } | null> => {
  try {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    if (!baseURL) throw new Error("Missing BASE_URL");

    const response = await fetch(`${baseURL}/api/v1/auth/refresh-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        newToken: data.data.accessToken,
        expiryTime: data.data.expiresIn,
      };
    }

    if (response.status === 429 && retries > 0) {
      await new Promise(res => setTimeout(res, 1000 * (3 - retries)));
      return refreshToken(token, retries - 1);
    }

    return null;
  } catch {
    return null;
  }
};

// Function to validate if trusted contact has access to a specific legacy creator
const validateTrustedContactAccess = async (token: string, creatorId: string): Promise<boolean> => {
  try {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    if (!baseURL) return false;

    const response = await fetch(`${baseURL}/api/v1/trusted-contacts/legacy-creators/${creatorId}/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Trusted contact access response:', response);

    // If the API returns 200, the trusted contact has access
    // If it returns 403/401, they don't have access
    return response.ok;
  } catch (error) {
    console.error('Error validating trusted contact access:', error);
    return false;
  }
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("token")?.value;
  const expiryTime = request.cookies.get("expiryTime")?.value;
  const role = request.cookies.get("role")?.value;

  // Check if this is a public path that should not require authentication
  const isPublicObituary = pathname.startsWith('/public/obituary/');
  const isPublicProfile = pathname.startsWith('/public/profiles/');
  const isPublicPage = pathname.startsWith('/about-us') || 
                      pathname.startsWith('/contact-us') || 
                      pathname.startsWith('/faqs') || 
                      pathname.startsWith('/how-it-works') || 
                      pathname.startsWith('/pricing') || 
                      pathname.startsWith('/privacy-policy') || 
                      pathname.startsWith('/terms-and-conditions') ||
                      pathname === '/';
  
  const isPublicPath = isPublicObituary || isPublicProfile || isPublicPage;
  
  const isProtected = protectedPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));
  const isAdminPath = adminPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));
  const isTrustedPath = trustedContactsPath.some(path => pathname === path || pathname.startsWith(`${path}/`));
  
  // Check for private obituary paths that should require authentication
  const isPrivateObituary = pathname === '/obituary' || pathname.startsWith('/obituary/');

  // Debug logging for public obituary paths
  if (pathname.includes('/public/obituary/')) {
    console.log('🔍 Middleware Debug for public obituary:', {
      pathname,
      isPublicObituary,
      isPublicPath,
      isProtected,
      isPrivateObituary,
      hasToken: !!token,
      shouldRedirect: (isProtected || isAdminPath || isTrustedPath || isPrivateObituary) && !isPublicPath && !token
    });
  }

  // Check if any protected path needs authentication (excluding public paths)
  if ((isProtected || isAdminPath || isTrustedPath || isPrivateObituary) && !isPublicPath && !token) {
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

  if (isTrustedPath && role !== "trusted_contact") {
    // Redirect to appropriate default page based on role
    const redirectUrl = role === "admin" ? "/content-manage" : 
                       role === "legacy_creator" ? "/dashboard" : "/";
    console.log('🚫 Non-trusted contact blocked from trusted path, redirecting:', {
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

  // Block non-legacy creators from accessing legacy creator only paths
  if (isLegacyCreatorOnlyPath && role !== "legacy_creator") {
    // Redirect to appropriate default page based on role
    const redirectUrl = role === "admin" ? "/content-manage" : 
                       role === "trusted_contact" ? "/legacy-creators" : "/";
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
  if (role === "trusted_contact" && pathname.startsWith("/legacy-creators/") && pathname !== "/legacy-creators") {
    // Extract the creator ID from the path
    const pathSegments = pathname.split('/');
    const creatorId = pathSegments[2]; // /legacy-creators/[id] -> pathSegments[2] is the ID
    
    if (creatorId) {
      try {
        // Validate if the trusted contact has access to this specific creator
        const hasAccess = await validateTrustedContactAccess(token, creatorId);
        if (!hasAccess) {
          // Redirect to legacy-creators list if no access
          return NextResponse.redirect(new URL("/legacy-creators", request.url));
        }
      } catch (error) {
        console.error('Error validating trusted contact access:', error);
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

  // NEW: Plan-based access control for legacy_creator role
  if (token && role === "legacy_creator") {
    // Check if this is a plan-required route
    const isPlanRequiredRoute = planRequiredRoutes.some(route => 
      pathname === route || pathname.startsWith(`${route}/`)
    );
    
    const isAlwaysAccessibleRoute = alwaysAccessibleRoutes.some(route => 
      pathname === route || pathname.startsWith(`${route}/`)
    );

    // Only check plan status for plan-required routes
    if (isPlanRequiredRoute && !isAlwaysAccessibleRoute) {
      try {
        const { hasActivePlan } = await checkUserPlanStatus(token);
        
        if (!hasActivePlan) {
          // Redirect to plans page if no active plan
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