// const apiURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL + "/api/v1";
const apiURL = process.env.NEXT_PUBLIC_API_URL

const ApiConfig = {
  base: apiURL,  // Add base URL for services to use
  // Auth
  loginWithSocial: `${apiURL}/auth/social`,
  signup: `${apiURL}/auth/register`,
  signin: `${apiURL}/auth/login`,
  signout: `${apiURL}/auth/logout`,
  forgotPassword: `${apiURL}/auth/forgot-password`,
  verifyEmail: `${apiURL}/auth/verify-email`,
  resendVerificationEmail: `${apiURL}/auth/resend-verification`,
  refreshToken: `${apiURL}/auth/refresh-token`,
  verifyResPassToken: `${apiURL}/auth/verify-email`,
  resetPasswordField: `${apiURL}/auth/reset-password`,
  loginWithGoogle: `${apiURL}/auth/google`,
  loginWithFacebook: `${apiURL}/auth/facebook`,
  checkEmail: `${apiURL}/auth/check-email`,
  updatePersonalData: `${apiURL}/user/update-personal-data`,
  updatePassword: `${apiURL}/profile`,

  // get User profile
  getUserInfo: `${apiURL}/profile`,

  // Media (legacy file-manager)
  media: `${apiURL}/file-manager/media`,

  // Global Media (MinIO-based)
  globalMedia: `${apiURL}/media`,
  globalMediaUpload: `${apiURL}/media/upload`,
  globalMediaUploadMultiple: `${apiURL}/media/upload-multiple`,

  // add trusted contacts
  trustedContacts: `${apiURL}/trusted-contacts`,
  getRelatedPersons: `${apiURL}/related-persons`,

  // createSlideshow
  createSlideshow: `${apiURL}/content`,

  plans: `${apiURL}/plans`,
  promoApply: `${apiURL}/promo/apply`,
  packages: `${apiURL}/packages`,

  // content
  content: `${apiURL}/content`,

  // timeline
  timeline: `${apiURL}/timeline`,

  // <----Trusted Contacts----->
  registerTrusted: `${apiURL}/trusted-contacts/register-and-accept`,
  getAllLeagcyCreator: `${apiURL}/trusted-contacts/legacy-creators`,
  getCreatorProfile: `${apiURL}/trusted-contacts/legacy-creators`,

  // handlePublish
  handlePublish: `${apiURL}/trusted-contacts/legacy-creators`,

  // slugFethc
  slugFetch: `${apiURL}/public/profiles`,

  acceptRequest: `${apiURL}/trusted-contacts/invitations`,

  // <---------------------Admin-------------------->
  allusers: `${apiURL}/admin/users`,
  publishContent: `${apiURL}/pages`,
  callContactUs: `${apiURL}/reports/contact-us`,
  getAllLeagcyCreatorAdmin: `${apiURL}/admin/legacy-creators`,
  getLegacyProfileAdmin: `${apiURL}/admin/legacy-creators`,

  // remove trustee
  removeTrusteeAdmin: `${apiURL}/admin/legacy-creators`,

  getAllTrusteeByAdmin: `${apiURL}/admin/trusted-contacts`,

  // obituary
  obituary: `${apiURL}/obituaries`,

  // tribute
  tribute: `${apiURL}/tributes`,

  supportTicket: `${apiURL}/reports/ticket`,

  getSupportTickets: `${apiURL}/reports`,
  getUserTickets: `${apiURL}/reports/my-tickets`,

  // reports
  reports: `${apiURL}/reports`,

  //CRUD Plans
  adminPlan: `${apiURL}/admin/plans`,
  adminPromoCode: `${apiURL}/admin/promocode`,


  // transaction
  adminTransaction: `${apiURL}/admin/transactions`,

  usreTransaction: `${apiURL}/transactions`,

  // Financial Advisor
  financialAdvisor: `${apiURL}/invite-financial-advisor`,

  // Mass Mail
  massMail: `${apiURL}/mass-mail`,
  massMailStats: `${apiURL}/mass-mail/stats`,

  // Sub Admins
  subAdmins: `${apiURL}/admin/subadmins`,

  // Compliance Dashboard (admin audit & analytics)
  compliance: `${apiURL}/admin/compliance`,

  // Templates (predefined templates)
  templates: `${apiURL}/templates`,
  templatesActive: `${apiURL}/templates/active`,

  // Custom Templates (separate from predefined templates)
  customTemplates: `${apiURL}/custom-templates`,
  customTemplatesActive: `${apiURL}/custom-templates/active`,

  // Booklet Service Page (public GET for editor; admin GET/PUT under admin)
  bookletServicePage: `${apiURL}/booklet-service-page`,
  adminBookletServicePage: `${apiURL}/admin/booklet-service-page`,

  // Notifications
  notifications: `${apiURL}/notifications`,
  notificationsUnread: `${apiURL}/notifications/unread-count`,
  notificationsReadAll: `${apiURL}/notifications/read-all`,

  // Template Graphics
  templateGraphics: `${apiURL}/template-graphics`,
  templateGraphicsUpload: `${apiURL}/template-graphics/upload`,

  // Vault
  vaultBankDetails: `${apiURL}/vault/bank-details`,
  vaultPropertyDocuments: `${apiURL}/vault/property-documents`,
  vaultInsurancePolicies: `${apiURL}/vault/insurance-policies`,
  vaultHealthcareDirectives: `${apiURL}/vault/healthcare-directives`,
  vaultLegalFinancialInfo: `${apiURL}/vault/legal-financial-info`,
  vaultPassword: `${apiURL}/vault/password`,
  vaultPasswordVerify: `${apiURL}/vault/password/verify`,
  vaultPasswordStatus: `${apiURL}/vault/password/status`,
  vaultPasswordResetRequest: `${apiURL}/vault/password/reset-request`,
  vaultPasswordReset: `${apiURL}/vault/password/reset`,
  vaultAccessControl: `${apiURL}/vault/access-control`,
};

export default ApiConfig;
