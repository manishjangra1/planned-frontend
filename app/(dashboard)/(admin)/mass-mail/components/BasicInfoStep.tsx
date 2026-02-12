import React, { useState, useEffect } from "react"
import { Info, Mail, Send, Clock, CheckCircle, XCircle, AlertCircle, Trash2, Loader2, ChevronLeft, ChevronRight, Users } from "lucide-react"
import { FormData } from "../types"
import appServiceInstance from "@/app/services/AppServices"
import RecipientsModal from "./RecipientsModal"

interface BasicInfoStepProps {
  formData: FormData
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
}

interface CampaignStatus {
  id: string
  name: string
  status: "draft" | "scheduled" | "sending" | "sent" | "failed" | "cancelled"
  recipients: number
  date: string
  sender: {
    name: string
    email: string
    id?: string
  }
}

const BasicInfoStep: React.FC<BasicInfoStepProps> = ({
  formData,
  setFormData,
}) => {
  const [stats, setStats] = useState({
    total: 0,
    failed: 0,
    sent: 0,
    scheduled: 0,
  })

  const [allCampaigns, setAllCampaigns] = useState<CampaignStatus[]>([])
  const [statusList, setStatusList] = useState<CampaignStatus[]>([])
  const [showFailedOnly, setShowFailedOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedCampaign, setSelectedCampaign] = useState<{ id: string; name: string } | null>(null)
  const itemsPerPage = 7

  useEffect(() => {
    fetchMassMailData()
  }, [])

  const fetchMassMailData = async () => {
    try {
      setLoading(true)

      // Fetch stats and campaigns in parallel
      // Fetch all campaigns for client-side pagination
      const [statsResponse, campaignsResponse] = await Promise.all([
        appServiceInstance.getMassMailStats(),
        appServiceInstance.getAllMassMails({ page: 1, limit: 1000 }),
      ])

      // Update stats
      if (statsResponse?.status === 200 && statsResponse.data?.data?.stats) {
        const apiStats = statsResponse.data.data.stats
        setStats({
          total: apiStats.total || 0,
          failed: apiStats.failed || 0,
          sent: apiStats.sent || 0,
          scheduled: apiStats.scheduled || 0,
        })
      }

      // Update campaigns list
      if (campaignsResponse?.status === 200 && campaignsResponse.data?.data?.campaigns) {
        const campaigns = campaignsResponse.data.data.campaigns
        const formattedCampaigns: CampaignStatus[] = campaigns.map((campaign: any) => ({
          id: campaign._id || campaign.id,
          name: campaign.campaignName,
          status: campaign.status,
          recipients: campaign.totalRecipients || 0,
          date: campaign.createdAt || campaign.sentAt || new Date().toISOString(),
          sender: {
            name: campaign.createdBy?.name || campaign.senderName || "Unknown",
            email: campaign.createdBy?.email || campaign.senderEmail || "",
            id: campaign.createdBy?._id || campaign.createdBy?.id,
          },
        }))
        setAllCampaigns(formattedCampaigns)
      }
    } catch (error) {
      console.error("Error fetching mass mail data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: CampaignStatus["status"]) => {
    switch (status) {
      case "sent":
        return "bg-green-100 text-green-800 border-green-200"
      case "scheduled":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "sending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "draft":
        return "bg-gray-100 text-gray-800 border-gray-200"
      case "failed":
        return "bg-red-100 text-red-800 border-red-200"
      case "cancelled":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: CampaignStatus["status"]) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="w-4 h-4" />
      case "scheduled":
        return <Clock className="w-4 h-4" />
      case "sending":
        return <Loader2 className="w-4 h-4 animate-spin" />
      case "draft":
        return <AlertCircle className="w-4 h-4" />
      case "failed":
        return <XCircle className="w-4 h-4" />
      case "cancelled":
        return <XCircle className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const handleDelete = async (campaignId: string, campaignName: string) => {
    if (window.confirm(`Are you sure you want to delete "${campaignName}"?`)) {
      try {
        const response = await appServiceInstance.deleteMassMail(campaignId)
        if (response?.status === 200) {
          // Refresh the entire campaign list and stats
          await fetchMassMailData()
          // Reset to first page if current page becomes empty
          const newTotalPages = Math.ceil((statusList.length - 1) / itemsPerPage)
          if (currentPage > newTotalPages && newTotalPages > 0) {
            setCurrentPage(newTotalPages)
          }
        } else {
          alert("Failed to delete campaign. Please try again.")
        }
      } catch (error) {
        console.error("Error deleting campaign:", error)
        alert("An error occurred while deleting the campaign.")
      }
    }
  }

  // Calculate pagination
  const totalPages = Math.ceil(statusList.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedData = statusList.slice(startIndex, endIndex)

  // Reset to page 1 when data changes
  useEffect(() => {
    if (statusList.length > 0 && currentPage > totalPages) {
      setCurrentPage(1)
    }
  }, [statusList.length])

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  // Filter campaigns based on showFailedOnly
  useEffect(() => {
    if (showFailedOnly) {
      const failedCampaigns = allCampaigns.filter((campaign) => campaign.status === "failed")
      setStatusList(failedCampaigns)
    } else {
      setStatusList(allCampaigns)
    }
    setCurrentPage(1) // Reset to first page when filter changes
  }, [showFailedOnly, allCampaigns])

  return (
    <div className="space-y-6">
      {!selectedCampaign ? (
        <>
          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Mail className="w-5 h-5 opacity-80" />
              </div>
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm opacity-90">Total Campaigns</div>
            </div>
            <div className="bg-gradient-to-br from-[#7B68EE] to-[#4A90E2] rounded-lg p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Send className="w-5 h-5 opacity-80" />
              </div>
              <div className="text-2xl font-bold">{stats.sent}</div>
              <div className="text-sm opacity-90">Sent</div>
            </div>
            <div className="bg-gradient-to-br from-[#4A90E2] to-[#425586] rounded-lg p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-5 h-5 opacity-80" />
              </div>
              <div className="text-2xl font-bold">{stats.scheduled}</div>
              <div className="text-sm opacity-90">Scheduled</div>
            </div>
            <div className="bg-gradient-to-br from-[#425586] to-[#7B68EE] rounded-lg p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <XCircle className="w-5 h-5 opacity-80" />
              </div>
              <div className="text-2xl font-bold">{stats.failed}</div>
              <div className="text-sm opacity-90">Failed</div>
            </div>
          </div>

          {/* Status List Section */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Campaign Status</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {showFailedOnly ? "Failed campaigns only" : "Recent campaign activities"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showFailedOnly}
                      onChange={(e) => setShowFailedOnly(e.target.checked)}
                      className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Show Failed Only</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE]">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Status Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Total Recipients
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Sender
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-white uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-500">
                          <Loader2 className="w-12 h-12 mb-3 opacity-50 animate-spin" />
                          <p>Loading campaigns...</p>
                        </div>
                      </td>
                    </tr>
                  ) : paginatedData.length > 0 ? (
                    paginatedData.map((campaign: any) => (
                      <tr
                        key={campaign.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-800">
                            {new Date(campaign.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {campaign.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-800">
                            {campaign.recipients > 0
                              ? campaign.recipients.toLocaleString()
                              : "0"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                              {campaign.sender.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-gray-800">
                                {campaign.sender.name}
                              </div>
                              <div className="text-xs text-gray-500">
                                {campaign.sender.id ? `ID: ${campaign.sender.id.substring(0, 12)}...` : campaign.sender.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 w-fit ${getStatusColor(
                              campaign.status
                            )}`}
                          >
                            {getStatusIcon(campaign.status)}
                            {campaign.status.charAt(0).toUpperCase() +
                              campaign.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setSelectedCampaign({ id: campaign.id, name: campaign.name })}
                              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#425586] hover:text-[#4A90E2] hover:bg-blue-50 rounded-md transition-colors duration-200"
                              title="View recipients"
                            >
                              <Users className="w-4 h-4" />
                              <span>View Recipients</span>
                            </button>
                            <button
                              onClick={() => handleDelete(campaign.id, campaign.name)}
                              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors duration-200"
                              title="Delete campaign"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-500">
                          <Mail className="w-12 h-12 mb-3 opacity-50" />
                          <p>No campaigns found</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {!loading && statusList.length > itemsPerPage && (
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing <span className="font-medium">{startIndex + 1}</span> to{" "}
                  <span className="font-medium">
                    {Math.min(endIndex, statusList.length)}
                  </span>{" "}
                  of <span className="font-medium">{statusList.length}</span> campaigns
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${currentPage === 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                      }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${currentPage === page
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
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${currentPage === totalPages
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

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Campaign Management</p>
              <p className="text-blue-700">
                View all your email campaigns and their status. Click "Create Campaign" to start a new mass mail campaign.
              </p>
            </div>
          </div>
        </>
      ) : (
        <RecipientsModal
          campaignId={selectedCampaign.id}
          campaignName={selectedCampaign.name}
          onClose={() => setSelectedCampaign(null)}
        />
      )}
    </div>
  )
}

export default BasicInfoStep
