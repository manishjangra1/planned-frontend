'use client'

import React from 'react'
import { 
  Upload, 
  Image as ImageIcon, 
  X, 
  Plus, 
  Trash2, 
  Save, 
  Edit3,
  FileText,
  Type,
  AlignLeft,
  Link2,
  Palette,
  Settings
} from 'lucide-react'

// Enhanced Section Component with Collapsible Feature
export const EnhancedSection = ({ 
  title, 
  children, 
  icon: Icon = FileText,
  isCollapsible = true,
  defaultOpen = true 
}: { 
  title: string
  children: React.ReactNode
  icon?: any
  isCollapsible?: boolean
  defaultOpen?: boolean
}) => {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)
  
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-3 overflow-hidden">
      <div 
        className={`flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 ${isCollapsible ? 'cursor-pointer hover:bg-gray-50' : ''}`}
        onClick={() => isCollapsible && setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <div className="p-1 bg-[#425586]/10 rounded">
            <Icon className="w-4 h-4 text-[#425586]" />
          </div>
          <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
        </div>
        {isCollapsible && (
          <button className="text-gray-400 hover:text-gray-600">
            <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        )}
      </div>
      {isOpen && (
        <div className="p-3">
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {children}
          </div>
        </div>
      )}
    </div>
  )
}

// Enhanced Input Component with Icon
export const EnhancedInput = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  icon: Icon = Type,
  className = '',
  fullWidth = false
}: {
  id: string
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
  icon?: any
  className?: string
  fullWidth?: boolean
}) => {
  return (
    <div className={`${fullWidth ? 'md:col-span-2 lg:col-span-3' : ''} ${className}`}>
      <label htmlFor={id} className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1">
        <Icon className="w-3 h-3 text-gray-400" />
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder || label}
        className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#425586]/30 focus:border-[#425586] transition-all"
      />
    </div>
  )
}

// Enhanced Textarea Component
export const EnhancedTextarea = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  icon: Icon = AlignLeft,
  fullWidth = true
}: {
  id: string
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  rows?: number
  icon?: any
  fullWidth?: boolean
}) => {
  return (
    <div className={fullWidth ? 'md:col-span-2 lg:col-span-3' : ''}>
      <label htmlFor={id} className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1">
        <Icon className="w-3 h-3 text-gray-400" />
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder || label}
        rows={rows}
        className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded resize-none focus:outline-none focus:ring-1 focus:ring-[#425586]/30 focus:border-[#425586] transition-all"
      />
    </div>
  )
}

