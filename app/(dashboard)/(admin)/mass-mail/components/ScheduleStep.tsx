import React from "react"
import { Calendar, Clock, Send, Zap } from "lucide-react"
import { FormData } from "../types"

interface ScheduleStepProps {
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
}

const ScheduleStep: React.FC<ScheduleStepProps> = ({
  formData,
  setFormData,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-gray-100">
        <div className="p-1.5 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
          <Calendar className="w-4 h-4 text-white" />
        </div>
        <h2 className="text-lg font-bold text-gray-800">Schedule</h2>
      </div>

      {/* Send Type Selection */}
      <div className="mb-4">
        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
          <Send className="w-3.5 h-3.5 text-[#425586]" />
          Send Type <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Send Immediately Option */}
          <label
            className={`relative flex flex-col p-3 border-2 rounded-lg cursor-pointer transition duration-200 group ${
              formData.sendType === "immediate"
                ? "border-[#425586] bg-gradient-to-br from-[#425586]/5 to-[#4A90E2]/5 shadow-md"
                : "border-gray-200 hover:border-[#425586]/50 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition ${
                  formData.sendType === "immediate"
                    ? "border-[#425586] bg-[#425586]"
                    : "border-gray-300 group-hover:border-[#425586]"
                }`}
              >
                {formData.sendType === "immediate" && (
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className={`p-1 rounded-lg ${
                      formData.sendType === "immediate"
                        ? "bg-[#425586] text-white"
                        : "bg-gray-100 text-gray-600 group-hover:bg-[#425586]/10 group-hover:text-[#425586]"
                    } transition`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <p className="font-semibold text-sm text-gray-800">Send Immediately</p>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Send the email campaign right away
                </p>
              </div>
            </div>
            <input
              type="radio"
              name="sendType"
              value="immediate"
              checked={formData.sendType === "immediate"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  sendType: e.target.value as "immediate",
                })
              }
              className="absolute opacity-0 w-0 h-0"
            />
          </label>

          {/* Schedule for Later Option */}
          <label
            className={`relative flex flex-col p-3 border-2 rounded-lg cursor-pointer transition duration-200 group ${
              formData.sendType === "scheduled"
                ? "border-[#425586] bg-gradient-to-br from-[#425586]/5 to-[#4A90E2]/5 shadow-md"
                : "border-gray-200 hover:border-[#425586]/50 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition ${
                  formData.sendType === "scheduled"
                    ? "border-[#425586] bg-[#425586]"
                    : "border-gray-300 group-hover:border-[#425586]"
                }`}
              >
                {formData.sendType === "scheduled" && (
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className={`p-1 rounded-lg ${
                      formData.sendType === "scheduled"
                        ? "bg-[#425586] text-white"
                        : "bg-gray-100 text-gray-600 group-hover:bg-[#425586]/10 group-hover:text-[#425586]"
                    } transition`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <p className="font-semibold text-sm text-gray-800">Schedule for Later</p>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Set a specific date and time to send
                </p>
              </div>
            </div>
            <input
              type="radio"
              name="sendType"
              value="scheduled"
              checked={formData.sendType === "scheduled"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  sendType: e.target.value as "scheduled",
                })
              }
              className="absolute opacity-0 w-0 h-0"
            />
          </label>
        </div>
      </div>

      {/* Date and Time Selection */}
      {formData.sendType === "scheduled" && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Date Input */}
            <div className="group">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                <Calendar className="w-3.5 h-3.5 text-[#425586]" />
                Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      scheduledDate: e.target.value,
                    })
                  }
                  min={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition duration-200"
                />
              </div>
            </div>

            {/* Time Input */}
            <div className="group">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                <Clock className="w-3.5 h-3.5 text-[#425586]" />
                Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="time"
                  value={formData.scheduledTime}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      scheduledTime: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition duration-200"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ScheduleStep
