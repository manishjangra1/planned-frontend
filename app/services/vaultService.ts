import instance from "./interceptor";

const BASE_URL = "/vault";

class VaultService {
  // Bank Details
  async getBankDetails(params?: { page?: number; limit?: number }) {
    try {
      const response = await instance.get(`${BASE_URL}/bank-details`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getBankDetailById(id: string) {
    try {
      const response = await instance.get(`${BASE_URL}/bank-details/${id}`);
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
      const response = await instance.post(`${BASE_URL}/bank-details`, payload);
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
      const response = await instance.put(`${BASE_URL}/bank-details/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteBankDetail(id: string) {
    try {
      const response = await instance.delete(`${BASE_URL}/bank-details/${id}`);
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
      const response = await instance.get(`${BASE_URL}/property-documents`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getPropertyDocumentById(id: string) {
    try {
      const response = await instance.get(`${BASE_URL}/property-documents/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async uploadPropertyDocument(formData: FormData) {
    try {
      const response = await instance.post(`${BASE_URL}/property-documents`, formData, {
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
      const response = await instance.put(`${BASE_URL}/property-documents/${id}`, formData, {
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
      const response = await instance.delete(`${BASE_URL}/property-documents/${id}`);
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
      const response = await instance.get(`${BASE_URL}/insurance-policies`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getInsurancePolicyById(id: string) {
    try {
      const response = await instance.get(`${BASE_URL}/insurance-policies/${id}`);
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
      const response = await instance.post(`${BASE_URL}/insurance-policies`, payload);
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
      const response = await instance.put(`${BASE_URL}/insurance-policies/${id}`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteInsurancePolicy(id: string) {
    try {
      const response = await instance.delete(`${BASE_URL}/insurance-policies/${id}`);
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
      const response = await instance.get(`${BASE_URL}/healthcare-directives`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getHealthcareDirectiveById(id: string) {
    try {
      const response = await instance.get(`${BASE_URL}/healthcare-directives/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async uploadHealthcareDirective(formData: FormData) {
    try {
      const response = await instance.post(`${BASE_URL}/healthcare-directives`, formData, {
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
      const response = await instance.put(`${BASE_URL}/healthcare-directives/${id}`, formData, {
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
      const response = await instance.delete(`${BASE_URL}/healthcare-directives/${id}`);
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
      const response = await instance.get(`${BASE_URL}/legal-financial-info`, { params });
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getLegalFinancialInfoById(id: string) {
    try {
      const response = await instance.get(`${BASE_URL}/legal-financial-info/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async uploadLegalFinancialInfo(formData: FormData) {
    try {
      const response = await instance.post(`${BASE_URL}/legal-financial-info`, formData, {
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
      const response = await instance.put(`${BASE_URL}/legal-financial-info/${id}`, formData, {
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
      const response = await instance.delete(`${BASE_URL}/legal-financial-info/${id}`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Vault Password Management
  async setVaultPassword(payload: { password: string; confirmPassword: string }) {
    try {
      const response = await instance.post(`${BASE_URL}/password`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async verifyVaultPassword(payload: { password: string }) {
    try {
      const response = await instance.post(`${BASE_URL}/password/verify`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async getVaultPasswordStatus() {
    try {
      const response = await instance.get(`${BASE_URL}/password/status`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async deleteVaultPassword() {
    try {
      const response = await instance.delete(`${BASE_URL}/password`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  // Vault Password Reset
  async requestVaultPasswordReset() {
    try {
      const response = await instance.post(`${BASE_URL}/password/reset-request`);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }

  async resetVaultPassword(payload: { token: string; password: string; confirmPassword: string }) {
    try {
      const response = await instance.post(`${BASE_URL}/password/reset`, payload);
      return response;
    } catch (error: any) {
      return error.response;
    }
  }
}

const vaultServiceInstance = new VaultService();
export default vaultServiceInstance;