// Enhanced Select Component
export const EnhancedSelect = ({
  id,
  label,
  value,
  onChange,
  options,
  icon: Icon = Settings,
  fullWidth = false
}: {
  id: string
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: { value: string; label: string }[]
  icon?: any
  fullWidth?: boolean
}) => {
  return (
    <div className={fullWidth ? 'md:col-span-2 lg:col-span-3' : ''}>
      <label htmlFor={id} className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1">
        <Icon className="w-3 h-3 text-gray-400" />
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-[#425586]/30 focus:border-[#425586] transition-all"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

// Enhanced Image Upload Component
export const EnhancedImageUpload = ({
  label,
  value,
  onClick,
  onRemove
}: {
  label: string
  value?: string
  onClick: () => void
  onRemove?: () => void
}) => {
  return (
    <div>
      <label className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1">
        <ImageIcon className="w-3 h-3 text-gray-400" />
        {label}
      </label>
      <div 
        onClick={onClick}
        className="relative group cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-[#425586] transition-all bg-gray-50 hover:bg-[#425586]/5"
      >
        {value ? (
          <div className="relative">
            <img src={value} alt={label} className="w-full h-24 object-cover rounded" />
            {onRemove && (
              <button 
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove()
                }}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded hover:bg-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
              <Edit3 className="w-5 h-5 text-white" />
            </div>
          </div>
        ) : (
          <div className="text-center">
            <Upload className="w-8 h-8 mx-auto text-gray-400 group-hover:text-[#425586]" />
            <p className="text-xs text-gray-500 mt-1">Click to upload</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Quick Action Buttons
export const QuickActions = ({
  onSave,
  onReset,
  onPreview,
  isSaving = false
}: {
  onSave: () => void
  onReset?: () => void
  onPreview?: () => void
  isSaving?: boolean
}) => {
  return (
    <div className="flex items-center gap-2 justify-end sticky top-0 bg-white z-10 p-2 border-b border-gray-200 mb-3">
      {onPreview && (
        <button
          onClick={onPreview}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
        >
          <FileText className="w-3 h-3" />
          Preview
        </button>
      )}
      {onReset && (
        <button
          onClick={onReset}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
        >
          <X className="w-3 h-3" />
          Reset
        </button>
      )}
      <button
        onClick={onSave}
        disabled={isSaving}
        className="flex items-center gap-1 px-4 py-1.5 text-xs font-medium text-white bg-[#425586] rounded hover:bg-[#425586]/90 transition-colors disabled:opacity-50"
      >
        <Save className="w-3 h-3" />
        {isSaving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  )
}

// Enhanced List Manager for Managing Multiple Items
export const EnhancedListManager = ({
  items,
  onAdd,
  onRemove,
  onEdit,
  itemLabel = 'Item',
  renderItem
}: {
  items: any[]
  onAdd: () => void
  onRemove: (index: number) => void
  onEdit: (index: number, value: any) => void
  itemLabel?: string
  renderItem: (item: any, index: number) => React.ReactNode
}) => {
  return (
    <div className="md:col-span-2 lg:col-span-3">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-medium text-gray-700">{itemLabel}s</label>
        <button
          onClick={onAdd}
          className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#425586] bg-[#425586]/10 rounded hover:bg-[#425586]/20 transition-colors"
        >
          <Plus className="w-3 h-3" />
          Add {itemLabel}
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-start gap-2 p-2 bg-gray-50 rounded-lg">
            <div className="flex-1">
              {renderItem(item, index)}
            </div>
            <button
              onClick={() => onRemove(index)}
              className="p-1 text-red-500 hover:bg-red-50 rounded"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// Inline Editable Field
export const InlineEdit = ({
  value,
  onSave,
  placeholder = 'Click to edit'
}: {
  value: string
  onSave: (value: string) => void
  placeholder?: string
}) => {
  const [isEditing, setIsEditing] = React.useState(false)
  const [editValue, setEditValue] = React.useState(value)
  
  const handleSave = () => {
    onSave(editValue)
    setIsEditing(false)
  }
  
  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <input
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          className="flex-1 px-2 py-1 text-sm border border-[#425586] rounded focus:outline-none"
          autoFocus
        />
      </div>
    )
  }
  
  return (
    <div 
      onClick={() => setIsEditing(true)}
      className="flex items-center gap-1 px-2 py-1 text-sm bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
    >
      <span className={value ? 'text-gray-800' : 'text-gray-400'}>
        {value || placeholder}
      </span>
      <Edit3 className="w-3 h-3 text-gray-400" />
    </div>
  )
}

// Tab Navigation for Sub-sections
export const FormTabs = ({
  tabs,
  activeTab,
  onTabChange
}: {
  tabs: { id: string; label: string; icon?: any }[]
  activeTab: string
  onTabChange: (tabId: string) => void
}) => {
  return (
    <div className="flex gap-1 border-b border-gray-200 mb-3">
      {tabs.map((tab) => {
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-b-2 transition-all
              ${activeTab === tab.id 
                ? 'border-[#425586] text-[#425586] bg-[#425586]/5' 
                : 'border-transparent text-gray-600 hover:text-gray-800'
              }
            `}
          >
            {Icon && <Icon className="w-3 h-3" />}
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

