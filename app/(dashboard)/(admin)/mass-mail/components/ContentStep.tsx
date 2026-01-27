"use client"

import React, { useState, useEffect, useRef } from "react"
import { FormData, Attachment } from "../types"
import { Mail, FileText, Megaphone, Gift, Bell, Sparkles, X, Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify, List, ListOrdered, Undo, Redo, Copy, Scissors, Paintbrush, Type, Minus, Plus, ChevronDown, Image as ImageIcon, File, Trash2, Upload, Code, ChevronRight } from "lucide-react"
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TextStyle } from '@tiptap/extension-text-style'
import { Extension } from '@tiptap/core'
import Color from '@tiptap/extension-color'
import TextAlign from '@tiptap/extension-text-align'

// TypeScript declaration for fontSize commands
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (size: string) => ReturnType
      unsetFontSize: () => ReturnType
    }
  }
}
import UnderlineExtension from '@tiptap/extension-underline'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import Highlight from '@tiptap/extension-highlight'
import FontFamily from '@tiptap/extension-font-family'
import Image from '@tiptap/extension-image'

interface ContentStepProps {
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
}

interface EmailTemplate {
  id: string
  name: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  subject: string
  body: string
  isHtml: boolean
  color: string
}

const emailTemplates: EmailTemplate[] = [
  {
    id: "welcome",
    name: "Welcome Email",
    description: "Welcome new users to your platform",
    icon: Mail,
    subject: "Welcome to My Life My Story!",
    body: `<h2 style="color: #333; font-size: 24px; margin-bottom: 20px;">🎉 Welcome!</h2>
<p>Dear [Name],</p>
<p>We're thrilled to have you join our community! Thank you for choosing My Life My Story to preserve your precious memories.</p>

<div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #425586;">
  <h3 style="margin-top: 0; color: #425586; font-size: 18px;">Getting Started</h3>
  <p style="margin: 10px 0; color: #333;">Here's what you can do to get started:</p>
  <ul style="margin: 10px 0; padding-left: 20px; color: #333;">
    <li>Complete your profile</li>
    <li>Upload your first memories</li>
    <li>Explore our features</li>
    <li>Invite family members</li>
  </ul>
</div>

<p>If you have any questions, feel free to reach out to our support team.</p>
<p>Best regards,<br>The My Life My Story Team</p>`,
    isHtml: true,
    color: "bg-blue-500",
  },
  {
    id: "newsletter",
    name: "Newsletter",
    description: "Monthly updates and news",
    icon: FileText,
    subject: "Monthly Newsletter - [Month] Updates",
    body: `<h2 style="color: #333; font-size: 24px; margin-bottom: 20px;">Monthly Newsletter</h2>
<p>Dear [Name],</p>
<p>We hope this message finds you well! Here's what's been happening this month:</p>

<div style="background: #e7f3ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
  <h3 style="margin-top: 0; color: #0066cc; font-size: 20px;">📰 What's New</h3>
  <p style="color: #333; line-height: 1.6;">[Add your news and updates here]</p>
</div>

<div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0;">
  <h3 style="margin-top: 0; color: #856404; font-size: 20px;">💡 Tips & Tricks</h3>
  <p style="color: #333; line-height: 1.6;">[Share helpful tips with your users]</p>
</div>

<p>Thank you for being part of our community!</p>
<p>Best regards,<br>The My Life My Story Team</p>`,
    isHtml: true,
    color: "bg-green-500",
  },
  {
    id: "announcement",
    name: "Announcement",
    description: "Important announcements and updates",
    icon: Megaphone,
    subject: "Important Announcement",
    body: `<h2 style="color: #333; font-size: 24px; margin-bottom: 20px;">Important Announcement</h2>
<p>Dear [Name],</p>
<p>We have an important update to share with you:</p>

<div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
  <h3 style="margin-top: 0; color: #856404; font-size: 20px;">📢 Announcement</h3>
  <p style="color: #333; line-height: 1.6; font-size: 16px;">[Your announcement content goes here]</p>
</div>

<p>If you have any questions or concerns, please don't hesitate to contact our support team.</p>
<p>Best regards,<br>The My Life My Story Team</p>`,
    isHtml: true,
    color: "bg-yellow-500",
  },
  {
    id: "promotional",
    name: "Promotional",
    description: "Promote special offers and features",
    icon: Gift,
    subject: "Special Offer Just for You!",
    body: `<h2 style="color: #333; font-size: 24px; margin-bottom: 20px;">🎁 Special Offer!</h2>
<p>Dear [Name],</p>
<p>We have an exciting offer that we think you'll love!</p>

<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 8px; margin: 20px 0; text-align: center; color: white;">
  <h3 style="margin-top: 0; font-size: 28px; color: white;">Limited Time Offer</h3>
  <p style="font-size: 18px; margin: 10px 0;">[Describe your special offer here]</p>
  <a href="#" style="display: inline-block; padding: 12px 30px; background: white; color: #667eea; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 15px;">Claim Offer</a>
</div>

<p>Don't miss out on this exclusive opportunity!</p>
<p>Best regards,<br>The My Life My Story Team</p>`,
    isHtml: true,
    color: "bg-purple-500",
  },
  {
    id: "notification",
    name: "Notification",
    description: "General notifications and alerts",
    icon: Bell,
    subject: "Notification from My Life My Story",
    body: `<h2 style="color: #333; font-size: 24px; margin-bottom: 20px;">Notification</h2>
<p>Dear [Name],</p>
<p>This is to inform you that:</p>

<div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #dee2e6;">
  <p style="color: #333; line-height: 1.6; margin: 0;">[Your notification message goes here]</p>
</div>

<p>If you have any questions, please contact our support team.</p>
<p>Best regards,<br>The My Life My Story Team</p>`,
    isHtml: true,
    color: "bg-indigo-500",
  },
  {
    id: "blank",
    name: "Blank Template",
    description: "Start from scratch",
    icon: Sparkles,
    subject: "",
    body: "",
    isHtml: false,
    color: "bg-gray-500",
  },
]

