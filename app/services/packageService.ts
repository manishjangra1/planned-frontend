import ApiConfig from "./apiConfig";
import instance from "./interceptor";

export interface PackageFeatures {
  trifoldObituary: boolean;
  bookletObituary: boolean;
  voiceRecording: boolean;
  videoRecording: boolean;
  photoSlideshow: boolean;
  slideshowPhotos: number;
  qrCode: boolean;
  memorialPageYears: number;
  downloadLimit: number;
  gracePeriodDays: number;
  deathNotice: boolean;
}

export interface PackageRestrictions {
  requiresMaintenanceFee: boolean;
  maintenanceFeeGraceDays: number;
  allowsEditing: boolean;
  allowsDownloadWithoutSubscription: boolean;
}

export interface Package {
  _id: string;
  name: string;
  displayName: string;
  price: number;
  monthlyFee: number;
  requiresSubscription: boolean;
  features: PackageFeatures;
  restrictions: PackageRestrictions;
  sortOrder: number;
  isActive: boolean;
}

export interface Subscription {
  _id: string;
  user: string;
  package: Package;
  packageName: string;
  status: 'active' | 'cancelled' | 'expired' | 'past_due' | 'grace_period' | 'deceased';
  purchasePrice: number;
  monthlyFee: number;
  startDate: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelledAt?: string;
  gracePeriodEnd?: string;
  deathNotificationDate?: string;
  memorialPageActiveUntil?: string;
  isDeceased: boolean;
  downloadCount: number;
  lastDownloadDate?: string;
  canEdit: boolean;
  canDownload: boolean;
  canAccessQRCode: boolean;
  canAccessSlideshow: boolean;
  canAccessMemorialPage: boolean;
}

export interface SubscriptionAccess {
  subscription: Subscription;
  canEdit: boolean;
  canDownload: boolean;
  canAccessQRCode: boolean;
  canAccessSlideshow: boolean;
  canAccessMemorialPage: boolean;
  downloadsRemaining: number;
  isInGracePeriod: boolean;
  daysUntilExpiry: number | null;
}

export interface FeatureAccess {
  hasAccess: boolean;
  feature: string;
  reason: string | null;
}

class PackageService {
  // Get all available packages
  async getPackages() {
    try {
      const response = await instance.get(`${ApiConfig.base}/packages`);
      return response.data.data;
    } catch (error: any) {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error fetching packages:', error?.message || 'Unknown error');
      throw error;
    }
  }

