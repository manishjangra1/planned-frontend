"use client"
import ObituaryCard from "../ui/ObituaryCard"
import type { MemorialObituaryItem } from "../types"

interface ObituarySectionProps {
  obituariesData: MemorialObituaryItem[];
  loading?: boolean;
}

const ObituarySection = ({ obituariesData, loading }: ObituarySectionProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {loading ? (
        <div className="col-span-full flex justify-center py-8">
          <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-[#425586]"></div>
        </div>
      ) : obituariesData.length === 0 ? (
        <div className="col-span-full text-center py-10">
          <p className="text-gray-400 text-sm">No obituaries available for this memorial.</p>
        </div>
      ) : (
        obituariesData.map((obituary: any, index: number) => (
          <ObituaryCard key={obituary._id || index} obituary={obituary} />
        ))
      )}
    </div>
  )
}

export default ObituarySection
