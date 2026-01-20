import React from "react"
import { CheckCircle } from "lucide-react"
import { Step } from "../types"

interface ProgressIndicatorProps {
  steps: Step[]
  currentStep: number
  onStepClick: (stepIndex: number) => void
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  steps,
  currentStep,
  onStepClick,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isActive = currentStep === index
          const isCompleted = currentStep > index
          const isAccessible = currentStep >= index

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center flex-1">
                <button
                  onClick={() => isAccessible && onStepClick(index)}
                  disabled={!isAccessible}
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center transition-all mb-1.5
                    ${
                      isActive
                        ? `${step.color} text-white shadow-lg scale-110`
                        : isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-gray-200 text-gray-400"
                    }
                    ${isAccessible ? "cursor-pointer hover:scale-105" : "cursor-not-allowed"}
                  `}
                >
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </button>
                <span
                  className={`
                    text-[10px] font-medium text-center
                    ${isActive ? "text-[#425586]" : "text-gray-500"}
                  `}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 mx-2 mb-5">
                  <div
                    className={`
                      h-0.5 rounded-full transition-all
                      ${isCompleted ? "bg-green-500" : "bg-gray-200"}
                    `}
                  />
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

export default ProgressIndicator
