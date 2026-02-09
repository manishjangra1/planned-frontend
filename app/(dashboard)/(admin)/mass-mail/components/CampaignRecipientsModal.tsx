import React, { useState, useEffect } from "react"
import { X, Search, Loader2, RefreshCw, AlertCircle, CheckCircle, Clock } from "lucide-react"
import appServiceInstance from "@/app/services/AppServices"

interface CampaignRecipientsModalProps {
    campaignId: string
    campaignName: string
    onClose: () => void
}

interface Recipient {
    _id: string
    email: string
    name?: string
    status: "pending" | "sent" | "failed"
    failureReason?: string
    sentAt?: string
    createdAt: string
}

const CampaignRecipientsModal: React.FC<CampaignRecipientsModalProps> = ({
    campaignId,
    campaignName,
    onClose,
}) => {
    const [recipients, setRecipients] = useState<Recipient[]>([])
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const [limit] = useState(10)
    const [total, setTotal] = useState(0)
    const [search, setSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState("")

    useEffect(() => {
        fetchRecipients()
    }, [campaignId, page, search, statusFilter])

    const fetchRecipients = async () => {
        try {
            setLoading(true)
            const response = await appServiceInstance.getMassMailRecipients(campaignId, {
                page,
                limit,
                search,
                status: statusFilter,
            })

            if (response?.status === 200) {
                setRecipients(response.data.data.recipients)
                setTotal(response.data.data.pagination.total)
            } else {
                console.error("Failed to fetch recipients. Status:", response?.status, "Data:", response?.data);
                if (response?.status === 404) {
                    // Handle specific case for 404
                    console.error("Endpoint not found or resource missing.");
                }
            }
        } catch (error) {
            console.error("Exception in fetchRecipients:", error)
        } finally {
            setLoading(false)
        }
    }

    const totalPages = Math.ceil(total / limit)

    const getStatusBadge = (status: string, failureReason?: string) => {
        switch (status) {
            case "sent":
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                        <CheckCircle className="w-3 h-3" />
                        Sent
                    </span>
                )
            case "failed":
                return (
                    <div className="flex flex-col items-start gap-1">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                            <AlertCircle className="w-3 h-3" />
                            Failed
                        </span>
                        {failureReason && (
                            <span className="text-[10px] text-red-600 max-w-[200px] truncate" title={failureReason}>
                                {failureReason}
                            </span>
                        )}
                    </div>
                )
            case "pending":
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                        <Clock className="w-3 h-3" />
                        Pending
                    </span>
                )
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Campaign Recipients</h2>
                        <p className="text-sm text-gray-500 mt-1">Viewing recipients for "{campaignName}"</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Toolbar */}
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 items-center justify-between flex-shrink-0">
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value)
                                setPage(1)
                            }}
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-transparent"
                        />
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value)
                                setPage(1)
                            }}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] bg-white"
                        >
                            <option value="">All Statuses</option>
                            <option value="sent">Sent</option>
                            <option value="failed">Failed</option>
                            <option value="pending">Pending</option>
                        </select>

                        <button
                            onClick={() => fetchRecipients()}
                            className="p-2 text-gray-600 hover:text-[#425586] hover:bg-white border border-gray-300 rounded-lg transition-colors"
                            title="Refresh list"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                        </button>
                    </div>
                </div>

                {/* content */}
                <div className="flex-1 overflow-auto p-0">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Recipient</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Sent At</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading && recipients.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-6 py-12 text-center">
                                        <Loader2 className="w-8 h-8 mx-auto text-[#425586] animate-spin mb-2" />
                                        <p className="text-sm text-gray-500">Loading recipients...</p>
                                    </td>
                                </tr>
                            ) : recipients.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-500">
                                            <p className="font-medium">No recipients found</p>
                                            <p className="text-sm">Try adjusting your search or filters</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                recipients.map((recipient) => (
                                    <tr key={recipient._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium text-gray-900">{recipient.name || "N/A"}</span>
                                                <span className="text-xs text-gray-500">{recipient.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(recipient.status, recipient.failureReason)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                            {recipient.sentAt ? (
                                                new Date(recipient.sentAt).toLocaleString()
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer with Pagination */}
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between flex-shrink-0">
                    <div className="text-sm text-gray-500">
                        Showing <span className="font-medium">{recipients.length}</span> of <span className="font-medium">{total}</span> recipients
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1 || loading}
                            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <span className="text-sm font-medium text-gray-700 px-2">
                            Page {page} of {totalPages || 1}
                        </span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages || loading}
                            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CampaignRecipientsModal
