import {
  User,
  Images,
  Play,
  Clock,
  CreditCard,
  Settings,
  Users,
  Lock,
  UserRoundSearch,
  Timer,
  BookText,
  Mic,
  VideoIcon,
  Map,
  MessageSquareWarning,
  BadgeDollarSign,
  HandCoins,
  Landmark,
  HelpCircle,
  ToggleLeft,
  LayoutDashboard,
  Archive,
  Mail,
  ShieldCheck,
} from "lucide-react";

// Route roles configuration
export const clientRouteRoles: Record<string, string[]> = {
  "/admin": ["admin", "sub_admin", "subadmin"],
  "/trusted-contacts": ["trusted_contact", "legacy_creator"],
  "/update-password": ["admin", "sub_admin", "subadmin", "trusted_contact", "legacy_creator"],
  "/payment-settings": ["admin", "sub_admin", "subadmin", "trusted_contact", "legacy_creator"],
  "/plans": ["admin", "sub_admin", "subadmin", "trusted_contact", "legacy_creator"],
  "/profile-settings": ["legacy_creator"],
  "/my-preview": ["admin", "sub_admin", "subadmin", "trusted_contact", "legacy_creator"],
  "/slideshow": ["legacy_creator"],
  "/timeline": ["legacy_creator"],
  "/gallery": ["legacy_creator", "admin", "sub_admin", "subadmin"],
  "/dashboard": ["legacy_creator"],
  "/legacy-creators": ["trusted_contact", "legacy_creator"],
  "/request": ["trusted_contact", "legacy_creator"],
  "/content-manage": ["admin", "sub_admin", "subadmin"],
  "/mass-mail": ["admin", "sub_admin", "subadmin"],
  "/support-tickets": ["admin", "sub_admin", "subadmin", "trusted_contact", "legacy_creator"],
  "/vault": ["legacy_creator"],
  "/financial-advisors": ["legacy_creator", "trusted_contact"],
  "/financial-advisor-requests": ["legacy_creator", "trusted_contact"],
  "/manage-subadmins": ["admin", "sub_admin", "subadmin"],
  "/users": ["admin", "sub_admin", "subadmin"],
  "/manage-plan": ["admin", "sub_admin", "subadmin"],
  "/feature-management": ["admin", "sub_admin", "subadmin"],
  "/all-transactions": ["admin", "sub_admin", "subadmin"],
  "/reports": ["admin", "sub_admin", "subadmin"],
  "/compliance-dashboard": ["admin", "sub_admin", "subadmin"],
  "/template-builder": ["admin", "sub_admin", "subadmin"],
  "/template-builder/create": ["admin", "sub_admin", "subadmin"],
  "/template-builder/edit": ["admin", "sub_admin", "subadmin"],
  "/obituary/death-notice": ["legacy_creator"],
};

