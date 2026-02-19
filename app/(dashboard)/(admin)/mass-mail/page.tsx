"use client"
import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { FormData } from "./types"
import { steps } from "./constants"
import ProgressIndicator from "./components/ProgressIndicator"
import StepContent from "./components/StepContent"
import NavigationButtons from "./components/NavigationButtons"
import BasicInfoStep from "./components/BasicInfoStep"
import appServiceInstance from "@/app/services/AppServices"
import { Plus, X, ArrowLeft } from "lucide-react"

const MassMailPage = () => {
  const router = useRouter()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [formData, setFormData] = useState<FormData>({
    campaignName: "",
    campaignDescription: "",
    recipientType: "all",
    selectedUsers: [],
    customEmails: [],
    subject: "",
    emailBody: "",
    isHtml: false,
    attachments: [],
    senderName: process.env.NEXT_PUBLIC_SENDER_NAME || "",
    senderEmail: process.env.NEXT_PUBLIC_SENDER_EMAIL || "",
    replyTo: process.env.NEXT_PUBLIC_REPLY_TO_EMAIL || "",
    sendType: "immediate",
    scheduledDate: "",
    scheduledTime: "",
  })

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    if (!formData.campaignName || !formData.subject || !formData.emailBody || !formData.senderName || !formData.senderEmail) {
      alert("Please fill in all required fields")
      return
    }

    if (formData.recipientType === "selected" && formData.selectedUsers.length === 0) {
      alert("Please select at least one recipient")
      return
    }

    if (formData.recipientType === "custom" && formData.customEmails.length === 0) {
      alert("Please add at least one custom email")
      return
    }

    if (formData.sendType === "scheduled") {
      if (!formData.scheduledDate) {
        alert("Please select a scheduled date")
        return
      }
      if (!formData.scheduledTime) {
        alert("Please select a scheduled time")
        return
      }
    }

    try {
      setIsSubmitting(true)

      const processedAttachments = await Promise.all(
        formData.attachments.map(async (attachment) => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => {
              const base64 = reader.result as string
              resolve({
                name: attachment.name,
                type: attachment.type,
                size: attachment.size,
                data: base64,
                contentType: attachment.type === 'pdf' ? 'application/pdf' : attachment.file?.type || 'image/png',
              })
            }
            reader.onerror = reject
            reader.readAsDataURL(attachment.file)
          })
        })
      )

      const payload = {
        campaignName: formData.campaignName,
        campaignDescription: formData.campaignDescription || "",
        recipientType: formData.recipientType,
        selectedUsers: formData.recipientType === "selected" ? formData.selectedUsers : [],
        customEmails: formData.recipientType === "custom" ? formData.customEmails : [],
        subject: formData.subject,
        emailBody: formData.emailBody,
        isHtml: formData.isHtml || false,
        attachments: processedAttachments,
        senderName: formData.senderName,
        senderEmail: formData.senderEmail,
        replyTo: formData.replyTo || formData.senderEmail,
        sendType: formData.sendType,
        scheduledAt: formData.sendType === "scheduled" && formData.scheduledDate && formData.scheduledTime
          ? new Date(`${formData.scheduledDate}T${formData.scheduledTime}`).toISOString()
          : null,
      }

      const response = await appServiceInstance.createMassMail(payload)

      if (response?.status === 201 || response?.status === 200) {
        alert("Mass mail campaign created successfully!")
        setRefreshKey(prev => prev + 1)
        setFormData({
          campaignName: "",
          campaignDescription: "",
          recipientType: "all",
          selectedUsers: [],
          customEmails: [],
          subject: "",
          emailBody: "",
          isHtml: false,
          attachments: [],
          senderName: process.env.NEXT_PUBLIC_SENDER_NAME || "",
          senderEmail: process.env.NEXT_PUBLIC_SENDER_EMAIL || "",
          replyTo: process.env.NEXT_PUBLIC_REPLY_TO_EMAIL || "",
          sendType: "immediate",
          scheduledDate: "",
          scheduledTime: "",
        })
        setCurrentStep(0)
        setShowCreateForm(false)
      } else {
        const errorMessage = response?.data?.message || "Failed to create mass mail campaign"
        alert(errorMessage)
      }
    } catch (error: any) {
      console.error("Error creating mass mail campaign:", error)
      alert("An error occurred while creating the campaign. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStepClick = (stepIndex: number) => {
    setCurrentStep(stepIndex)
  }

  const handleEditStep = (stepIndex: number) => {
    setCurrentStep(stepIndex)
  }

  const handleCancelCreate = () => {
    if (window.confirm("Are you sure you want to cancel? All unsaved changes will be lost.")) {
      setShowCreateForm(false)
      setCurrentStep(0)
      setFormData({
        campaignName: "",
        campaignDescription: "",
        recipientType: "all",
        selectedUsers: [],
        customEmails: [],
        subject: "",
        emailBody: "",
        isHtml: false,
        attachments: [],
        senderName: process.env.NEXT_PUBLIC_SENDER_NAME || "",
        senderEmail: process.env.NEXT_PUBLIC_SENDER_EMAIL || "",
        replyTo: process.env.NEXT_PUBLIC_REPLY_TO_EMAIL || "",
        sendType: "immediate",
        scheduledDate: "",
        scheduledTime: "",
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50/80 p-4 md:p-6">
      <div className="max-w-[1400px] mx-auto">
        {!showCreateForm ? (
          <>
            {/* Dashboard Header */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-6 mb-6" style={{ boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => router.back()}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Back"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-500" />
                  </button>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-[#425586] to-[#4A90E2] bg-clip-text text-transparent">
                      Mass Mail Campaigns
                    </h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Manage and track your email campaigns
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="group px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white text-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
                  style={{ boxShadow: '0 2px 12px rgba(66, 85, 134, 0.25)' }}
                >
                  <Plus className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
                  Create Campaign
                </button>
              </div>
            </div>

            <BasicInfoStep key={refreshKey} formData={formData} setFormData={setFormData} />
          </>
        ) : (
          <>
            {/* Create Campaign Header */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-6 mb-6" style={{ boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => router.back()}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Back"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-500" />
                  </button>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-[#425586] to-[#4A90E2] bg-clip-text text-transparent">
                      Create Campaign
                    </h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Step {currentStep + 1} of {steps.length} &mdash; {steps[currentStep].label}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCancelCreate}
                  className="px-4 py-2 rounded-lg font-medium flex items-center gap-2 text-gray-500 border border-gray-200 text-sm transition-all duration-200 hover:bg-gray-50 hover:text-gray-700 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </div>

            <ProgressIndicator
              steps={steps}
              currentStep={currentStep}
              onStepClick={handleStepClick}
            />

            <StepContent
              currentStep={currentStep}
              steps={steps}
              formData={formData}
              setFormData={setFormData}
              onEditStep={handleEditStep}
              refreshKey={refreshKey}
            />

            <NavigationButtons
              currentStep={currentStep}
              totalSteps={steps.length}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default MassMailPage
