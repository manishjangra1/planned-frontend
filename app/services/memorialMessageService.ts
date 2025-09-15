import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/memorial-messages`;

export interface MemorialMessage {
  _id?: string;
  profileId: string;
  name: string;
  message: string;
  isApproved?: boolean;
  isVisible?: boolean;
  createdAt?: string;
  formattedDate?: string;
}

// shape of the API response
export interface MemorialMessageResponse {
  messages: MemorialMessage[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export const memorialMessageService = {
  // Get all memorial messages for a profile
  async getMessages(profileId: string): Promise<MemorialMessageResponse> {
    try {
      const response = await axios.get(`${API_URL}/${profileId}`);
      return response.data.data?.messages ?? [] ;
    } catch (error) {
      console.error('Error fetching memorial messages:', error);
      return {
        messages: [],
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
      };
    }
  },

  // Create a new memorial message
  async createMessage(message: Omit<MemorialMessage, '_id'>): Promise<MemorialMessage | null> {
    try {
      const response = await axios.post(API_URL, message);
      return response.data.data?.message ?? null;
    } catch (error) {
      console.error('Error creating memorial message:', error);
      return null;
    }
  },

  // Update a memorial message (requires auth)
  async updateMessage(id: string, updates: Partial<MemorialMessage>, token?: string): Promise<MemorialMessage | null> {
    try {
      const config = token ? {
        headers: { Authorization: `Bearer ${token}` }
      } : {};
      const response = await axios.patch(`${API_URL}/${id}`, updates, config);
      return response.data.data?.message ?? null;
    } catch (error) {
      console.error('Error updating memorial message:', error);
      return null;
    }
  },

  // Delete a memorial message (requires auth)
  async deleteMessage(id: string, token?: string): Promise<boolean> {
    try {
      const config = token ? {
        headers: { Authorization: `Bearer ${token}` }
      } : {};
      await axios.delete(`${API_URL}/${id}`, config);
      return true;
    } catch (error) {
      console.error('Error deleting memorial message:', error);
      return false;
    }
  }
};