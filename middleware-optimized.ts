import { NextRequest, NextResponse } from "next/server";

// Simplified path arrays for faster lookups
const protectedPaths = new Set([
  "/dashboard", "/profile-settings", "/my-preview", "/slideshow", 
  "/timeline", "/plans", "/trusted-contacts", "/update-password",
  "/payment-settings", "/support-tickets", "/gallery", "/user-transactions",
  "/legacy-creators", "/request"
]);

const adminPaths = new Set([
  "/admin", "/content-manage", "/users", "/trustees", 
  "/manage-plan", "/all-transactions", "/reports", "/feature-management"
]);

const trustedPaths = new Set([
  "/trusted", "/legacy-creators", "/request"
]);

const planRequiredPaths = new Set([
  "/gallery", "/slideshow", "/timeline", "/obituary/trifold", 
  "/obituary/booklet", "/obituary/voice", "/obituary/video"
]);

const alwaysAccessiblePaths = new Set([
  "/dashboard", "/profile-settings", "/plans", "/trusted-contacts",
  "/update-password", "/user-transactions", "/support-tickets",
  "/legacy-creators", "/request"
]);

// Simple cache for plan status
const planCache = new Map<string, { hasPlan: boolean; timestamp: number }>();
const PLAN_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fast path classification
function classifyPath(pathname: string) {
  if (pathname.startsWith('/public/') || 
      pathname.startsWith('/about-us') || 
      pathname.startsWith('/contact-us') || 
      pathname.startsWith('/faqs') || 
      pathname.startsWith('/how-it-works') || 
      pathname.startsWith('/pricing') || 
      pathname.startsWith('/privacy-policy') || 
      pathname.startsWith('/terms-and-conditions') ||
      pathname === '/') {
    return 'public';
  }

  // Check exact matches first (faster)
  if (protectedPaths.has(pathname) || adminPaths.has(pathname) || trustedPaths.has(pathname)) {
    return pathname.startsWith('/admin') ? 'admin' : 
           pathname.startsWith('/trusted') || pathname.startsWith('/legacy-creators') ? 'trusted' : 'protected';
  }

  // Check prefix matches
  for (const path of protectedPaths) {
    if (pathname.startsWith(path + '/')) return 'protected';
  }
  for (const path of adminPaths) {
    if (pathname.startsWith(path + '/')) return 'admin';
  }
  for (const path of trustedPaths) {
    if (pathname.startsWith(path + '/')) return 'trusted';
  }

  // Check obituary paths
  if (pathname === '/obituary' || pathname.startsWith('/obituary/')) {
    return 'protected';
  }

  return 'public';
}

// Fast plan check with caching
async function hasActivePlan(token: string): Promise<boolean> {
  // Check cache first
  const cached = planCache.get(token);
  if (cached && Date.now() - cached.timestamp < PLAN_CACHE_DURATION) {
    return cached.hasPlan;
  }

  try {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    if (!baseURL) return false;

    // Quick timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(`${baseURL}/subscription`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const hasPlan = Boolean(data.data?.subscription?._id);
      
      // Cache result
      planCache.set(token, { hasPlan, timestamp: Date.now() });
      return hasPlan;
    }
  } catch (error) {
    console.error('Plan check failed:', error);
  }

  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value;

  // Fast path classification
  const pathType = classifyPath(pathname);

  // Public paths - no auth needed
  if (pathType === 'public') {
    return NextResponse.next();
  }

  // No token for protected paths
  if (!token) {
    const res = NextResponse.redirect(new URL("/login", request.url));
    res.cookies.delete("token");
    res.cookies.delete("expiryTime");
    res.cookies.delete("role");
    return res;
  }

  // Role-based redirects
  if (pathname === "/dashboard") {
    if (role === "trusted_contact") {
      return NextResponse.redirect(new URL("/legacy-creators", request.url));
    }
    if (role === "admin") {
      return NextResponse.redirect(new URL("/content-manage", request.url));
    }
    // legacy_creator stays on /dashboard - no redirect needed
  }

  // Role-based access control
  if (pathType === 'admin' && role !== "admin") {
    const redirectUrl = role === "trusted_contact" ? "/legacy-creators" : 
                       role === "legacy_creator" ? "/dashboard" : "/";
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  if (pathType === 'trusted' && role !== "trusted_contact" && role !== "legacy_creator") {
    const redirectUrl = role === "admin" ? "/content-manage" : "/";
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // Plan-based access control (only for legacy creators on plan-required routes)
  if (role === "legacy_creator" && planRequiredPaths.has(pathname)) {
    if (!alwaysAccessiblePaths.has(pathname)) {
      try {
        const hasPlan = await hasActivePlan(token);
        if (!hasPlan) {
          return NextResponse.redirect(new URL("/plans", request.url));
        }
      } catch (error) {
        // On error, allow access to avoid blocking users
        console.error('Plan check error:', error);
      }
    }
  }

  // Login/signup redirect
  if ((pathname === "/login" || pathname === "/signup") && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|img/|api/|_next/data).*)"],
};
