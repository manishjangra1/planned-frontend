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

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              {React.createElement(steps[currentStep].icon, {
                className: `w-5 h-5 ${steps[currentStep].color.replace("bg-", "text-")}`,
              })}
              {steps[currentStep].label}
            </h2>
          </div>
          {renderStepContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default StepContent
