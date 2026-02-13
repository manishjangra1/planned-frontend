import instance from "./interceptor";
import ApiConfig from "./apiConfig";

class VaultService {
  // Bank Details
  async getBankDetails(params?: { page?: number; limit?: number }) {
    try {
      const response = await instance.get(ApiConfig.vaultBankDetails, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getBankDetailById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.vaultBankDetails}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createBankDetail(payload: {
    bankName: string;
    accountHolderName: string;
    accountNumber: string;
    accountType: string;
    routingNumber?: string;
    branchName?: string;
    branchAddress?: string;
    notes?: string;
  }) {
    try {
      const response = await instance.post(ApiConfig.vaultBankDetails, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateBankDetail(id: string, payload: {
    bankName?: string;
    accountHolderName?: string;
    accountNumber?: string;
    accountType?: string;
    routingNumber?: string;
    branchName?: string;
    branchAddress?: string;
    notes?: string;
  }) {
    try {
      const response = await instance.put(`${ApiConfig.vaultBankDetails}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteBankDetail(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.vaultBankDetails}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Property Documents
  async getPropertyDocuments(params?: {
    page?: number;
    limit?: number;
    propertyType?: string;
    documentType?: string;
  }) {
    try {
      const response = await instance.get(ApiConfig.vaultPropertyDocuments, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getPropertyDocumentById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.vaultPropertyDocuments}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async uploadPropertyDocument(formData: FormData) {
    try {
      const response = await instance.post(ApiConfig.vaultPropertyDocuments, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updatePropertyDocument(id: string, formData: FormData) {
    try {
      const response = await instance.put(`${ApiConfig.vaultPropertyDocuments}/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deletePropertyDocument(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.vaultPropertyDocuments}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Insurance Policies
  async getInsurancePolicies(params?: {
    page?: number;
    limit?: number;
    policyType?: string;
  }) {
    try {
      const response = await instance.get(ApiConfig.vaultInsurancePolicies, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getInsurancePolicyById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.vaultInsurancePolicies}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createInsurancePolicy(payload: {
    policyType: string;
    insuranceCompany: string;
    policyNumber: string;
    policyHolderName: string;
    startDate: string;
    endDate?: string;
    premiumAmount: number;
    premiumFrequency: string;
    coverageAmount?: number;
    beneficiaries?: Array<{
      name: string;
      relationship?: string;
      dateOfBirth?: string;
      contactNumber?: string;
      email?: string;
      address?: string;
    }>;
    agentName?: string;
    agentContact?: string;
    notes?: string;
  }) {
    try {
      const response = await instance.post(ApiConfig.vaultInsurancePolicies, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateInsurancePolicy(id: string, payload: {
    policyType?: string;
    insuranceCompany?: string;
    policyNumber?: string;
    policyHolderName?: string;
    startDate?: string;
    endDate?: string;
    premiumAmount?: number;
    premiumFrequency?: string;
    coverageAmount?: number;
    beneficiaries?: Array<{
      name: string;
      relationship?: string;
      dateOfBirth?: string;
      contactNumber?: string;
      email?: string;
      address?: string;
    }>;
    agentName?: string;
    agentContact?: string;
    notes?: string;
  }) {
    try {
      const response = await instance.put(`${ApiConfig.vaultInsurancePolicies}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteInsurancePolicy(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.vaultInsurancePolicies}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Healthcare Directives
  async getHealthcareDirectives(params?: {
    page?: number;
    limit?: number;
    directiveType?: string;
  }) {
    try {
      const response = await instance.get(ApiConfig.vaultHealthcareDirectives, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getHealthcareDirectiveById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.vaultHealthcareDirectives}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async uploadHealthcareDirective(formData: FormData) {
    try {
      const response = await instance.post(ApiConfig.vaultHealthcareDirectives, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateHealthcareDirective(id: string, formData: FormData) {
    try {
      const response = await instance.put(`${ApiConfig.vaultHealthcareDirectives}/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteHealthcareDirective(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.vaultHealthcareDirectives}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Legal/Financial Information
  async getLegalFinancialInfo(params?: {
    page?: number;
    limit?: number;
    category?: string;
  }) {
    try {
      const response = await instance.get(ApiConfig.vaultLegalFinancialInfo, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getLegalFinancialInfoById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.vaultLegalFinancialInfo}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async uploadLegalFinancialInfo(formData: FormData) {
    try {
      const response = await instance.post(ApiConfig.vaultLegalFinancialInfo, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateLegalFinancialInfo(id: string, formData: FormData) {
    try {
      const response = await instance.put(`${ApiConfig.vaultLegalFinancialInfo}/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteLegalFinancialInfo(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.vaultLegalFinancialInfo}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Vault Password Management
  async setVaultPassword(payload: { password: string; confirmPassword: string }) {
    try {
      const response = await instance.post(ApiConfig.vaultPassword, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async verifyVaultPassword(payload: { password: string }) {
    try {
      const response = await instance.post(ApiConfig.vaultPasswordVerify, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getVaultPasswordStatus() {
    try {
      const response = await instance.get(ApiConfig.vaultPasswordStatus);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteVaultPassword() {
    try {
      const response = await instance.delete(ApiConfig.vaultPassword);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Vault Password Reset
  async requestVaultPasswordReset() {
    try {
      const response = await instance.post(ApiConfig.vaultPasswordResetRequest);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async resetVaultPassword(payload: { token: string; password: string; confirmPassword: string }) {
    try {
      const response = await instance.post(ApiConfig.vaultPasswordReset, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Vault Access Control
  async getAccessControls(params?: { page?: number; limit?: number }) {
    try {
      const response = await instance.get(ApiConfig.vaultAccessControl, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getAccessControlById(id: string) {
    try {
      const response = await instance.get(`${ApiConfig.vaultAccessControl}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async createAccessControl(payload: {
    contactName: string;
    contactEmail: string;
    phoneNumber?: string;
    relationship?: string;
    accessLevel: string;
    sections: string[];
    notes?: string;
  }) {
    try {
      const response = await instance.post(ApiConfig.vaultAccessControl, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateAccessControl(id: string, payload: {
    contactName?: string;
    contactEmail?: string;
    phoneNumber?: string;
    relationship?: string;
    accessLevel?: string;
    sections?: string[];
    notes?: string;
  }) {
    try {
      const response = await instance.put(`${ApiConfig.vaultAccessControl}/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async updateAccessControlStatus(id: string, status: string) {
    try {
      const response = await instance.patch(`${ApiConfig.vaultAccessControl}/${id}/status`, { status });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteAccessControl(id: string) {
    try {
      const response = await instance.delete(`${ApiConfig.vaultAccessControl}/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }
}

const vaultServiceInstance = new VaultService();
export default vaultServiceInstance;
