'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Booklet Service Page is now part of Manage Templates (Booklet tab).
 * Redirect so old links and bookmarks still work.
 */
export default function BookletServicePageRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/manage-templates?tab=booklet-service');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-[#425586] border-t-transparent rounded-full animate-spin" />
        <p className="text-[#64748B]">Redirecting to Manage Templates…</p>
      </div>
    </div>
  );
}
