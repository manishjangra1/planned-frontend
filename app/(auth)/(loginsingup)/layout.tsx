'use client';

import appServiceInstance from "@/app/services/AppServices";
import { useGoogleLogin } from "@react-oauth/google";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l3.56-2.77.01-.54z" fill="#FBBC05"/><path d="M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.7 0 3.99 2.47 2.18 6.07l3.66 2.84c.87-2.6 3.3-4.16 6.16-4.16z" fill="#EA4335"/></svg>
);
import Footer from "@/app/components/frontend/common-components/FooterEnhanced";
import Nav from "@/app/components/frontend/common-components/headerEnhanced";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { setRole, setUserInfo, setUserPlan } from "@/app/store/reducers/life.reducer";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
import { setToken } from "@/app/utils/helpers";


export default function LoginSignupLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const searchParams = useSearchParams();
    const isRegistered = searchParams.get("isRegistered");
    const invitationToken = searchParams.get('invitationToken');

    const userInfo = useAppSelector(getUserInfoData);

    const page = pathname.split("/")[1];
    const [socialLoading, setSocialLoading] = useState(false);
    const [loginError, setLoginError] = useState<LoginErrors>({});

    // Clear stale Redux state when landing on login/signup without a valid token.
    // If the user is on this page, the middleware didn't redirect them, meaning
    // no valid token exists — so any persisted userInfo is stale.
    useEffect(() => {
        const token = Cookies.get("token");
        if (!token && userInfo) {
            dispatch(setUserInfo(null));
            dispatch(setRole(null));
            dispatch(setUserPlan(null));
        }
    }, []);


    const handleSocialLogin = async (provider: "google" | "facebook", data: any) => {
        setSocialLoading(true);
        setLoginError({}); // Reset errors

        try {
            // Prepare payload for API call
            const payload = provider === "google"
                ? {
                    access_token: data?.access_token,
                    sub: data?.sub,
                    name: data?.name,
                    given_name: data?.given_name,
                    picture: data?.picture,
                    email: data?.email,
                    email_verified: true
                }
                : data; // Facebook payload assumed pre-formatted

            // Call login API
            const response = provider === "google"
                ? await appServiceInstance.loginWithGoogle(payload)
                : await appServiceInstance.loginWithFacebook(payload);

            if (response?.status === 200) {
                const userData = response.data.data;

                // Set token + expiry
                setToken(userData);

                // Update Redux state
                const userRoleStr = typeof userData.user.role === 'string'
                    ? userData.user.role
                    : userData.user.role?.name;

                dispatch(setUserInfo(userData.user));
                dispatch(setRole(userRoleStr || 'User'));
                dispatch(setUserPlan(userData.user.activePlan));

                toast.success(`Successfully logged in with ${provider}`);

                // Redirect based on role
                let redirectPath = "/dashboard";
                const checkRole = userRoleStr || '';
                if (["admin", "super-admin"].includes(checkRole)) {
                    redirectPath = "/content-manage";
                } else if (checkRole === "legacy_creator") {
                    redirectPath = "/dashboard";
                } else if (checkRole === "trusted_contact") {
                    redirectPath = "/legacy-creators";
                }

                process.env.NODE_ENV === "production"
                    ? (window.location.href = redirectPath)
                    : router.push(redirectPath);

            } else if (response?.status === 401) {
                setLoginError({ api: "Unauthorized login attempt." });
            } else {
                setLoginError({ api: response?.data?.message || "Something went wrong. Please try again." });
            }

        } catch (err: any) {
            console.error(`${provider} login error:`, err);
            setLoginError({ api: `Failed to login with ${provider}.` });
        } finally {
            setSocialLoading(false);
        }
    };

    const handleFBLogin = () => {
        const clientId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
        const redirectUri = `${window.location.origin}/auth/facebook/callback`;
        const scope = "email,public_profile";
        const responseType = "token";

        const width = 600;
        const height = 600;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;

        const popup = window.open(
            `https://www.facebook.com/v19.0/dialog/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
                redirectUri
            )}&scope=${encodeURIComponent(scope)}&response_type=${responseType}`,
            "facebook-auth",
            `width=${width},height=${height},top=${top},left=${left},resizable=no,scrollbars=no,toolbar=no,menubar=no`
        );

        if (!popup) {
            toast.error("Popup blocked by browser");
            return;
        }

        setSocialLoading(true);
        let isProcessed = false;

        const popupInterval = setInterval(async () => {
            if (popup.closed || isProcessed) {
                clearInterval(popupInterval);
                setSocialLoading(false);
                return;
            }

            try {
                const popupUrl = popup.location.href;
                if (popupUrl.includes(redirectUri)) {
                    const urlParams = new URLSearchParams(popupUrl.split("#")[1]);
                    const accessToken = urlParams.get("access_token");
                    const expiresIn = urlParams.get("expires_in");

                    if (accessToken && !isProcessed) {
                        isProcessed = true;

                        const userResponse = await fetch(
                            `https://graph.facebook.com/me?fields=id,first_name,last_name,name,name_format,picture,short_name,email&access_token=${accessToken}`
                        );
                        const userData = await userResponse.json();

                        if (!userData.email || !userData.name) {
                            toast.error("Incomplete Facebook user data");
                            popup.close();
                            clearInterval(popupInterval);
                            setSocialLoading(false);
                            return;
                        }

                        const rawResponse = {
                            ...userData,
                            userID: userData.id,
                            accessToken,
                            expiresIn: Number(expiresIn) || 3600,
                            signedRequest: "",
                            graphDomain: "facebook",
                            grantedScopes: scope,
                            data_access_expiration_time: Math.floor(Date.now() / 1000) + (Number(expiresIn) || 3600),
                        };

                        handleSocialLogin("facebook", rawResponse);
                        popup.close();
                        clearInterval(popupInterval);
                        setSocialLoading(false);
                    } else {
                        const error = urlParams.get("error");
                        if (error && !isProcessed) {
                            isProcessed = true;
                            toast.error("Facebook login failed");
                            popup.close();
                            clearInterval(popupInterval);
                            setSocialLoading(false);
                        }
                    }
                }
            } catch (error: any) {
                if (!popup.closed && !popup.location.href.includes("facebook.com")) {
                    toast.error(error.message || "Facebook login failed");
                    popup.close();
                    clearInterval(popupInterval);
                    setSocialLoading(false);
                }
            }
        }, 500);
    };

    const login = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                const userInfo = await fetch(
                    "https://www.googleapis.com/oauth2/v3/userinfo",
                    {
                        headers: {
                            Authorization: `Bearer ${tokenResponse.access_token}`,
                        },
                    }
                ).then((res) => res.json());

                if (!userInfo.email || !userInfo.name) {
                    throw new Error("Incomplete user data");
                }

                handleSocialLogin("google", {
                    access_token: tokenResponse?.access_token,
                    sub: userInfo?.sub,
                    name: userInfo?.name,
                    given_name: userInfo?.given_name,
                    picture: userInfo.picture,
                    email: userInfo.email,
                    email_verified: true
                });
            } catch (error) {
                console.error("Google login error:", error);
                toast.error("Failed to fetch user information");
            }
        },
        onError: () => toast.error("Google login failed"),
        scope: "email profile",
    });

    useEffect(() => {
<<<<<<< HEAD
        // Load Facebook SDK only when Facebook login is configured (avoids CSP violation when not used)
=======
        // Load Facebook SDK only when Facebook login is configured (avoids CSP error and "Failed to load Facebook SDK" when not used)
>>>>>>> f5c85088845bb79a86b104c2fc1a776f42c4e8b0
        const facebookAppId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
        if (!facebookAppId || typeof window === 'undefined' || (typeof window !== 'undefined' && window.FB)) return;

        const script = document.createElement("script");
        script.src = "https://connect.facebook.net/en_US/sdk.js";
        script.async = true;
        script.defer = true;
        script.crossOrigin = "anonymous";
        script.onload = () => {
            window.FB.init({
                appId: facebookAppId,
                cookie: true,
                xfbml: false,
                version: "v19.0",
            });
        };
        script.onerror = () => {
            toast.error("Failed to load Facebook SDK");
        };

        document.body.appendChild(script);

        return () => {
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, []);

    return (
        <div className="w-full self-stretch">
            <Nav className="bg-white shadow-sm" menuColorClass="!text-[#0F1419]" />

            {/* Main content wrapper with top padding for fixed nav */}
            <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white pt-24">
                <div className="flex-1 flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
                    <div className="w-full max-w-6xl mx-auto">
                        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                            <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
                                {/* Left Side - Form */}
                                <div className="p-6 pt-8 lg:p-10 order-2 lg:order-1">
                                    <div className="max-w-md mx-auto">
                                        {/* Logo for mobile */}
                                        <div className="lg:hidden mb-6 text-center">
                                            <Image
                                                src="/img/logo.png"
                                                alt="My Life My Story Logo"
                                                width={120}
                                                height={80}
                                                className="mx-auto cursor-pointer"
                                                priority
                                                onClick={() => router.push('/')}
                                            />
                                        </div>

                                        <div className="mb-8">
                                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                                {invitationToken ? (
                                                    isRegistered === 'false'
                                                        ? "Create your Trusted Account"
                                                        : "Login as Trusted Account"
                                                ) : (
                                                    page !== 'login'
                                                        ? "Create Your Account"
                                                        : "Welcome Back"
                                                )}
                                            </h1>

                                            <p className="text-gray-600">
                                                {invitationToken ? (
                                                    isRegistered === 'false'
                                                        ? 'Continue setting up your trusted account.'
                                                        : 'Log in to access the trusted account dashboard.'
                                                ) : (
                                                    page === 'login'
                                                        ? 'Sign in to continue to your account.'
                                                        : 'Join us today and preserve your legacy.'
                                                )}
                                            </p>
                                        </div>

                                        {!page.includes('register-and-accept') && (
                                            <div>
                                                {/* Social Login Buttons */}
                                                <div className="space-y-3">
                                                    <button
                                                        onClick={() => login()}
                                                        disabled={socialLoading}
                                                        suppressHydrationWarning
                                                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#425586] disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 shadow-sm"
                                                    >
                                                        <GoogleIcon />
                                                        <span>Continue with Google</span>
                                                    </button>

                                                    {/* <button
                                                    onClick={handleFBLogin}
                                                    disabled={socialLoading}
                                                    className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#425586] disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 shadow-sm"
                                                >
                                                    <FaFacebookSquare size={20} color="#1877F2" />
                                                    <span>Continue with Facebook</span>
                                                </button> */}
                                                </div>

                                                {/* Divider */}
                                                <div className="relative my-6">
                                                    <div className="absolute inset-0 flex items-center">
                                                        <div className="w-full border-t border-gray-200"></div>
                                                    </div>
                                                    <div className="relative flex justify-center text-sm">
                                                        <span className="px-4 bg-white text-gray-500 font-medium">or continue with email</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Form Content */}
                                        {children}
                                    </div>
                                </div>

                                {/* Right Side - Image */}
                                <div className="relative bg-gradient-to-br from-[#425586] to-[#7B68EE] p-8 lg:p-12 order-1 lg:order-2 min-h-[400px] lg:min-h-[600px]">
                                    <div className="h-full flex flex-col items-center justify-center text-white">
                                        {/* Pattern overlay */}
                                        <div className="absolute inset-0 opacity-10">
                                            <div className="absolute inset-0" style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                                            }}></div>
                                        </div>

                                        <div className="relative z-10 text-center">
                                            <div className="mb-8">
                                                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6">
                                                    <Image
                                                        src="/img/logo.png"
                                                        alt="My Life My Story Logo"
                                                        width={180}
                                                        height={120}
                                                        className="mx-auto"
                                                        priority
                                                    />
                                                </div>
                                            </div>

                                            <h2 className="text-3xl font-bold mb-4">
                                                Preserve Your Legacy
                                            </h2>

                                            <p className="text-white/90 text-lg mb-8 max-w-md mx-auto">
                                                Create lasting memories and share your story with future generations in a meaningful way.
                                            </p>

                                            <div className="space-y-4 max-w-xs mx-auto">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                                                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                    <div className="text-left">
                                                        <div className="font-semibold text-white">Personal Stories</div>
                                                        <div className="text-sm text-white/80">Share your unique journey</div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                                                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm3 1h6v4H7V5zm6 6H7v2h6v-2z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                    <div className="text-left">
                                                        <div className="font-semibold text-white">Digital Memorial</div>
                                                        <div className="text-sm text-white/80">Forever preserved online</div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                                                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                                                        </svg>
                                                    </div>
                                                    <div className="text-left">
                                                        <div className="font-semibold text-white">Trusted Contacts</div>
                                                        <div className="text-sm text-white/80">Share with loved ones</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <Footer />
            </div>
        </div>
    );
}