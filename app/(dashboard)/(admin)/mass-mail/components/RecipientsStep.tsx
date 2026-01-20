import React, { useState, useEffect, useCallback, useRef } from "react"
import { UserPlus, X, Users, CheckCircle2, Loader2, Filter, Save, Download, Search, ChevronLeft, ChevronRight } from "lucide-react"
import { FormData } from "../types"
import appServiceInstance from "@/app/services/AppServices"

interface RecipientsStepProps {
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
}

interface User {
  id: string
  name: string
  email: string
  plan?: {
    activePlan?: {
      name: string
    }
  }
  trustedContacts?: Array<{
    invitationEmail: string
    invitationName: string
  }>
}

const RecipientsStep: React.FC<RecipientsStepProps> = ({
  formData,
  setFormData,
}) => {
  const [customEmailInput, setCustomEmailInput] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedTierFilter, setSelectedTierFilter] = useState<string>("")
  const [allUsersCount, setAllUsersCount] = useState(0)
  const [savingCustomEmails, setSavingCustomEmails] = useState(false)
  const [loadingCustomEmails, setLoadingCustomEmails] = useState(false)
  const [emailSearchResults, setEmailSearchResults] = useState<User[]>([])
  const [searchingEmails, setSearchingEmails] = useState(false)
  const [showEmailDropdown, setShowEmailDropdown] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 7

  const tierOptions = ["", "Tier One", "Tier Two", "Tier Three", "Tier Four"]

  // Fetch users when "selected users" is chosen
  useEffect(() => {
    if (formData.recipientType === "selected") {
      fetchUsers()
      setCurrentPage(1) // Reset to first page when fetching new data
    }
  }, [formData.recipientType, selectedTierFilter])

  // Fetch all users count when "all users" is selected
  useEffect(() => {
    if (formData.recipientType === "all") {
      fetchAllUsersCount()
    }
  }, [formData.recipientType])

  // Load custom emails from database when "custom emails" is selected
  useEffect(() => {
    if (formData.recipientType === "custom") {
      loadCustomEmailsFromDB()
    }
  }, [formData.recipientType])

  const fetchAllUsersCount = async () => {
    try {
      setLoading(true)
      const response = await appServiceInstance.getAllLeagcyCreatorAdmin({
        page: 1,
        limit: 1,
        role: "6835b5f2b15cc8f165d996d8",
      })
      if (response?.status === 200) {
        const pagination = response.data.data.pagination
        setAllUsersCount(pagination?.total || 0)
      }
    } catch (error) {
      console.error("Error fetching users count:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await appServiceInstance.getAllLeagcyCreatorAdmin({
        page: 1,
        limit: 1000, // Fetch a large number to show all users
        role: "6835b5f2b15cc8f165d996d8",
        planType: selectedTierFilter || undefined,
      })
      if (response?.status === 200) {
        setUsers(response.data.data.legacyCreators || [])
      }
    } catch (error) {
      console.error("Error fetching users:", error)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const loadCustomEmailsFromDB = async () => {
    try {
      setLoadingCustomEmails(true)
      // TODO: Replace with actual API call to load custom emails from database
      // For now, this is a placeholder structure
      // const response = await appServiceInstance.getCustomEmails()
      // if (response?.status === 200) {
      //   setFormData({
      //     ...formData,
      //     customEmails: response.data.emails || [],
      //   })
      // }
      
      // Mock: Load from localStorage as temporary storage
      const savedEmails = localStorage.getItem("massMailCustomEmails")
      if (savedEmails) {
        try {
          const parsed = JSON.parse(savedEmails)
          setFormData({
            ...formData,
            customEmails: parsed,
          })
        } catch (e) {
          console.error("Error parsing saved emails:", e)
        }
      }
    } catch (error) {
      console.error("Error loading custom emails:", error)
    } finally {
      setLoadingCustomEmails(false)
    }
  }

  const saveCustomEmailsToDB = async () => {
    try {
      setSavingCustomEmails(true)
      // TODO: Replace with actual API call to save custom emails to database
      // await appServiceInstance.saveCustomEmails({ emails: formData.customEmails })
      
      // Mock: Save to localStorage as temporary storage
      localStorage.setItem("massMailCustomEmails", JSON.stringify(formData.customEmails))
      
      // Show success message (you can use toast here)
      alert("Custom emails saved successfully!")
    } catch (error) {
      console.error("Error saving custom emails:", error)
      alert("Failed to save custom emails")
    } finally {
      setSavingCustomEmails(false)
    }
  }

  // Debounced search for emails
  const searchEmails = useCallback(
    async (searchTerm: string) => {
      if (!searchTerm || searchTerm.trim().length < 2) {
        setEmailSearchResults([])
        setShowEmailDropdown(false)
        return
      }

      try {
        setSearchingEmails(true)
        const response = await appServiceInstance.getAllLeagcyCreatorAdmin({
          page: 1,
          limit: 20,
          role: "6835b5f2b15cc8f165d996d8",
          search: searchTerm,
        })

        if (response?.status === 200) {
          const foundUsers = response.data.data.legacyCreators || []
          setEmailSearchResults(foundUsers)
          setShowEmailDropdown(foundUsers.length > 0)
        } else {
          setEmailSearchResults([])
          setShowEmailDropdown(false)
        }
      } catch (error) {
        console.error("Error searching emails:", error)
        setEmailSearchResults([])
        setShowEmailDropdown(false)
      } finally {
        setSearchingEmails(false)
      }
    },
    []
  )

  // Debounce timer using ref
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleEmailInputChange = (value: string) => {
    setCustomEmailInput(value)

    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    // If it's a valid email, don't search
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (emailRegex.test(value)) {
      setEmailSearchResults([])
      setShowEmailDropdown(false)
      return
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      searchEmails(value)
    }, 300) // 300ms delay
  }

  const selectEmailFromSearch = (email: string) => {
    if (email && !formData.customEmails.includes(email)) {
      setFormData({
        ...formData,
        customEmails: [...formData.customEmails, email],
      })
    }
    setCustomEmailInput("")
    setEmailSearchResults([])
    setShowEmailDropdown(false)
  }

  const addCustomEmail = () => {
    if (customEmailInput && !formData.customEmails.includes(customEmailInput)) {
      setFormData({
        ...formData,
        customEmails: [...formData.customEmails, customEmailInput],
      })
      setCustomEmailInput("")
      setEmailSearchResults([])
      setShowEmailDropdown(false)
    }
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  const removeCustomEmail = (email: string) => {
    setFormData({
      ...formData,
      customEmails: formData.customEmails.filter((e) => e !== email),
    })
  }

  const handleUserToggle = (userId: string) => {
    const isSelected = formData.selectedUsers.includes(userId)
    setFormData({
      ...formData,
      selectedUsers: isSelected
        ? formData.selectedUsers.filter((id) => id !== userId)
        : [...formData.selectedUsers, userId],
    })
  }

  const handleSelectAll = () => {
    if (formData.selectedUsers.length === users.length) {
      setFormData({
        ...formData,
        selectedUsers: [],
      })
    } else {
      setFormData({
        ...formData,
        selectedUsers: users.map((user) => user.id),
      })
    }
  }

  const getTierDisplayName = (tier: string | undefined) => {
    return tier || "No Plan"
  }

  const getTierColor = (tier: string | undefined) => {
    switch (tier) {
      case "Tier One":
        return "bg-pink-100 text-pink-700"
      case "Tier Two":
        return "bg-purple-100 text-purple-700"
      case "Tier Three":
        return "bg-amber-100 text-amber-700"
      case "Tier Four":
        return "bg-purple-100 text-purple-700"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  // Calculate pagination for selected users
  const totalPages = Math.ceil(users.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedUsers = users.slice(startIndex, endIndex)

  // Reset to page 1 when users list changes
  useEffect(() => {
    if (users.length > 0 && currentPage > totalPages) {
      setCurrentPage(1)
    }
  }, [users.length])

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <Users className="w-5 h-5 text-[#425586]" />
        <div>
          <h3 className="text-base font-semibold text-gray-800">Recipients</h3>
          <p className="text-xs text-gray-500">Choose who will receive this email</p>
        </div>
      </div>

      {/* Recipient Selection - Modern Card Grid */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Select Recipients <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* All Users Card */}
          <label
            className={`relative flex flex-col p-3 border-2 rounded-lg cursor-pointer transition-all ${
              formData.recipientType === "all"
                ? "border-[#425586] bg-[#425586]/5 shadow-md"
                : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                formData.recipientType === "all"
                  ? "border-[#425586] bg-[#425586]"
                  : "border-gray-300"
              }`}>
                {formData.recipientType === "all" && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
              {formData.recipientType === "all" && (
                <CheckCircle2 className="w-4 h-4 text-[#425586]" />
              )}
            </div>
            <input
              type="radio"
              name="recipientType"
              value="all"
              checked={formData.recipientType === "all"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  recipientType: e.target.value as "all",
                  selectedUsers: [],
                })
              }
              className="sr-only"
            />
            <h4 className="text-sm font-semibold text-gray-800 mb-0.5">All Users</h4>
            <p className="text-xs text-gray-500">
              Send to all registered users
            </p>
          </label>

          {/* Selected Users Card */}
          <label
            className={`relative flex flex-col p-3 border-2 rounded-lg cursor-pointer transition-all ${
              formData.recipientType === "selected"
                ? "border-[#425586] bg-[#425586]/5 shadow-md"
                : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                formData.recipientType === "selected"
                  ? "border-[#425586] bg-[#425586]"
                  : "border-gray-300"
              }`}>
                {formData.recipientType === "selected" && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
              {formData.recipientType === "selected" && (
                <CheckCircle2 className="w-4 h-4 text-[#425586]" />
              )}
            </div>
            <input
              type="radio"
              name="recipientType"
              value="selected"
              checked={formData.recipientType === "selected"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  recipientType: e.target.value as "selected",
                })
              }
              className="sr-only"
            />
            <h4 className="text-sm font-semibold text-gray-800 mb-0.5">Selected Users</h4>
            <p className="text-xs text-gray-500">
              Choose specific users from a list
            </p>
          </label>

          {/* Custom Emails Card */}
          <label
            className={`relative flex flex-col p-3 border-2 rounded-lg cursor-pointer transition-all ${
              formData.recipientType === "custom"
                ? "border-[#425586] bg-[#425586]/5 shadow-md"
                : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                formData.recipientType === "custom"
                  ? "border-[#425586] bg-[#425586]"
                  : "border-gray-300"
              }`}>
                {formData.recipientType === "custom" && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
              {formData.recipientType === "custom" && (
                <CheckCircle2 className="w-4 h-4 text-[#425586]" />
              )}
            </div>
            <input
              type="radio"
              name="recipientType"
              value="custom"
              checked={formData.recipientType === "custom"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  recipientType: e.target.value as "custom",
                  selectedUsers: [],
                })
              }
              className="sr-only"
            />
            <h4 className="text-sm font-semibold text-gray-800 mb-0.5">Custom Emails</h4>
            <p className="text-xs text-gray-500">
              Enter email addresses manually
            </p>
          </label>
        </div>
      </div>

      {/* All Users Section - Redesigned */}
      {formData.recipientType === "all" && (
        <div className="mt-4">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-[#425586] rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-gray-800 mb-1.5 flex items-center gap-2">
                  All Users Selected
                </h4>
                {loading ? (
                  <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Loading user count...</span>
                  </div>
                ) : (
                  <p className="text-xs text-gray-700 mb-3">
                    <span className="font-semibold text-[#425586]">{allUsersCount.toLocaleString()}</span> registered users will receive this email.
                  </p>
                )}
                <div className="bg-white/60 backdrop-blur-sm rounded-lg p-2 border border-blue-100">
                  <p className="text-xs font-medium text-gray-700 mb-1 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-blue-500"></span>
                    Admin Email Information
                  </p>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Admin emails (trusted contacts) are automatically included for each user. Each user's admin email is sent along with their primary email when using the "All Users" option.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Users Section */}
      {formData.recipientType === "selected" && (
        <div className="mt-4 space-y-3">
          {/* Summary Card */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#425586] rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-700">Selected Users</p>
                  <p className="text-xs text-gray-500">
                    {formData.selectedUsers.length > 0
                      ? `${formData.selectedUsers.length} user(s) selected`
                      : "No users selected yet"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters and Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center gap-2 flex-1">
              <Filter className="w-4 h-4 text-gray-500" />
              <label className="text-xs font-semibold text-gray-700 whitespace-nowrap">
                Filter by Tier:
              </label>
              <select
                value={selectedTierFilter}
                onChange={(e) => setSelectedTierFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] text-xs flex-1 max-w-xs"
              >
                {tierOptions.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier || "All Tiers"}
                  </option>
                ))}
              </select>
            </div>

            {/* Select All Button */}
            {users.length > 0 && (
              <button
                onClick={handleSelectAll}
                className="px-3 py-1.5 text-xs font-medium text-[#425586] hover:bg-[#425586]/10 rounded-lg transition-colors flex items-center gap-2 border border-[#425586]/20"
              >
                <Users className="w-3.5 h-3.5" />
                {formData.selectedUsers.length === users.length
                  ? "Deselect All"
                  : "Select All"}
              </button>
            )}
          </div>

          {/* Users List */}
          {loading ? (
            <div className="flex items-center justify-center py-8 bg-white border border-gray-200 rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin text-[#425586]" />
              <span className="ml-2 text-xs text-gray-600">Loading users...</span>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 bg-white border border-gray-200 rounded-lg">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-50 text-gray-400" />
              <p className="text-sm text-gray-500">No users found</p>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
              <div className="divide-y divide-gray-100">
                {paginatedUsers.map((user) => {
                    const isSelected = formData.selectedUsers.includes(user.id)
                    const tier = user.plan?.activePlan?.name
                    const adminEmail =
                      user.trustedContacts?.[0]?.invitationEmail || "N/A"

                    return (
                      <label
                        key={user.id}
                        className={`flex items-center p-3 cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#425586]/5 hover:bg-[#425586]/10"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center mr-2 flex-shrink-0 ${
                          isSelected
                            ? "border-[#425586] bg-[#425586]"
                            : "border-gray-300"
                        }`}>
                          {isSelected && (
                            <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleUserToggle(user.id)}
                          className="sr-only"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {user.email}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-md text-xs font-semibold ${getTierColor(
                                  tier
                                )}`}
                              >
                                {getTierDisplayName(tier)}
                              </span>
                              <div className="text-xs text-gray-500 text-right">
                                <p className="font-medium">Admin:</p>
                                <p className="text-gray-400 truncate max-w-[100px]">{adminEmail}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </label>
                    )
                  })}
              </div>
              
              {/* Pagination Controls */}
              {users.length > itemsPerPage && (
                <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing <span className="font-medium">{startIndex + 1}</span> to{" "}
                    <span className="font-medium">
                      {Math.min(endIndex, users.length)}
                    </span>{" "}
                    of <span className="font-medium">{users.length}</span> users
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                        currentPage === 1
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        // Show first page, last page, current page, and pages around current
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                                currentPage === page
                                  ? "bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white"
                                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                              }`}
                            >
                              {page}
                            </button>
                          )
                        } else if (
                          page === currentPage - 2 ||
                          page === currentPage + 2
                        ) {
                          return (
                            <span key={page} className="px-2 text-gray-500">
                              ...
                            </span>
                          )
                        }
                        return null
                      })}
                    </div>
                    
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                        currentPage === totalPages
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Custom Emails Section */}
      {formData.recipientType === "custom" && (
        <div className="mt-4 space-y-3">
          {/* Summary Card */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#425586] rounded-lg flex items-center justify-center">
                  <UserPlus className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-700">Custom Email Addresses</p>
                  <p className="text-xs text-gray-500">
                    {formData.customEmails.length > 0
                      ? `${formData.customEmails.length} email(s) added`
                      : "No emails added yet"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {loadingCustomEmails ? (
                  <button
                    disabled
                    className="px-2.5 py-1 text-xs text-gray-400 border border-gray-300 rounded-lg flex items-center gap-1.5"
                  >
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Loading...
                  </button>
                ) : (
                  <button
                    onClick={loadCustomEmailsFromDB}
                    className="px-2.5 py-1 text-xs text-[#425586] border border-[#425586] rounded-lg hover:bg-[#425586]/10 transition-colors flex items-center gap-1.5"
                    title="Load emails from database"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Load
                  </button>
                )}
                {formData.customEmails.length > 0 && (
                  <button
                    onClick={saveCustomEmailsToDB}
                    disabled={savingCustomEmails}
                    className="px-2.5 py-1 text-xs bg-[#425586] text-white rounded-lg hover:bg-[#35466d] transition-colors flex items-center gap-1.5 disabled:opacity-50"
                    title="Save emails to database"
                  >
                    {savingCustomEmails ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    Save
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Email Input Section */}
          <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
            <label className="block text-xs font-semibold text-gray-700 mb-2">
              Add Email Addresses
            </label>
            <div className="relative">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <div className="relative">
                    <input
                      type="text"
                      value={customEmailInput}
                      onChange={(e) => handleEmailInputChange(e.target.value)}
                      onFocus={() => {
                        if (emailSearchResults.length > 0) {
                          setShowEmailDropdown(true)
                        }
                      }}
                      onBlur={() => {
                        // Delay to allow click on dropdown items
                        setTimeout(() => setShowEmailDropdown(false), 200)
                      }}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          addCustomEmail()
                        }
                      }}
                      placeholder="Enter email address or search by username"
                      className="w-full px-3 py-2 pr-8 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-[#425586] transition-colors text-sm"
                    />
                    {searchingEmails && (
                      <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                        <Loader2 className="w-4 h-4 animate-spin text-[#425586]" />
                      </div>
                    )}
                    {!searchingEmails && customEmailInput && (
                      <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                        <Search className="w-4 h-4 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  {/* Email Search Results Dropdown */}
                  {showEmailDropdown && emailSearchResults.length > 0 && (
                    <div className="absolute z-20 w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                      <div className="p-2 text-xs font-semibold text-gray-600 border-b border-gray-200 bg-gray-50">
                        Matching Emails ({emailSearchResults.length})
                      </div>
                      {emailSearchResults.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => selectEmailFromSearch(user.email)}
                          className="w-full px-3 py-2 text-left hover:bg-[#425586]/5 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-800 truncate">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5 truncate">
                                {user.email}
                              </p>
                            </div>
                            <div className="ml-2 flex-shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-md text-xs font-semibold ${getTierColor(
                                  user.plan?.activePlan?.name
                                )}`}
                              >
                                {getTierDisplayName(user.plan?.activePlan?.name)}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={addCustomEmail}
                  className="px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#35466d] transition-all shadow-sm hover:shadow-md flex items-center gap-1.5 text-sm font-medium"
                >
                  <UserPlus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>
            {/* Email Tags */}
            {formData.customEmails.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-700 mb-2">
                  Added Emails ({formData.customEmails.length})
                </p>
                <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200 min-h-[50px]">
                  {formData.customEmails.map((email, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-[#425586]/20 text-[#425586] rounded-lg text-xs shadow-sm hover:shadow-md transition-shadow"
                    >
                      <span className="max-w-[180px] truncate">{email}</span>
                      <button
                        onClick={() => removeCustomEmail(email)}
                        className="hover:text-red-600 transition-colors flex-shrink-0"
                        title="Remove email"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default RecipientsStep
