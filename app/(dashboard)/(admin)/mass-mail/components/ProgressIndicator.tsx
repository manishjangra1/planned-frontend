import React from "react"
import { Check } from "lucide-react"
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
    <div className="bg-white rounded-2xl border border-gray-200/80 p-6 mb-6" style={{ boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)' }}>
      <div className="flex items-center">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isActive = currentStep === index
          const isCompleted = currentStep > index
          const isAccessible = currentStep >= index

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center" style={{ flex: '0 0 auto' }}>
                <button
                  onClick={() => isAccessible && onStepClick(index)}
                  disabled={!isAccessible}
                  className={`
                    w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300
                    ${isActive
                      ? 'bg-gradient-to-br from-[#425586] to-[#4A90E2] text-white shadow-lg scale-110'
                      : isCompleted
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-400'
                    }
                    ${isAccessible ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed'}
                  `}
                >
                  {isCompleted ? (
                    <Check className="w-4.5 h-4.5" strokeWidth={2.5} />
                  ) : (
                    <Icon className="w-4.5 h-4.5" />
                  )}
                </button>
                <span
                  className={`
                    mt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-center whitespace-nowrap
                    ${isActive ? 'text-[#425586]' : isCompleted ? 'text-green-600' : 'text-gray-400'}
                  `}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 mx-3 mb-5">
                  <div className="relative h-[2px] rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out bg-green-500"
                      style={{ width: isCompleted ? '100%' : '0%' }}
                    />
                  </div>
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
