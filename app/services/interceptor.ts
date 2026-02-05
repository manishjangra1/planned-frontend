'use client';
import axios from "axios";
import Cookies from "js-cookie";

const baseURL = process.env.NEXT_PUBLIC_API_URL || (process.env.NEXT_PUBLIC_BASE_URL ? `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1` : "/api/v1");

// Allowlist of valid redirect paths to prevent open redirect vulnerabilities
const ALLOWED_REDIRECT_PATHS = [
  '/login',
  '/signup',
  '/dashboard',
  '/legacy-creators',
  '/content-manage',
  '/plans',
  '/',
];

/**
 * Validate redirect URL to prevent open redirect attacks
 * Only allows redirects to known safe paths
 */
const isValidRedirectPath = (path: string): boolean => {
  return ALLOWED_REDIRECT_PATHS.some(allowed =>
    path === allowed || path.startsWith(`${allowed}/`)
  );
};

/**
 * Safely redirect to a path, validating against allowlist
 */
const safeRedirect = (path: string): void => {
  if (isValidRedirectPath(path)) {
    window.location.href = path;
  } else {
    // Default to login if path is not in allowlist
    window.location.href = '/login';
  }
};

const instance = axios.create({
  baseURL,
  headers: {
    Accept: "*/*",
  },
});

// Request interceptor to attach token and handle upload progress
instance.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    
    // Add upload progress tracking for FormData requests
    if (config.data instanceof FormData && !config.onUploadProgress) {
      config.onUploadProgress = (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          // Progress is available via config.metadata if needed
          // Components can access this through custom progress handlers
        }
      };
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401/403 errors
instance.interceptors.response.use(
  (response) => {
    // Removed logging to avoid axios settle warnings
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url;
    
    // Remove console.log to avoid Next.js warnings
    // if (status >= 400) {
    //   console.log(`API Error: ${status} on ${url}`);
    // }
    
    // Only logout for 401 errors that are NOT related to login attempts, support tickets, or public endpoints
    // Support tickets might return 403 if the user doesn't have specific permissions
    // but shouldn't log them out completely
    // Public endpoints should not trigger login redirects
    // Login attempts should not trigger automatic redirects
    if (status === 401) {
      // Check if it's a real authentication error and not a public endpoint or login attempt
      const token = Cookies.get("token");
      const isPublicEndpoint = url?.includes('/public/') || url?.includes('/obituaries/public/');
      const isLoginAttempt = url?.includes('/auth/login') || url?.includes('/auth/signin');
      const isAuthEndpoint = url?.includes('/auth/');
      
      // Don't redirect if:
      // 1. It's a login attempt (user is trying to log in)
      // 2. It's a public endpoint
      // 3. User is already on login page
      if (!isLoginAttempt && !isPublicEndpoint && token && !isAuthEndpoint) {
        try {
          Cookies.remove("token");
          Cookies.remove("role");
          Cookies.remove("expiryTime");
          localStorage.clear();
          // Also clear Redux Persist storage
          localStorage.removeItem('persist:root');
          
          // Use correct redirection with reload to clear all state
          safeRedirect("/login");
        } catch {
          // Silent fail
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export default instance;
