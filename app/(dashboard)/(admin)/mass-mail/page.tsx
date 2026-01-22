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
    // Validate required fields
    if (!formData.campaignName || !formData.subject || !formData.emailBody || !formData.senderName || !formData.senderEmail) {
      alert("Please fill in all required fields")
      return
    }

    // Validate recipients
    if (formData.recipientType === "selected" && formData.selectedUsers.length === 0) {
      alert("Please select at least one recipient")
      return
    }

    if (formData.recipientType === "custom" && formData.customEmails.length === 0) {
      alert("Please add at least one custom email")
      return
    }

    // Validate scheduled date/time if scheduled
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

      // Convert attachments to base64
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

      // Prepare payload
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
        scheduledDate: formData.sendType === "scheduled" && formData.scheduledDate ? formData.scheduledDate : null,
        scheduledTime: formData.sendType === "scheduled" ? formData.scheduledTime : null,
      }

      const response = await appServiceInstance.createMassMail(payload)

      if (response?.status === 201 || response?.status === 200) {
        alert("Mass mail campaign created successfully!")
        
        // Refresh the campaign list by updating the key
        setRefreshKey(prev => prev + 1)
        
        // Reset form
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
      // Reset form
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
    <div className="min-h-screen bg-gray-50 p-4 md:p-3">
      <div className="">
        {!showCreateForm ? (
          // Stats and Campaign Status View
          <>
            {/* Header with Create Button */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Back"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">
                      Mass Mail Campaigns
                    </h1>
                    <p className="text-sm text-gray-600">
                      Manage and track your email campaigns
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Create Campaign
                </button>
              </div>
            </div>

            {/* Stats and Campaign Status */}
            <BasicInfoStep key={refreshKey} formData={formData} setFormData={setFormData} />
          </>
        ) : (
          // Create Campaign Form View
          <>
            {/* Header with Cancel Button */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Back"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">
                      Create Mass Mail Campaign
                    </h1>
                    <p className="text-sm text-gray-600">
                      Follow the steps below to create and send your email campaign
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCancelCreate}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg font-medium flex items-center gap-2 hover:bg-gray-50 transition-all"
                >
                  <X className="w-5 h-5" />
                  Cancel
                </button>
              </div>
            </div>

            {/* Progress Steps */}
            <ProgressIndicator
              steps={steps}
              currentStep={currentStep}
              onStepClick={handleStepClick}
            />

            {/* Step Content */}
            <StepContent
              currentStep={currentStep}
              steps={steps}
              formData={formData}
              setFormData={setFormData}
              onEditStep={handleEditStep}
              refreshKey={refreshKey}
            />

            {/* Navigation Buttons */}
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
