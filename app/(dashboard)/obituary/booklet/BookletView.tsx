'use client';

import React, { useRef, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
    QrCode, FileText, Facebook, Twitter, Instagram, Mail,
    MapPin, Heart, Calendar, Clock, Book, ChevronLeft,
    ChevronRight, Download, Printer, BookOpen, Eye, ArrowLeft
} from 'lucide-react';
import QRCode from '@/app/components/shared/LazyQRCode';
import { toast } from 'sonner';
import { safeRemoveElementById } from '@/app/utils/domUtils';
import { urlService } from '@/app/utils/urlService';

interface BookletProps {
    bookletData: any;
    obituaryId: string | null;
    publicSlug?: string;
    type?: string;
    onBack?: () => void;
    onChange?: (data: any) => void;
}

const BookletView: React.FC<BookletProps> = ({ bookletData, obituaryId, publicSlug, type, onBack, onChange }) => {
    const bookRef = useRef<HTMLDivElement>(null);
    const [currentSpread, setCurrentSpread] = useState(0);
    const [viewMode, setViewMode] = useState<'spread' | 'single'>('single');
    const [pageSize, setPageSize] = useState<'A4' | 'A5'>('A4');
    const [isExporting, setIsExporting] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);

    // Detect if bookletData is in new template format or old format
    const isTemplateFormat = bookletData && 'pages' in bookletData && Array.isArray(bookletData.pages);
    const isOldFormat = bookletData && 'section1' in bookletData && 'section2' in bookletData && 'section3' in bookletData;

    // Add safety checks for bookletData
    if (!bookletData || (!isTemplateFormat && !isOldFormat)) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="text-center">
                    <p className="text-gray-600">No booklet data available. Please create or load a booklet first.</p>
                </div>
            </div>
        );
    }

    // If template format, use the pageSize from data
    useEffect(() => {
        if (isTemplateFormat && bookletData.pageSize) {
            setPageSize(bookletData.pageSize);
        }
    }, [isTemplateFormat, bookletData.pageSize]);

    // Generate public URL using urlService like EnhancedBooklet
    const uniqueQrUrl = publicSlug && type
        ? urlService.getObituaryUrl(publicSlug, type)
        : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${obituaryId || 'temp'}`;
    
    // Helper function to get frame styles based on frame shape
    const getFrameStyles = (frameShape?: string): React.CSSProperties => {
        switch (frameShape) {
            case 'square':
                return { borderRadius: '0', clipPath: 'none' };
            case 'rounded':
                return { borderRadius: '12px', clipPath: 'none' };
            case 'oval':
                return { borderRadius: '50%', clipPath: 'none' };
            case 'circle':
                return { 
                    borderRadius: '50%', 
                    clipPath: 'circle(50% at 50% 50%)',
                    WebkitClipPath: 'circle(50% at 50% 50%)'
                };
            case 'roundedRectangle':
                return { 
                    borderRadius: '24px',
                    clipPath: 'none'
                };
            case 'vignette':
                return {
                    borderRadius: '8px',
                    maskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
                };
            case 'featheredEdge':
                return {
                    borderRadius: '16px',
                    maskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
                    boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.1)'
                };
            case 'cathedral':
                return {
                    clipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
                    WebkitClipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
                };
            case 'cross':
                return {
                    clipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
                    WebkitClipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
                };
            case 'halo':
                return {
                    borderRadius: '50%',
                    boxShadow: '0 0 30px 10px rgba(255, 255, 255, 0.6), 0 0 60px 20px rgba(255, 223, 186, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)',
                    border: '2px solid rgba(255, 255, 255, 0.8)'
                };
            case 'arched':
                return {
                    borderRadius: '50% 50% 8px 8px',
                    clipPath: 'none'
                };
            case 'none':
            default:
                return { borderRadius: '8px', clipPath: 'none' };
        }
    };
    
    // Calculate total pages based on format
    const totalPages = isTemplateFormat 
        ? bookletData.pages.length 
        : (bookletData.showCover !== false ? 1 : 0) +
          (bookletData.selectedPageIndices ? bookletData.selectedPageIndices.length : (bookletData.section2?.length || 0)) +
          (bookletData.showBack !== false ? 1 : 0);
    
    const totalSpreads = Math.ceil(totalPages / 2);

    // Mobile detection and responsive behavior
    useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth < 768; // md breakpoint
            setIsMobile(mobile);
            // Auto-switch to single page view on mobile
            if (mobile && viewMode === 'spread') {
                setViewMode('single');
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, [viewMode]);

    // Touch gesture handling
    const minSwipeDistance = 50;

    const onTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const onTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return;

        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > minSwipeDistance;
        const isRightSwipe = distance < -minSwipeDistance;

        if (isLeftSwipe) {
            // Swipe left - go to next page
            if (viewMode === 'spread') {
                setCurrentSpread(Math.min(totalSpreads - 1, currentSpread + 1));
            } else {
                setCurrentSpread(Math.min(totalPages - 1, currentSpread + 1));
            }
        }

        if (isRightSwipe) {
            // Swipe right - go to previous page
            setCurrentSpread(Math.max(0, currentSpread - 1));
        }
    };

    // Page Components with Print-Ready Styling
    const PageTemplate = ({ children, pageNum, isLeft = true }: any) => {
        // Determine padding based on screen size and page size
        const getPadding = () => {
            if (isMobile) return pageSize === 'A5' ? '12px' : '16px';
            // Check if it's tablet size (768px - 1024px)
            if (typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth <= 1024) {
                return pageSize === 'A5' ? '16px' : '20px'; // Reduced padding for tablet
            }
            return pageSize === 'A5' ? '24px' : '32px'; // Full padding for desktop
        };

        // Get dimensions based on page size
        const getDimensions = () => {
            if (pageSize === 'A5') {
                return {
                    width: viewMode === 'spread' ? (isMobile ? '100%' : '315px') : '100%',
                    height: isMobile ? '297px' : '420px', // A5 height: 210mm (297px at 96 DPI)
                    minHeight: isMobile ? '297px' : '420px',
                    aspectRatio: '210/297' // A5 aspect ratio
                };
            } else {
                return {
                    width: viewMode === 'spread' ? (isMobile ? '100%' : '420px') : '100%',
                    height: isMobile ? '420px' : '595px', // A4 height: 297mm (420px at 96 DPI)
                    minHeight: isMobile ? '420px' : '595px',
                    aspectRatio: '210/297' // A4 aspect ratio
                };
            }
        };

        const dimensions = getDimensions();

        return (
            <div
                className={`booklet-page bg-white relative ${isLeft ? 'page-left' : 'page-right'}`}
                style={{
                    width: dimensions.width,
                    height: dimensions.height,
                    minHeight: dimensions.minHeight,
                    aspectRatio: dimensions.aspectRatio,
                    padding: getPadding(),
                    display: 'flex',
                    flexDirection: 'column',
                    pageBreakAfter: 'always',
                    boxShadow: viewMode === 'spread' ? (isLeft ? 'inset -3px 0 10px rgba(0,0,0,0.1)' : 'inset 3px 0 10px rgba(0,0,0,0.1)') : 'none'
                }}
            >
                {/* Header */}
                <div className={`flex justify-between items-center border-b border-gray-200 ${pageSize === 'A5' ? 'pb-2 mb-3' : 'pb-3 mb-4'
                    }`}>
                    <div className="flex items-center gap-2">
                        <img src="/img/logo-new.png" alt="Logo" className={`${pageSize === 'A5' ? 'h-4' : 'h-6'}`} />
                        <div className={`text-gray-600 ${pageSize === 'A5' ? 'text-[8px]' : 'text-xs'}`}>
                            <div className="font-semibold">My Life, My Story</div>
                        </div>
                    </div>
                    <div className={`text-gray-500 ${pageSize === 'A5' ? 'text-[8px]' : 'text-xs'}`}>Memorial Booklet</div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden">
                    {children}
                </div>

                {/* Footer */}
                <div className={`flex justify-between items-center border-t border-gray-200 ${pageSize === 'A5' ? 'pt-2 mt-3' : 'pt-3 mt-4'
                    }`}>
                    <div className={`text-gray-500 ${pageSize === 'A5' ? 'text-[8px]' : 'text-[10px]'}`}>© 2025 My Life, My Story Obituary Services</div>
                    <div className={`font-medium text-gray-600 ${pageSize === 'A5' ? 'text-[8px]' : 'text-xs'}`}>Page {pageNum} of {totalPages}</div>
                </div>
            </div>
        );
    };

    // Cover Page (Page 1)
    const CoverPage = () => (
        <PageTemplate pageNum={1} isLeft={true}>
            <div className="flex flex-col items-center justify-center h-full text-center px-2">
                <h1 className={`font-serif text-gray-800 mb-2 ${isMobile
                    ? (pageSize === 'A5' ? 'text-lg' : 'text-xl')
                    : (pageSize === 'A5' ? 'text-xl' : 'text-2xl')
                    }`} style={{ lineHeight: '1.2' }}>
                    {bookletData.section1.heading}
                </h1>

                {bookletData.section1.tagline && (
                    <p className={`text-gray-600 mb-4 ${isMobile
                        ? (pageSize === 'A5' ? 'text-sm' : 'text-base')
                        : (pageSize === 'A5' ? 'text-base' : 'text-lg')
                        }`} style={{ lineHeight: '1.3' }}>
                        {bookletData.section1.tagline}
                    </p>
                )}

                {bookletData.section1.image && (
                    <div className={`mx-auto rounded-full overflow-hidden mb-4 ${isMobile
                        ? (pageSize === 'A5' ? 'w-20 h-20 border-2 border-gray-200 shadow-lg' : 'w-24 h-24 border-4 border-gray-200 shadow-xl')
                        : (pageSize === 'A5' ? 'w-28 h-28 border-3 border-gray-200 shadow-xl' : 'w-36 h-36 border-4 border-gray-200 shadow-xl')
                        }`}>
                        <img src={bookletData.section1.image} alt={bookletData.section1.name}
                            className="w-full h-full object-cover" />
                    </div>
                )}

                <h2 className={`font-bold text-gray-900 mb-2 ${isMobile
                    ? (pageSize === 'A5' ? 'text-base' : 'text-lg')
                    : (pageSize === 'A5' ? 'text-lg' : 'text-xl')
                    }`} style={{ lineHeight: '1.3' }}>
                    {bookletData.section1.name}
                </h2>

                <div className={`flex items-center gap-2 text-gray-600 mb-4 ${isMobile
                    ? (pageSize === 'A5' ? 'text-[9px] flex-col gap-0' : 'text-[10px] flex-col gap-0')
                    : (pageSize === 'A5' ? 'text-[10px]' : 'text-xs')
                    }`} style={{ lineHeight: '1.2' }}>
                    <span>{bookletData.section1.DOB}</span>
                    <span className={isMobile ? 'hidden' : ''}>—</span>
                    <span>{bookletData.section1.DOD}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-500 mt-auto">
                    <Heart className={`${pageSize === 'A5' ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
                    <span className={`italic ${isMobile
                        ? (pageSize === 'A5' ? 'text-[8px]' : 'text-[9px]')
                        : (pageSize === 'A5' ? 'text-[9px]' : 'text-[10px]')
                        }`} style={{ lineHeight: '1.2' }}>{bookletData.section1.tagline}</span>
                </div>
            </div>
        </PageTemplate>
    );

    // Content Page
    const ContentPage = ({ item, pageNum }: any) => (
        <PageTemplate pageNum={pageNum} isLeft={pageNum % 2 === 0}>
            <div className="h-full flex flex-col">
                <h3 className={`font-bold text-gray-800 mb-3 flex items-center gap-2 ${isMobile
                    ? (pageSize === 'A5' ? 'text-sm' : 'text-base')
                    : (pageSize === 'A5' ? 'text-base' : 'text-lg')
                    }`} style={{ lineHeight: '1.3' }}>
                    <Book className={`text-blue-500 ${isMobile
                        ? (pageSize === 'A5' ? 'w-3 h-3' : 'w-3.5 h-3.5')
                        : (pageSize === 'A5' ? 'w-3.5 h-3.5' : 'w-4 h-4')
                        }`} />
                    {item.label}
                </h3>

                {item.image && (
                    <div className="mb-3 rounded-lg overflow-hidden flex-shrink-0" style={{
                        maxHeight: isMobile
                            ? (pageSize === 'A5' ? '100px' : '120px')
                            : (pageSize === 'A5' ? '140px' : '180px')
                    }}>
                        <img src={item.image} alt={item.label}
                            className="w-full h-full object-cover" />
                    </div>
                )}

                <div className="flex-1 overflow-hidden">
                    <p className={`text-gray-700 text-justify ${isMobile
                        ? (pageSize === 'A5' ? 'text-[9px]' : 'text-[10px]')
                        : (pageSize === 'A5' ? 'text-[10px]' : 'text-xs')
                        }`} style={{
                            lineHeight: pageSize === 'A5' ? '1.4' : '1.5',
                            display: '-webkit-box',
                            WebkitLineClamp: pageSize === 'A5' ? 8 : 10,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                        }}>
                        {item.description}
                    </p>
                </div>
            </div>
        </PageTemplate>
    );

    // Back Page (Last Page)
    const BackPage = ({ pageNum }: { pageNum: number }) => (
        <PageTemplate pageNum={pageNum} isLeft={pageNum % 2 === 0}>
            <div className="h-full flex flex-col">
                <div className={`grid gap-4 flex-1 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {/* QR Code Section */}
                    <div className="flex flex-col">
                        <h3 className={`font-bold text-gray-800 mb-2 ${isMobile
                            ? (pageSize === 'A5' ? 'text-[9px]' : 'text-[10px]')
                            : (pageSize === 'A5' ? 'text-[10px]' : 'text-xs')
                            }`} style={{ lineHeight: '1.2' }}>Visit Online Memorial</h3>
                        <div className="bg-gray-50 p-3 rounded text-center flex-shrink-0">
                            <QRCode value={uniqueQrUrl} size={
                                isMobile
                                    ? (pageSize === 'A5' ? 50 : 60)
                                    : (pageSize === 'A5' ? 80 : 100)
                            } fgColor="#425586" />
                            <p className={`text-gray-600 mt-1 ${isMobile
                                ? (pageSize === 'A5' ? 'text-[6px]' : 'text-[7px]')
                                : (pageSize === 'A5' ? 'text-[8px]' : 'text-[9px]')
                                }`} style={{ lineHeight: '1.2' }}>Scan for online memorial</p>
                        </div>

                        {/* Service Info */}
                        {/* <div className="mt-4">
                            <h4 className="text-xs font-semibold text-gray-800 mb-2">Memorial Service</h4>
                            <div className="space-y-1 text-[10px] text-gray-600">
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    <span>Grace Community Church</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    <span>December 15, 2024, 2:00 PM</span>
                                </div>
                            </div>
                        </div> */}

                        {/* Service Info */}
                        <div className="mt-3">
                            <h4 className={`font-semibold text-gray-800 mb-1 ${isMobile
                                ? (pageSize === 'A5' ? 'text-[8px]' : 'text-[9px]')
                                : (pageSize === 'A5' ? 'text-[9px]' : 'text-[10px]')
                                }`} style={{ lineHeight: '1.2' }}>Memorial Service</h4>
                            <div className={`space-y-0.5 text-gray-600 ${isMobile
                                ? (pageSize === 'A5' ? 'text-[6px]' : 'text-[7px]')
                                : (pageSize === 'A5' ? 'text-[8px]' : 'text-[9px]')
                                }`} style={{ lineHeight: '1.2' }}>
                                {bookletData?.section3?.service?.churchName && (
                                    <div className="flex items-center gap-1">
                                        <MapPin className={`${isMobile
                                            ? (pageSize === 'A5' ? 'w-1 h-1' : 'w-1.5 h-1.5')
                                            : (pageSize === 'A5' ? 'w-1.5 h-1.5' : 'w-2 h-2')
                                            }`} />
                                        <span>{bookletData.section3.service.churchName}</span>
                                    </div>
                                )}
                                {bookletData?.section3?.service?.serviceDate && bookletData?.section3?.service?.serviceTime && (
                                    <div className="flex items-center gap-1">
                                        <Calendar className={`${isMobile
                                            ? (pageSize === 'A5' ? 'w-1 h-1' : 'w-1.5 h-1.5')
                                            : (pageSize === 'A5' ? 'w-1.5 h-1.5' : 'w-2 h-2')
                                            }`} />
                                        <span>{`${bookletData.section3.service.serviceDate}, ${bookletData.section3.service.serviceTime}`}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Final Message & Social */}
                    <div className="flex flex-col">
                        <h3 className={`font-bold text-gray-800 mb-2 ${isMobile
                            ? (pageSize === 'A5' ? 'text-[9px]' : 'text-[10px]')
                            : (pageSize === 'A5' ? 'text-[10px]' : 'text-xs')
                            }`} style={{ lineHeight: '1.2' }}>
                            {bookletData.section3.label}
                        </h3>
                        <div className="flex-1 overflow-hidden">
                            <p className={`text-gray-700 ${isMobile
                                ? (pageSize === 'A5' ? 'text-[7px]' : 'text-[8px]')
                                : (pageSize === 'A5' ? 'text-[8px]' : 'text-[9px]')
                                }`} style={{
                                    lineHeight: '1.3',
                                    display: '-webkit-box',
                                    WebkitLineClamp: pageSize === 'A5' ? 4 : 6,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                }}>
                                {bookletData.section3.description}
                            </p>
                        </div>

                        {/* Social Links */}
                        <div className="mt-2">
                            <p className={`font-semibold text-gray-800 mb-1 ${isMobile
                                ? (pageSize === 'A5' ? 'text-[8px]' : 'text-[9px]')
                                : (pageSize === 'A5' ? 'text-[9px]' : 'text-[10px]')
                                }`} style={{ lineHeight: '1.2' }}>Share Memorial</p>
                            <div className="flex gap-1.5">
                                <Facebook className={`text-blue-600 ${isMobile
                                    ? (pageSize === 'A5' ? 'w-1.5 h-1.5' : 'w-2 h-2')
                                    : (pageSize === 'A5' ? 'w-2 h-2' : 'w-2.5 h-2.5')
                                    }`} />
                                <Twitter className={`text-sky-500 ${isMobile
                                    ? (pageSize === 'A5' ? 'w-1.5 h-1.5' : 'w-2 h-2')
                                    : (pageSize === 'A5' ? 'w-2 h-2' : 'w-2.5 h-2.5')
                                    }`} />
                                <Instagram className={`text-pink-600 ${isMobile
                                    ? (pageSize === 'A5' ? 'w-1.5 h-1.5' : 'w-2 h-2')
                                    : (pageSize === 'A5' ? 'w-2 h-2' : 'w-2.5 h-2.5')
                                    }`} />
                                <Mail className={`text-gray-600 ${isMobile
                                    ? (pageSize === 'A5' ? 'w-1.5 h-1.5' : 'w-2 h-2')
                                    : (pageSize === 'A5' ? 'w-2 h-2' : 'w-2.5 h-2.5')
                                    }`} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Disclaimer */}
                <div className="border-t pt-1 mt-2">
                    <p className={`text-gray-500 ${isMobile
                        ? (pageSize === 'A5' ? 'text-[6px]' : 'text-[7px]')
                        : (pageSize === 'A5' ? 'text-[7px]' : 'text-[8px]')
                        }`} style={{ lineHeight: '1.2' }}>
                        This memorial booklet was created with love. Any errors are unintentional.
                    </p>
                </div>
            </div>
        </PageTemplate>
    );

    // Generate all pages based on selections (OLD FORMAT ONLY)
    const allPages: React.ReactElement[] = [];

    if (isOldFormat) {
        if (bookletData.showCover !== false) {
            allPages.push(<CoverPage key="cover" />);
        }

        // Default to all indices if none selected
        const selectedIndices = bookletData.selectedPageIndices ||
            (bookletData.section2 ? bookletData.section2.map((_: any, i: number) => i) : []);

        if (bookletData.section2) {
            bookletData.section2.forEach((item: any, index: number) => {
                if (selectedIndices.includes(index)) {
                    const pageNum = allPages.length + 1;
                    allPages.push(<ContentPage key={`content-${index}`} item={item} pageNum={pageNum} />);
                }
            });
        }

        if (bookletData.showBack !== false) {
            const pageNum = allPages.length + 1;
            allPages.push(<BackPage key="back" pageNum={pageNum} />);
        }

        if (allPages.length === 0) {
            allPages.push(
                <div key="empty" className="flex items-center justify-center h-full text-gray-400 italic bg-white p-8 border rounded-lg">
                    No pages selected. Include at least one page to view.
                </div>
            );
        }
    }

    const actualTotalPages = isOldFormat ? allPages.length : bookletData.pages.length;

    // Get current spread pages
    const getCurrentSpreadPages = () => {
        const startIdx = currentSpread * 2;
        return [allPages[startIdx], allPages[startIdx + 1]];
    };


    // Export to PDF
    const exportToPDF = async () => {
        setIsExporting(true);
        try {
            const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
                import('html2canvas'),
                import('jspdf')
            ]);

            // Handle template format differently
            if (isTemplateFormat) {
                // For template format, we'll capture each page separately using html2canvas
                const pdf = new jsPDF({
                    orientation: 'portrait',
                    unit: 'mm',
format: pageSize === 'A5' ? 'a5' : 'a4'
                });

                const pageWidthMM = pageSize === 'A5' ? 148 : 210;
                const pageHeightMM = pageSize === 'A5' ? 210 : 297;

                toast.info('Generating PDF... Please wait');

                for (let i = 0; i < bookletData.pages.length; i++) {
                    const page = bookletData.pages[i];
                    
                    // Create a temporary container for this page
                    const tempContainer = document.createElement('div');
                    tempContainer.style.position = 'absolute';
                    tempContainer.style.left = '-9999px';
                    tempContainer.style.top = '0';
                    tempContainer.style.width = `${pageWidthMM}mm`;
                    tempContainer.style.height = `${pageHeightMM}mm`;
                    tempContainer.style.backgroundColor = page.backgroundColor || '#FFFFFF';
                    document.body.appendChild(tempContainer);

                    // Render all elements on this page
                    const elementHTML = page.elements
                        .sort((a: any, b: any) => a.zIndex - b.zIndex)
                        .map((element: any) => {
                            const frameStyles = element.frameShape ? getFrameStyles(element.frameShape) : {};
                            const elementStyle = `
                                position: absolute;
                                left: ${element.position.x}px;
                                top: ${element.position.y}px;
                                width: ${element.size.width}px;
                                height: ${element.size.height}px;
                                ${element.style?.fontSize ? `font-size: ${element.style.fontSize}px;` : ''}
                                ${element.style?.fontFamily ? `font-family: ${element.style.fontFamily};` : ''}
                                ${element.style?.fontWeight ? `font-weight: ${element.style.fontWeight};` : ''}
                                ${element.style?.color ? `color: ${element.style.color};` : ''}
                                ${element.style?.textAlign ? `text-align: ${element.style.textAlign};` : ''}
                                ${element.style?.backgroundColor ? `background-color: ${element.style.backgroundColor};` : ''}
                                ${element.style?.padding ? `padding: ${element.style.padding};` : ''}
                            `;

                            if (element.type === 'text' || element.type === 'heading' || element.type === 'name' || element.type === 'date') {
                                return `<div style="${elementStyle}">${element.content || ''}</div>`;
                            } else if (element.type === 'image' || element.type === 'graphic') {
                                const frameStyle = Object.entries(frameStyles).map(([key, value]) => {
                                    const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
                                    return `${cssKey}: ${value}`;
                                }).join('; ');

                                return `
                                    <div style="${elementStyle}">
                                        <div style="width: 100%; height: 100%; overflow: hidden; ${frameStyle}">
                                            <img src="${element.content}" style="width: 100%; height: 100%; object-fit: ${element.type === 'graphic' ? 'contain' : 'cover'};" />
                                        </div>
                                    </div>
                                `;
                            } else if (element.type === 'qrcode') {
                                return `<div style="${elementStyle}; display: flex; align-items: center; justify-content: center;">QR Code</div>`;
                            }
                            return '';
                        }).join('');

                    tempContainer.innerHTML = elementHTML;

                    // Wait for images to load
                    await new Promise(resolve => setTimeout(resolve, 500));

                    // Capture the page
                    const canvas = await html2canvas(tempContainer, {
                        scale: 2,
                        useCORS: true,
                        allowTaint: true,
                        logging: false,
                        width: pageWidthMM * 3.7795, // Convert mm to pixels (96 DPI)
                        height: pageHeightMM * 3.7795,
                        backgroundColor: page.backgroundColor || '#FFFFFF'
                    });

                    const imgData = canvas.toDataURL('image/png', 1.0);

                    if (i > 0) {
                        pdf.addPage(pageSize === 'A5' ? 'a5' : 'a4', 'portrait');
                    }

                    pdf.addImage(imgData, 'PNG', 0, 0, pageWidthMM, pageHeightMM, undefined, 'FAST');

                    // Clean up
                    document.body.removeChild(tempContainer);
                }

                pdf.save(`memorial-booklet-${obituaryId || 'draft'}.pdf`);
                toast.success('Booklet exported as PDF successfully!');
                setIsExporting(false);
                return;
            }

            // OLD FORMAT CODE BELOW (keep existing code for backward compatibility)
            // Generate QR code data URL
            const qrCodeDataURL = await new Promise<string>((resolve) => {
                const canvas = document.createElement('canvas');
                const size = pageSize === 'A5' ? 80 : 100;
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');

                if (!ctx) {
                    resolve('');
                    return;
                }

                // Create temporary container for QR code
                const tempContainer = document.createElement('div');
                tempContainer.style.position = 'absolute';
                tempContainer.style.left = '-9999px';
                tempContainer.style.top = '0';
                tempContainer.style.width = `${size}px`;
                tempContainer.style.height = `${size}px`;
                document.body.appendChild(tempContainer);

                // Render QR code
                const root = createRoot(tempContainer);
                root.render(React.createElement(QRCode, {
                    value: uniqueQrUrl,
                    size: size,
                    fgColor: '#425586',
                    bgColor: '#ffffff'
                }));

                // Wait for render and convert to image
                setTimeout(() => {
                    const svg = tempContainer.querySelector('svg');
                    if (svg) {
                        const svgData = new XMLSerializer().serializeToString(svg);
                        const img = new Image();
                        img.onload = () => {
                            ctx.clearRect(0, 0, size, size);
                            ctx.fillStyle = '#ffffff';
                            ctx.fillRect(0, 0, size, size);
                            ctx.drawImage(img, 0, 0, size, size);
                            const dataURL = canvas.toDataURL('image/png');
                            document.body.removeChild(tempContainer);
                            resolve(dataURL);
                        };
                        img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
                    } else {
                        document.body.removeChild(tempContainer);
                        resolve('');
                    }
                }, 500);
            });

            // Create a container for all pages
            const printContainer = document.createElement('div');
            printContainer.id = 'print-booklet';
            printContainer.style.position = 'absolute';
            printContainer.style.left = '-9999px';
            printContainer.style.top = '0';
            printContainer.style.width = pageSize === 'A5' ? '148mm' : '210mm';
            printContainer.style.backgroundColor = 'white';
            document.body.appendChild(printContainer);

            // Render all pages to the container
            const pagesHTML = allPages.map((page, index) => {
                const pageNum = index + 1;
                const isLeft = pageNum % 2 === 0;

                return `
                    <div style="width: ${pageSize === 'A5' ? '148mm' : '210mm'}; height: ${pageSize === 'A5' ? '210mm' : '297mm'}; padding: ${pageSize === 'A5' ? '10mm' : '15mm'}; display: flex; flex-direction: column; page-break-after: always; background: white;">
                        <!-- Header -->
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; margin-bottom: 15px; border-bottom: 1px solid #e5e7eb;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <img src="/img/logo-new.png" alt="Logo" style="height: 24px;" />
                                <div style="font-size: 12px; color: #4b5563;">
                                    <div style="font-weight: 600;">My Life, My Story</div>
                                    <div style="font-size: 10px;">Digital Memorial</div>
                                </div>
                            </div>
                            <div style="font-size: 12px; color: #6b7280;">Memorial Booklet</div>
                        </div>
                        
                        <!-- Content -->
                        <div style="flex: 1; overflow: hidden;">
                            ${page.key === 'cover' ? `
                                <!-- Cover Page -->
                                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; text-align: center;">
                                    <h1 style="font-size: 32px; font-family: serif; color: #1f2937; margin-bottom: 12px;">
                                        ${bookletData.section1.heading}
                                    </h1>
                                    ${bookletData.section1.tagline ? `
                                        <p style="font-size: 18px; color: #4b5563; margin-bottom: 24px; font-style: italic;">
                                            ${bookletData.section1.tagline}
                                        </p>
                                    ` : ''}
                                    ${bookletData.section1.image ? `
                                        <div style="width: 200px; height: 200px; margin: 0 auto 24px; border-radius: 50%; overflow: hidden; border: 4px solid #e5e7eb;">
                                            <img src="${bookletData.section1.image}" alt="${bookletData.section1.name}" 
                                                 style="width: 100%; height: 100%; object-fit: cover;" />
                                        </div>
                                    ` : ''}
                                    <h2 style="font-size: 28px; font-weight: bold; color: #111827; margin-bottom: 12px;">
                                        ${bookletData.section1.name}
                                    </h2>
                                    <div style="display: flex; align-items: center; gap: 16px; font-size: 14px; color: #4b5563;">
                                        <span>${bookletData.section1.DOB}</span>
                                        <span>—</span>
                                        <span>${bookletData.section1.DOD}</span>
                                    </div>
                                    <div style="margin-top: auto; padding-top: 24px; font-style: italic; color: #6b7280;">
                                        ${bookletData.section1.tagline || 'A life that touches others goes on forever'}
                                    </div>
                                </div>
                            ` : page.key === 'back' ? `
                                <!-- Back Page -->
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                                    <div>
                                        <h3 style="font-size: 16px; font-weight: bold; color: #1f2937; margin-bottom: 12px;">Visit Online Memorial</h3>
                                        <div style="background: #f9fafb; padding: 16px; border-radius: 8px; text-align: center;">
                                            ${qrCodeDataURL ? `
                                                <img src="${qrCodeDataURL}" alt="QR Code" style="width: ${pageSize === 'A5' ? '80px' : '100px'}; height: ${pageSize === 'A5' ? '80px' : '100px'}; margin-bottom: 8px;" />
                                            ` : `
                                                <div style="width: ${pageSize === 'A5' ? '80px' : '100px'}; height: ${pageSize === 'A5' ? '80px' : '100px'}; background: #e5e7eb; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; border-radius: 4px;">
                                                    <span style="font-size: 10px; color: #6b7280;">QR Code</span>
                                                </div>
                                            `}
                                            <p style="font-size: 10px; color: #4b5563;">Scan for online memorial</p>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 style="font-size: 16px; font-weight: bold; color: #1f2937; margin-bottom: 12px;">
                                            ${bookletData.section3.label}
                                        </h3>
                                        <p style="font-size: 12px; color: #374151; line-height: 1.5;">
                                            ${bookletData.section3.description}
                                        </p>
                                    </div>
                                </div>
                            ` : `
                                <!-- Content Page -->
                                ${(() => {
                        const match = page.key?.toString().match(/content-(\d+)/);
                        if (match) {
                            const contentIdx = parseInt(match[1]);
                            const item = bookletData.section2[contentIdx];
                            return `
                                            <div>
                                                <h3 style="font-size: 20px; font-weight: bold; color: #1f2937; margin-bottom: 16px;">
                                                    ${item.label || ''}
                                                </h3>
                                                ${item.image ? `
                                                    <div style="margin-bottom: 16px; border-radius: 8px; overflow: hidden; max-height: 200px;">
                                                        <img src="${item.image}" alt="${item.label}" 
                                                             style="width: 100%; height: auto; object-fit: cover;" />
                                                    </div>
                                                ` : ''}
                                                <p style="font-size: 14px; color: #374151; line-height: 1.6; text-align: justify;">
                                                    ${item.description || ''}
                                                </p>
                                            </div>
                                        `;
                        }
                        return '<div style="color: #9ca3af; font-style: italic;">Page content not found</div>';
                    })()}
                            `}
                        </div>
                        
                        <!-- Footer -->
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 10px; margin-top: 15px; border-top: 1px solid #e5e7eb;">
                            <div style="font-size: 10px; color: #6b7280;">© 2025 My Life, My Story Obituary Services</div>
                            <div style="font-size: 12px; font-weight: 500; color: #4b5563;">Page ${pageNum} of ${totalPages}</div>
                        </div>
                    </div>
                `;
            }).join('');

            printContainer.innerHTML = pagesHTML;

            // Wait for images to load
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Convert to canvas and then PDF with proper dimensions
            const canvas = await html2canvas(printContainer, {
                scale: 2, // Higher quality
                useCORS: true,
                allowTaint: true,
                logging: false,
                width: pageSize === 'A5' ? 560 : 794, // A5: 148mm, A4: 210mm in pixels at 96 DPI
                height: pageSize === 'A5' ? 794 * allPages.length : 1123 * allPages.length // A5: 210mm, A4: 297mm * number of pages
            });

            // Create PDF with exact dimensions
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: pageSize === 'A5' ? 'a5' : 'a4' // A5: 148mm x 210mm, A4: 210mm x 297mm
            });

            // Page dimensions in mm
            const pageWidthMM = pageSize === 'A5' ? 148 : 210;
            const pageHeightMM = pageSize === 'A5' ? 210 : 297;

            // Calculate dimensions for proper scaling
            const pageHeightPx = canvas.height / allPages.length;
            const pageWidthPx = canvas.width;

            for (let i = 0; i < allPages.length; i++) {
                if (i > 0) {
                    pdf.addPage(pageSize === 'A5' ? 'a5' : 'a4', 'portrait');
                }

                // Create a temporary canvas for this page
                const pageCanvas = document.createElement('canvas');
                pageCanvas.width = pageWidthPx;
                pageCanvas.height = pageHeightPx;
                const ctx = pageCanvas.getContext('2d');

                if (ctx) {
                    // Draw the specific page section from the main canvas
                    ctx.drawImage(
                        canvas,
                        0, i * pageHeightPx, pageWidthPx, pageHeightPx, // Source
                        0, 0, pageWidthPx, pageHeightPx // Destination
                    );

                    const pageData = pageCanvas.toDataURL('image/png', 1.0);

                    // Add image to PDF with exact A4 dimensions
                    pdf.addImage(
                        pageData,
                        'PNG',
                        0, 0, // Position (x, y)
                        pageWidthMM, pageHeightMM, // Size (width, height in mm)
                        undefined, // alias
                        'FAST' // compression
                    );
                }
            }

            // Clean up - safe removal
            safeRemoveElementById('print-booklet');

            // Save the PDF
            pdf.save(`memorial-booklet-${obituaryId || 'draft'}.pdf`);
            toast.success('Booklet exported as PDF successfully!');
        } catch (error) {
            console.error('Error exporting PDF:', error);
            toast.error('Failed to export PDF. Please try again.');

            // Clean up on error
            safeRemoveElementById('print-booklet');
        } finally {
            setIsExporting(false);
        }
    };

    // Render template format pages
    if (isTemplateFormat) {
        // Get actual page dimensions from PAGE_SIZES constant
        const PAGE_SIZES = {
            A4: { pixelWidth: 794, pixelHeight: 1123 },
            A5: { pixelWidth: 559, pixelHeight: 794 }
        };
        
        // Use pageSize state (which can be toggled) instead of bookletData.pageSize
        const currentPageSize = pageSize as 'A4' | 'A5';
        const actualPageSize = PAGE_SIZES[currentPageSize] || PAGE_SIZES.A4;
        
        // Scale factor for display (to fit on screen)
        const displayScale = viewMode === 'spread' ? 0.5 : 0.7;
        
        // Filter pages based on includeInExport property (default to true if not set)
        const includedPages = bookletData.pages.filter((page: any) => page.includeInExport !== false);
        
        const templatePages = includedPages.map((page: any, pageIndex: number) => {
            const pageNum = pageIndex + 1;
            const isLeft = pageNum % 2 === 0;
            
            return (
                <div
                    key={page.id}
                    className="booklet-page bg-white relative"
                    style={{
                        width: `${actualPageSize.pixelWidth * displayScale}px`,
                        height: `${actualPageSize.pixelHeight * displayScale}px`,
                        minHeight: `${actualPageSize.pixelHeight * displayScale}px`,
                        boxShadow: viewMode === 'spread' 
                            ? (isLeft ? 'inset -3px 0 10px rgba(0,0,0,0.1)' : 'inset 3px 0 10px rgba(0,0,0,0.1)') 
                            : '0 4px 6px rgba(0,0,0,0.1)',
                        pageBreakAfter: 'always',
                        overflow: 'hidden',
                        position: 'relative',
                    }}
                >
                    {/* Background */}
                    {page.backgroundImage && (
                        <img
                            src={page.backgroundImage}
                            alt="Background"
                            style={{
                                position: 'absolute',
                                inset: 0,
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                zIndex: 0,
                            }}
                        />
                    )}
                    {page.backgroundColor && (
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: page.backgroundColor,
                                zIndex: 0,
                            }}
                        />
                    )}
                    
                    {/* Content container with scaling */}
                    <div 
                        style={{
                            position: 'relative',
                            width: `${actualPageSize.pixelWidth}px`,
                            height: `${actualPageSize.pixelHeight}px`,
                            transform: `scale(${displayScale})`,
                            transformOrigin: 'top left',
                        }}
                    >
                        {/* Render all elements on this page */}
                        {page.elements
                            .sort((a: any, b: any) => a.zIndex - b.zIndex)
                            .map((element: any) => {
                                const elementStyle: React.CSSProperties = {
                                    position: 'absolute',
                                    left: `${element.position.x}px`,
                                    top: `${element.position.y}px`,
                                    width: `${element.size.width}px`,
                                    height: `${element.size.height}px`,
                                    ...element.style,
                                    // Remove background and border for images and graphics
                                    ...(element.type === 'image' || element.type === 'graphic' ? {
                                        backgroundColor: 'transparent',
                                        border: 'none',
                                    } : {}),
                                };

                                return (
                                    <div key={element.id} style={elementStyle}>
                                        {(element.type === 'text' || element.type === 'heading' || element.type === 'name' || element.type === 'date') && (
                                            <div style={{ 
                                                width: '100%', 
                                                height: '100%', 
                                                overflow: 'auto',
                                                wordWrap: 'break-word',
                                            }}>
                                                {element.content}
                                            </div>
                                        )}
                                        {(element.type === 'image' || element.type === 'graphic') && (
                                            <div
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    overflow: 'hidden',
                                                    ...(element.frameShape ? getFrameStyles(element.frameShape) : {}),
                                                }}
                                            >
                                                <img
                                                    src={element.content || '/img/placeholder.png'}
                                                    alt="Element"
                                                    style={{ width: '100%', height: '100%', objectFit: element.type === 'graphic' ? 'contain' : 'cover' }}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = '/img/placeholder.png';
                                                    }}
                                                />
                                            </div>
                                        )}
                                        {element.type === 'qrcode' && (
                                            <div className="flex items-center justify-center w-full h-full bg-white p-2">
                                                <QRCode 
                                                    value={element.content || uniqueQrUrl} 
                                                    size={Math.min(element.size.width, element.size.height) - 20} 
                                                    fgColor="#425586" 
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                    </div>
                </div>
            );
        });

        const totalTemplatePages = templatePages.length;
        const totalTemplateSpreads = Math.ceil(totalTemplatePages / 2);

        // Get current spread pages for book view
        const getCurrentTemplateSpreadPages = () => {
            const startIdx = currentSpread * 2;
            return [templatePages[startIdx], templatePages[startIdx + 1]];
        };

        return (
            <div className="min-h-screen bg-gray-100">
                {/* Controls */}
                <div className="bg-white shadow-lg sticky top-0 z-50 border-b">
                    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
                        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 lg:gap-0">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full lg:w-auto">
                                <div className="flex items-center gap-2 sm:gap-4">
                                    <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                                    <h1 className="text-base sm:text-lg font-bold text-gray-800">Memorial Booklet Preview</h1>
                                </div>

                                {/* Back to Editor Button */}
                                {onBack && (
                                    <button
                                        onClick={onBack}
                                        className="flex items-center gap-1 px-2 sm:px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-xs sm:text-sm font-medium transition-colors"
                                    >
                                        <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                                        <span className="hidden sm:inline">Back to Editor</span>
                                        <span className="sm:hidden">Back</span>
                                    </button>
                                )}

                                {/* Page Size Toggle */}
                                <div className="flex items-center gap-1 sm:gap-2">
                                    <button
                                        onClick={() => setPageSize('A4')}
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${pageSize === 'A4'
                                            ? 'bg-green-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        A4
                                    </button>
                                    <button
                                        onClick={() => setPageSize('A5')}
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${pageSize === 'A5'
                                            ? 'bg-green-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        A5
                                    </button>
                                </div>

                                {/* View Mode Toggle - Hide book view on mobile */}
                                {!isMobile && (
                                    <div className="flex items-center gap-1 sm:gap-2">
                                        <button
                                            onClick={() => setViewMode('spread')}
                                            className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${viewMode === 'spread'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                }`}
                                        >
                                            <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1" />
                                            <span className="hidden sm:inline">Book View</span>
                                            <span className="sm:hidden">Book</span>
                                        </button>
                                        <button
                                            onClick={() => setViewMode('single')}
                                            className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${viewMode === 'single'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                }`}
                                        >
                                            <FileText className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1" />
                                            <span className="hidden sm:inline">Single Page</span>
                                            <span className="sm:hidden">Single</span>
                                        </button>
                                    </div>
                                )}

                                {/* Mobile swipe instruction */}
                                {isMobile && (
                                    <div className="flex items-center gap-2 text-xs text-gray-600">
                                        <span>Swipe left/right to navigate</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto">
                                <button
                                    onClick={exportToPDF}
                                    disabled={isExporting}
                                    className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm sm:text-base w-full sm:w-auto justify-center"
                                >
                                    <Download className="w-4 h-4" />
                                    <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Download PDF'}</span>
                                    <span className="sm:hidden">{isExporting ? 'Exporting...' : 'Download'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Book Display */}
                <div className="py-8">
                    <div className="max-w-6xl mx-auto px-4">
                        {viewMode === 'spread' && !isMobile ? (
                            <>
                                {/* Book Spread View - Desktop Only */}
                                <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl">
                                    <div
                                        ref={bookRef}
                                        className="flex justify-center items-center gap-0 bg-white rounded-lg overflow-hidden shadow-inner relative"
                                        style={{
                                            minHeight: pageSize === 'A5' ? '420px' : '595px',
                                            maxHeight: pageSize === 'A5' ? '420px' : '595px',
                                        }}
                                    >
                                        {/* Book spine divider */}
                                        <div 
                                            className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 z-10"
                                            style={{
                                                transform: 'translateX(-50%)',
                                                boxShadow: '0 0 10px rgba(0,0,0,0.2)'
                                            }}
                                        />
                                        
                                        {/* Pages */}
                                        <div className="flex gap-0">
                                            {getCurrentTemplateSpreadPages().map((page, idx) => page && (
                                                <div key={idx}>
                                                    {page}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Navigation */}
                                <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6">
                                    <button
                                        onClick={() => setCurrentSpread(Math.max(0, currentSpread - 1))}
                                        disabled={currentSpread === 0}
                                        className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                    >
                                        <ChevronLeft className="w-3 h-3" />
                                        <span className="hidden sm:inline">Previous</span>
                                        <span className="sm:hidden">Prev</span>
                                    </button>

                                    <span className="px-2 py-1.5 bg-blue-100 text-blue-700 rounded-md font-medium text-xs text-center">
                                        Pages {currentSpread * 2 + 1}-{Math.min((currentSpread + 1) * 2, totalTemplatePages)} of {totalTemplatePages}
                                    </span>

                                    <button
                                        onClick={() => setCurrentSpread(Math.min(totalTemplateSpreads - 1, currentSpread + 1))}
                                        disabled={currentSpread >= totalTemplateSpreads - 1}
                                        className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                    >
                                        <span className="hidden sm:inline">Next</span>
                                        <span className="sm:hidden">Next</span>
                                        <ChevronRight className="w-3 h-3" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Single Page View */}
                                <div className="max-w-2xl mx-auto">
                                    <div
                                        className="bg-white rounded-lg shadow-2xl overflow-hidden mx-auto"
                                        onTouchStart={onTouchStart}
                                        onTouchMove={onTouchMove}
                                        onTouchEnd={onTouchEnd}
                                        style={{
                                            width: 'fit-content',
                                            maxWidth: '100%'
                                        }}
                                    >
                                        {templatePages[currentSpread]}
                                    </div>
                                </div>

                                {/* Navigation */}
                                <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6">
                                    <button
                                        onClick={() => setCurrentSpread(Math.max(0, currentSpread - 1))}
                                        disabled={currentSpread === 0}
                                        className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                    >
                                        <ChevronLeft className="w-3 h-3" />
                                        <span className="hidden sm:inline">Previous</span>
                                        <span className="sm:hidden">Prev</span>
                                    </button>

                                    <span className="px-2 py-1.5 bg-blue-100 text-blue-700 rounded-md font-medium text-xs text-center">
                                        Page {currentSpread + 1} of {totalTemplatePages}
                                    </span>

                                    <button
                                        onClick={() => setCurrentSpread(Math.min(totalTemplatePages - 1, currentSpread + 1))}
                                        disabled={currentSpread >= totalTemplatePages - 1}
                                        className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                    >
                                        <span className="hidden sm:inline">Next</span>
                                        <span className="sm:hidden">Next</span>
                                        <ChevronRight className="w-3 h-3" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Original old format rendering continues below
    // Safety check - if not old format, show error
    if (!isOldFormat) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="text-center">
                    <p className="text-gray-600">Invalid booklet data format.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Controls */}
            <div className="bg-white shadow-lg sticky top-0 z-0 border-b">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 lg:gap-0">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full lg:w-auto">
                            <div className="flex items-center gap-2 sm:gap-4">
                                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                                <h1 className="text-base sm:text-lg font-bold text-gray-800">Memorial Booklet Preview</h1>
                            </div>

                            {/* Page Size Toggle */}
                            <div className="flex items-center gap-1 sm:gap-2">
                                <button
                                    onClick={() => setPageSize('A4')}
                                    className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${pageSize === 'A4'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    <span className="hidden sm:inline">A4</span>
                                    <span className="sm:hidden">A4</span>
                                </button>
                                <button
                                    onClick={() => setPageSize('A5')}
                                    className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${pageSize === 'A5'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    <span className="hidden sm:inline">A5</span>
                                    <span className="sm:hidden">A5</span>
                                </button>
                            </div>

                            {/* View Mode Toggle - Hide book view on mobile */}
                            {!isMobile && (
                                <div className="flex items-center gap-1 sm:gap-2">
                                    <button
                                        onClick={() => setViewMode('spread')}
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${viewMode === 'spread'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1" />
                                        <span className="hidden sm:inline">Book View</span>
                                        <span className="sm:hidden">Book</span>
                                    </button>
                                    <button
                                        onClick={() => setViewMode('single')}
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${viewMode === 'single'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        <FileText className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1" />
                                        <span className="hidden sm:inline">Single Page</span>
                                        <span className="sm:hidden">Single</span>
                                    </button>
                                </div>
                            )}

                            {/* Mobile swipe instruction */}
                            {isMobile && (
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span>Swipe left/right to navigate</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto">
                            <button
                                onClick={exportToPDF}
                                disabled={isExporting}
                                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm sm:text-base w-full sm:w-auto justify-center"
                            >
                                <Download className="w-4 h-4" />
                                <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Download PDF'}</span>
                                <span className="sm:hidden">{isExporting ? 'Exporting...' : 'Download'}</span>
                            </button>
                            {/* <button
                                onClick={() => window.print()}
                                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm sm:text-base"
                            >
                                <Printer className="w-4 h-4" />
                                <span className="hidden sm:inline">Print</span>
                            </button> */}
                        </div>
                    </div>
                </div>
            </div>

            {/* Book Display */}
            <div className="py-8">
                <div className="max-w-6xl mx-auto px-4">
                    {viewMode === 'spread' && !isMobile ? (
                        <>
                            {/* Book Spread View - Desktop Only */}
                            <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl">
                                <div
                                    ref={bookRef}
                                    className="flex justify-center items-center gap-0 bg-white rounded-lg overflow-hidden shadow-inner"
                                    style={{
                                        minHeight: pageSize === 'A5' ? '420px' : '595px',
                                        maxHeight: pageSize === 'A5' ? '420px' : '595px',
                                        background: 'linear-gradient(to right, #f8f8f8 50%, white 50%)'
                                    }}
                                >
                                    {/* Pages */}
                                    {getCurrentSpreadPages().map((page, idx) => page && (
                                        <div key={idx}>
                                            {page}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Navigation */}
                            <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6">
                                <button
                                    onClick={() => setCurrentSpread(Math.max(0, currentSpread - 1))}
                                    disabled={currentSpread === 0}
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                >
                                    <ChevronLeft className="w-3 h-3" />
                                    <span className="hidden sm:inline">Previous</span>
                                    <span className="sm:hidden">Prev</span>
                                </button>

                                <span className="px-2 py-1.5 bg-blue-100 text-blue-700 rounded-md font-medium text-xs text-center">
                                    Pages {currentSpread * 2 + 1}-{Math.min((currentSpread + 1) * 2, totalPages)} of {totalPages}
                                </span>

                                <button
                                    onClick={() => setCurrentSpread(Math.min(totalSpreads - 1, currentSpread + 1))}
                                    disabled={currentSpread >= totalSpreads - 1}
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <span className="sm:hidden">Next</span>
                                    <ChevronRight className="w-3 h-3" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Single Page View */}
                            <div className="max-w-2xl mx-auto">
                                <div
                                    className="bg-white rounded-lg shadow-2xl overflow-hidden"
                                    onTouchStart={onTouchStart}
                                    onTouchMove={onTouchMove}
                                    onTouchEnd={onTouchEnd}
                                >
                                    {allPages[currentSpread]}
                                </div>
                            </div>

                            {/* Navigation */}
                            <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6">
                                <button
                                    onClick={() => setCurrentSpread(Math.max(0, currentSpread - 1))}
                                    disabled={currentSpread === 0}
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                >
                                    <ChevronLeft className="w-3 h-3" />
                                    <span className="hidden sm:inline">Previous</span>
                                    <span className="sm:hidden">Prev</span>
                                </button>

                                <span className="px-2 py-1.5 bg-blue-100 text-blue-700 rounded-md font-medium text-xs text-center">
                                    Page {currentSpread + 1} of {totalPages}
                                </span>

                                <button
                                    onClick={() => setCurrentSpread(Math.min(totalPages - 1, currentSpread + 1))}
                                    disabled={currentSpread >= totalPages - 1}
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center"
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <span className="sm:hidden">Next</span>
                                    <ChevronRight className="w-3 h-3" />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Print Styles */}
            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .booklet-page, .booklet-page * {
                        visibility: visible;
                    }
                    .booklet-page {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: ${pageSize === 'A5' ? '148mm' : '210mm'};
                        height: ${pageSize === 'A5' ? '210mm' : '297mm'};
                        page-break-after: always;
                        page-break-inside: avoid;
                    }
                }
                
                @page {
                    size: ${pageSize === 'A5' ? 'A5' : 'A4'};
                    margin: 0;
                }

                /* Mobile-specific adjustments for proper A4/A5 ratios */
                @media (max-width: 767px) {
                    .booklet-page {
                        aspect-ratio: ${pageSize === 'A5' ? '210/297' : '210/297'} !important;
                        max-height: ${pageSize === 'A5' ? '297px' : '420px'} !important;
                        min-height: ${pageSize === 'A5' ? '297px' : '420px'} !important;
                    }
                }

                /* Tablet-specific padding adjustments */
                @media (min-width: 768px) and (max-width: 1024px) {
                    .booklet-page {
                        padding: ${pageSize === 'A5' ? '16px' : '20px'} !important;
                        aspect-ratio: ${pageSize === 'A5' ? '210/297' : '210/297'} !important;
                    }
                }

                /* Desktop padding */
                @media (min-width: 1025px) {
                    .booklet-page {
                        padding: ${pageSize === 'A5' ? '24px' : '32px'} !important;
                        aspect-ratio: ${pageSize === 'A5' ? '210/297' : '210/297'} !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default BookletView;