"use client"
import { useState } from "react"
import { motion } from "framer-motion"
import { MessageCircle, Heart, Send } from "lucide-react"
import type { MemorialMessage } from "../types"

interface TributesSectionProps {
  memorialMessages: MemorialMessage[];
  loadingMessages?: boolean;
  enableTributes?: boolean;
  onShowAddMessage?: () => void;
  onTributeSubmit?: (data: { name: string; message: string }) => Promise<void>;
}

const TributesSection = ({
  memorialMessages,
  loadingMessages,
  enableTributes = true,
  onShowAddMessage,
  onTributeSubmit,
}: TributesSectionProps) => {
  const [newTribute, setNewTribute] = useState({ name: "", message: "" });
  const [isSubmittingTribute, setIsSubmittingTribute] = useState(false);

  const handleSubmitTribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTribute.name.trim() || !newTribute.message.trim()) return;

    setIsSubmittingTribute(true);
    try {
      if (onTributeSubmit) {
        await onTributeSubmit({ name: newTribute.name.trim(), message: newTribute.message.trim() });
      }
      setNewTribute({ name: "", message: "" });
    } finally {
      setIsSubmittingTribute(false);
    }
  };

  return (
    <div className="w-full py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg sm:text-xl font-custom-playfair font-bold text-gray-900">Tributes & Condolences</h3>
          <p className="text-gray-400 text-xs mt-0.5">Share your cherished memories and messages of love.</p>
        </div>
        {enableTributes && onShowAddMessage && (
          <button
            onClick={onShowAddMessage}
            className="px-4 py-2 bg-[#425586] text-white rounded-lg text-xs font-semibold hover:bg-[#354468] transition flex items-center gap-1.5 active:scale-95"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Leave Tribute
          </button>
        )}
      </div>

      {/* Inline form */}
      {enableTributes && onTributeSubmit && !onShowAddMessage && (
        <div className="bg-white rounded-xl p-4 border border-gray-100 mb-5">
          <form onSubmit={handleSubmitTribute} className="space-y-3">
            <input
              type="text"
              placeholder="Your Name"
              className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 border border-gray-100 focus:bg-white focus:border-[#425586] focus:outline-none transition text-sm"
              value={newTribute.name}
              onChange={(e) => setNewTribute({ ...newTribute, name: e.target.value })}
            />
            <textarea
              placeholder="Share a heartwarming memory..."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 border border-gray-100 focus:bg-white focus:border-[#425586] focus:outline-none transition resize-none text-sm"
              value={newTribute.message}
              onChange={(e) => setNewTribute({ ...newTribute, message: e.target.value })}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmittingTribute}
                className="bg-[#425586] text-white px-5 py-2 rounded-lg hover:bg-[#354468] transition flex items-center gap-1.5 text-xs font-semibold disabled:opacity-70 active:scale-95"
              >
                {isSubmittingTribute ? "Posting..." : "Post Tribute"}
                <Send className="w-3 h-3" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Messages */}
      {loadingMessages ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]"></div>
        </div>
      ) : memorialMessages.length === 0 ? (
        <div className="text-center py-12 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
          <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h4 className="text-base font-bold text-gray-700 mb-1">No Tributes Yet</h4>
          <p className="text-gray-400 text-xs max-w-sm mx-auto">Be the first to share a beautiful memory or message of support.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {memorialMessages.map((msg, index) => (
            <motion.div
              key={msg._id || `tribute-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl p-4 border border-gray-100 hover:border-gray-200 transition relative group"
            >
              <div className="flex items-start gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-[#425586]/8 flex items-center justify-center text-[#425586] font-bold text-sm flex-shrink-0">
                  {msg.name?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-gray-900 text-sm">{msg.name}</h4>
                  <p className="text-[10px] text-gray-400">
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'Shared recently'}
                  </p>
                </div>
              </div>
              <p className="text-gray-600 text-[13px] leading-relaxed italic pl-11">
                &ldquo;{msg.message}&rdquo;
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TributesSection
