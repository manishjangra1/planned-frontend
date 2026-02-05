export interface Attachment {
  id: string
  file: File
  type: 'image' | 'pdf'
  url?: string // For preview/display
  name: string
  size: number
}

export interface FormData {
  // Basic Info
  campaignName: string
  campaignDescription: string
  
  // Recipients
  recipientType: "all" | "selected" | "custom"
  selectedUsers: string[]
  customEmails: string[]
  
  // Content
  subject: string
  emailBody: string
  isHtml: boolean
  attachments: Attachment[] // Images and PDFs
  
  // Sender
  senderName: string
  senderEmail: string
  replyTo: string
  
  // Schedule
  sendType: "immediate" | "scheduled"
  scheduledDate: string
  scheduledTime: string
}

export interface Step {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}
