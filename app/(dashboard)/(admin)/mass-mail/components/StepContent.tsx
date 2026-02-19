import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FormData } from "../types"
import { Step } from "../types"
import BasicInfoFormStep from "./BasicInfoFormStep"
import RecipientsStep from "./RecipientsStep"
import dynamic from "next/dynamic"
const ContentStep = dynamic(() => import("./ContentStep"), { ssr: false })
import SenderStep from "./SenderStep"
import ScheduleStep from "./ScheduleStep"
import ReviewStep from "./ReviewStep"

interface StepContentProps {
  currentStep: number
  steps: Step[]
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
  onEditStep: (stepIndex: number) => void
  refreshKey?: number
}

const StepContent: React.FC<StepContentProps> = ({
  currentStep,
  steps,
  formData,
  setFormData,
  onEditStep,
  refreshKey,
}) => {
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <BasicInfoFormStep formData={formData} setFormData={setFormData} />
      case 1:
        return <RecipientsStep formData={formData} setFormData={setFormData} />
      case 2:
        return <ContentStep formData={formData} setFormData={setFormData} />
      case 3:
        return <SenderStep formData={formData} setFormData={setFormData} />
      case 4:
        return <ScheduleStep formData={formData} setFormData={setFormData} />
      case 5:
        return <ReviewStep formData={formData} onEditStep={onEditStep} />
      default:
        return null
    }
  }

  const stepDescriptions: Record<number, string> = {
    0: "Give your campaign a memorable name",
    1: "Choose who will receive this email",
    2: "Compose your message content",
    3: "Configure sender identity",
    4: "Set delivery timing",
    5: "Review everything before sending",
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-6 md:p-8 mb-6" style={{ boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <div className="mb-6 pb-5 border-b border-gray-100">
            <div className="flex items-center gap-3 mb-1.5">
              {React.createElement(steps[currentStep].icon, {
                className: "w-5 h-5 text-[#4A90E2]",
              })}
              <h2 className="text-xl font-bold text-gray-800 tracking-tight" style={{ fontFamily: 'var(--font-playfair-display), Playfair Display, Georgia, serif' }}>
                {steps[currentStep].label}
              </h2>
            </div>
            <p className="text-xs text-gray-400 ml-8" style={{ letterSpacing: '0.02em' }}>
              {stepDescriptions[currentStep]}
            </p>
          </div>
          {renderStepContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default StepContent