  // Get single package details
  async getPackageById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.base}/packages/${id}`);
      return response.data.data;
    } catch (error: any) {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error fetching package:', error);
      throw error;
    }
  }

  // Get user's current subscription
  async getCurrentSubscription(userId?: string): Promise<SubscriptionAccess | null> {
    try {
      const url = userId ? `${ApiConfig.base}/subscription?userId=${userId}` : `${ApiConfig.base}/subscription`;
      const response = await instance.get(url);
      return response.data.data;
    } catch {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error fetching subscription:', error);
      return null;
    }
  }

  // Apply promo code. Trust backend only. Pass maintenanceFee when plan has monthly fee.
  async applyPromoCode(
    code: string,
    planPrice: number,
    maintenanceFee?: number
  ): Promise<{
    success: boolean;
    message?: string;
    data?: {
      originalPrice: number;
      discount: number;
      finalPrice: number;
      oneTimeOriginalPrice?: number;
      oneTimeFinalPrice?: number;
      oneTimeDiscount?: number;
      subscriptionOriginalPrice?: number;
      subscriptionFinalPrice?: number;
      subscriptionDiscount?: number;
      promoId: string;
      discountType?: 'percentage' | 'flat';
      discountValue?: number;
      applicableTo?: 'one_time' | 'subscription' | 'both';
      subscriptionDiscountMonths?: number | null;
    };
  }> {
    try {
      const body: { code: string; planPrice: number; maintenanceFee?: number } = { code, planPrice };
      if (maintenanceFee != null && maintenanceFee >= 0) body.maintenanceFee = maintenanceFee;
      const response = await instance.post(ApiConfig.promoApply, body);
      const data = response.data?.data;
      if (data && typeof data.promoId === 'string') {
        return { success: true, data };
      }
      return { success: false, message: 'Invalid response' };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to apply promo code';
      return { success: false, message };
    }
  }

  // Purchase a package (optionally with promoId from applyPromoCode)
  async purchasePackage(packageId: string, paymentMethodId?: string, promoId?: string) {
    try {
      const body: { packageId: string; paymentMethodId?: string; promoId?: string } = {
        packageId,
        paymentMethodId
      };
      if (promoId) body.promoId = promoId;
      const response = await instance.post(`${ApiConfig.plans}/purchase`, body);
      return response.data;
    } catch (error: any) {
      // Re-throw with more context - no console.error to avoid Next.js warnings
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  }

  // Change package (upgrade/downgrade)
  async changePackage(newPackageId: string) {
    try {
      const response = await instance.post(`${ApiConfig.plans}/upgrade`, {
        newPackageId
      });
      return response.data; // Return the full response for direct upgrades
    } catch (error: any) {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error changing package:', error?.message || 'Unknown error');
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  }

  // Cancel subscription
  async cancelSubscription() {
    try {
      const response = await instance.post(`${ApiConfig.base}/subscription/cancel`);
      return response.data.data;
    } catch (error: any) {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error cancelling subscription:', error);
      throw error;
    }
  }

  // Submit death notification
  async submitDeathNotification(userId: string, deathCertificateUrl: string) {
    try {
      const response = await instance.post(`${ApiConfig.base}/subscription/death-notification`, {
        userId,
        deathCertificateUrl
      });
      return response.data.data;
    } catch (error: any) {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error submitting death notification:', error);
      throw error;
    }
  }

  // Track download
  async trackDownload(contentType: string, contentId: string) {
    try {
      const response = await instance.post(`${ApiConfig.base}/subscription/track-download`, {
        contentType,
        contentId
      });
      return response.data.data;
    } catch (error: any) {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error tracking download:', error);
      throw error;
    }
  }

  // Check feature access
  async checkFeatureAccess(feature: string, userId?: string): Promise<FeatureAccess> {
    try {
      const url = userId
        ? `${ApiConfig.base}/subscription/check-access/${feature}?userId=${userId}`
        : `${ApiConfig.base}/subscription/check-access/${feature}`;
      const response = await instance.get(url);
      return response.data.data;
    } catch {
      // Removed console.error to avoid Next.js warnings
      // Error:('Error checking feature access:', error);
      return {
        hasAccess: false,
        feature,
        reason: 'Failed to check access'
      };
    }
  }

  // Helper method to check if user has specific package tier
  async hasPackageTier(requiredTier: string): Promise<boolean> {
    const subscription = await this.getCurrentSubscription();
    if (!subscription) return false;

    const tiers = ['Basic', 'Tier One', 'Tier Two', 'Tier Three', 'Tier Four'];
    const userTierIndex = tiers.indexOf(subscription.subscription.packageName);
    const requiredTierIndex = tiers.indexOf(requiredTier);

    return userTierIndex >= requiredTierIndex;
  }

  // Helper method to check if user can record voice
  async canRecordVoice(): Promise<boolean> {
    const subscription = await this.getCurrentSubscription();
    if (!subscription) return false;
    return subscription.subscription.package.features.voiceRecording;
  }

  // Helper method to check if user can record video
  async canRecordVideo(): Promise<boolean> {
    const subscription = await this.getCurrentSubscription();
    if (!subscription) return false;
    return subscription.subscription.package.features.videoRecording;
  }

  // Helper method to check if user can download
  async canDownload(): Promise<boolean> {
    const subscription = await this.getCurrentSubscription();
    if (!subscription) return false;
    return subscription.canDownload && subscription.downloadsRemaining > 0;
  }

  // Helper method to get downloads remaining
  async getDownloadsRemaining(): Promise<number> {
    const subscription = await this.getCurrentSubscription();
    if (!subscription) return 0;
    return subscription.downloadsRemaining;
  }

  // Helper method to check if user can edit
  async canEdit(): Promise<boolean> {
    const subscription = await this.getCurrentSubscription();
    if (!subscription) return false;
    return subscription.canEdit;
  }

  // Helper to format package price
  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  }

  // Helper to get package color scheme
  getPackageColor(packageName: string): { primary: string; secondary: string; gradient: string } {
    const colors = {
      'Basic': {
        primary: '#6B7280',
        secondary: '#E5E7EB',
        gradient: 'from-gray-400 to-gray-600'
      },
      'Tier One': {
        primary: '#3B82F6',
        secondary: '#DBEAFE',
        gradient: 'from-blue-400 to-blue-600'
      },
      'Tier Two': {
        primary: '#10B981',
        secondary: '#D1FAE5',
        gradient: 'from-green-400 to-green-600'
      },
      'Tier Three': {
        primary: '#8B5CF6',
        secondary: '#EDE9FE',
        gradient: 'from-purple-400 to-purple-600'
      },
      'Tier Four': {
        primary: '#F59E0B',
        secondary: '#FEF3C7',
        gradient: 'from-amber-400 to-amber-600'
      }
    };

    return colors[packageName] || colors['Basic'];
  }
}

const packageServiceInstance = new PackageService();
export default packageServiceInstance;