const FONT_FAMILIES = [
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "'Times New Roman', serif", label: "Times New Roman" },
  { value: "Verdana, sans-serif", label: "Verdana" },
  { value: "Courier New, monospace", label: "Courier New" },
  { value: "Helvetica, sans-serif", label: "Helvetica" },
]

const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72]

const TEXT_COLORS = [
  "#000000", "#333333", "#666666", "#999999", "#CCCCCC", "#FFFFFF",
  "#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF",
  "#800000", "#008000", "#000080", "#808000", "#800080", "#008080",
]

const HIGHLIGHT_COLORS = [
  "#FFFF00", "#00FF00", "#00FFFF", "#FF00FF", "#FF0000", "#0000FF",
  "#FFA500", "#FFC0CB", "#90EE90", "#87CEEB", "#DDA0DD", "#F0E68C",
]

// Custom FontSize extension - extends TextStyle to add fontSize attribute
const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() {
    return {
      types: ['textStyle'],
    }
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => {
              const fontSize = element.style.fontSize
              if (!fontSize) return null
              // Extract numeric value and unit, convert to pt format
              const match = fontSize.match(/(\d+(?:\.\d+)?)(px|pt|em|rem)/)
              if (match) {
                const value = parseFloat(match[1])
                const unit = match[2]
                // Convert to pt if needed (approximate conversions)
                if (unit === 'px') {
                  return `${(value * 0.75).toFixed(0)}pt` // 1px ≈ 0.75pt
                } else if (unit === 'em' || unit === 'rem') {
                  return `${(value * 12).toFixed(0)}pt` // 1em ≈ 12pt (assuming 16px base)
                }
                return `${value.toFixed(0)}pt`
              }
              return null
            },
            renderHTML: attributes => {
              if (!attributes.fontSize) {
                return {}
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              }
            },
          },
        },
      },
    ]
  },
  addCommands() {
    return {
      setFontSize: (fontSize: string) => ({ chain }) => {
        return chain()
          .setMark('textStyle', { fontSize })
          .run()
      },
      unsetFontSize: () => ({ chain }) => {
        return chain()
          .setMark('textStyle', { fontSize: null })
          .removeEmptyTextStyle()
          .run()
      },
    }
  },
})

