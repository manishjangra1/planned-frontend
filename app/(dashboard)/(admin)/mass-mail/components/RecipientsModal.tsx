"use client"
import React, { useState, useEffect } from "react"
import { Mail, Loader2, ChevronLeft, ChevronRight, Search, ArrowLeft } from "lucide-react"
import appServiceInstance from "@/app/services/AppServices"

interface Recipient {
    _id: string
    email: string
    name?: string
    status: "pending" | "sent" | "failed" | "bounced"
    sentAt?: string
    deliveredAt?: string
    openedAt?: string
    clickedAt?: string
    failureReason?: string
}

interface RecipientsModalProps {
    campaignId: string
    campaignName: string
    onClose: () => void
}

const RecipientsModal: React.FC<RecipientsModalProps> = ({
    campaignId,
    campaignName,
    onClose,
}) => {
    const [recipients, setRecipients] = useState<Recipient[]>([])
    const [loading, setLoading] = useState(true)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalRecipients, setTotalRecipients] = useState(0)
    const [searchQuery, setSearchQuery] = useState("")
    const itemsPerPage = 10

    useEffect(() => {
        fetchRecipients()
    }, [currentPage])

    const fetchRecipients = async () => {
        try {
            setLoading(true)
            const response = await appServiceInstance.getMassMailRecipients(campaignId, {
                page: currentPage,
                limit: itemsPerPage,
            })

            if (response?.status === 200 && response.data?.data) {
                const data = response.data.data
                setRecipients(data.recipients || [])
                setTotalRecipients(data.pagination?.total ?? data.total ?? 0)
            }
        } catch (error) {
            console.error("Error fetching recipients:", error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusStyle = (status: Recipient["status"]) => {
        switch (status) {
            case "sent":
                return { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0', dot: '#10B981' }
            case "pending":
                return { bg: '#FFF7ED', text: '#D97706', border: '#FDE68A', dot: '#F59E0B' }
            case "failed":
                return { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA', dot: '#EF4444' }
            case "bounced":
                return { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA', dot: '#EF4444' }
            default:
                return { bg: '#F9FAFB', text: '#6B7280', border: '#E5E7EB', dot: '#9CA3AF' }
        }
    }

    const filteredRecipients = recipients.filter((recipient) =>
        recipient.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (recipient.name && recipient.name.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    const totalPages = Math.ceil(totalRecipients / itemsPerPage)

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page)
        }
    }

    return (
        <div className="bg-white rounded-2xl overflow-hidden flex flex-col border border-gray-200/80" style={{ boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)' }}>
            {/* Header */}
            <div className="px-6 py-5 flex items-center justify-between bg-gradient-to-r from-[#425586] to-[#4A90E2]">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl bg-white/10 backdrop-blur-sm transition-all duration-200 hover:bg-white/20 hover:scale-105"
                        aria-label="Back"
                    >
                        <ArrowLeft className="w-5 h-5 text-white/80" />
                    </button>
                    <div>
                        <h2 className="text-lg font-bold text-white tracking-tight" style={{ fontFamily: 'var(--font-playfair-display), Playfair Display, Georgia, serif' }}>
                            Recipients
                        </h2>
                        <p className="text-xs text-white/50 mt-0.5">{campaignName}</p>
                    </div>
                </div>
                <div className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/70">
                    {totalRecipients} total
                </div>
            </div>

            {/* Search Bar */}
            <div className="px-6 py-4 border-b border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by email or name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-sm border-[1.5px] border-gray-200 rounded-xl bg-gray-50/50 text-gray-800
                                 focus:outline-none focus:ring-2 focus:ring-[#4A90E2]/20 focus:border-[#4A90E2] transition-all duration-200"
                    />
                </div>
            </div>

            {/* Recipients List */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                            <Loader2 className="w-5 h-5 text-[#4A90E2] animate-spin" />
                        </div>
                        <p className="text-sm text-gray-400">Loading recipients...</p>
                    </div>
                ) : filteredRecipients.length > 0 ? (
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                                    Recipient
                                </th>
                                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                                    Sent At
                                </th>
                                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                                    Activity
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRecipients.map((recipient, idx) => {
                                const statusStyle = getStatusStyle(recipient.status)
                                return (
                                    <tr
                                        key={recipient._id}
                                        className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors duration-150"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                                                    {recipient.name ? recipient.name.charAt(0).toUpperCase() : <Mail className="w-3.5 h-3.5" />}
                                                </div>
                                                <div>
                                                    {recipient.name && (
                                                        <div className="text-sm font-medium text-gray-800">
                                                            {recipient.name}
                                                        </div>
                                                    )}
                                                    <div className="text-xs text-gray-400">{recipient.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                                                style={{ background: statusStyle.bg, color: statusStyle.text, border: `1px solid ${statusStyle.border}` }}
                                            >
                                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusStyle.dot }} />
                                                {recipient.status.charAt(0).toUpperCase() + recipient.status.slice(1)}
                                            </span>
                                            {recipient.failureReason && (
                                                <div className="text-[10px] text-red-500 mt-1">
                                                    {recipient.failureReason}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs text-gray-500">
                                                {recipient.sentAt
                                                    ? new Date(recipient.sentAt).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                        year: "numeric",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })
                                                    : <span className="text-gray-300">&mdash;</span>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                {recipient.deliveredAt && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-green-50 text-green-600">
                                                        Delivered
                                                    </span>
                                                )}
                                                {recipient.openedAt && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-600">
                                                        Opened
                                                    </span>
                                                )}
                                                {recipient.clickedAt && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-purple-50 text-purple-600">
                                                        Clicked
                                                    </span>
                                                )}
                                                {!recipient.deliveredAt && !recipient.openedAt && !recipient.clickedAt && (
                                                    <span className="text-xs text-gray-300">&mdash;</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16">
                        <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
                            <Mail className="w-6 h-6 text-gray-300" />
                        </div>
                        <p className="text-sm font-medium text-gray-500">
                            {searchQuery ? "No recipients match your search" : "No recipients found"}
                        </p>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {!loading && totalRecipients > 0 && (
                <div className="px-6 py-4 flex items-center justify-between border-t border-gray-100 bg-gray-50/50">
                    <div className="text-xs text-gray-400">
                        <span className="font-semibold text-gray-600">
                            {(currentPage - 1) * itemsPerPage + 1}&ndash;{Math.min(currentPage * itemsPerPage, totalRecipients)}
                        </span>
                        {" "}of{" "}
                        <span className="font-semibold text-gray-600">{totalRecipients}</span>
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
    )
}

export default RecipientsModal
