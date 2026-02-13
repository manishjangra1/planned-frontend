"use client"
import Link from "next/link"
import { MoveLeft, Pencil, Eye } from "lucide-react"

const PreviewBar = () => {
  return (
    <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-[#425586] hover:text-[#2f3f5a] transition-colors font-semibold text-xs"
        >
          <MoveLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Dashboard</span>
          <span className="sm:hidden">Back</span>
        </Link>

        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Preview Mode</span>
          <span className="sm:hidden">Preview</span>
        </div>

        <Link
          href="/profile-settings"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#425586] text-white rounded-lg hover:bg-[#2f3f5a] transition-colors text-xs font-medium"
        >
          <Pencil className="w-3 h-3" />
          <span className="hidden sm:inline">Edit Profile</span>
          <span className="sm:hidden">Edit</span>
        </Link>
      </div>
    </div>
  )
}

export default PreviewBar
