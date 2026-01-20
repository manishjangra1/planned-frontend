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
    <div className="space-y-6">
      {/* Form Fields */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Campaign Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.campaignName}
            onChange={(e) =>
              setFormData({ ...formData, campaignName: e.target.value })
            }
            placeholder="Enter campaign name"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Campaign Description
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
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-transparent resize-none"
          />
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-blue-800">
          <p className="font-semibold mb-1">Campaign Overview</p>
          <p className="text-blue-700">
            This information helps you identify and manage your email campaigns.
            Choose a descriptive name that reflects the purpose of this mass
            mail.
          </p>
        </div>
      </div>
    </div>
  )
}

export default BasicInfoFormStep
