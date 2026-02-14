/** Advisor as seen by the Legacy Creator (management page) */
export interface FinancialAdvisor {
  id: string;
  email: string;
  name: string;
  permissions: string[];
  status: string;
  acceptedAt?: string;
  scheduledDateTime?: string;
  isEmailVerified: boolean;
  sharedDocuments?: string[];
}

/** Invitation as seen by the Financial Advisor (requests page) */
export interface FinancialAdvisorInvitation {
  id: string;
  legacyCreatorId: string;
  legacyCreatorName: string;
  legacyCreatorEmail: string;
  invitationStatus: 'pending' | 'accepted' | 'rejected';
  invitationToken?: string | null;
  invitationExpires?: string | null;
  scheduledDateTime?: string | null;
}

/** Permission entry from the backend */
export interface FAPermission {
  id: string;
  name: string;
}

/** Vault document shared with a financial advisor */
export interface VaultDocument {
  _id: string;
  category: string;
  title?: string;
  fileName?: string;
  bankName?: string;
  propertyType?: string;
  documentType?: string;
  policyType?: string;
  directiveType?: string;
  [key: string]: any;
}

/** Vault data structure returned by the advisor vault endpoint */
export interface VaultData {
  bankDetails: any[];
  propertyDocuments: any[];
  insurancePolicies: any[];
  healthcareDirectives: any[];
  legalFinancialInfo: any[];
}

/** Legacy creator info attached to an advisor's vault view */
export interface LegacyCreator {
  id: string;
  name: string;
  email: string;
}
