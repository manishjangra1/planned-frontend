import React from "react"
import { Lightbulb } from "lucide-react"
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
      <div className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2 tracking-wide">
            Campaign Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.campaignName}
            onChange={(e) =>
              setFormData({ ...formData, campaignName: e.target.value })
            }
            placeholder="e.g., Monthly Newsletter — February 2026"
            className="w-full px-4 py-3 text-sm border-[1.5px] border-gray-200 rounded-xl bg-gray-50/50 text-gray-800 font-medium
                     focus:outline-none focus:ring-2 focus:ring-[#4A90E2]/20 focus:border-[#4A90E2]
                     hover:border-gray-300 transition-all duration-200
                     placeholder:text-gray-400 placeholder:font-normal"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2 tracking-wide">
            Description
            <span className="font-normal text-gray-400 ml-1.5">(Optional)</span>
          </label>
          <textarea
            value={formData.campaignDescription}
            onChange={(e) =>
              setFormData({
                ...formData,
                campaignDescription: e.target.value,
              })
            }
            placeholder="Briefly describe the purpose of this campaign..."
            rows={3}
            className="w-full px-4 py-3 text-sm border-[1.5px] border-gray-200 rounded-xl bg-gray-50/50 text-gray-800
                     focus:outline-none focus:ring-2 focus:ring-[#4A90E2]/20 focus:border-[#4A90E2]
                     hover:border-gray-300 transition-all duration-200 resize-none
                     placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50/50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
          <Lightbulb className="w-4 h-4 text-[#425586]" />
        </div>
        <div className="text-xs leading-relaxed text-blue-700">
          <p className="font-semibold mb-0.5 text-[#425586]">Quick tip</p>
          <p>
            A descriptive campaign name helps you identify and track campaigns later.
            Include the date or theme for easy reference.
          </p>
        </div>
      </div>
    </div>
  )
}

export default BasicInfoFormStep