// Available variables that can be used in emails
const AVAILABLE_VARIABLES = [
  { key: 'name', label: 'Full Name', description: 'User\'s full name', category: 'Basic' },
  { key: 'email', label: 'Email Address', description: 'User\'s email address', category: 'Basic' },
  { key: 'phone', label: 'Phone Number', description: 'User\'s phone number', category: 'Basic' },
  { key: 'firstName', label: 'First Name', description: 'User\'s first name', category: 'Basic' },
  { key: 'lastName', label: 'Last Name', description: 'User\'s last name', category: 'Basic' },
  { key: 'dateOfBirth', label: 'Date of Birth', description: 'User\'s date of birth', category: 'Profile' },
  { key: 'bio', label: 'Bio', description: 'User\'s bio/description', category: 'Profile' },
  { key: 'address', label: 'Address', description: 'User\'s address', category: 'Profile' },
  { key: 'quote', label: 'Quote', description: 'User\'s favorite quote', category: 'Profile' },
  { key: 'subscriptionPlan', label: 'Subscription Plan', description: 'User\'s current subscription plan', category: 'Account' },
  { key: 'createdAt', label: 'Account Created', description: 'Account creation date', category: 'Account' },
]

const ContentStep: React.FC<ContentStepProps> = ({ formData, setFormData }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [showTemplates, setShowTemplates] = useState(true)
  const [showFontFamily, setShowFontFamily] = useState(false)
  const [showFontSize, setShowFontSize] = useState(false)
  const [showTextColor, setShowTextColor] = useState(false)
  const [showHighlightColor, setShowHighlightColor] = useState(false)
  const [showUnderlineStyle, setShowUnderlineStyle] = useState(false)
  const [showVariables, setShowVariables] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const pdfInputRef = useRef<HTMLInputElement>(null)

  // Ensure component only renders on client
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.font-family-dropdown')) setShowFontFamily(false)
      if (!target.closest('.font-size-dropdown')) setShowFontSize(false)
      if (!target.closest('.text-color-dropdown')) setShowTextColor(false)
      if (!target.closest('.highlight-color-dropdown')) setShowHighlightColor(false)
      if (!target.closest('.variables-dropdown')) setShowVariables(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // TipTap Editor
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
      }),
      TextStyle,
      FontSize,
      Color,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      UnderlineExtension,
      Subscript,
      Superscript,
      Highlight.configure({
        multicolor: true,
      }),
      FontFamily,
      Image.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: 'editor-image',
        },
      }),
    ],
    content: formData.emailBody || '',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      setFormData({ ...formData, emailBody: html, isHtml: true })
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[300px] p-4',
      },
    },
  })

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Image size should be less than 10MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result as string
      if (editor && base64) {
        // Create image element to get dimensions (use document.createElement to avoid conflict with TipTap Image import)
        const img = document.createElement('img')
        img.onload = () => {
          // Calculate dimensions maintaining aspect ratio, max 400px width
          let width = img.naturalWidth
          let height = img.naturalHeight
          const maxWidth = 400
          const maxHeight = 300
          
          if (width > maxWidth) {
            height = (height * maxWidth) / width
            width = maxWidth
          }
          if (height > maxHeight) {
            width = (width * maxHeight) / height
            height = maxHeight
          }
          
          // Insert image with size constraints
          editor.chain().focus().setImage({ 
            src: base64,
            width: Math.round(width),
            height: Math.round(height)
          }).run()
        }
        img.src = base64
      }
    }
    reader.readAsDataURL(file)

    // Reset input
    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  // Handle PDF upload
  const handlePDFUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      alert('Please select a PDF file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('PDF size should be less than 10MB')
      return
    }

    const attachment: Attachment = {
      id: `pdf-${Date.now()}-${Math.random()}`,
      file,
      type: 'pdf',
      name: file.name,
      size: file.size,
    }

    setFormData({
      ...formData,
      attachments: [...formData.attachments, attachment],
    })

    // Reset input
    if (pdfInputRef.current) {
      pdfInputRef.current.value = ''
    }
  }

  // Remove attachment
  const removeAttachment = (id: string) => {
    setFormData({
      ...formData,
      attachments: formData.attachments.filter((att) => att.id !== id),
    })
  }

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  // Insert variable into editor
  const insertVariable = (variableKey: string) => {
    if (!editor) return
    
    const variableText = `{{${variableKey}}}`
    editor.chain().focus().insertContent(variableText).run()
    setShowVariables(false)
  }

  // Insert variable into subject field
  const insertVariableInSubject = (variableKey: string) => {
    const variableText = `{{${variableKey}}}`
    const currentSubject = formData.subject || ''
    const cursorPosition = (document.activeElement as HTMLInputElement)?.selectionStart || currentSubject.length
    
    const newSubject = 
      currentSubject.slice(0, cursorPosition) + 
      variableText + 
      currentSubject.slice(cursorPosition)
    
    setFormData({ ...formData, subject: newSubject })
    setShowVariables(false)
  }

  // Group variables by category
  const groupedVariables = AVAILABLE_VARIABLES.reduce((acc, variable) => {
    if (!acc[variable.category]) {
      acc[variable.category] = []
    }
    acc[variable.category].push(variable)
    return acc
  }, {} as Record<string, typeof AVAILABLE_VARIABLES>)


  const handleTemplateSelect = (template: EmailTemplate) => {
    setFormData({
      ...formData,
      subject: template.subject,
      emailBody: template.body,
      isHtml: template.isHtml,
    })
    if (editor && template.body) {
      editor.commands.setContent(template.body)
    }
    setSelectedTemplate(template.id)
    setShowTemplates(false)
  }

  const handleClearTemplate = () => {
    setSelectedTemplate(null)
    setFormData({
      ...formData,
      subject: "",
      emailBody: "",
      isHtml: false,
    })
    if (editor) {
      editor.commands.clearContent()
    }
  }

  if (!isMounted || !editor) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-gray-300 rounded-lg p-8 text-center text-gray-500">
          Loading editor...
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Template Selection Section */}
      {showTemplates && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Choose an Email Template
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Select a template to get started or create your own
              </p>
            </div>
            <button
              onClick={() => setShowTemplates(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {emailTemplates.map((template) => {
              const Icon = template.icon
              return (
                <button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template)}
                  className={`p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                    selectedTemplate === template.id
                      ? "border-[#425586] bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`${template.color} p-2 rounded-lg text-white flex-shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-800 mb-1">
                        {template.name}
                      </h4>
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {template.description}
                      </p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Show template button if templates are hidden */}
      {!showTemplates && (
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Email Content
            </h3>
            {selectedTemplate && (
              <p className="text-sm text-gray-600 mt-1">
                Using template:{" "}
                {emailTemplates.find((t) => t.id === selectedTemplate)?.name}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            {selectedTemplate && (
              <button
                onClick={handleClearTemplate}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Template
              </button>
            )}
            <button
              onClick={() => setShowTemplates(true)}
              className="px-4 py-2 text-sm bg-[#425586] text-white rounded-lg hover:bg-[#35466d] transition-colors"
            >
              Choose Template
            </button>
          </div>
        </div>
      )}

      {/* Email Subject */}
      <div>
        {/* <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-gray-700">
            Email Subject <span className="text-red-500">*</span>
          </label>
          <div className="relative variables-dropdown">
            <button
              type="button"
              onClick={() => {
                setShowVariables(!showVariables)
                setShowFontFamily(false)
                setShowFontSize(false)
                setShowTextColor(false)
                setShowHighlightColor(false)
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#425586] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
              title="Insert Variables"
            >
              <Code className="w-3.5 h-3.5" />
              Variables
              <ChevronDown className="w-3 h-3" />
            </button>
            {showVariables && (
              <div className="absolute top-full right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 w-80 max-h-96 overflow-y-auto">
                <div className="p-3 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                      <Code className="w-3.5 h-3.5 text-[#425586]" />
                      Available Variables
                    </h3>
                    <button
                      onClick={() => setShowVariables(false)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-600 mt-1.5">
                    Click to insert. Variables will be replaced with user data.
                  </p>
                </div>
                
                <div className="p-2">
                  {Object.entries(groupedVariables).map(([category, variables]) => (
                    <div key={category} className="mb-3 last:mb-0">
                      <h4 className="text-xs font-semibold text-gray-700 mb-1.5 px-2 uppercase tracking-wide">
                        {category}
                      </h4>
                      <div className="space-y-1">
                        {variables.map((variable) => (
                          <button
                            key={variable.key}
                            type="button"
                            onClick={() => {
                              // Check if subject input is focused
                              const activeElement = document.activeElement
                              if (activeElement && activeElement.tagName === 'INPUT' && (activeElement as HTMLInputElement).placeholder?.includes('subject')) {
                                insertVariableInSubject(variable.key)
                              } else {
                                insertVariable(variable.key)
                              }
                            }}
                            className="w-full text-left px-3 py-2 text-sm border border-gray-200 rounded-lg hover:border-[#425586] hover:bg-blue-50 transition-all group"
                            title={variable.description}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-gray-800 group-hover:text-[#425586] text-xs">
                                  {variable.label}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5 font-mono">
                                  {`{{${variable.key}}}`}
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#425586] flex-shrink-0 ml-2" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div> */}
        <input
          type="text"
          value={formData.subject}
          onChange={(e) =>
            setFormData({ ...formData, subject: e.target.value })
          }
          placeholder="Enter email subject"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-transparent"
        />
      </div>

      {/* Email Body with Rich Text Editor */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-gray-700">
            Email Body <span className="text-red-500">*</span>
          </label>
          <div className="relative variables-dropdown">
            <button
              type="button"
              onClick={() => {
                setShowVariables(!showVariables)
                setShowFontFamily(false)
                setShowFontSize(false)
                setShowTextColor(false)
                setShowHighlightColor(false)
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#425586] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
              title="Insert Variables"
            >
              <Code className="w-3.5 h-3.5" />
              Variables
              <ChevronDown className="w-3 h-3" />
            </button>
            {showVariables && (
              <div className="absolute top-full right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 w-80 max-h-96 overflow-y-auto">
                <div className="p-3 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                      <Code className="w-3.5 h-3.5 text-[#425586]" />
                      Available Variables
                    </h3>
                    <button
                      onClick={() => setShowVariables(false)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-600 mt-1.5">
                    Click to insert. Variables will be replaced with user data.
                  </p>
                </div>
                
                <div className="p-2">
                  {Object.entries(groupedVariables).map(([category, variables]) => (
                    <div key={category} className="mb-3 last:mb-0">
                      <h4 className="text-xs font-semibold text-gray-700 mb-1.5 px-2 uppercase tracking-wide">
                        {category}
                      </h4>
                      <div className="space-y-1">
                        {variables.map((variable) => (
                          <button
                            key={variable.key}
                            type="button"
                            onClick={() => {
                              insertVariable(variable.key)
                            }}
                            className="w-full text-left px-3 py-2 text-sm border border-gray-200 rounded-lg hover:border-[#425586] hover:bg-blue-50 transition-all group"
                            title={variable.description}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-gray-800 group-hover:text-[#425586] text-xs">
                                  {variable.label}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5 font-mono">
                                  {`{{${variable.key}}}`}
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#425586] flex-shrink-0 ml-2" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Ribbon Toolbar */}
        <div className="bg-gray-50 border border-gray-300 rounded-t-lg">
          {/* Clipboard Section */}
          <div className="border-b border-gray-200 p-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const text = await navigator.clipboard.readText()
                    editor.chain().focus().insertContent(text).run()
                  } catch (err) {
                    console.error('Failed to paste:', err)
                  }
                }}
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                title="Paste"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const { from, to } = editor.state.selection
                  const text = editor.state.doc.textBetween(from, to)
                  if (text) {
                    navigator.clipboard.writeText(text).then(() => {
                      editor.chain().focus().deleteSelection().run()
                    })
                  }
                }}
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                title="Cut"
              >
                <Scissors className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const { from, to } = editor.state.selection
                  const text = editor.state.doc.textBetween(from, to)
                  if (text) {
                    navigator.clipboard.writeText(text)
                  }
                }}
                className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                title="Copy"
              >
                <Copy className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-gray-300 mx-1" />
              <button
                type="button"
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                className="p-1.5 hover:bg-gray-200 rounded transition-colors disabled:opacity-50"
                title="Undo"
              >
                <Undo className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                className="p-1.5 hover:bg-gray-200 rounded transition-colors disabled:opacity-50"
                title="Redo"
              >
                <Redo className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Font Section */}
          <div className="border-b border-gray-200 p-2">
            <div className="flex items-center gap-2 flex-wrap">
              {/* Font Family */}
              <div className="relative font-family-dropdown">
                <button
                  type="button"
                  onClick={() => setShowFontFamily(!showFontFamily)}
                  className="px-2 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-200 flex items-center gap-1 min-w-[120px] justify-between"
                >
                  <Type className="w-4 h-4" />
                  <span className="text-xs">Font</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                {showFontFamily && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 min-w-[180px]">
                    {FONT_FAMILIES.map((font) => (
                      <button
                        key={font.value}
                        type="button"
                        onClick={() => {
                          editor.chain().focus().setFontFamily(font.value).run()
                          setShowFontFamily(false)
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                        style={{ fontFamily: font.value }}
                      >
                        {font.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Font Size */}
              <div className="relative font-size-dropdown">
                <button
                  type="button"
                  onClick={() => setShowFontSize(!showFontSize)}
                  className="px-2 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-200 flex items-center gap-1 min-w-[60px] justify-between"
                >
                  <span className="text-xs">Size</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                {showFontSize && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 max-h-[200px] overflow-y-auto">
                    {FONT_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          if (editor && editor.commands && typeof editor.commands.setFontSize === 'function') {
                            editor.chain().focus().setFontSize(`${size}pt`).run()
                          } else {
                            // Fallback: use setMark directly
                            editor.chain().focus().setMark('textStyle', { fontSize: `${size}pt` }).run()
                          }
                          setShowFontSize(false)
                        }}
                        className="w-full px-3 py-1 text-left hover:bg-gray-100"
                        style={{ fontSize: `${size}pt` }}
                      >
                        {size}pt
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="w-px h-6 bg-gray-300" />

              {/* Bold, Italic, Underline, Strikethrough */}
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('bold') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('italic') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('underline') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Underline"
              >
                <Underline className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleStrike().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('strike') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Strikethrough"
              >
                <Strikethrough className="w-4 h-4" />
              </button>

              <div className="w-px h-6 bg-gray-300" />

              {/* Subscript, Superscript */}
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleSubscript().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('subscript') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Subscript"
              >
                <span className="text-xs font-semibold">x₂</span>
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleSuperscript().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('superscript') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Superscript"
              >
                <span className="text-xs font-semibold">x²</span>
              </button>

              <div className="w-px h-6 bg-gray-300" />

              {/* Text Color */}
              <div className="relative text-color-dropdown">
                <button
                  type="button"
                  onClick={() => {
                    setShowTextColor(!showTextColor)
                    setShowHighlightColor(false)
                  }}
                  className="p-1.5 border border-gray-300 rounded hover:bg-gray-200 flex items-center justify-center relative"
                  title="Text Color"
                >
                  <div className="relative">
                    <Type className="w-4 h-4" />
                    <div
                      className="absolute bottom-0 left-0 right-0 h-1 rounded-sm"
                      style={{ 
                        backgroundColor: editor.getAttributes('textStyle').color || '#000000',
                        borderTop: '1px solid rgba(0,0,0,0.1)'
                      }}
                    />
                  </div>
                </button>
                {showTextColor && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 p-3 min-w-[200px]">
                    <div className="text-xs font-semibold text-gray-700 mb-2">Text Color</div>
                    <div className="grid grid-cols-6 gap-1.5 mb-3">
                      {TEXT_COLORS.map((color) => {
                        const isActive = editor.getAttributes('textStyle').color === color
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => {
                              editor.chain().focus().setColor(color).run()
                              setShowTextColor(false)
                            }}
                            className={`w-7 h-7 rounded border-2 transition-all hover:scale-110 ${
                              isActive ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300 hover:border-gray-400'
                            }`}
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        )
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={editor.getAttributes('textStyle').color || '#000000'}
                        onChange={(e) => {
                          editor.chain().focus().setColor(e.target.value).run()
                        }}
                        className="w-full h-8 rounded border border-gray-300 cursor-pointer"
                        title="Custom Color"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          editor.chain().focus().unsetColor().run()
                          setShowTextColor(false)
                        }}
                        className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded border border-gray-300"
                        title="Remove Color"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Highlight Color */}
              <div className="relative highlight-color-dropdown">
                <button
                  type="button"
                  onClick={() => {
                    setShowHighlightColor(!showHighlightColor)
                    setShowTextColor(false)
                  }}
                  className="p-1.5 border border-gray-300 rounded hover:bg-gray-200 flex items-center justify-center relative"
                  title="Highlight Color"
                >
                  <div className="relative">
                    <Paintbrush className="w-4 h-4" />
                    <div
                      className="absolute bottom-0 left-0 right-0 h-1 rounded-sm"
                      style={{ 
                        backgroundColor: editor.getAttributes('highlight').color || 'transparent',
                        borderTop: editor.getAttributes('highlight').color ? '1px solid rgba(0,0,0,0.1)' : 'none'
                      }}
                    />
                  </div>
                </button>
                {showHighlightColor && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 p-3 min-w-[200px]">
                    <div className="text-xs font-semibold text-gray-700 mb-2">Highlight Color</div>
                    <div className="grid grid-cols-6 gap-1.5 mb-3">
                      {HIGHLIGHT_COLORS.map((color) => {
                        const isActive = editor.getAttributes('highlight').color === color
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => {
                              editor.chain().focus().toggleHighlight({ color }).run()
                              setShowHighlightColor(false)
                            }}
                            className={`w-7 h-7 rounded border-2 transition-all hover:scale-110 ${
                              isActive ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300 hover:border-gray-400'
                            }`}
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        )
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={editor.getAttributes('highlight').color || '#FFFF00'}
                        onChange={(e) => {
                          editor.chain().focus().toggleHighlight({ color: e.target.value }).run()
                        }}
                        className="w-full h-8 rounded border border-gray-300 cursor-pointer"
                        title="Custom Highlight Color"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          editor.chain().focus().unsetHighlight().run()
                          setShowHighlightColor(false)
                        }}
                        className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded border border-gray-300"
                        title="Remove Highlight"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Paragraph Section */}
          <div className="p-2">
            <div className="flex items-center gap-1 flex-wrap">
              {/* Lists */}
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('bulletList') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive('orderedList') ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Numbered List"
              >
                <ListOrdered className="w-4 h-4" />
              </button>

              <div className="w-px h-6 bg-gray-300" />

              {/* Text Alignment */}
              <button
                type="button"
                onClick={() => editor.chain().focus().setTextAlign('left').run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive({ textAlign: 'left' }) ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Align Left"
              >
                <AlignLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().setTextAlign('center').run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive({ textAlign: 'center' }) ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Center"
              >
                <AlignCenter className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().setTextAlign('right').run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive({ textAlign: 'right' }) ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Align Right"
              >
                <AlignRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                className={`p-1.5 rounded transition-colors ${
                  editor.isActive({ textAlign: 'justify' }) ? 'bg-gray-300' : 'hover:bg-gray-200'
                }`}
                title="Justify"
              >
                <AlignJustify className="w-4 h-4" />
              </button>

              <div className="w-px h-6 bg-gray-300" />

              {/* Image Upload */}
              <input
                type="file"
                ref={imageInputRef}
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="p-1.5 rounded transition-colors hover:bg-gray-200"
                title="Insert Image"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              {/* PDF Upload */}
              <input
                type="file"
                ref={pdfInputRef}
                accept="application/pdf"
                onChange={handlePDFUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => pdfInputRef.current?.click()}
                className="p-1.5 rounded transition-colors hover:bg-gray-200"
                title="Attach PDF"
              >
                <File className="w-4 h-4" />
              </button>

            </div>
          </div>
        </div>

        {/* Editor Content */}
        <div className="border border-t-0 border-gray-300 rounded-b-lg bg-white">
          <EditorContent editor={editor} />
        </div>

        <style jsx global>{`
          .ProseMirror {
            outline: none;
            min-height: 300px;
            padding: 16px;
          }
          .ProseMirror p {
            margin: 0.5em 0;
          }
          .ProseMirror ul, .ProseMirror ol {
            padding-left: 1.5em;
            margin: 0.5em 0;
          }
          .ProseMirror [style*="font-size"] {
            display: inline;
          }
          .ProseMirror img,
          .ProseMirror img.editor-image {
            max-width: 400px !important;
            max-height: 300px !important;
            width: auto !important;
            height: auto !important;
            display: block;
            margin: 1em auto;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            object-fit: contain;
          }
        `}</style>
      </div>

      {/* Attachments Section */}
      {formData.attachments.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <File className="w-4 h-4" />
              Attachments ({formData.attachments.length})
            </h3>
          </div>
          <div className="space-y-2">
            {formData.attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <File className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {attachment.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(attachment.size)} • PDF
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(attachment.id)}
                  className="ml-3 p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                  title="Remove attachment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <FileText className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-blue-800">
          <p className="font-semibold mb-1">Email Content Tips</p>
          <ul className="list-disc list-inside text-blue-700 space-y-1">
            <li>Use clear and compelling subject lines</li>
            <li>Keep your message concise and focused</li>
            <li>Enable HTML for rich formatting and styling</li>
            <li>Test your email before sending to all recipients</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ContentStep
