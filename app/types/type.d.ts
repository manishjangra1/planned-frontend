declare global {
  interface LogoProps {
    href?: string;
    src?: string;
    alt?: string;
    width?: number;
    height?: number;
    tagline?: string;
    className?: string;
  }

  interface UserData {
    fullname: string;
    email: string;
    username: string;
    password: string;
    checkbox: number;
  }

  interface CaptureMediaTypes {
    setOpenCaptureType: (value: any) => void;
    setCapturedFile: (value: any) => void;
  }

  interface ErrorData {
    fullname?: string;
    email?: string;
    username?: string;
    password?: string;
    checkbox?: string;
    api?: string;
  }

  interface UserDataSignIn {
    email: string;
    password: string;
  }

  interface ErrorDataSignIn {
    email?: string;
    password?: string;
    api?: string;
  }

  interface ErrorDataUpdateProfile {
    fullname?: string;
    username?: string;
  }

  interface ErrorPasswordProfile {
    currPassword?: string;
    newPassword?: string;
    newConfirmPassword?: string;
  }

  interface PersonalInfoError {
    fullname?: string;
    callName?: string;
    day?: string;
    month?: string;
    year?: string;
  }

  interface ContactInfoError {
    address?: string;
    phone?: string;
  }

  interface RegistorInfo {
    name: string;
    email: string;
  }

  type Member = {
    _id: string;
    name: string;
    percentage: number;
    type: string;
  };

  interface LoginErrors {
    email?: string;
    password?: string;
    api?: string;
  }

  interface LoginFormData {
    email: string;
    password: string;
  }

  interface Plan {
    name: string;
    monthlyPrice: number;
    yearlyPrice: number;
    features: string[];
    ctaText: string;
  }

  interface SignupFormData {
    fullname: string;
    email: string;
    password: string;
    confirmPassword: string;
  }

  interface SignupErrors {
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    api?: string;
  }

  interface SidebarItem {
    id: string;
    label: string;
    icon: any; // Changed from LucideIcon to any // Changed from LucideIcon to any
    url?: string;
    subItems?: SidebarItem[];
    requiredFeature?: string;
    isLocked?: boolean;
    lockReason?: string;
  }

  interface SidebarProps {
    showLogoutDialog: boolean;
    setShowLogoutDialog: React.Dispatch<React.SetStateAction<boolean>>;
    onCloseOverlay?: () => void;
  }

  interface UserInfo {
    role: string;
    name?: string;
    permissions?: string[];
  }

  type UserRole = "admin" | "sub_admin" | "legacy_creator" | "trusted_contact";

  interface SidebarState {
    isLoggingOut: boolean;
    sidebarCollapsed: boolean;
    activeSection: string;
    activeSubSection: string;
    expandedSections: string[];
    isHydrated: boolean;
  }

  interface Window {
    FB: any;
  }
}

export { };
