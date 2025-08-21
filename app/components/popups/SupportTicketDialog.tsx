'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogActions } from '@mui/material';
import { X, HelpCircle, Send, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import Button from '../ui/Button';
import InputWithLabel from '../ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';

interface SupportTicketDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess?: (ticket: any) => void; // Callback when ticket is created successfully
}

const SupportTicketDialog: React.FC<SupportTicketDialogProps> = ({
  open,
  setOpen,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const [formData, setFormData] = useState({
    relationship: 'User',
    description: '',
  });

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const handleClose = () => {
    setOpen(false);
    setFormData({
      relationship: 'User',
      description: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        relationship: formData.relationship,
        description: formData.description,
      };

      console.log('Submitting support ticket with payload:', payload);
      const response = await appServiceInstance.submitSupportTicket(payload);
      console.log('Submit response:', response);
      
      if (response.status === 200 || response.status === 201) {
        toast.success('Support ticket submitted successfully!');
        
        // Call the success callback with the created ticket data
        if (onSuccess && response.data?.data) {
          const newTicket = {
            _id: response.data.data._id || `local-${Date.now()}`,
            relationship: formData.relationship,
            description: formData.description,
            status: 'open',
            priority: 'medium',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...response.data.data // Include any additional data from response
          };
          onSuccess(newTicket);
        }
        
        handleClose();
      } else {
        console.error('Failed to submit:', response);
        toast.error(response?.data?.message || 'Failed to submit support ticket');
      }
    } catch (error: any) {
      console.error('Support ticket error:', error);
      toast.error(error?.message || 'Failed to submit support ticket');
    } finally {
      setLoading(false);
    }
  };

  if (!hasMounted) return null;

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        className: 'rounded-xl overflow-hidden',
        style: {
          backgroundColor: '#FFFFFF',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.1)',
        }
      }}
    >
      {/* Clean Professional Header */}
      <DialogTitle className="p-0">
        <div className="bg-white border-b border-gray-200 px-6 py-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-lg">
                <HelpCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Submit Support Ticket</h2>
                <p className="text-xs text-gray-600 mt-0.5">We're here to help with your questions</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent className="p-6 bg-gray-50">
          <div className="space-y-5">
            {/* Subject Field */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <MessageSquare className="w-4 h-4 text-[#425586]" />
                Subject
              </label>
              <input
                type="text"
                value={formData.relationship}
                onChange={(e) => setFormData(prev => ({ ...prev, relationship: e.target.value }))}
                placeholder="Brief summary of your issue"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all duration-300"
              />
            </div>

            {/* Description Field */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <svg className="w-4 h-4 text-[#425586]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                </svg>
                Description
                <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Please describe your issue or question in detail. Include any relevant information that might help us assist you better..."
                rows={5}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all duration-300 resize-none"
                required
              />
              <p className="text-xs text-gray-500 mt-2">
                {formData.description.length}/500 characters
              </p>
            </div>

            {/* Help Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-[#425586] mb-2">Quick Tips:</p>
              <ul className="text-xs text-gray-700 space-y-1">
                <li className="flex items-start gap-2">
                  <span className="text-[#425586] mt-0.5">•</span>
                  <span>Be specific about the issue you're experiencing</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#425586] mt-0.5">•</span>
                  <span>Include any error messages you've encountered</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#425586] mt-0.5">•</span>
                  <span>We typically respond within 24-48 hours</span>
                </li>
              </ul>
            </div>
          </div>
        </DialogContent>

        {/* Clean Action Buttons */}
        <DialogActions className="px-6 py-4 bg-white border-t border-gray-200">
          <div className="flex justify-end gap-3 w-full">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all duration-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Ticket
                </>
              )}
            </button>
          </div>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default SupportTicketDialog;
