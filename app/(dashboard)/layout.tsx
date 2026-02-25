'use client';

import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { Tooltip } from '@mui/material';
import DashboardLoading from './loading';
import { useAppSelector } from '../store/hooks';
import { getRole, getUserName } from '../store/reducers/life.selector';
import { X, Menu, Link } from 'lucide-react';
import Sidebar from '../components/sidebar/Sidebar';
import { usePackageFeatures } from '../hooks/usePackageFeatures';
import NotificationBell from '../components/shared/NotificationBell';
import FloatingAssistantChat from '../components/assistant/FloatingAssistantChat';

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const { canUse } = usePackageFeatures();
  const [sidebarHide, setSidebarHide] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const title = useMemo(() => {
    const t = (pathname.split('/')[1] || 'Dashboard').replace(/-/g, ' ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }, [pathname]);

  const role = useAppSelector(getRole);
  const userName = useAppSelector(getUserName);
  const [loading, setLoading] = useState(true);

  // Check if we're on the edit page - hide sidebar for this route
  const isEditPage = pathname?.includes('/obituary/trifold/edit');

  useEffect(() => {
    if (userName !== undefined) {
      setLoading(false);
    }
  }, [userName]);

  if (loading) return <DashboardLoading />;

  // For edit page, render without sidebar but keep floating chatbot
  if (isEditPage) {
    return (
      <div className="w-full min-h-screen">
        {children}
        <FloatingAssistantChat />
      </div>
    );
  }

  return (
    <div className={`${showLogoutDialog ? 'overflow-hidden h-screen' : ''} relative w-full flex gap-8`}>
      {/* Backdrop when sidebar overlay is open (below xl) — click to close */}
      {sidebarHide && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarHide(false)}
          className="xl:hidden fixed inset-0 z-[9] bg-black/40 transition-opacity duration-300"
        />
      )}
      <div
        className={`${sidebarHide ? 'translate-x-0' : '-translate-x-full'} fixed left-0 top-0 xl:static xl:translate-x-0 z-10 transition-transform duration-300 ease-out ${!sidebarHide ? 'xl:pointer-events-auto pointer-events-none' : ''}`}
      >
        <Sidebar
          showLogoutDialog={showLogoutDialog}
          setShowLogoutDialog={setShowLogoutDialog}
          onCloseOverlay={() => setSidebarHide(false)}
        />
      </div>
      <div className="bg-[#fff] min-h-screen flex-1 min-w-0 px-4 xl:pl-0" style={{ zIndex: 1 }}>
        <div className="flex items-center justify-between gap-3 sticky top-0 z-5 py-2.5 px-4 md:px-6 md:m-[0_-10px_12px_-32px] m-[0_-10px_12px_-32px] bg-white border-b border-gray-100">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarHide(!sidebarHide)}
              className="w-9 h-9 min-w-[36px] xl:hidden bg-gradient-to-r from-[#425586] to-[#4A90E2] cursor-pointer rounded-lg flex items-center justify-center text-white hover:scale-105 transition duration-300 shadow-md"
            >
              {sidebarHide ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <h1 className="text-lg md:text-xl bg-gradient-to-r from-[#425586] to-[#4A90E2] bg-clip-text text-transparent font-bold truncate">{title}</h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div id="topbar-portal-root" className="flex items-center gap-2" />
            {role === 'legacy_creator' && canUse('memorial_page') && (
              <Tooltip title="Preview Profile">
                <div
                  className="bg-gradient-to-r cursor-pointer from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 px-3 py-1.5 rounded-lg transition duration-200"
                  onClick={() => window.open(`/my-preview`, '_blank')}
                >
                  <span className="text-xs md:text-sm font-medium text-blue-700 whitespace-nowrap">
                    Preview <Link className="w-3.5 h-3.5 inline" />
                  </span>
                </div>
              </Tooltip>
            )}
            <NotificationBell />
          </div>
        </div>

        <div className={`${showLogoutDialog ? 'overflow-hidden' : ''}`}>
          <Suspense fallback={<DashboardLoading />}>
            {children}
          </Suspense>
        </div>
      </div>
      <FloatingAssistantChat />
    </div>
  );
};

export default DashboardLayout;
