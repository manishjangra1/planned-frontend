import React, { useState, useEffect } from "react"
import { Mail, Send, Clock, CheckCircle, XCircle, AlertCircle, Trash2, Loader2, ChevronLeft, ChevronRight, Users, BarChart3 } from "lucide-react"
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

      const [statsResponse, campaignsResponse] = await Promise.all([
        appServiceInstance.getMassMailStats(),
        appServiceInstance.getAllMassMails({ page: 1, limit: 1000 }),
      ])

      if (statsResponse?.status === 200 && statsResponse.data?.data?.stats) {
        const apiStats = statsResponse.data.data.stats
        setStats({
          total: apiStats.total || 0,
          failed: apiStats.failed || 0,
          sent: apiStats.sent || 0,
          scheduled: apiStats.scheduled || 0,
        })
      }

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

  const getStatusStyle = (status: CampaignStatus["status"]) => {
    switch (status) {
      case "sent":
        return { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0', dot: '#10B981' }
      case "scheduled":
        return { bg: '#EEF2FF', text: '#4F46E5', border: '#C7D2FE', dot: '#6366F1' }
      case "sending":
        return { bg: '#FFF7ED', text: '#D97706', border: '#FDE68A', dot: '#F59E0B' }
      case "draft":
        return { bg: '#F9FAFB', text: '#6B7280', border: '#E5E7EB', dot: '#9CA3AF' }
      case "failed":
        return { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA', dot: '#EF4444' }
      case "cancelled":
        return { bg: '#F9FAFB', text: '#6B7280', border: '#E5E7EB', dot: '#9CA3AF' }
      default:
        return { bg: '#F9FAFB', text: '#6B7280', border: '#E5E7EB', dot: '#9CA3AF' }
    }
  }

  const getStatusIcon = (status: CampaignStatus["status"]) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="w-3.5 h-3.5" />
      case "scheduled":
        return <Clock className="w-3.5 h-3.5" />
      case "sending":
        return <Loader2 className="w-3.5 h-3.5 animate-spin" />
      case "draft":
        return <AlertCircle className="w-3.5 h-3.5" />
      case "failed":
        return <XCircle className="w-3.5 h-3.5" />
      case "cancelled":
        return <XCircle className="w-3.5 h-3.5" />
      default:
        return <AlertCircle className="w-3.5 h-3.5" />
    }
  }

  const handleDelete = async (campaignId: string, campaignName: string) => {
    if (window.confirm(`Are you sure you want to delete "${campaignName}"?`)) {
      try {
        const response = await appServiceInstance.deleteMassMail(campaignId)
        if (response?.status === 200) {
          await fetchMassMailData()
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

  const totalPages = Math.ceil(statusList.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedData = statusList.slice(startIndex, endIndex)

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

  useEffect(() => {
    if (showFailedOnly) {
      const failedCampaigns = allCampaigns.filter((campaign) => campaign.status === "failed")
      setStatusList(failedCampaigns)
    } else {
      setStatusList(allCampaigns)
    }
    setCurrentPage(1)
  }, [showFailedOnly, allCampaigns])

  const statCards = [
    {
      label: "Total Campaigns",
      value: stats.total,
      icon: BarChart3,
      iconBg: '#EEF2FF',
      iconColor: '#425586',
      valueColor: '#425586',
    },
    {
      label: "Delivered",
      value: stats.sent,
      icon: Send,
      iconBg: '#ECFDF5',
      iconColor: '#059669',
      valueColor: '#059669',
    },
    {
      label: "Scheduled",
      value: stats.scheduled,
      icon: Clock,
      iconBg: '#EEF2FF',
      iconColor: '#4A90E2',
      valueColor: '#4A90E2',
    },
    {
      label: "Failed",
      value: stats.failed,
      icon: XCircle,
      iconBg: '#FEF2F2',
      iconColor: '#EF4444',
      valueColor: '#EF4444',
    },
  ]

  return (
    <div className="space-y-6">
      {!selectedCampaign ? (
        <>
          {/* Stats Grid — compact inline */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {statCards.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.label}
                  className="bg-white rounded-xl px-4 py-3.5 border border-gray-200/80 transition-all duration-300 hover:scale-[1.02] hover:shadow-md cursor-default"
                  style={{ boxShadow: '0 1px 6px rgba(66, 85, 134, 0.06)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: card.iconBg }}>
                      <Icon className="w-4 h-4" style={{ color: card.iconColor }} />
                    </div>
                    <div>
                      <div className="text-2xl font-bold tracking-tight leading-none" style={{ color: card.valueColor }}>
                        {card.value}
                      </div>
                      <div className="text-[10px] mt-0.5 text-gray-400 uppercase tracking-[0.08em] font-medium">
                        {card.label}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Campaign Table */}
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-200/80" style={{ boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)' }}>
            {/* Table Header */}
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 tracking-tight" style={{ fontFamily: 'var(--font-playfair-display), Playfair Display, Georgia, serif' }}>
                    Campaign History
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 tracking-wide">
                    {showFailedOnly ? "Showing failed campaigns only" : `${statusList.length} campaign${statusList.length !== 1 ? 's' : ''} total`}
                  </p>
                </div>
                <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={showFailedOnly}
                      onChange={(e) => setShowFailedOnly(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div
                      className="w-9 h-5 rounded-full transition-all duration-200"
                      style={{ background: showFailedOnly ? '#EF4444' : '#D1D5DB' }}
                    />
                    <div
                      className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200"
                      style={{ transform: showFailedOnly ? 'translateX(16px)' : 'translateX(0)' }}
                    />
                  </div>
                  <span className="text-xs font-medium" style={{ color: showFailedOnly ? '#EF4444' : '#9CA3AF' }}>
                    Failed only
                  </span>
                </label>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100">
                    <th className="px-6 py-3.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                      Campaign
                    </th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                      Status
                    </th>
                    <th className="px-6 py-3.5 text-right text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                            <Loader2 className="w-5 h-5 text-[#4A90E2] animate-spin" />
                          </div>
                          <p className="text-sm text-gray-400">Loading campaigns...</p>
                        </div>
                      </td>
                    </tr>
                  ) : paginatedData.length > 0 ? (
                    paginatedData.map((campaign: any, idx: number) => {
                      const statusStyle = getStatusStyle(campaign.status)
                      return (
                        <tr
                          key={campaign.id}
                          className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors duration-150 group"
                        >
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-800">
                              {campaign.name}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[11px] text-gray-400">
                                {new Date(campaign.date).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                              <span className="text-gray-300">&middot;</span>
                              <span className="text-[11px] text-gray-400">
                                {campaign.recipients > 0 ? campaign.recipients.toLocaleString() : "0"} recipient{campaign.recipients !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                              style={{ background: statusStyle.bg, color: statusStyle.text, border: `1px solid ${statusStyle.border}` }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusStyle.dot }} />
                              {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedCampaign({ id: campaign.id, name: campaign.name })}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-[#425586] bg-blue-50 hover:bg-blue-100 transition-all duration-200 hover:scale-[1.03]"
                                title="View recipients"
                              >
                                <Users className="w-3.5 h-3.5" />
                                Recipients
                              </button>
                              <button
                                onClick={() => handleDelete(campaign.id, campaign.name)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-red-500 bg-red-50 hover:bg-red-100 transition-all duration-200 hover:scale-[1.03]"
                                title="Delete campaign"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
                            <Mail className="w-6 h-6 text-gray-300" />
                          </div>
                          <p className="text-sm font-medium text-gray-500">No campaigns found</p>
                          <p className="text-xs text-gray-400 mt-1">Create your first campaign to get started</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!loading && statusList.length > itemsPerPage && (
              <div className="px-6 py-4 flex items-center justify-between border-t border-gray-100 bg-gray-50/50">
                <div className="text-xs text-gray-400">
                  <span className="font-semibold text-gray-600">{startIndex + 1}&ndash;{Math.min(endIndex, statusList.length)}</span>
                  {" "}of{" "}
                  <span className="font-semibold text-gray-600">{statusList.length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500 hover:bg-gray-100 hover:scale-105"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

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
                          className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105 ${
                            currentPage === page
                              ? 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white shadow-md'
                              : 'text-gray-500 hover:bg-gray-100'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return (
                        <span key={page} className="px-1 text-xs text-gray-300">
                          &middot;&middot;&middot;
                        </span>
                      )
                    }
                    return null
                  })}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500 hover:bg-gray-100 hover:scale-105"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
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
