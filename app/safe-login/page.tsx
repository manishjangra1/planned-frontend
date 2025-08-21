'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SafeLogin() {
  const router = useRouter();
  
  useEffect(() => {
    // Immediate redirect to login
    router.push('/login');
  }, [router]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-gray-600">Redirecting to login...</p>
      </div>
    </div>
  );
}