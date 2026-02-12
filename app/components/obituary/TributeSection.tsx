import { useEffect, useState } from "react";
import { Heart, X } from "lucide-react";
import axios from "axios";
import ApiConfig from "@/app/services/apiConfig";
import { motion, AnimatePresence } from "framer-motion";

function TributeSection({ obituaryId, currentUser, showModal, setShowModal }) {
  const [comments, setComments] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [expanded, setExpanded] = useState(false);

  const fetchComments = async () => {
    const res = await axios.get(`${ApiConfig.tribute}/${obituaryId}`);
    setComments(
      res.data.sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    );
  };

  const addComment = async () => {
    if (!message.trim() || !currentUser) return;

    // Only pick required fields
    const userData = {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
    };

    const res = await axios.post(`${ApiConfig.tribute}/${obituaryId}`, {
      user: userData,
      message,
    });

    setComments([res.data, ...comments]);
    setMessage("");
    setShowModal(false);
    setExpanded(true);
  };

  const toggleLike = async (messageId: string) => {
    if (!currentUser) return;

    const res = await axios.patch(
      `${ApiConfig.tribute}/${obituaryId}/${messageId}/like`,
      { userId: currentUser.id }
    );

    setComments(
      comments.map((c) => (c.messageId === messageId ? res.data : c))
    );
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const visibleComments = expanded ? comments : comments.slice(0, 3);

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Tributes</h2>

      {/* Comments List */}
      <motion.div
        layout
        className="space-y-4"
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {visibleComments.map((c) => (
          <motion.div
            key={c.messageId}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-2xl shadow-sm bg-white border border-gray-100 flex justify-between items-start hover:shadow-md transition"
          >
            <div>
              <p className="font-semibold text-gray-900">{c.user.name}</p>
              <p className="text-gray-700 mt-1">{c.message}</p>
              <p className="text-xs text-gray-500 mt-2">
                {new Date(c.createdAt).toLocaleString()}
              </p>
            </div>
            {/* {currentUser && (
              <button
                onClick={() => toggleLike(c.messageId)}
                className={`flex items-center gap-1 text-sm px-2 py-1 rounded-full transition ${
                  c.likes.includes(currentUser.id)
                    ? "text-red-600 bg-red-50"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    c.likes.includes(currentUser.id) ? "fill-current" : ""
                  }`}
                />
                {c.likes.length}
              </button>
            )} */}
          </motion.div>
        ))}
      </motion.div>

      {/* View All / Less Button */}
      {comments.length > 3 && (
        <div className="mt-6 mb-2 flex justify-center">
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-6 py-2 rounded-full text-sm font-medium bg-gray-100 hover:bg-gray-200 transition"
          >
            {expanded ? "View Less" : "View All"}
          </button>
        </div>
      )}

      {/* Tribute Modal */}
      <AnimatePresence>
        {showModal && currentUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-black">
                  Leave a Tribute
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Input */}
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className="w-full border border-gray-200 rounded-xl px-3 py-2 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-[#425586] text-black"
              />

              {/* Actions */}
              <div className="flex justify-end gap-2 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={addComment}
                  className="px-5 py-2 rounded-full bg-[#425586] text-white text-sm font-medium hover:bg-[#425586]/90 transition"
                >
                  Submit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TributeSection;
