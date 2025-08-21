// utils/planAccess.ts

type PlanName = 'Free' | 'Basic' | 'Tier One' | 'Tier Two' | 'Tier Three' | 'Tier Four';

type Features =
  | 'trifold_obituary'
  | 'voice_obituary'
  | 'video_obituary'
  | 'photo_slideshow'
  | 'qr_code'
  | 'memorial_page';

export const planFeatureAccess: Record<PlanName, Features[]> = {
  Free: [],
  Basic: ['trifold_obituary', 'photo_slideshow', 'qr_code'],
  'Tier One': ['voice_obituary', 'trifold_obituary', 'photo_slideshow', 'qr_code'],
  'Tier Two': ['video_obituary', 'trifold_obituary', 'photo_slideshow', 'qr_code'],
  'Tier Three': [
    'voice_obituary',
    'trifold_obituary',
    'photo_slideshow',
    'qr_code',
    'memorial_page',
  ],
  'Tier Four': [
    'video_obituary',
    'trifold_obituary',
    'photo_slideshow',
    'qr_code',
    'memorial_page',
  ],
};
