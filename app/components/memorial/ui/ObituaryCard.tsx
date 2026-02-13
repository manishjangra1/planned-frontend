"use client"
import { ExternalLink } from "lucide-react"
import { urlService } from '@/app/utils/urlService'

interface ObituaryCardProps {
  obituary: any;
}

const getObituaryTypeIcon = (type: string) => {
  switch (type) {
    case 'trifold':
      return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
    case 'video':
      return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
    case 'audio':
      return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>;
    case 'booklet':
      return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
    default:
      return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
  }
};

const getObituaryTypeLabel = (type: string) => {
  switch (type) {
    case 'trifold': return 'Trifold Obituary';
    case 'video': return 'Video Obituary';
    case 'audio': return 'Audio Obituary';
    case 'booklet': return 'Memorial Booklet';
    default: return 'Obituary';
  }
};

const ObituaryCard = ({ obituary }: ObituaryCardProps) => {
  const handleObituaryClick = () => {
    if (obituary.publicSlug) {
      const obituaryUrl = urlService.getObituaryUrl(obituary.publicSlug, obituary.type);
      window.open(obituaryUrl, '_blank');
    }
  };

  return (
    <div
      className="bg-white rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all group border border-slate-100"
      onClick={handleObituaryClick}
    >
      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-br from-[#425586] to-[#4A90E2] text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform">
            {getObituaryTypeIcon(obituary.type)}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg font-custom-playfair">
              {getObituaryTypeLabel(obituary.type)}
            </h3>
            <p className="text-[10px] text-[#4A90E2] font-bold uppercase tracking-[0.1em]">
              {obituary.type} format
            </p>
          </div>
        </div>

        {obituary.content?.section1?.heading && (
          <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed italic border-l-2 border-blue-100 pl-3">
            &ldquo;{obituary.content.section1.heading}&rdquo;
          </p>
        )}

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
          <span className="text-xs text-slate-400 font-medium">
            {obituary.createdAt ? new Date(obituary.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently shared'}
          </span>
          <div className="flex items-center gap-1.5 text-[#425586] text-[11px] font-bold uppercase tracking-wider group-hover:translate-x-1 transition-transform">
            <span>Read More</span>
            <ExternalLink className="w-3 h-3" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ObituaryCard
