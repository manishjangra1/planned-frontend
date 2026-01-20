import React from "react"
import { Mail, User, Reply } from "lucide-react"
import { FormData } from "../types"

interface SenderStepProps {
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
}

const SenderStep: React.FC<SenderStepProps> = ({ formData, setFormData }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
        <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
          <Mail className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">Sender</h2>
      </div>

      {/* Form Fields */}
      <div className="space-y-4">
        {/* Sender Name */}
        <div className="group">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
            <User className="w-3.5 h-3.5 text-[#425586]" />
            Sender Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={formData.senderName}
              onChange={(e) =>
                setFormData({ ...formData, senderName: e.target.value })
              }
              placeholder="Enter sender name"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all duration-200 placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Sender Email */}
        <div className="group">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
            <Mail className="w-3.5 h-3.5 text-[#425586]" />
            Sender Email <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="email"
              value={formData.senderEmail}
              onChange={(e) =>
                setFormData({ ...formData, senderEmail: e.target.value })
              }
              placeholder="sender@example.com"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all duration-200 placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Reply-To Email */}
        <div className="group">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
            <Reply className="w-3.5 h-3.5 text-[#425586]" />
            Reply-To Email
          </label>
          <div className="relative">
            <input
              type="email"
              value={formData.replyTo}
              onChange={(e) =>
                setFormData({ ...formData, replyTo: e.target.value })
              }
              placeholder="reply@example.com"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all duration-200 placeholder:text-gray-400"
            />
          </div>
          <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1.5 ml-5">
            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
            Leave empty to use sender email as reply-to
          </p>
        </div>
      </div>
    </div>
  )
}

export default SenderStep;
