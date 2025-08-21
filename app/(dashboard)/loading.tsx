'use client';

import React from 'react';
import SpinnerCustom from '../components/shared/SpinnerCustom';

const DashboardLoading = () => {
  return (
    <div className="flex justify-center items-center h-screen">
      <SpinnerCustom />
    </div>
  );
};

export default DashboardLoading;
