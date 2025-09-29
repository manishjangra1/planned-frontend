import { Image, FileText, Music, Video as VideoIcon } from "lucide-react";
import { z } from "zod";

export const tabs = ["image", "video", "text", "audio"];

export const PLANS: Plan[] = [
  {
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      "Create 1 Will",
      "Basic Digital Signature",
      "Limited Storage",
      "Email Support (Standard)",
    ],
    ctaText: "Start for Free",
  },
  {
    name: "Premium",
    monthlyPrice: 499,
    yearlyPrice: 5089, // $499 * 12 * 0.85 = ~$5089 (15% discount)
    features: [
      "Unlimited Wills",
      "Advanced Digital Signatures",
      "Secure Cloud Storage",
      "Priority Email & Chat Support",
      "Legal Review (if applicable)",
    ],
    ctaText: "Upgrade to Premium",
  },
];

export const ALLOWED_FILE_TYPES = {
  video: [
    "video/mp4",
    "video/webm",
    "video/ogg",
    "video/quicktime",
    "video/x-m4v",
  ],
  image: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  audio: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/flac"],
  text: [
    "text/plain",
    "text/csv",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/rtf"
  ],
};

// roles: Admin, trusted_contact, user (adjust as per your app)
export const clientRouteRoles: { [path: string]: string[] } = {
  "/admin": ["Admin"],
  "/trusted-contacts": ["Admin", "trusted_contact"],
  "/update-password": ["Admin", "trusted_contact", "user"],
  "/payment-settings": ["Admin", "trusted_contact", "user"],
  "/plans": ["Admin", "trusted_contact", "user"],
  "/profile-settings": ["Admin", "trusted_contact", "user"],
  "/my-preview": ["Admin", "trusted_contact", "user"],
  "/slideshow": ["Admin", "trusted_contact", "user"],
  "/timeline": ["Admin", "trusted_contact", "user"],
  "/gallery": ["Admin", "trusted_contact", "user"],
  "/dashboard": ["user"],
  // Add more as needed
};



export const tabsValue = [
  { id: 'image', label: 'Image', icon: Image },
  { id: 'video', label: 'Video', icon: VideoIcon },
  { id: 'text', label: 'Text', icon: FileText },
  { id: 'audio', label: 'Audio', icon: Music }
];

export const contentDataSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  file: z.any().optional(),
  files: z.array(z.any()).optional(),
  contentType: z.string().optional(),
  textContent: z.string().optional(),
});

export const ITEMS_PER_PAGE = 6;
