"use client"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"

interface AudioCardProps {
  audio: any;
}

const AudioCard = ({ audio }: AudioCardProps) => {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[#425586] border border-blue-100">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-base font-bold text-slate-800 truncate">{audio.name || "Memory Audio"}</h4>
          <p className="text-[10px] text-[#4A90E2] font-bold uppercase tracking-[0.1em]">{audio.fileSize ? `${(audio.fileSize / 1024 / 1024).toFixed(2)} MB` : "Audio Record"}</p>
        </div>
      </div>
      <AudioPlayer item={audio} className="!bg-[#425586] hover:!bg-[#35446b] !rounded-xl" isDetail={false} />
    </div>
  )
}

export default AudioCard
