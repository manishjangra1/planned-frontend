import React from "react"
import { ChevronLeft, ChevronRight, Send, Loader2 } from "lucide-react"

interface NavigationButtonsProps {
  currentStep: number
  totalSteps: number
  onPrevious: () => void
  onNext: () => void
  onSubmit: () => void
  isSubmitting?: boolean
}

const NavigationButtons: React.FC<NavigationButtonsProps> = ({
  currentStep,
  totalSteps,
  onPrevious,
  onNext,
  onSubmit,
  isSubmitting = false,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 flex justify-between">
      <button
        onClick={onPrevious}
        disabled={currentStep === 0}
        className={`
          px-4 py-2 text-sm rounded-md font-medium flex items-center gap-1.5 transition-all
          ${
            currentStep === 0
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }
        `}
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        Previous
      </button>

      {currentStep < totalSteps - 1 ? (
        <button
          onClick={onNext}
          className="px-4 py-2 text-sm bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-md font-medium flex items-center gap-1.5 hover:shadow-md transition-all"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      ) : (
        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          className={`
            px-4 py-2 text-sm rounded-md font-medium flex items-center gap-1.5 transition-all
            ${
              isSubmitting
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-md"
            }
          `}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              Send Campaign
            </>
          )}
        </button>
      )}
    </div>
  )
}

export default NavigationButtons
