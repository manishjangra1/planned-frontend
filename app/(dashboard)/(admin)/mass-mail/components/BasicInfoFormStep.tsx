import React from "react"
import { Info, LayoutDashboard } from "lucide-react"
import { FormData } from "../types"

interface BasicInfoFormStepProps {
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
}

const BasicInfoFormStep: React.FC<BasicInfoFormStepProps> = ({
  formData,
  setFormData,
}) => {
  return (
    <div className="space-y-5">
      {/* Form Fields */}
      <div className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Campaign Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.campaignName}
            onChange={(e) =>
              setFormData({ ...formData, campaignName: e.target.value })
            }
            placeholder="Enter campaign name"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md 
                     focus:outline-none focus:ring-2 focus:ring-[#425586]/20 
                     focus:border-[#425586] transition-all
                     placeholder:text-gray-400 bg-white hover:border-gray-400"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Campaign Description
            <span className="text-xs font-normal text-gray-500 ml-1">(Optional)</span>
          </label>
          <textarea
            value={formData.campaignDescription}
            onChange={(e) =>
              setFormData({
                ...formData,
                campaignDescription: e.target.value,
              })
            }
            placeholder="Describe your campaign..."
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md 
                     focus:outline-none focus:ring-2 focus:ring-[#425586]/20 
                     focus:border-[#425586] transition-all resize-none
                     placeholder:text-gray-400 bg-white hover:border-gray-400"
          />
        </div>
      </div>

      {/* Compact Info Box */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50/50 border border-blue-200/60 rounded-lg p-3.5 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-blue-900">
          <p className="font-semibold mb-0.5 text-blue-800">Campaign Overview</p>
          <p className="text-blue-700 leading-relaxed">
            This information helps you identify and manage your email campaigns.
            Choose a descriptive name that reflects the purpose of this mass mail.
          </p>
        </div>
      </div>
    </div>
  )
}

export default BasicInfoFormStep
