import ApiConfig from "./apiConfig";
import instance from "./interceptor";

class AppService {
  async getNotifications(params?: { limit?: number; skip?: number; unreadOnly?: boolean }) {
    try {
      console.log('[AppService] Fetching notifications with params:', params);
      const response = await instance.get(`${ApiConfig.notifications}`, { params });
      console.log('[AppService] GetNotifications Response:', response.data);
      return response;
    } catch (error: any) {
      console.error('[AppService] GetNotifications Error:', error);
      return error.response;
    }
  }

  async markNotificationAsRead(id: string) {
    try {
      console.log('[AppService] Marking notification as read:', id);
      const response = await instance.put(`${ApiConfig.notifications}/${id}/read`);
      console.log('[AppService] MarkAsRead Response:', response.data);
      return response;
    } catch (error: any) {
      console.error('[AppService] MarkAsRead Error:', error);
      return error.response;
    }
  }

  async markAllNotificationsAsRead() {
    try {
      const response = await instance.put(`${ApiConfig.notificationsReadAll}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async signUp(payload: any) {
    try {
      const response = await instance.post(`${ApiConfig.signup}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async signIn(payload: any) {
    try {
      const response = await instance.post(`${ApiConfig.signin}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async loginWithGoogle(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.loginWithGoogle}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }
  async loginWithFacebook(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.loginWithFacebook}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updatePassword(payload: any) {
    try {
      const response = await instance.patch(
        `${ApiConfig.updatePassword}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async signOut() {
    try {
      const response = await instance.post(`${ApiConfig.signout}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async verifyUserEmail(token: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.verifyEmail}?token=${token}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async refreshToken(token: string) {
    try {
      const response = await instance.get(`${ApiConfig.refreshToken}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async resendVerificationEmail(email: string) {
    try {
      const response = await instance.post(
        `${ApiConfig.resendVerificationEmail}`,
        { email }
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async verifyUserResetPasswordToken(token: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.verifyResPassToken}?token=${token}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async ForgotPassword(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.forgotPassword}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async ResetPasswordField(Payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.resetPasswordField}`,
        Payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // trusted contacts
  async addTrustedContacts(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.trustedContacts}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getTrustedContacts() {
    try {
      const response = await instance.get(`${ApiConfig.trustedContacts}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteTrustedContact(id: string) {
    try {
      const response = await instance.delete(
        `${ApiConfig.trustedContacts}/${id}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // New invitation management methods
  async getReceivedInvitations() {
    try {
      const response = await instance.get(`${ApiConfig.trustedContacts}/received-invitations`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async acceptInvitation(payload: { legacyCreatorId: string; invitationToken: string }) {
    try {
      const response = await instance.post(`${ApiConfig.trustedContacts}/invitations/accept`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async rejectInvitation(payload: { legacyCreatorId: string; invitationToken: string }) {
    try {
      const response = await instance.post(`${ApiConfig.trustedContacts}/invitations/reject`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // get UserInfo
  async getUserInfo() {
    try {
      const response = await instance.get(`${ApiConfig.getUserInfo}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // update UserProfile

  async updateUserProfile(payload: any) {
    try {
      const response = await instance.patch(
        `${ApiConfig.getUserInfo}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // media
  async addMedia(payload: any, onUploadProgress?: (progress: number) => void) {
    try {
      // Validate file before upload
      if (payload instanceof FormData) {
        const file = payload.get('file') as File;
        if (file) {
          // Basic file validation
          if (file.size === 0) {
            throw new Error('File is empty');
          }

          // Get content type from FormData to determine appropriate limit
          const contentType = payload.get('contentType') as string;
          let maxSizeMB = 50; // Default limit (images)

          if (contentType === 'image') {
            maxSizeMB = 50; // 50MB for images
          } else if (contentType === 'video') {
            maxSizeMB = 500; // 500MB for videos
          } else if (contentType === 'audio') {
            maxSizeMB = 50; // 50MB for audio
          } else if (contentType === 'text') {
            maxSizeMB = 10; // 10MB for text
          }

          const fileSizeMB = file.size / (1024 * 1024);
          if (fileSizeMB > maxSizeMB) {
            throw new Error(`File size (${fileSizeMB.toFixed(1)}MB) exceeds the ${maxSizeMB}MB limit for ${contentType} files`);
          }
        }
      }

      const config = {
        onUploadProgress: (progressEvent: any) => {
          if (progressEvent.total && onUploadProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onUploadProgress(percentCompleted);
          }
        },
      };

      const response = await instance.post(`${ApiConfig.media}`, payload, config);
      return response;
    } catch (error: any) {
      // Enhanced error handling
      if (error.message?.includes('File size')) {
        throw new Error(error.message);
      }
      if (error.message?.includes('File is empty')) {
        throw new Error(error.message);
      }
      if (error.response?.status === 413) {
        throw new Error('File is too large for upload');
      }
      if (error.response?.status === 415) {
        throw new Error('Unsupported file type');
      }
      return error.response;
    }
  }

  // multiple media upload
  async addMultipleMedia(payload: any, onUploadProgress?: (progress: number) => void) {
    try {
      // Validate multiple files before upload
      if (payload instanceof FormData) {
        const files = payload.getAll('files') as File[];
        if (files.length > 0) {
          // Get content type from FormData to determine appropriate limits
          const contentType = payload.get('contentType') as string;
          const maxFiles = contentType === 'image' ? 10 : 20;
          if (files.length > maxFiles) {
            throw new Error(contentType === 'image'
              ? 'Too many files. Maximum allowed: 10 images at a time'
              : 'Too many files. Maximum allowed: 20');
          }
          let maxFileSizeMB = 50; // Default limit (images)

          if (contentType === 'image') {
            maxFileSizeMB = 50; // 50MB for images
          } else if (contentType === 'video') {
            maxFileSizeMB = 500; // 500MB for videos
          } else if (contentType === 'audio') {
            maxFileSizeMB = 50; // 50MB for audio
          } else if (contentType === 'text') {
            maxFileSizeMB = 10; // 10MB for text
          }

          // Check each file
          for (const file of files) {
            if (file.size === 0) {
              throw new Error(`File "${file.name}" is empty`);
            }

            const fileSizeMB = file.size / (1024 * 1024);
            if (fileSizeMB > maxFileSizeMB) {
              throw new Error(`File "${file.name}" (${fileSizeMB.toFixed(1)}MB) exceeds the ${maxFileSizeMB}MB limit for ${contentType} files`);
            }
          }

          // Check total size - 2GB limit for multiple uploads
          const totalSizeMB = files.reduce((sum, file) => sum + file.size, 0) / (1024 * 1024);
          const maxTotalSizeMB = 2 * 1024; // 2GB total limit
          if (totalSizeMB > maxTotalSizeMB) {
            throw new Error(`Total file size (${totalSizeMB.toFixed(1)}MB) exceeds the 2GB limit for multiple uploads`);
          }
        }
      }

      const config = {
        onUploadProgress: (progressEvent: any) => {
          if (progressEvent.total && onUploadProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onUploadProgress(percentCompleted);
          }
        },
      };

      const response = await instance.post(`${ApiConfig.media}/multiple`, payload, config);
      return response;
    } catch (error: any) {
      // Enhanced error handling for multiple files
      if (error.message?.includes('Too many files')) {
        throw new Error(error.message);
      }
      if (error.message?.includes('File') && error.message?.includes('is empty')) {
        throw new Error(error.message);
      }
      if (error.message?.includes('exceeds the') && error.message?.includes('limit')) {
        throw new Error(error.message);
      }
      if (error.response?.status === 413) {
        throw new Error('Files are too large for upload');
      }
      if (error.response?.status === 415) {
        throw new Error('One or more files have unsupported types');
      }
      return error.response;
    }
  }

  async getAllMedia(params?: {
    fileType?: string;
    page?: number;
    limit?: number;
    startDate?: any;
    endDate?: any;
    search?: any;
  }, signal?: AbortSignal) {
    try {
      const response = await instance.get(ApiConfig.media, { params, signal });
      return response;
    } catch (error: any) {
      if (error.response) {
        return error.response;
      }
      throw error;
    }
  }

  async getMediaStats() {
    try {
      const response = await instance.get(`${ApiConfig.media}/stats`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }


  async updateMedia(id: string, payload: any) {
    try {
      const response = await instance.patch(
        `${ApiConfig.media}/${id}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteMedia(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.media}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // createSlideshow
  async createSlideshow(payload: Record<string, unknown>, signal?: AbortSignal) {
    try {
      const response = await instance.post(
        `${ApiConfig.createSlideshow}`,
        payload,
        { signal }
      );
      return response;
    } catch (error: any) {
      if (error.response) {
        return error.response;
      }
      throw error;
    }
  }

  // getContent
  async getContent(signal?: AbortSignal) {
    try {
      const response = await instance.get(`${ApiConfig.content}`, { signal });
      return response;
    } catch (error: any) {
      if (error.response) {
        return error.response;
      }
      throw error;
    }
  }

  async updateContent(id: string, payload: Record<string, unknown>, signal?: AbortSignal) {
    try {
      const response = await instance.put(
        `${ApiConfig.content}/${id}`,
        payload,
        { signal }
      );
      return response;
    } catch (error: any) {
      if (error.response) {
        return error.response;
      }
      throw error;
    }
  }

  async deleteContent(id: string, signal?: AbortSignal) {
    try {
      const response = await instance.delete(`${ApiConfig.content}/${id}`, { signal });
      return response;
    } catch (error: any) {
      if (error.response) {
        return error.response;
      }
      throw error;
    }
  }

  // obituaries
  async getUserAllObituaries() {
    try {
      const response = await instance.get(`${ApiConfig.obituary}/my/with-types`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }


  // timeline
  async createTimeline(payload: any) {
    try {
      // If payload is FormData, axios will automatically set Content-Type to multipart/form-data
      // Otherwise, it will send as JSON
      const response = await instance.post(`${ApiConfig.timeline}`, payload,
        payload instanceof FormData ? {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        } : {}
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getTimeline() {
    try {
      const response = await instance.get(`${ApiConfig.timeline}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteTimeline(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.timeline}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }
  async updateTimeline(id: string, payload: any) {
    try {
      // If payload is FormData, axios will automatically set Content-Type to multipart/form-data
      // Otherwise, it will send as JSON
      const response = await instance.patch(
        `${ApiConfig.timeline}/${id}`,
        payload,
        payload instanceof FormData ? {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        } : {}
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // <------regester trusted--------->
  async RegisterTrustedContact(payload: any) {
    try {
      const response = await instance.post(ApiConfig.registerTrusted, payload);
      return response;
    } catch (err: any) {
      return err.response;
    }
  }

  async getAllLeagcyCreator() {
    try {
      const response = await instance.get(`${ApiConfig.getAllLeagcyCreator}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getCreatorDetail(id: string, basic: boolean = false) {
    try {
      const response = await instance.get(
        `${ApiConfig.getCreatorProfile}/${id}/profile${basic ? "?basic=true" : ""}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async acceptRejectRequest(payload: any, id: string) {
    try {
      const response = await instance.post(
        `${ApiConfig.acceptRequest}/${id}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // update date of death and certificate by trustee
  async updateCreatorDate(id: string, payload: any) {
    try {
      const response = await instance.patch(
        `${ApiConfig.getCreatorProfile}/${id}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // published profile
  async handlePublish(id: string) {
    try {
      const response = await instance.post(
        `${ApiConfig.handlePublish}/${id}/publish`
      );
      return response;
    } catch (error: any) {
      console.error('HandlePublish API error:', error);
      // Return a structured error response
      return {
        status: error?.response?.status || 500,
        data: {
          message: error?.response?.data?.message || error?.message || 'Failed to publish profile',
          success: false
        }
      };
    }
  }

  // published profile
  async handleUnPublish(id: string) {
    try {
      const response = await instance.put(
        `${ApiConfig.handlePublish}/${id}/unpublish`
      );
      return response;
    } catch (error: any) {
      console.error('HandleUnPublish API error:', error);
      // Return a structured error response
      return {
        status: error?.response?.status || 500,
        data: {
          message: error?.response?.data?.message || error?.message || 'Failed to unpublish profile',
          success: false
        }
      };
    }
  }

  // fetch data from slug

  async handleFetchFromSlug(slug: string) {
    try {
      const response = await instance.get(`${ApiConfig.slugFetch}/${slug}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // <---------Admin--------->
  async getAllUsersAdmin({
    page,
    limit,
    isActive,
    search,
    sortBy,
    sortOrder,
    role,
  }: any) {
    try {
      const response = await instance.get(`${ApiConfig.allusers}`, {
        params: {
          page,
          limit,
          isActive,
          search,
          sortBy,
          sortOrder,
          role,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateUserStatus(id: string, payload: any) {
    try {
      const response = await instance.patch(
        `${ApiConfig.allusers}/${id}/status`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async addContentAdmin(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.publishContent}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getContentDataBySlug(slug: string) {
    try {
      console.log(`[AppService] Fetching content for slug: ${slug}`);
      const response = await instance.get(
        `${ApiConfig.publishContent}/public/${slug}`
      );
      console.log(`[AppService] Content fetched successfully for slug: ${slug}`);
      return response;
    } catch (error: any) {
      // Suppress 404 errors for optional content pages (footer, etc.) - they'll use fallback data
      if (error.response?.status === 404) {
        console.log(`[AppService] Content not found for slug '${slug}' (404) - using fallback data`);
      } else {
        console.warn(`[AppService] Error fetching content for slug '${slug}':`, error.message);
      }
      return error.response;
    }
  }

  async callContactUs(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.callContactUs}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateContentAdmin(id: string, payload: any) {
    try {
      const response = await instance.patch(
        `${ApiConfig.publishContent}/${id}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getAllLeagcyCreatorAdmin({
    page,
    limit,
    isActive,
    search,
    sortBy,
    sortOrder,
    role,
    from,
    to,
    planType,
  }: any) {
    try {
      const response = await instance.get(
        `${ApiConfig.getAllLeagcyCreatorAdmin}`,
        {
          params: {
            page,
            limit,
            isActive,
            search,
            sortBy,
            sortOrder,
            role,
            from,
            to,
            planType,
          },
        }
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getLegacyProfileAdmin(id: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.getAllLeagcyCreatorAdmin}/${id}/profile`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateUserDownloadSettings(
    userId: string,
    body: { downloadLimitOverride?: number | null; downloadCount?: number }
  ) {
    try {
      const response = await instance.patch(
        `${ApiConfig.getLegacyProfileAdmin}/${userId}/subscription/downloads`,
        body
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // legacycreator remove trustee by Admin
  async removeTrustee(creatorId: string, contactId: any) {
    try {
      const response = await instance.delete(
        `${ApiConfig.removeTrusteeAdmin}/${creatorId}/trusted-contacts/${contactId}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getAllTrusteeByAdmin({
    page,
    limit,
    isActive,
    search,
    sortBy,
    sortOrder,
    role,
  }: any) {
    try {
      const response = await instance.get(`${ApiConfig.getAllTrusteeByAdmin}`, {
        params: {
          page,
          limit,
          isActive,
          search,
          sortBy,
          sortOrder,
          role,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async removeLegacyCreator(creatorId: string, contactId: any) {
    try {
      const response = await instance.delete(
        `${ApiConfig.getAllTrusteeByAdmin}/${creatorId}/legacy-creators/${contactId}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // admin plan

  async getAllPlansAdmin() {
    try {
      const response = await instance.get(`${ApiConfig.adminPlan}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deactivatePlan(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.adminPlan}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updatePlan(id: string, payload: any) {
    try {
      const response = await instance.put(
        `${ApiConfig.adminPlan}/${id}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async activatePlan(id: string) {
    try {
      const response = await instance.put(`${ApiConfig.adminPlan}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getPlanAnalytic(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.adminPlan}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getPromoCodesAdmin() {
    try {
      const response = await instance.get(ApiConfig.adminPromoCode);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createPromoCodeAdmin(data: {
    code: string;
    discountType: 'percentage' | 'flat';
    discountValue: number;
    expiryDate: string;
    usageLimit?: number;
    applicableTo?: 'one_time' | 'subscription' | 'both';
    subscriptionDiscountMonths?: number;
  }) {
    try {
      const response = await instance.post(ApiConfig.adminPromoCode, data);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async togglePromoCodeAdmin(id: string) {
    try {
      const response = await instance.patch(`${ApiConfig.adminPromoCode}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // <---plans-->
  async getPlans() {
    try {
      const response = await instance.get(`${ApiConfig.plans}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async purchasePlan(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.plans}/purchase`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async upgradePlan(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.plans}/upgrade`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getUserPlanDetails() {
    try {
      const response = await instance.get(`${ApiConfig.plans}/user`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Packages (NEW system)
  async getPackages() {
    try {
      const response = await instance.get(`${ApiConfig.packages}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updatePackage(id: string, payload: any) {
    try {
      const response = await instance.put(
        `${ApiConfig.packages}/${id}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // transactions detail
  async getAllTransactionByAdmin({
    page,
    limit,
    type,
    status,
    startDate,
    endDate,
    userId,
    planId,
    search,
  }) {
    try {
      const response = await instance.get(`${ApiConfig.adminTransaction}`, {
        params: {
          page,
          limit,
          type,
          status,
          startDate,
          endDate,
          userId,
          planId,
          search,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getComplianceData(params: {
    startDate?: string;
    endDate?: string;
    roleId?: string;
    roleName?: string;
    executorId?: string;
    planId?: string;
  }) {
    try {
      const response = await instance.get(`${ApiConfig.compliance}`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async exportTransactions() {
    try {
      const response = await instance.get(
        `${ApiConfig.adminTransaction}/export`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // obituatires
  async createObituary(payload: any) {
    try {
      const response = await instance.post(`${ApiConfig.obituary}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getObituaryContent(type: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.obituary}?page&limit&type=${type}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateObituary(id: string, payload: any) {
    try {
      const response = await instance.put(
        `${ApiConfig.obituary}/${id}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // <--------------trustee-------------->

  async getAllObituaryByTrustee() {
    try {
      const response = await instance.get(
        `${ApiConfig.obituary}/trusted-contact`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getObituaryContentByTrustee(userId: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.obituary}/trusted-contact/${userId}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createObituaryByTrustee(userId: string, payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.obituary}/trusted-contact/${userId}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateObituaryByTrustee(userId: string, obituaryId: string, payload: any) {
    try {
      const response = await instance.put(
        `${ApiConfig.obituary}/trusted-contact/${userId}/${obituaryId}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getObituaryContentByAdmin(userId: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.obituary}/admin/${userId}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getObituaryContentPublic(slug: string, type?: string) {
    try {
      const url = type
        ? `${ApiConfig.obituary}/public/${slug}?type=${type}`
        : `${ApiConfig.obituary}/public/${slug}`;
      const response = await instance.get(url);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getObituariesByProfileSlug(profileSlug: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.obituary}/profile/public/${profileSlug}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // get all obituary by admin
  async getAllObituaryAdmin({
    page,
    limit,
    isActive,
    search,
    sortBy,
    sortOrder,
    role,
  }: any) {
    try {
      const response = await instance.get(`${ApiConfig.obituary}`, {
        params: {
          page,
          limit,
          isActive,
          search,
          sortBy,
          sortOrder,
          role,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async submitSupportTicket(payload: any) {
    try {
      const response = await instance.post(
        `${ApiConfig.supportTicket}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getSupportTickets() {
    try {
      const response = await instance.get(`${ApiConfig.getSupportTickets}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getUserTickets() {
    try {
      const response = await instance.get(`${ApiConfig.getUserTickets}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getAllSupportTicketsAdmin({ page, limit, search, type, status }: any) {
    try {
      const response = await instance.get(`${ApiConfig.getSupportTickets}`, {
        params: {
          page,
          limit,
          search,
          type,
          status,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateReportStatus(reportId: string, payload: any) {
    try {
      const response = await instance.patch(
        `${ApiConfig.reports}/${reportId}`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getAllTransactionByUser({ page, limit }) {
    try {
      const response = await instance.get(`${ApiConfig.usreTransaction}`, {
        params: {
          page,
          limit,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getTransactionDetail(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.usreTransaction}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getTransactionDetailByAdmin(id: string) {
    try {
      const response = await instance.get(
        `${ApiConfig.adminTransaction}/${id}`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getTransactionAnalytics({ month, years }) {
    try {
      const response = await instance.get(`${ApiConfig.adminTransaction}`, {
        params: {
          month,
          years,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Check if email is registered
  async checkEmailRegistration(email: string) {
    try {
      const response = await instance.get(`${ApiConfig.base}/auth/check-email`, {
        params: { email }
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Financial Advisor methods
  async inviteFinancialAdvisor(payload: any) {
    try {
      const response = await instance.post(`${ApiConfig.financialAdvisor}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getFinancialAdvisors() {
    try {
      const response = await instance.get(`${ApiConfig.financialAdvisor}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteFinancialAdvisor(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.financialAdvisor}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateFinancialAdvisor(id: string, payload: any) {
    try {
      const response = await instance.put(`${ApiConfig.financialAdvisor}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Financial Advisor Received Invitations
  async getFinancialAdvisorReceivedInvitations() {
    try {
      const response = await instance.get(`${ApiConfig.financialAdvisor}/received-invitations`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async acceptFinancialAdvisorInvitation(payload: { legacyCreatorId: string; invitationToken: string }) {
    try {
      const response = await instance.post(`${ApiConfig.financialAdvisor}/invitations/accept`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async rejectFinancialAdvisorInvitation(payload: { legacyCreatorId: string; invitationToken: string }) {
    try {
      const response = await instance.post(`${ApiConfig.financialAdvisor}/invitations/reject`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getFinancialAdvisorPermissions() {
    try {
      const response = await instance.get(`${ApiConfig.financialAdvisor}/permissions`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getLegacyCreatorVaultForAdvisor(legacyCreatorId: string, password?: string) {
    try {
      const config = password ? { headers: { 'x-vault-password': password } } : {};
      const response = await instance.get(`${ApiConfig.financialAdvisor}/vault/${legacyCreatorId}`, config);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async setVaultPasswordForAdvisor(legacyCreatorId: string, payload: any) {
    try {
      const response = await instance.post(`${ApiConfig.financialAdvisor}/vault/${legacyCreatorId}/password`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async requestAdvisorVaultPasswordReset(legacyCreatorId: string) {
    try {
      const response = await instance.post(
        `${ApiConfig.financialAdvisor}/vault/${legacyCreatorId}/password/reset-request`
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async resetAdvisorVaultPassword(payload: {
    token: string;
    advisorId: string;
    password: string;
    confirmPassword: string;
  }) {
    try {
      const response = await instance.post(
        `${ApiConfig.financialAdvisor}/vault/password/reset`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  /** Advisor resets their own vault password using token from their email. */
  async resetAdvisorVaultPasswordByAdvisor(
    legacyCreatorId: string,
    payload: { token: string; password: string; confirmPassword: string }
  ) {
    try {
      const response = await instance.post(
        `${ApiConfig.financialAdvisor}/vault/${legacyCreatorId}/password/reset`,
        payload
      );
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Mass Mail methods
  async getAllMassMails({ page, limit, status, search }: any) {
    try {
      const response = await instance.get(`${ApiConfig.massMail}`, {
        params: {
          page,
          limit,
          status,
          search,
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getMassMailStats() {
    try {
      const response = await instance.get(`${ApiConfig.massMailStats}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getMassMailById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.massMail}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createMassMail(payload: any) {
    try {
      const response = await instance.post(`${ApiConfig.massMail}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateMassMail(id: string, payload: any) {
    try {
      const response = await instance.patch(`${ApiConfig.massMail}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteMassMail(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.massMail}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async sendMassMail(id: string) {
    try {
      const response = await instance.post(`${ApiConfig.massMail}/${id}/send`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getMassMailRecipients(id: string, params?: { page?: number; limit?: number }) {
    try {
      const response = await instance.get(`${ApiConfig.massMail}/${id}/recipients`, {
        params,
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Global Media (MinIO-based) methods
  async uploadGlobalMedia(file: File, metadata?: { title?: string; description?: string; tags?: string; folderId?: string }) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (metadata?.title) formData.append('title', metadata.title);
      if (metadata?.description) formData.append('description', metadata.description);
      if (metadata?.tags) formData.append('tags', metadata.tags);
      if (metadata?.folderId) formData.append('folderId', metadata.folderId);

      const response = await instance.post(`${ApiConfig.globalMediaUpload}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async uploadMultipleGlobalMedia(files: File[], metadata?: { titles?: string[]; descriptions?: string[]; tags?: string[] }) {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('files', file);
      });
      if (metadata?.titles) {
        metadata.titles.forEach((title) => formData.append('titles', title));
      }
      if (metadata?.descriptions) {
        metadata.descriptions.forEach((desc) => formData.append('descriptions', desc));
      }
      if (metadata?.tags) {
        metadata.tags.forEach((tag) => formData.append('tags', tag));
      }

      const response = await instance.post(`${ApiConfig.globalMediaUploadMultiple}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getGlobalMedia(params?: {
    fileType?: string;
    folderId?: string;
    search?: string;
    page?: number;
    limit?: number;
    tags?: string;
  }) {
    try {
      const response = await instance.get(`${ApiConfig.globalMedia}`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getGlobalMediaById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.globalMedia}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateGlobalMedia(id: string, payload: { title?: string; description?: string; alternativeText?: string; tags?: string; folderId?: string }) {
    try {
      const response = await instance.patch(`${ApiConfig.globalMedia}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteGlobalMedia(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.globalMedia}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  getGlobalMediaFileUrl(id: string): string {
    return `${ApiConfig.base}/media/file/${id}`;
  }
  async getSubAdmins() {
    try {
      const response = await instance.get(`${ApiConfig.subAdmins}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createSubAdmin(payload: any) {
    try {
      const response = await instance.post(`${ApiConfig.subAdmins}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteSubAdmin(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.subAdmins}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateSubAdmin(id: string, payload: any) {
    try {
      const response = await instance.patch(`${ApiConfig.subAdmins}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // <--------------Templates-------------->

  async getAllTemplates(params?: { category?: string; isActive?: boolean; isCustom?: boolean }) {
    try {
      const queryParams = new URLSearchParams();
      if (params?.category) queryParams.append('category', params.category);
      if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());
      if (params?.isCustom !== undefined) queryParams.append('isCustom', params.isCustom.toString());

      const queryString = queryParams.toString();
      const url = queryString ? `${ApiConfig.templates}?${queryString}` : ApiConfig.templates;
      const response = await instance.get(url);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getActiveTemplates() {
    try {
      const response = await instance.get(ApiConfig.templatesActive);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getTemplateById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.templates}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createTemplate(payload: any) {
    try {
      const response = await instance.post(ApiConfig.templates, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateTemplate(id: string, payload: any) {
    try {
      const response = await instance.put(`${ApiConfig.templates}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteTemplate(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.templates}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // ==================== CUSTOM TEMPLATES API (Separate from predefined templates) ====================

  /**
   * Get all active custom templates (for users)
   * Returns only custom templates that are active
   */
  async getActiveCustomTemplates() {
    try {
      const response = await instance.get(ApiConfig.customTemplatesActive);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  /**
   * Get all custom templates (for admin, with filters)
   */
  async getAllCustomTemplates(params?: { category?: string; isActive?: boolean }) {
    try {
      const queryParams = new URLSearchParams();
      if (params?.category) queryParams.append('category', params.category);
      if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

      const queryString = queryParams.toString();
      const url = queryString ? `${ApiConfig.customTemplates}?${queryString}` : ApiConfig.customTemplates;
      const response = await instance.get(url);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  /**
   * Get single custom template by ID
   */
  async getCustomTemplateById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.customTemplates}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  /**
   * Create new custom template (admin only)
   */
  async createCustomTemplate(payload: any) {
    try {
      const response = await instance.post(ApiConfig.customTemplates, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  /**
   * Update custom template
   */
  async updateCustomTemplate(id: string, payload: any) {
    try {
      const response = await instance.put(`${ApiConfig.customTemplates}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  /**
   * Delete custom template
   */
  async deleteCustomTemplate(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.customTemplates}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // <---------Template Graphics--------->
  async uploadTemplateGraphic(payload: FormData, onUploadProgress?: (progress: number) => void) {
    try {
      const config = {
        onUploadProgress: (progressEvent: any) => {
          if (progressEvent.total && onUploadProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onUploadProgress(percentCompleted);
          }
        },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };

      const response = await instance.post(`${ApiConfig.templateGraphicsUpload}`, payload, config);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getAllTemplateGraphics(params?: { category?: string; search?: string; templateId?: string; templateType?: string }) {
    try {
      const response = await instance.get(`${ApiConfig.templateGraphics}`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateTemplateGraphic(id: string, payload: any) {
    try {
      const response = await instance.patch(`${ApiConfig.templateGraphics}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteTemplateGraphic(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.templateGraphics}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }
}

const appServiceInstance = new AppService();
export default appServiceInstance;
