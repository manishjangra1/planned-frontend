"use client"
import { motion } from "framer-motion"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"

interface PostCardProps {
  post: any;
  profileData: any;
}

const PostCard = ({ post, profileData }: PostCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    whileHover={{ y: -5 }}
    className="bg-white border border-[var(--color-bg-mist)] rounded-2xl shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-medium)] p-5 transition duration-300"
  >
    <div className="flex items-center gap-3 mb-4">
      <LazyImg
        src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)}
        alt="avatar"
        className="w-10 h-10 rounded-full object-cover border-2 border-[var(--color-primary-peach)]"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-900 truncate">
          {post.name}
          <span className="block text-xs font-normal text-gray-500">@{profileData.name}</span>
        </p>
      </div>
      <span className="text-xs text-gray-400">{post.date}</span>
    </div>

    {post.title && (
      <h3 className="font-bold font-custom-playfair text-2xl text-slate-900 group-hover:text-[#425586] transition-colors leading-tight">
        {post.title}
      </h3>
    )}

    <p className="text-slate-600 text-base leading-relaxed line-clamp-4 group-hover:line-clamp-none transition-all duration-500">
      {post.textContent || post.description}
    </p>

    {(post.downloadUrl || post.image) && (
      <div className="overflow-hidden rounded-2xl shadow-lg ring-1 ring-slate-100">
        <LazyImg
          src={getAccessibleImageUrl(post.downloadUrl || post.image)}
          alt="post"
          className="w-full h-auto transform transition duration-700 group-hover:scale-110 object-cover max-h-[400px]"
        />
      </div>
    )}
  </motion.div>
)

export default PostCard
