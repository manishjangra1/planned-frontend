'use client';

import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { Tooltip } from '@mui/material';
import DashboardLoading from './loading';
import { useAppSelector } from '../store/hooks';
import { getRole, getUserName, getUserRole } from '../store/reducers/life.selector';
import { X, Menu, Link } from 'lucide-react';
import Sidebar from '../components/sidebar/Sidebar';
import { usePackageFeatures } from '../hooks/usePackageFeatures';
import NotificationBell from '../components/shared/NotificationBell';
// import CurrentPlanBadge from '../components/shared/CurrentPlanBadge';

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
  const userRole = useAppSelector(getUserRole);
  const [loading, setLoading] = useState(true);

  // Check if we're on the edit page - hide sidebar for this route
  const isEditPage = pathname?.includes('/obituary/trifold/edit');

  useEffect(() => {
    if (userName !== undefined) {
      setLoading(false);
    }
  }, [userName]);

  if (loading) return <DashboardLoading />;

  // For edit page, render without sidebar
  if (isEditPage) {
    return (
      <div className="w-full min-h-screen">
        {children}
      </div>
    );
  }

  return (
    <div className={`${showLogoutDialog ? 'overflow-hidden h-screen' : ''} relative w-full flex gap-8`}>
      <div
        className={`${sidebarHide ? 'transform -translate-x-0' : 'transform -translate-x-100'} fixed xl:static xl:translate-x-0 z-10 transition duration-300`}
      >
        <Sidebar showLogoutDialog={showLogoutDialog} setShowLogoutDialog={setShowLogoutDialog} />
      </div>
      <div className="bg-[#fff] min-h-screen flex-1 min-w-0 px-4 xl:pl-0">
        <div className="flex flex-wrap md:flex-nowrap md:gap-5 gap-4 justify-between items-center pt-3 sticky top-0 z-5 p-[10px_10px_10px_30px] md:m-[0_-10px_20px_-32px] m-[0_-10px_20px_-32px] bg-white">
          <div className="order-2 md:order-[unset] flex items-end justify-between gap-5">
            <div>
              <h1 className="text-[26px] md:text-[32px] bg-gradient-to-r from-[#425586] to-[#4A90E2] bg-clip-text text-transparent font-bold">{title}</h1>
              <p className="text-[#425586] mt-1">Manage your {title.toLowerCase()} information</p>
            </div>



            {role === 'legacy_creator' && canUse('memorial_page') && (
              <Tooltip title="Preview Profile h-fit" className="min-w-[150px] md:hidden">
                <div
                  className="bg-gradient-to-r cursor-pointer from-blue-100 h-fit to-indigo-100 px-4 py-2 rounded-xl"
                  onClick={() => window.open(`/my-preview`, '_blank')}
                >
                  <span className="text-sm font-medium text-blue-700">
                    Preview Profile <Link className="w-4 h-4 inline" />
                  </span>
                </div>
              </Tooltip>
            )}

          </div>

          <div className="flex items-center gap-3 w-full md:w-fit">
            {role === 'legacy_creator' && canUse('memorial_page') && (
              <Tooltip title="Preview Profile h-fit" className="hidden md:block">
                <div
                  className="bg-gradient-to-r cursor-pointer from-blue-100 h-fit to-indigo-100 px-4 py-2 rounded-xl"
                  onClick={() => window.open(`/my-preview`, '_blank')}
                >
                  <span className="text-sm font-medium text-blue-700">
                    Preview Profile <Link className="w-4 h-4 inline" />
                  </span>
                </div>
              </Tooltip>
            )}

            <div className="flex order-1 md:order-[unset] w-full md:w-fit gap-4 items-center md:justify-center justify-between">
              <div id="topbar-portal-root" className="flex items-center gap-2" />
              <div className='flex flex-col gap-1 justify-center items-center'>

                <NotificationBell />
                <div className="flex items-center space-x-3 bg-gradient-to-r from-white to-[#F8FAFC] px-5 py-2.5 md:rounded-2xl rounded-[12px] shadow-xl border border-[#425586]/10 hover:shadow-2xl transition duration-300">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white font-semibold">
                        {userName?.charAt(0).toUpperCase() ?? 'U'}{' '}
                        {userName?.split(' ')[1]?.charAt(0).toUpperCase() ?? ''}
                      </span>
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800 line-clamp-2 max-w-[145px] leading-tight">
                      {userName?.toUpperCase() ?? 'User'}
                    </div>
                    <div className="text-xs text-gray-500 line-clamp-1 max-w-[145px] leading-tight break-words uppercase">
                      {(typeof role === 'string' ? role : (role as any)?.name) ||
                        (typeof userRole === 'string' ? userRole : (userRole as any)?.name) ||
                        'User'}
                    </div>
                  </div>
                </div>
                {/* {role === 'legacy_creator' && (
                  <div>
                    <CurrentPlanBadge planName={userPlan?.name} />
                  </div>)} */}
              </div>


              <button
                onClick={() => setSidebarHide(!sidebarHide)}
                className="w-12 h-12 min-w-12 xl:hidden bg-gradient-to-r from-[#425586] to-[#4A90E2] cursor-pointer rounded-full flex items-center justify-center text-white hover:scale-105 hover:shadow-xl transition duration-300 shadow-lg z-10"
              >
                {sidebarHide ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        <div className={`${showLogoutDialog ? 'overflow-hidden' : ''}`}>
          <Suspense fallback={<DashboardLoading />}>
            {children}
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
