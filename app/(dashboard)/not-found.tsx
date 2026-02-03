'use client';
import Link from 'next/link';

export default function DashboardNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">Page Not Found</h2>
      <p className="text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
      <Link 
        href="/dashboard" 
        className="px-6 py-3 bg-[#425586] text-white rounded-lg hover:bg-[#3a4a76] transition-colors"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}