// Legacy Creator sidebar items
export const legacyCreatorItems: SidebarItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    url: "/dashboard",
  },
  {
    id: "profile",
    label: "Profile Settings",
    icon: User,
    url: "/profile-settings",
    // requiredFeature: "memorial_page",
  },
  {
    id: "gallery",
    label: "Gallery",
    icon: Images,
    url: "/gallery",
  },
  {
    id: "vault",
    label: "Vault",
    icon: Archive,
    url: "/vault",
  },
  {
    id: "slideshow",
    label: "SlideShow",
    icon: Play,
    url: "/slideshow",
    requiredFeature: "photo_slideshow",
  },
  {
    id: "timeline",
    label: "Timeline",
    icon: Clock,
    url: "/timeline",
    requiredFeature: "timeline",
  },
  {
    id: "plans",
    label: "Plans & Subscriptions",
    icon: CreditCard,
    url: "/plans",
  },
  {
    id: "trancations",
    label: "Transactions",
    icon: Landmark,
    url: "/user-transactions",
  },
  {
    id: "support-tickets",
    label: "Support Tickets",
    icon: HelpCircle,
    url: "/support-tickets",
  },
  {
    id: "obituary",
    label: "Obituary",
    icon: BookText,
    subItems: [
      {
        id: "trifold-obituary",
        label: "Trifold Obituary",
        icon: Map,
        url: "/obituary/trifold",
        requiredFeature: "trifold_obituary",
      },
      {
        id: "booklet",
        label: "Booklet",
        icon: BookText,
        url: "/obituary/booklet",
        requiredFeature: "booklet_obituary"
      },
      {
        id: "voice-obituary",
        label: "Voice Obituary",
        icon: Mic,
        url: "/obituary/voice",
        requiredFeature: "voice_obituary",
      },
      {
        id: "video-obituary",
        label: "Video Obituary",
        icon: VideoIcon,
        url: "/obituary/video",
        requiredFeature: "video_obituary",
      },
    ],
    
  },
    {
    id: "death-notice",
    label: "Death Notice",
    icon: Map,
    url: "/obituary/death-notice",
    requiredFeature: "death_notice",
      },
  {
    id: "financial-advisors",
    label: "Financial Advisors",
    icon: BadgeDollarSign,
    subItems: [
      {
        id: "financial-advisors-list",
        label: "legacy Advisors",
        icon: Users,
        url: "/financial-advisors",
      },
      {
        id: "financial-advisor-requests",
        label: "My Invitations",
        icon: Timer,
        url: "/financial-advisor-requests",
      },
    ],
  },
  {
    id: "trustee",
    label: "Trusted Contacts",
    icon: UserRoundSearch,
    subItems: [
      {
        id: "legacy_creators",
        label: "Legacy Creators",
        icon: Users,
        url: "/legacy-creators",
      },
      {
        id: "requests",
        label: "My Invitations",
        icon: Timer,
        url: "/request",
      },
      {
        id: "trusted_contacts",
        label: "Invite Trusted Contacts",
        icon: Users,
        url: "/trusted-contacts",
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    subItems: [
      {
        id: "password",
        label: "Update Password",
        icon: Lock,
        url: "/update-password",
      },
    ],
  },
];

// Admin sidebar items
export const adminItems: SidebarItem[] = [
  {
    id: "manage_content",
    label: "Content Management",
    icon: Users,
    url: "/content-manage",
  },
  {
    id: "compliance_dashboard",
    label: "Compliance Dashboard",
    icon: ShieldCheck,
    url: "/compliance-dashboard",
  },
  {
    id: "manage_templates",
    label: "Manage Templates",
    icon: LayoutDashboard,
    url: "/manage-templates",
  },
  { id: "manage_gallery", label: "Gallery", icon: Images, url: "/gallery" },
  {
    id: "manage_users",
    label: "All Legacy Creators",
    icon: Users,
    url: "/users",
  },
  // {
  //   id: "trustees",
  //   label: "All Trustees",
  //   icon: UserRoundSearch,
  //   url: "/trustees",
  // },
  {
    id: "manage_plans",
    label: "Manage Plans",
    icon: BadgeDollarSign,
    url: "/manage-plan",
  },
  {
    id: "manage_features",
    label: "Feature Management",
    icon: ToggleLeft,
    url: "/feature-management",
  },
  {
    id: "manage_transactions",
    label: "All Transactions",
    icon: HandCoins,
    url: "/all-transactions",
  },
  {
    id: "manage_reports",
    label: "All Reports",
    icon: MessageSquareWarning,
    url: "/reports",
  },
  // {
  //   id: "compliance_dashboard",
  //   label: "Compliance Dashboard",
  //   icon: ShieldCheck,
  //   url: "/compliance-dashboard",
  // },
  {
    id: "manage_campaigns",
    label: "Campaigns",
    icon: Mail,
    url: "/mass-mail",
  },
  // Support Tickets — hidden for now
  // {
  //   id: "manage_support_tickets",
  //   label: "Support Tickets",
  //   icon: HelpCircle,
  //   url: "/support-tickets",
  // },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    subItems: [
      {
        id: "password",
        label: "Update Password",
        icon: Lock,
        url: "/update-password",
      },
      {
        id: "manage_subadmins",
        label: "Manage Sub-Admins",
        icon: Users,
        url: "/manage-subadmins",
      },
    ],
  },
];

// Trusted Contact sidebar items
export const trustedContactItems: SidebarItem[] = [
  {
    id: "legacy_creator",
    label: "Legacy Creators",
    icon: Users,
    url: "/legacy-creators",
  },
  {
    id: "request",
    label: "Requests",
    icon: Timer,
    url: "/request",
  },
  {
    id: "support-tickets",
    label: "Support Tickets",
    icon: HelpCircle,
    url: "/support-tickets",
  },
  {
    id: "financial-advisors",
    label: "Financial Advisors",
    icon: BadgeDollarSign,
    subItems: [
      {
        id: "financial-advisors-list",
        label: "legacy Advisors",
        icon: Users,
        url: "/financial-advisors",
      },
      {
        id: "financial-advisor-requests",
        label: "My Invitations",
        icon: Timer,
        url: "/financial-advisor-requests",
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    subItems: [
      {
        id: "password",
        label: "Update Password",
        icon: Lock,
        url: "/update-password",
      },
    ],
  },
];

// Default routes for different roles
export const defaultRoutes = {
  admin: "/content-manage",
  sub_admin: "/content-manage",
  subadmin: "/content-manage",
  trusted_contact: "/legacy-creators",
  legacy_creator: "/dashboard",
};
