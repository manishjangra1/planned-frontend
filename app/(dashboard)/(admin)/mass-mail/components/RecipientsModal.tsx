"use client"
import React, { useState, useEffect } from "react"
import { Mail, User, Loader2, ChevronLeft, ChevronRight, Search } from "lucide-react"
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
                setRecipients(response.data.data.recipients || [])
                setTotalRecipients(response.data.data.total || 0)
            }
        } catch (error) {
            console.error("Error fetching recipients:", error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusColor = (status: Recipient["status"]) => {
        switch (status) {
            case "sent":
                return "bg-green-100 text-green-800 border-green-200"
            case "pending":
                return "bg-yellow-100 text-yellow-800 border-yellow-200"
            case "failed":
                return "bg-red-100 text-red-800 border-red-200"
            case "bounced":
                return "bg-orange-100 text-orange-800 border-orange-200"
            default:
                return "bg-gray-100 text-gray-800 border-gray-200"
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
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#425586] to-[#4A90E2] px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
                        aria-label="Back"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-white">Campaign Recipients</h2>
                        <p className="text-sm text-white opacity-90 mt-1">{campaignName}</p>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="px-6 py-4 border-b border-gray-200">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by email or name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-transparent"
                    />
                </div>
            </div>

            {/* Recipients List */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <Loader2 className="w-12 h-12 text-[#425586] animate-spin mb-3" />
                        <p className="text-gray-600">Loading recipients...</p>
                    </div>
                ) : filteredRecipients.length > 0 ? (
                    <table className="w-full">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                    Recipient
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                    Sent At
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                    Activity
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredRecipients.map((recipient) => (
                                <tr key={recipient._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white font-medium flex-shrink-0">
                                                {recipient.name ? recipient.name.charAt(0).toUpperCase() : <Mail className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                {recipient.name && (
                                                    <div className="text-sm font-semibold text-gray-800">
                                                        {recipient.name}
                                                    </div>
                                                )}
                                                <div className="text-sm text-gray-600">{recipient.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                                recipient.status
                                            )}`}
                                        >
                                            {recipient.status.charAt(0).toUpperCase() + recipient.status.slice(1)}
                                        </span>
                                        {recipient.failureReason && (
                                            <div className="text-xs text-red-600 mt-1">
                                                {recipient.failureReason}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-800">
                                            {recipient.sentAt
                                                ? new Date(recipient.sentAt).toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })
                                                : "-"}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            {recipient.deliveredAt && (
                                                <div className="text-xs text-green-600">
                                                    ✓ Delivered
                                                </div>
                                            )}
                                            {recipient.openedAt && (
                                                <div className="text-xs text-blue-600">
                                                    👁 Opened
                                                </div>
                                            )}
                                            {recipient.clickedAt && (
                                                <div className="text-xs text-purple-600">
                                                    🖱 Clicked
                                                </div>
                                            )}
                                            {!recipient.deliveredAt && !recipient.openedAt && !recipient.clickedAt && (
                                                <div className="text-xs text-gray-400">-</div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="flex flex-col items-center justify-center py-12">
                        <Mail className="w-12 h-12 text-gray-400 mb-3" />
                        <p className="text-gray-600">
                            {searchQuery ? "No recipients found matching your search" : "No recipients found"}
                        </p>
                    </div>
                )}
            </div>

            {/* Footer with Pagination */}
            {!loading && totalRecipients > itemsPerPage && (
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                    <div className="text-sm text-gray-700">
                        Showing{" "}
                        <span className="font-medium">
                            {(currentPage - 1) * itemsPerPage + 1}
                        </span>{" "}
                        to{" "}
                        <span className="font-medium">
                            {Math.min(currentPage * itemsPerPage, totalRecipients)}
                        </span>{" "}
                        of <span className="font-medium">{totalRecipients}</span> recipients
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
                                } else if (page === currentPage - 2 || page === currentPage + 2) {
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
    )
}

export default RecipientsModal
