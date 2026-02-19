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
    <div className="bg-white rounded-2xl border border-gray-200/80 p-4 flex justify-between items-center" style={{ boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)' }}>
      <button
        onClick={onPrevious}
        disabled={currentStep === 0}
        className={`
          px-5 py-2.5 text-sm rounded-xl font-medium flex items-center gap-2 transition-all duration-200
          ${currentStep === 0
            ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98]'
          }
        `}
      >
        <ChevronLeft className="w-4 h-4" />
        Previous
      </button>

      {currentStep < totalSteps - 1 ? (
        <button
          onClick={onNext}
          className="px-6 py-2.5 text-sm rounded-xl font-semibold flex items-center gap-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
          style={{ boxShadow: '0 2px 12px rgba(66, 85, 134, 0.25)' }}
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          className={`
            px-6 py-2.5 text-sm rounded-xl font-semibold flex items-center gap-2 text-white transition-all duration-300
            ${isSubmitting
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]'
            }
          `}
          style={!isSubmitting ? { boxShadow: '0 4px 20px rgba(16, 185, 129, 0.3)' } : {}}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Launch Campaign
            </>
          )}
        </button>
      )}
    </div>
  )
}

export default NavigationButtons
