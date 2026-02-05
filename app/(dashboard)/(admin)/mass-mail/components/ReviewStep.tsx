import React from "react"
import {
  LayoutDashboard,
  Users,
  FileText,
  Mail,
  Calendar,
  Edit2,
  File,
} from "lucide-react"
import { FormData } from "../types"

interface ReviewStepProps {
  formData: FormData
  onEditStep: (stepIndex: number) => void
}

const ReviewStep: React.FC<ReviewStepProps> = ({ formData, onEditStep }) => {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg p-6">
        <h3 className="text-xl font-bold mb-2">Campaign Summary</h3>
        <p className="text-white/90">
          Review all details before sending your mass mail campaign
        </p>
      </div>

      <div className="space-y-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-[#425586]" />
              Basic Info
            </h4>
            <button
              onClick={() => onEditStep(0)}
              className="text-[#425586] hover:text-[#35466d] flex items-center gap-1 text-sm"
            >
              <Edit2 className="w-3 h-3" />
              Edit
            </button>
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <p>
              <span className="font-medium">Name:</span>{" "}
              {formData.campaignName || "Not set"}
            </p>
            <p>
              <span className="font-medium">Description:</span>{" "}
              {formData.campaignDescription || "Not set"}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#4A90E2]" />
              Recipients
            </h4>
            <button
              onClick={() => onEditStep(1)}
              className="text-[#425586] hover:text-[#35466d] flex items-center gap-1 text-sm"
            >
              <Edit2 className="w-3 h-3" />
              Edit
            </button>
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <p>
              <span className="font-medium">Type:</span>{" "}
              {formData.recipientType === "all"
                ? "All Users"
                : formData.recipientType === "selected"
                ? "Selected Users"
                : "Custom Emails"}
            </p>
            {formData.recipientType === "custom" &&
              formData.customEmails.length > 0 && (
                <p>
                  <span className="font-medium">Emails:</span>{" "}
                  {formData.customEmails.length} address(es)
                </p>
              )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#425586]" />
              Content
            </h4>
            <button
              onClick={() => onEditStep(2)}
              className="text-[#425586] hover:text-[#35466d] flex items-center gap-1 text-sm"
            >
              <Edit2 className="w-3 h-3" />
              Edit
            </button>
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <p>
              <span className="font-medium">Subject:</span>{" "}
              {formData.subject || "Not set"}
            </p>
            <p>
              <span className="font-medium">Body:</span>{" "}
              {formData.emailBody.length} characters
            </p>
            <p>
              <span className="font-medium">HTML:</span>{" "}
              {formData.isHtml ? "Enabled" : "Disabled"}
            </p>
            {formData.attachments && formData.attachments.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <p className="font-medium mb-1">Attachments:</p>
                <div className="space-y-1">
                  {formData.attachments.map((att, index) => (
                    <p key={index} className="text-xs text-gray-500 flex items-center gap-1">
                      <File className="w-3 h-3" />
                      {att.name} ({(att.size / 1024).toFixed(1)} KB)
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#4A90E2]" />
              Sender
            </h4>
            <button
              onClick={() => onEditStep(3)}
              className="text-[#425586] hover:text-[#35466d] flex items-center gap-1 text-sm"
            >
              <Edit2 className="w-3 h-3" />
              Edit
            </button>
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <p>
              <span className="font-medium">Name:</span>{" "}
              {formData.senderName || "Not set"}
            </p>
            <p>
              <span className="font-medium">Email:</span>{" "}
              {formData.senderEmail || "Not set"}
            </p>
            <p>
              <span className="font-medium">Reply-To:</span>{" "}
              {formData.replyTo || formData.senderEmail || "Not set"}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#425586]" />
              Schedule
            </h4>
            <button
              onClick={() => onEditStep(4)}
              className="text-[#425586] hover:text-[#35466d] flex items-center gap-1 text-sm"
            >
              <Edit2 className="w-3 h-3" />
              Edit
            </button>
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <p>
              <span className="font-medium">Type:</span>{" "}
              {formData.sendType === "immediate"
                ? "Send Immediately"
                : "Scheduled"}
            </p>
            {formData.sendType === "scheduled" && (
              <>
                <p>
                  <span className="font-medium">Date:</span>{" "}
                  {formData.scheduledDate || "Not set"}
                </p>
                <p>
                  <span className="font-medium">Time:</span>{" "}
                  {formData.scheduledTime || "Not set"}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReviewStep
