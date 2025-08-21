'use client';
import React from 'react';
import { Container } from '@mui/material';
import SpinnerCustom from './components/shared/SpinnerCustom';

const MainLoading = () => {
  return (
    <Container maxWidth="lg" className="py-8">
      {/* Header skeleton */}
      <div className="flex justify-center items-center h-screen">
        <SpinnerCustom />
      </div>
    </Container>
  );
};

export default MainLoading;
