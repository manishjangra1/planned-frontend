// Complete list of all features available in the system
// This will be used by admin to manage features for each plan

export interface SystemFeature {
  id: string;
  name: string;
  description: string;
  category: 'obituary' | 'media' | 'sharing' | 'storage' | 'support' | 'advanced';
  icon?: string;
}

export const ALL_SYSTEM_FEATURES: SystemFeature[] = [
  // Obituary Features
  {
    id: 'trifold_obituary',
    name: 'Trifold Obituary',
    description: 'Create professional trifold obituary brochures',
    category: 'obituary',
  },
  {
    id: 'booklet_obituary',
    name: 'Booklet Obituary',
    description: 'Design multi-page booklet obituaries',
    category: 'obituary',
  },
  {
    id: 'voice_obituary',
    name: 'Voice Obituary',
    description: 'Record and share audio obituaries',
    category: 'obituary',
  },
  {
    id: 'video_obituary',
    name: 'Video Obituary',
    description: 'Create video memorial tributes',
    category: 'obituary',
  },
  {
    id: 'death_notice',
    name: 'Death Notice',
    description: 'Create and publish professional death notices',
    category: 'obituary',
  },
  
  // Media Features
  {
    id: 'photo_slideshow',
    name: 'Photo Slideshow',
    description: 'Create photo slideshows with music',
    category: 'media',
  },
  {
    id: 'gallery',
    name: 'Media Gallery',
    description: 'Upload and organize photos and videos',
    category: 'media',
  },
  {
    id: 'timeline',
    name: 'Life Timeline',
    description: 'Create interactive life event timelines',
    category: 'media',
  },
  {
    id: 'unlimited_photos',
    name: 'Unlimited Photos',
    description: 'Upload unlimited number of photos',
    category: 'media',
  },
  {
    id: 'video_upload',
    name: 'Video Upload',
    description: 'Upload and store video memories',
    category: 'media',
  },
  {
    id: 'audio_recording',
    name: 'Audio Recording',
    description: 'Record and save audio messages',
    category: 'media',
  },
  
  // Sharing Features
  {
    id: 'qr_code',
    name: 'QR Code Sharing',
    description: 'Generate QR codes for easy memorial sharing',
    category: 'sharing',
  },
  {
    id: 'memorial_page',
    name: 'Public Memorial Page',
    description: 'Create a public memorial webpage',
    category: 'sharing',
  },
  {
    id: 'trusted_contacts',
    name: 'Trusted Contacts',
    description: 'Designate trusted contacts to manage memorial',
    category: 'sharing',
  },
  {
    id: 'social_sharing',
    name: 'Social Media Sharing',
    description: 'Share memorials on social media platforms',
    category: 'sharing',
  },
  {
    id: 'email_notifications',
    name: 'Email Notifications',
    description: 'Send email notifications to contacts',
    category: 'sharing',
  },
  
  // Storage Features
  {
    id: 'basic_storage',
    name: 'Basic Storage (1GB)',
    description: 'Basic cloud storage for media files',
    category: 'storage',
  },
  {
    id: 'standard_storage',
    name: 'Standard Storage (10GB)',
    description: 'Standard cloud storage for media files',
    category: 'storage',
  },
  {
    id: 'premium_storage',
    name: 'Premium Storage (50GB)',
    description: 'Premium cloud storage for media files',
    category: 'storage',
  },
  {
    id: 'unlimited_storage',
    name: 'Unlimited Storage',
    description: 'Unlimited cloud storage for all media',
    category: 'storage',
  },
  
  // Support Features
  {
    id: 'email_support',
    name: 'Email Support',
    description: 'Basic email support',
    category: 'support',
  },
  {
    id: 'priority_support',
    name: 'Priority Support',
    description: '24/7 priority customer support',
    category: 'support',
  },
  {
    id: 'phone_support',
    name: 'Phone Support',
    description: 'Direct phone support line',
    category: 'support',
  },
  {
    id: 'dedicated_support',
    name: 'Dedicated Support',
    description: 'Dedicated account manager',
    category: 'support',
  },
  
  // Advanced Features
  {
    id: 'pdf_export',
    name: 'PDF Export',
    description: 'Export obituaries as PDF documents',
    category: 'advanced',
  },
  {
    id: 'custom_themes',
    name: 'Custom Themes',
    description: 'Access to premium memorial themes',
    category: 'advanced',
  },
  {
    id: 'advanced_editing',
    name: 'Advanced Editing',
    description: 'Advanced photo and video editing tools',
    category: 'advanced',
  },
  {
    id: 'ai_assistance',
    name: 'AI Writing Assistant',
    description: 'AI-powered content suggestions',
    category: 'advanced',
  },
  {
    id: 'backup_restore',
    name: 'Backup & Restore',
    description: 'Automatic backup and restore functionality',
    category: 'advanced',
  },
  {
    id: 'multiple_memorials',
    name: 'Multiple Memorials',
    description: 'Create memorials for multiple people',
    category: 'advanced',
  },
  {
    id: 'scheduled_release',
    name: 'Scheduled Release',
    description: 'Schedule memorial release for specific dates',
    category: 'advanced',
  },
  {
    id: 'analytics',
    name: 'Memorial Analytics',
    description: 'View analytics and visitor statistics',
    category: 'advanced',
  },
];

// Helper function to get features by category
export const getFeaturesByCategory = (category: SystemFeature['category']): SystemFeature[] => {
  return ALL_SYSTEM_FEATURES.filter(feature => feature.category === category);
};

// Helper function to get feature by ID
export const getFeatureById = (id: string): SystemFeature | undefined => {
  return ALL_SYSTEM_FEATURES.find(feature => feature.id === id);
};

// Categories for grouping in UI
export const FEATURE_CATEGORIES = [
  { id: 'obituary', name: 'Obituary Features', color: 'blue' },
  { id: 'media', name: 'Media & Content', color: 'purple' },
  { id: 'sharing', name: 'Sharing & Access', color: 'green' },
  { id: 'storage', name: 'Storage', color: 'orange' },
  { id: 'support', name: 'Customer Support', color: 'red' },
  { id: 'advanced', name: 'Advanced Features', color: 'indigo' },
];