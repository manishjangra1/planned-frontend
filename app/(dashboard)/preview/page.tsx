"use client";
import PdfTrifold from '@/app/(previews)/(private)/my-preview/obituary/PdfTrifold'
import React from 'react'
import { usePageAccess } from '@/app/hooks/usePageAccess'

const page = () => {
  usePageAccess(); // This will handle the access check and redirect

  return (
    <div>
        <PdfTrifold/>
    </div>
  )
}

export default page