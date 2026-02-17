'use client';

import React, { useRef, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
    QrCode, FileText, Facebook, Twitter, Instagram, Mail,
    MapPin, Heart, Calendar, Clock, Book, ChevronLeft,
    ChevronRight, Download, Printer, BookOpen, Eye,
    Settings, CheckSquare, Square, X
} from 'lucide-react';
import TrackedPDFDownload from '@/app/(previews)/(private)/my-preview/obituary/TrackedPDFDownload';
import QRCode from '@/app/components/shared/LazyQRCode';
import { toast } from 'sonner';
import { urlService } from '@/app/utils/urlService';
import { safeRemoveElementById, triggerDownload } from '@/app/utils/domUtils';

interface BookletProps {
    data: any;
    loading: boolean;
    isPublic?: boolean;
}

const BookletObituary: React.FC<BookletProps> = ({ data, loading, isPublic = false }) => {
    const bookRef = useRef<HTMLDivElement>(null);
    const [currentSpread, setCurrentSpread] = useState(0);
    const [viewMode, setViewMode] = useState<'spread' | 'single'>('single'); // Default to single page for mobile
    const [isExporting, setIsExporting] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [isFlipping, setIsFlipping] = useState(false);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);
    const [showCover, setShowCover] = useState(true);
    const [showBack, setShowBack] = useState(true);
    const [isInitialized, setIsInitialized] = useState(false);

    // Detect if bookletData is in new template format or old format
    const isTemplateFormat = data?.content && 'pages' in data.content && Array.isArray(data.content.pages);
    const isOldFormat = data?.content && 'section1' in data.content && 'section2' in data.content && 'section3' in data.content;

    const [pageSize, setPageSize] = useState<'A4' | 'A5'>(data?.content?.pageSize || 'A4'); // Page size state
    const [isScrolled, setIsScrolled] = useState(false);
    const [headerHeight, setHeaderHeight] = useState(0);
    const controlBarRef = useRef<HTMLDivElement>(null);
    const [showPageSettings, setShowPageSettings] = useState(false);
    const [selectedPageIndices, setSelectedPageIndices] = useState<number[]>([]);

    // Detect screen size and update mobile state
    useEffect(() => {
        const checkScreenSize = () => {
            const mobile = window.innerWidth < 768; // md breakpoint
            setIsMobile(mobile);
            // Auto-switch to single page view on mobile
            if (mobile && viewMode === 'spread') {
                setViewMode('single');
            }
        };

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);

        return () => window.removeEventListener('resize', checkScreenSize);
    }, [viewMode]);

    // Calculate header height dynamically
    useEffect(() => {
        const calculateHeaderHeight = () => {
            // Find the header element (it has z-50 class and is fixed/absolute)
            const headerElement = document.querySelector('[class*="z-50"]');
            if (headerElement) {
                const height = headerElement.getBoundingClientRect().height;
                setHeaderHeight(height);
            }
        };

        // Calculate on mount and when screen size changes
        calculateHeaderHeight();
        window.addEventListener('resize', calculateHeaderHeight);

        // Recalculate after a short delay to ensure header is rendered
        const timer = setTimeout(calculateHeaderHeight, 100);

        return () => {
            window.removeEventListener('resize', calculateHeaderHeight);
            clearTimeout(timer);
        };
    }, [isMobile, isPublic]);

    // Handle scroll to make control bar sticky below header
    useEffect(() => {
        const handleScroll = () => {
            if (controlBarRef.current && headerHeight > 0) {
                const controlBarTop = controlBarRef.current.getBoundingClientRect().top;
                setIsScrolled(controlBarTop <= headerHeight);
            }
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Check initial state

        return () => window.removeEventListener('scroll', handleScroll);
    }, [headerHeight]);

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

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#425586] mx-auto" />
                    <p className="mt-3 text-gray-600">Loading booklet obituary...</p>
                </div>
            </div>
        );
    }

    // Use content from data or fallback values
    const bookletData = {
        section1: {
            heading: data?.content?.section1?.heading || data?.content?.section1?.title || '',
            tagline: data?.content?.section1?.tagline || '',
            image: data?.content?.section1?.image || '',
            name: data?.content?.section1?.name || '',
            DOB: data?.content?.section1?.DOB || '',
            DOD: data?.content?.section1?.DOD || ''
        },
        section2: data?.content?.section2 || [
            {
                label: 'A Life Well Lived',
                image: 'https://images.unsplash.com/photo-1516733968668-dbdce39c4651?w=800&q=80',
                description: 'Margaret was born in the spring of 1945 in a small town in Vermont, the eldest of three children. From her earliest days, she showed a remarkable spirit of kindness and determination that would define her entire life.'
            },
            {
                label: 'Education and Career',
                image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
                description: 'After graduating as valedictorian from her high school, Margaret pursued her passion for education at Boston University, where she earned her degree in Elementary Education.'
            },
            {
                label: 'Family and Love',
                image: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80',
                description: 'In 1968, Margaret married the love of her life, Robert Thompson, whom she met at a church social. Together they built a beautiful life, raising four children.'
            },
            {
                label: 'Community Service',
                image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80',
                description: 'Margaret believed deeply in giving back to her community. She volunteered at the local food bank every Saturday morning for over 20 years.'
            },
            {
                label: 'Passions and Hobbies',
                image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80',
                description: 'Beyond her professional work, Margaret had many passions that brought her joy. She was an avid gardener and accomplished pianist.'
            }
        ],
        section3: data?.content?.section3 || {
            image: 'https://images.unsplash.com/photo-1516733968668-dbdce39c4651?w=800&q=80',
            label: 'Forever in Our Hearts',
            description: 'Though Margaret has left this earthly realm, her spirit lives on in the countless lives she touched. Her legacy of love, compassion, and service will continue to inspire all who knew her.'
        }
    };

    // Initialize selected pages when data is loaded
    useEffect(() => {
        if (bookletData.section2.length > 0 && !isInitialized) {
            setSelectedPageIndices(bookletData.section2.map((_, i) => i));
            setIsInitialized(true);
        }
    }, [bookletData.section2, isInitialized]);

    const uniqueQrUrl = data?.publicSlug && data?.type
        ? urlService.getObituaryUrl(data.publicSlug, data.type)
        : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data?._id || 'memorial'}`;

    // Filter content pages based on selection
    const activeSection2 = bookletData.section2.filter((_, index) =>
        selectedPageIndices.includes(index)
    );

    // Calculate total pages based on active selections
    const totalPages = (showCover ? 1 : 0) + activeSection2.length + (showBack ? 1 : 0);
    const totalSpreads = Math.ceil(totalPages / 2);

    // Page size dimensions (in mm)
    const getPageDimensions = () => {
        if (pageSize === 'A5') {
            return {
                width: 148, // A5 width in mm
                height: 210, // A5 height in mm
                widthPx: 420, // A5 width in pixels at 96 DPI
                heightPx: 595, // A5 height in pixels at 96 DPI
                aspectRatio: 148 / 210 // A5 aspect ratio
            };
        } else {
            return {
                width: 210, // A4 width in mm
                height: 297, // A4 height in mm
                widthPx: 595, // A4 width in pixels at 96 DPI
                heightPx: 842, // A4 height in pixels at 96 DPI
                aspectRatio: 210 / 297 // A4 aspect ratio
            };
        }
    };

    const pageDimensions = getPageDimensions();

    // Helper function to get frame styles based on frame shape (from BookletView)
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

    // Page Components with Print-Ready Styling
    const PageTemplate = ({ children, pageNum, isLeft = true }: any) => {
        // Determine padding based on screen size and page size
        const getPadding = () => {
            if (isMobile) return pageSize === 'A5' ? '10px' : '20px';
            if (viewMode === 'spread') return pageSize === 'A5' ? '12px' : '24px';
            // Check if it's tablet size (768px - 1024px)
            if (typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth <= 1024) {
                return pageSize === 'A5' ? '14px' : '28px';
            }
            return pageSize === 'A5' ? '18px' : '40px';
        };

        // Calculate responsive dimensions
        const getPageStyle = () => {
            // Increase base dimensions slightly while maintaining A4/A5 ratio to allow more content room
            // Standard A4 at 96dpi is 794x1123, 70% is 555x786
            // We use a consistent scale for both
            const baseWidth = pageSize === 'A5' ? 392 : 555;
            const baseHeight = pageSize === 'A5' ? 555 : 786;

            return {
                width: viewMode === 'spread' ? (isMobile ? '100%' : `${baseWidth}px`) : '100%',
                height: isMobile ? 'auto' : `${baseHeight}px`,
                minHeight: isMobile ? '80vh' : `${baseHeight}px`,
                padding: getPadding(),
                display: 'flex' as const,
                flexDirection: 'column' as const,
                pageBreakAfter: 'always' as const,
                boxShadow: viewMode === 'spread' ? (isLeft ? 'inset -3px 0 10px rgba(0,0,0,0.1)' : 'inset 3px 0 10px rgba(0,0,0,0.1)') : 'none',
                overflow: 'hidden'
            };
        };

        return (
            <div
                className={`booklet-page bg-white relative ${isLeft ? 'page-left' : 'page-right'}`}
                style={getPageStyle()}
            >
                {/* Header */}
                <div className={`flex justify-between items-center border-b border-gray-200 ${pageSize === 'A5' ? 'pb-1 mb-2' : 'pb-2 sm:pb-3 mb-3 sm:mb-4'
                    }`}>
                    <div className="flex items-center gap-1 sm:gap-2">
                        <img src="/img/logo-new.png" alt="Logo" className={pageSize === 'A5' ? "h-3 sm:h-4" : "h-4 sm:h-6"} />
                        <div className={`${pageSize === 'A5' ? 'text-[8px] sm:text-[10px]' : 'text-[10px] sm:text-xs'} text-gray-600`}>
                            <div className="font-semibold">My Life, My Story</div>
                        </div>
                    </div>
                    <div className={`${pageSize === 'A5' ? 'text-[8px] sm:text-[10px]' : 'text-[10px] sm:text-xs'} text-gray-500`}>Memorial Booklet</div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden relative">
                    {children}
                </div>

                {/* Footer */}
                <div className={`flex justify-between items-center border-t border-gray-200 ${pageSize === 'A5' ? 'pt-1 mt-2' : 'pt-2 sm:pt-3 mt-3 sm:mt-4'
                    }`}>
                    <div className={`${pageSize === 'A5' ? 'text-[7px] sm:text-[9px]' : 'text-[8px] sm:text-[10px]'} text-gray-500`}>© 2025 MLMS Services</div>
                    <div className={`${pageSize === 'A5' ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-xs'} font-medium text-gray-600`}>Page {pageNum} of {totalPages}</div>
                </div>
            </div>
        );
    };

    // Cover Page (Page 1)
    const CoverPage = () => (
        <PageTemplate pageNum={1} isLeft={true}>
            <div className="flex flex-col items-center justify-center h-full text-center">
                <h1 className={`font-serif text-gray-800 ${pageSize === 'A5'
                    ? (isMobile && viewMode === 'spread' ? 'text-xs mb-2' : 'text-base sm:text-lg mb-3 sm:mb-4')
                    : (isMobile && viewMode === 'spread' ? 'text-lg mb-3' : 'text-xl sm:text-2xl md:text-3xl mb-4 sm:mb-6')
                    }`}>
                    {bookletData.section1.heading}
                </h1>

                {bookletData.section1.image && (
                    <div className={`mx-auto rounded-full overflow-hidden border-2 sm:border-4 border-gray-200 shadow-xl ${pageSize === 'A5'
                        ? (isMobile && viewMode === 'spread' ? 'w-16 h-16 mb-2' : 'w-24 h-24 sm:w-28 sm:h-28 mb-3 sm:mb-4')
                        : (isMobile && viewMode === 'spread' ? 'w-24 h-24 mb-3' : 'w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mb-4 sm:mb-6')
                        }`}>
                        <img src={bookletData.section1.image} alt={bookletData.section1.name}
                            className="w-full h-full object-cover" />
                    </div>
                )}

                <h2 className={`font-bold text-gray-900 ${pageSize === 'A5'
                    ? (isMobile && viewMode === 'spread' ? 'text-xs mb-1' : 'text-sm sm:text-base mb-2 sm:mb-3')
                    : (isMobile && viewMode === 'spread' ? 'text-base mb-2' : 'text-lg sm:text-xl md:text-2xl mb-2 sm:mb-3')
                    }`}>
                    {bookletData.section1.name}
                </h2>

                <div className={`flex items-center text-gray-600 ${pageSize === 'A5'
                    ? (isMobile && viewMode === 'spread' ? 'gap-1 text-[9px] mb-2' : 'gap-1 sm:gap-2 text-[9px] sm:text-[11px] mb-2 sm:mb-3')
                    : (isMobile && viewMode === 'spread' ? 'gap-1 text-xs mb-3' : 'gap-2 sm:gap-4 text-xs sm:text-sm mb-4 sm:mb-6')
                    }`}>
                    <span>{bookletData.section1.DOB}</span>
                    <span>—</span>
                    <span>{bookletData.section1.DOD}</span>
                </div>

                <div className={`flex items-center text-gray-500 mt-auto ${isMobile && viewMode === 'spread' ? 'gap-1' : 'gap-1 sm:gap-2'
                    }`}>
                    <Heart className={pageSize === 'A5' ? "w-2.5 h-2.5 sm:w-3 sm:h-3" : "w-3 h-3 sm:w-4 sm:h-4"} />
                    <span className={`italic ${pageSize === 'A5' ? 'text-[9px] sm:text-[11px]' : 'text-xs sm:text-sm'
                        }`}>{bookletData.section1.tagline}</span>
                </div>
            </div>
        </PageTemplate>
    );

    // Content Page
    const ContentPage = ({ item, pageNum }: any) => (
        <PageTemplate pageNum={pageNum} isLeft={pageNum % 2 === 0}>
            <div className="h-full flex flex-col">
                <h3 className={`font-bold text-gray-800 flex items-center gap-2 ${pageSize === 'A5'
                    ? (isMobile && viewMode === 'spread' ? 'text-xs mb-1.5' : 'text-sm sm:text-base mb-2 sm:mb-3')
                    : (isMobile && viewMode === 'spread' ? 'text-base mb-2' : 'text-lg sm:text-xl mb-3 sm:mb-4')
                    }`}>
                    <Book className={`text-blue-500 ${pageSize === 'A5' ? 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5' : 'w-4 h-4 sm:w-5 sm:h-5'}`} />
                    {item.label}
                </h3>

                {item.image && (
                    <div className={`rounded-lg overflow-hidden shrink-0 ${pageSize === 'A5'
                        ? (isMobile && viewMode === 'spread' ? 'mb-1.5' : 'mb-2 sm:mb-3')
                        : (isMobile && viewMode === 'spread' ? 'mb-2' : 'mb-3 sm:mb-4')
                        }`} style={{
                            maxHeight: pageSize === 'A5'
                                ? (isMobile && viewMode === 'spread' ? '70px' : '110px')
                                : (isMobile && viewMode === 'spread' ? '120px' : '180px')
                        }}>
                        <img src={item.image} alt={item.label}
                            className="w-full h-full object-cover" />
                    </div>
                )}

                <div className="flex-1 overflow-hidden">
                    <p className={`text-gray-700 leading-snug text-justify break-words ${pageSize === 'A5'
                        ? (isMobile && viewMode === 'spread' ? 'text-[9px]' : 'text-[10px] sm:text-[11px]')
                        : (isMobile && viewMode === 'spread' ? 'text-xs' : 'text-xs sm:text-sm')
                        }`} style={{
                            lineHeight: pageSize === 'A5' ? '1.4' : '1.6'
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
                <div className={`grid flex-1 ${pageSize === 'A5'
                    ? (isMobile && viewMode === 'spread' ? 'grid-cols-1 gap-2' : 'grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3')
                    : (isMobile && viewMode === 'spread' ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6')
                    }`}>
                    {/* QR Code Section */}
                    <div>
                        <h3 className={`font-bold text-gray-800 ${pageSize === 'A5'
                            ? (isMobile && viewMode === 'spread' ? 'text-[10px] mb-1' : 'text-[10px] sm:text-xs mb-1 sm:mb-2')
                            : (isMobile && viewMode === 'spread' ? 'text-xs mb-2' : 'text-xs sm:text-sm mb-2 sm:mb-3')
                            }`}>Visit Online Memorial</h3>
                        <div className={`bg-gray-50 rounded text-center ${pageSize === 'A5'
                            ? (isMobile && viewMode === 'spread' ? 'p-1' : 'p-2 sm:p-3')
                            : (isMobile && viewMode === 'spread' ? 'p-2' : 'p-3 sm:p-4')
                            }`}>
                            <QRCode value={uniqueQrUrl} size={
                                pageSize === 'A5'
                                    ? (isMobile && viewMode === 'spread' ? 40 : 60)
                                    : (isMobile && viewMode === 'spread' ? 60 : 80)
                            } fgColor="#425586" className={`${pageSize === 'A5' ? 'sm:w-[80px] sm:h-[80px]' : 'sm:w-[120px] sm:h-[120px]'}`} />
                            <p className={`text-gray-600 mt-2 ${pageSize === 'A5'
                                ? (isMobile && viewMode === 'spread' ? 'text-[6px]' : 'text-[6px] sm:text-[8px]')
                                : (isMobile && viewMode === 'spread' ? 'text-[7px]' : 'text-[8px] sm:text-[10px]')
                                }`}>Scan for online memorial</p>
                        </div>

                        {/* Service Info */}
                        <div className={isMobile && viewMode === 'spread' ? 'mt-2' : 'mt-3 sm:mt-4'}>
                            <h4 className={`font-semibold text-gray-800 mb-2 ${isMobile && viewMode === 'spread' ? 'text-[9px]' : 'text-[10px] sm:text-xs'
                                }`}>Memorial Service</h4>
                            <div className={`space-y-1 text-gray-600 ${isMobile && viewMode === 'spread' ? 'text-[7px]' : 'text-[8px] sm:text-[10px]'
                                }`}>
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-2 h-2 sm:w-3 sm:h-3" />
                                    <span>{bookletData.section3.service?.churchName}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-2 h-2 sm:w-3 sm:h-3" />
                                    <span>{bookletData.section3.service.serviceDate}, {bookletData.section3.service?.serviceTime}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Final Message & Social */}
                    <div>
                        <h3 className={`font-bold text-gray-800 ${isMobile && viewMode === 'spread' ? 'text-xs mb-2' : 'text-xs sm:text-sm mb-2 sm:mb-3'
                            }`}>
                            {bookletData.section3.label}
                        </h3>
                        <p className={`text-gray-700 leading-relaxed ${isMobile && viewMode === 'spread' ? 'text-[8px] mb-2' : 'text-[9px] sm:text-[11px] mb-3 sm:mb-4'
                            }`}>
                            {bookletData.section3.description}
                        </p>

                        {/* Social Links */}
                        <div className={isMobile && viewMode === 'spread' ? 'mb-2' : 'mb-3 sm:mb-4'}>
                            <p className={`font-semibold text-gray-800 mb-2 ${isMobile && viewMode === 'spread' ? 'text-[9px]' : 'text-[10px] sm:text-xs'
                                }`}>Share Memorial</p>
                            <div className="flex gap-1 sm:gap-2">
                                <Facebook className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                                <Twitter className="w-3 h-3 sm:w-4 sm:h-4 text-sky-500" />
                                <Instagram className="w-3 h-3 sm:w-4 sm:h-4 text-pink-600" />
                                <Mail className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Disclaimer */}
                <div className="border-t pt-2 mt-auto">
                    <p className={`text-gray-500 ${isMobile && viewMode === 'spread' ? 'text-[6px]' : 'text-[7px] sm:text-[9px]'
                        }`}>
                        This memorial booklet was created with love. Any errors are unintentional.
                    </p>
                </div>
            </div>
        </PageTemplate>
    );

    // Generate all pages
    // Generate all active pages
    const allPages: React.ReactElement[] = [];

    if (isTemplateFormat) {
        // Get actual page dimensions from constants (matching BookletView)
        const PAGE_SIZES = {
            A4: { pixelWidth: 794, pixelHeight: 1123 },
            A5: { pixelWidth: 559, pixelHeight: 794 }
        };

        const actualPageSize = PAGE_SIZES[pageSize] || PAGE_SIZES.A4;

        // Scale factor for display
        // On desktop, we scale down to fit the container elegantly
        // On mobile, we scale to fit the screen width
        const displayScale = isMobile
            ? (typeof window !== 'undefined' ? (window.innerWidth - 32) / actualPageSize.pixelWidth : 0.4)
            : (viewMode === 'spread' ? 0.5 : 0.7);

        data.content.pages.forEach((page: any, pageIdx: number) => {
            allPages.push(
                <div
                    key={`template-page-${pageIdx}`}
                    className="booklet-page bg-white relative shadow-md mx-auto"
                    style={{
                        width: `${actualPageSize.pixelWidth * displayScale}px`,
                        height: `${actualPageSize.pixelHeight * displayScale}px`,
                        minHeight: `${actualPageSize.pixelHeight * displayScale}px`,
                        backgroundColor: page.backgroundColor || '#FFFFFF',
                        overflow: 'hidden',
                        position: 'relative',
                        marginBottom: isMobile ? '1rem' : '0'
                    }}
                >
                    {/* Background Image */}
                    {page.backgroundImage && (
                        <div className="absolute inset-0 z-0">
                            <img
                                src={page.backgroundImage}
                                alt=""
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        </div>
                    )}

                    {/* Content container with scaling to match editor exactly */}
                    <div
                        style={{
                            position: 'relative',
                            width: `${actualPageSize.pixelWidth}px`,
                            height: `${actualPageSize.pixelHeight}px`,
                            transform: `scale(${displayScale})`,
                            transformOrigin: 'top left',
                            zIndex: 1
                        }}
                    >
                        {page.elements
                            .sort((a: any, b: any) => (a.zIndex || 0) - (b.zIndex || 0))
                            .map((element: any) => {
                                const isText = ['text', 'heading', 'name', 'date', 'bio'].includes(element.type);

                                return (
                                    <div
                                        key={element.id}
                                        style={{
                                            position: 'absolute',
                                            left: `${element.position.x}px`,
                                            top: `${element.position.y}px`,
                                            width: `${element.size.width}px`,
                                            height: `${element.size.height}px`,
                                            zIndex: element.zIndex,
                                            ...element.style,
                                            transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
                                            pointerEvents: 'none'
                                        }}
                                    >
                                        {isText && (
                                            <div
                                                className="w-full h-full"
                                                style={{
                                                    fontSize: element.style?.fontSize,
                                                    fontFamily: element.style?.fontFamily,
                                                    color: element.style?.color,
                                                    textAlign: element.style?.textAlign,
                                                    fontWeight: element.style?.fontWeight,
                                                    fontStyle: element.style?.fontStyle,
                                                    lineHeight: element.style?.lineHeight,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'center',
                                                    wordBreak: 'break-word',
                                                    overflowWrap: 'break-word',
                                                    whiteSpace: 'pre-wrap'
                                                }}
                                                dangerouslySetInnerHTML={{ __html: element.content || '' }}
                                            />
                                        )}
                                        {(element.type === 'image' || element.type === 'graphic') && (
                                            <div
                                                className="w-full h-full overflow-hidden"
                                                style={{
                                                    ...(element.frameShape ? getFrameStyles(element.frameShape) : {}),
                                                }}
                                            >
                                                <img
                                                    src={element.content || '/img/placeholder.png'}
                                                    alt="Element"
                                                    className="w-full h-full"
                                                    style={{ objectFit: element.type === 'graphic' ? 'contain' : 'cover' }}
                                                />
                                            </div>
                                        )}
                                        {element.type === 'qrcode' && (
                                            <div className="flex items-center justify-center w-full h-full bg-white p-2">
                                                <QRCode
                                                    value={element.content || uniqueQrUrl}
                                                    size={Math.min(element.size.width, element.size.height) - 10}
                                                    fgColor="#425586"
                                                />
                                            </div>
                                        )}
                                        {element.type === 'shape' && (
                                            <div
                                                className="w-full h-full"
                                                style={{
                                                    backgroundColor: element.style?.backgroundColor,
                                                    borderRadius: element.style?.borderRadius,
                                                    border: element.style?.border,
                                                    opacity: element.style?.opacity,
                                                }}
                                            />
                                        )}
                                        {element.type === 'divider' && (
                                            <div
                                                className="w-full"
                                                style={{
                                                    height: '2px',
                                                    backgroundColor: element.style?.backgroundColor || '#E5E7EB',
                                                    opacity: element.style?.opacity,
                                                    marginTop: 'auto',
                                                    marginBottom: 'auto'
                                                }}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                    </div>

                    {/* Add page number if requested (positioned outside the scaled container) */}
                    {data.content.showPageNumbers !== false && (
                        <div className="absolute bottom-2 right-2 text-[10px] text-gray-400 z-10 font-medium">
                            {pageIdx + 1}
                        </div>
                    )}
                </div>
            );
        });
    } else {
        // RENDER OLD SECTION FORMAT
        if (showCover) {
            allPages.push(<CoverPage key="cover" />);
        }

        activeSection2.forEach((item: any, index: number) => {
            const pageNum = allPages.length + 1;
            // Use the original index from bookletData.section2 as key to maintain stability
            const originalIndex = bookletData.section2.findIndex(s => s === item);
            allPages.push(<ContentPage key={`content-${originalIndex}`} item={item} pageNum={pageNum} />);
        });

        if (showBack) {
            const pageNum = allPages.length + 1;
            allPages.push(<BackPage key="back" pageNum={pageNum} />);
        }
    }

    // Ensure we don't have an empty booklet
    if (allPages.length === 0) {
        allPages.push(
            <div key="empty" className="flex items-center justify-center h-full text-gray-400 italic">
                No pages selected. Use 'Customise Pages' to add content.
            </div>
        );
    }

    // Get current spread pages - on mobile, show single page even in book view
    const getCurrentSpreadPages = () => {
        const startIdx = currentSpread * 2;
        // On mobile screens, show only one page even in book view
        if (isMobile) {
            return [allPages[startIdx]];
        }
        return [allPages[startIdx], allPages[startIdx + 1]];
    };

    // Page flip animation for mobile
    const handlePageFlip = (direction: 'next' | 'prev') => {
        if (isFlipping) return;

        setIsFlipping(true);

        if (direction === 'next') {
            if (isMobile) {
                setCurrentSpread(Math.min(totalPages - 1, currentSpread + 1));
            } else {
                setCurrentSpread(Math.min(totalSpreads - 1, currentSpread + 1));
            }
        } else {
            setCurrentSpread(Math.max(0, currentSpread - 1));
        }

        // Reset flipping state after animation
        setTimeout(() => {
            setIsFlipping(false);
        }, 300);
    };

    const handlePrint = () => {
        window.print();
        toast.success('Opening print dialog...');
    };

    // Export to PDF
    const exportToPDF = async () => {
        setIsExporting(true);
        try {
            const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
                import('html2canvas'),
                import('jspdf')
            ]);

            // Generate QR code data URL for PDF using the same QRCode component
            const generateQRCodeDataURL = async (url: string, size: number = 120): Promise<string> => {
                return new Promise((resolve) => {
                    // Create a temporary container for the QR code
                    const qrContainer = document.createElement('div');
                    qrContainer.style.position = 'absolute';
                    qrContainer.style.left = '-9999px';
                    qrContainer.style.top = '0';
                    qrContainer.style.width = `${size}px`;
                    qrContainer.style.height = `${size}px`;
                    qrContainer.style.backgroundColor = 'white';
                    document.body.appendChild(qrContainer);

                    // Create a temporary React root to render the QR code
                    const root = createRoot(qrContainer);

                    // Import QRCode component dynamically
                    const QRCodeComponent = require('react-qr-code').default;

                    // Render the QR code
                    root.render(
                        React.createElement(QRCodeComponent, {
                            value: url,
                            size: size,
                            fgColor: '#425586',
                            bgColor: '#ffffff',
                            level: 'M'
                        })
                    );

                    // Wait for the QR code to render
                    setTimeout(() => {
                        // Convert the QR code to canvas
                        html2canvas(qrContainer, {
                            scale: 2,
                            useCORS: true,
                            allowTaint: true,
                            backgroundColor: '#ffffff',
                            width: size,
                            height: size
                        }).then(canvas => {
                            const dataURL = canvas.toDataURL('image/png');

                            // Clean up
                            root.unmount();
                            document.body.removeChild(qrContainer);

                            resolve(dataURL);
                        }).catch(() => {
                            // Fallback to simple QR code if rendering fails
                            const canvas = document.createElement('canvas');
                            canvas.width = size;
                            canvas.height = size;
                            const ctx = canvas.getContext('2d');

                            if (ctx) {
                                // Create a simple QR code pattern
                                ctx.fillStyle = '#ffffff';
                                ctx.fillRect(0, 0, size, size);

                                ctx.fillStyle = '#425586';
                                const moduleSize = Math.floor(size / 25);

                                // Create a simple pattern based on URL hash
                                const urlHash = url.split('').reduce((a, b) => {
                                    a = ((a << 5) - a) + b.charCodeAt(0);
                                    return a & a;
                                }, 0);

                                for (let row = 0; row < 25; row++) {
                                    for (let col = 0; col < 25; col++) {
                                        const hash = (row * 25 + col + urlHash) % 3;
                                        if (hash === 0) {
                                            ctx.fillRect(col * moduleSize, row * moduleSize, moduleSize, moduleSize);
                                        }
                                    }
                                }

                                // Add border
                                ctx.strokeStyle = '#425586';
                                ctx.lineWidth = 1;
                                ctx.strokeRect(0, 0, size, size);
                            }

                            // Clean up
                            root.unmount();
                            document.body.removeChild(qrContainer);

                            resolve(canvas.toDataURL('image/png'));
                        });
                    }, 500);
                });
            };


            // Create PDF with correct page size
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: pageSize === 'A5' ? 'a5' : 'a4' // Use A5 or A4 format
            });

            // Page dimensions in mm
            const pageWidthMM = pageDimensions.width;
            const pageHeightMM = pageDimensions.height;

            // Process each page individually for better quality
            for (let i = 0; i < allPages.length; i++) {
                if (i > 0) {
                    pdf.addPage(pageSize === 'A5' ? 'a5' : 'a4', 'portrait');
                }

                // Create a temporary container for this specific page
                const pageContainer = document.createElement('div');
                pageContainer.style.position = 'absolute';
                pageContainer.style.left = '-9999px';
                pageContainer.style.top = '0';
                pageContainer.style.width = `${pageDimensions.width}mm`;
                pageContainer.style.height = `${pageDimensions.height}mm`;
                pageContainer.style.backgroundColor = 'white';
                pageContainer.style.fontFamily = 'Arial, sans-serif';
                pageContainer.style.padding = `${pageSize === 'A5' ? '8mm' : '12mm'}`;
                pageContainer.style.boxSizing = 'border-box';
                pageContainer.style.overflow = 'hidden';
                pageContainer.style.display = 'flex';
                pageContainer.style.flexDirection = 'column';
                document.body.appendChild(pageContainer);

                // Generate HTML for this specific page
                const pageNum = i + 1;
                const currentPage = allPages[i];
                const pageKey = currentPage?.key?.toString() || '';

                let pageContentHtml = '';

                if (pageKey === 'cover') {
                    pageContentHtml = `
                        <!-- Cover Page -->
                        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; text-align: center;">
                            <h1 style="font-size: ${pageSize === 'A5' ? '24px' : '32px'}; font-family: serif; color: #1f2937; margin-bottom: 16px; line-height: 1.2;">
                                ${bookletData.section1.heading || 'In Loving Memory'}
                            </h1>
                            ${bookletData.section1.image ? `
                                <div style="width: ${pageSize === 'A5' ? '120px' : '160px'}; height: ${pageSize === 'A5' ? '120px' : '160px'}; margin: 0 auto 16px; border-radius: 50%; overflow: hidden; border: 3px solid #e5e7eb;">
                                    <img src="${bookletData.section1.image}" alt="${bookletData.section1.name}" 
                                         style="width: 100%; height: 100%; object-fit: cover;" />
                                </div>
                            ` : ''}
                            <h2 style="font-size: ${pageSize === 'A5' ? '20px' : '28px'}; font-weight: bold; color: #111827; margin-bottom: 8px; line-height: 1.2;">
                                ${bookletData.section1.name || 'Name'}
                            </h2>
                            <div style="display: flex; align-items: center; gap: 12px; font-size: ${pageSize === 'A5' ? '12px' : '14px'}; color: #4b5563; margin-bottom: 16px;">
                                <span>${bookletData.section1.DOB || 'Date of Birth'}</span>
                                <span>—</span>
                                <span>${bookletData.section1.DOD || 'Date of Death'}</span>
                            </div>
                            <div style="margin-top: auto; padding-top: 16px; font-style: italic; color: #6b7280; font-size: ${pageSize === 'A5' ? '12px' : '14px'};">
                                ${bookletData.section1.tagline || 'A life that touches others goes on forever'}
                            </div>
                        </div>
                    `;
                } else if (pageKey === 'back') {
                    pageContentHtml = `
                        <!-- Back Page -->
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; height: 100%; max-height: 100%; overflow: hidden;">
                            <div>
                                <h3 style="font-size: ${pageSize === 'A5' ? '14px' : '16px'}; font-weight: bold; color: #1f2937; margin-bottom: 8px;">Visit Online Memorial</h3>
                                <div style="background: #f9fafb; padding: 12px; border-radius: 6px; text-align: center; margin-bottom: 12px;">
                                    <div id="qr-code-${i}" style="width: ${pageSize === 'A5' ? '60px' : '80px'}; height: ${pageSize === 'A5' ? '60px' : '80px'}; margin: 0 auto 6px; display: block;"></div>
                                    <p style="font-size: ${pageSize === 'A5' ? '8px' : '10px'}; color: #4b5563;">Scan for online memorial</p>
                                </div>
                                
                                <!-- Service Info -->
                                <div>
                                    <h4 style="font-size: ${pageSize === 'A5' ? '10px' : '12px'}; font-weight: bold; color: #1f2937; margin-bottom: 6px;">Memorial Service</h4>
                                    <div style="font-size: ${pageSize === 'A5' ? '8px' : '10px'}; color: #4b5563; line-height: 1.4;">
                                        <div style="margin-bottom: 3px;">📍 ${bookletData.section3.service?.churchName}</div>
                                        <div>📅 ${bookletData.section3.service?.serviceDate}, ${bookletData.section3.service?.serviceTime}</div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 style="font-size: ${pageSize === 'A5' ? '14px' : '16px'}; font-weight: bold; color: #1f2937; margin-bottom: 8px;">
                                    ${bookletData.section3.label || 'Forever in Our Hearts'}
                                </h3>
                                <p style="font-size: ${pageSize === 'A5' ? '10px' : '12px'}; color: #374151; line-height: 1.5; margin-bottom: 12px;">
                                    ${bookletData.section3.description || 'Though they have left this earthly realm, their spirit lives on in the countless lives they touched. Their legacy of love, compassion, and service will continue to inspire all who knew them.'}
                                </p>
                                
                                <!-- Social Links -->
                                <div>
                                    <p style="font-size: ${pageSize === 'A5' ? '9px' : '11px'}; font-weight: bold; color: #1f2937; margin-bottom: 6px;">Share Memorial</p>
                                    <div style="display: flex; gap: 6px;">
                                        <span style="font-size: ${pageSize === 'A5' ? '8px' : '10px'}; color: #3b82f6;">📘 Facebook</span>
                                        <span style="font-size: ${pageSize === 'A5' ? '8px' : '10px'}; color: #1da1f2;">🐦 Twitter</span>
                                        <span style="font-size: ${pageSize === 'A5' ? '8px' : '10px'}; color: #e4405f;">📷 Instagram</span>
                                        <span style="font-size: ${pageSize === 'A5' ? '8px' : '10px'}; color: #6b7280;">✉️ Email</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                } else if (pageKey.startsWith('content-')) {
                    const contentIndex = parseInt(pageKey.replace('content-', ''));
                    const item = bookletData.section2[contentIndex];
                    if (item) {
                        pageContentHtml = `
                            <!-- Content Page -->
                            <div>
                                <h3 style="font-size: ${pageSize === 'A5' ? '16px' : '20px'}; font-weight: bold; color: #1f2937; margin-bottom: 12px; line-height: 1.2;">
                                    📖 ${item.label || 'Life Story'}
                                </h3>
                                ${item.image ? `
                                    <div style="margin-bottom: 12px; border-radius: 6px; overflow: hidden; max-height: ${pageSize === 'A5' ? '120px' : '160px'};">
                                        <img src="${item.image}" alt="${item.label}" 
                                             style="width: 100%; height: auto; object-fit: cover;" />
                                    </div>
                                ` : ''}
                                <p style="font-size: ${pageSize === 'A5' ? '11px' : '14px'}; color: #374151; line-height: 1.5; text-align: justify;">
                                    ${item.description || 'This page contains memories and stories about their life, achievements, and the impact they had on those around them.'}
                                </p>
                            </div>
                        `;
                    }
                } else {
                    // Empty or unknown page
                    pageContentHtml = `
                        <div style="display: flex; items-center justify-center; height: 100%; color: #9ca3af; font-style: italic;">
                            ${(currentPage as any)?.props?.children || 'Page content not available'}
                        </div>
                    `;
                }

                const pageHTML = `
                    <div style="width: 100%; height: 100%; display: flex; flex-direction: column; background: white; box-sizing: border-box; overflow: hidden;">
                        <!-- Header -->
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 8px; margin-bottom: 12px; border-bottom: 1px solid #e5e7eb; flex-shrink: 0;">
                            <div style="display: flex; align-items: center; gap: 6px;">
                                <div style="width: 20px; height: 20px; background: #425586; border-radius: 3px; display: flex; align-items: center; justify-content: center; color: white; font-size: 8px; font-weight: bold;">ML</div>
                                <div style="font-size: 10px; color: #4b5563;">
                                    <div style="font-weight: 600;">My Life, My Story</div>
                                </div>
                            </div>
                            <div style="font-size: 10px; color: #6b7280;">Memorial Booklet</div>
                        </div>
                        
                        <!-- Content -->
                        <div style="flex: 1; overflow: hidden; display: flex; flex-direction: column; justify-content: center;">
                            ${pageContentHtml}
                        </div>
                        
                        <!-- Footer -->
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; margin-top: 12px; border-top: 1px solid #e5e7eb; flex-shrink: 0;">
                            <div style="font-size: ${pageSize === 'A5' ? '8px' : '10px'}; color: #6b7280;">© 2025 My Life, My Story Obituary Services</div>
                            <div style="font-size: ${pageSize === 'A5' ? '10px' : '12px'}; font-weight: 500; color: #4b5563;">Page ${pageNum} of ${totalPages}</div>
                        </div>
                    </div>
                `;

                pageContainer.innerHTML = pageHTML;

                // Handle QR code generation for back page
                if (i === allPages.length - 1) {
                    const qrCodeDiv = pageContainer.querySelector(`#qr-code-${i}`);
                    if (qrCodeDiv) {
                        try {
                            const qrCodeDataURL = await generateQRCodeDataURL(uniqueQrUrl, pageSize === 'A5' ? 60 : 80);
                            qrCodeDiv.innerHTML = `<img src="${qrCodeDataURL}" alt="QR Code" style="width: 100%; height: 100%; object-fit: contain;" />`;
                        } catch (error) {
                            console.error('Error generating QR code:', error);
                            qrCodeDiv.innerHTML = '<div style="width: 100%; height: 100%; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 8px; color: #666;">QR Code</div>';
                        }
                    }
                }

                // Wait for images to load
                await new Promise(resolve => setTimeout(resolve, 1000));

                // Convert this page to canvas with proper dimensions
                const canvas = await html2canvas(pageContainer, {
                    scale: 1.5, // Balanced quality and performance
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    width: pageDimensions.widthPx,
                    height: pageDimensions.heightPx,
                    scrollX: 0,
                    scrollY: 0,
                    windowWidth: pageDimensions.widthPx,
                    windowHeight: pageDimensions.heightPx
                });

                // Add this page to PDF with proper positioning
                const pageData = canvas.toDataURL('image/png', 1.0);

                // Calculate the actual canvas dimensions in mm
                const canvasWidthMM = (canvas.width / 1.5) * 0.264583; // Convert pixels to mm (96 DPI)
                const canvasHeightMM = (canvas.height / 1.5) * 0.264583;

                // Center the content if canvas is smaller than page
                const offsetX = Math.max(0, (pageWidthMM - canvasWidthMM) / 2);
                const offsetY = Math.max(0, (pageHeightMM - canvasHeightMM) / 2);

                pdf.addImage(
                    pageData,
                    'PNG',
                    offsetX, offsetY, // Position (x, y) - centered
                    Math.min(canvasWidthMM, pageWidthMM), Math.min(canvasHeightMM, pageHeightMM), // Size (width, height in mm)
                    undefined, // alias
                    'FAST' // compression
                );

                // Clean up this page container
                document.body.removeChild(pageContainer);
            }

            // Clean up - no need to remove printContainer as we're processing pages individually

            // Save the PDF
            const fileName = `memorial-booklet-${data?.publicSlug || data?.user?.name || 'memorial'}.pdf`;
            pdf.save(fileName);
            toast.success('Booklet exported as PDF successfully!');
        } catch (error) {
            console.error('Error exporting PDF:', error);
            toast.error('Failed to export PDF. Please try again.');

            // Clean up on error - safe removal
            safeRemoveElementById('print-booklet');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Top spacer for fixed header - only for public pages when not scrolled */}
            {isPublic && !isScrolled && headerHeight > 0 && (
                <div
                    style={{ height: `${headerHeight}px` }}
                    aria-hidden="true"
                />
            )}

            {/* Controls */}
            <div
                ref={controlBarRef}
                className={`bg-white border-b transition duration-300 ease-in-out ${isScrolled
                    ? 'fixed left-0 right-0 z-40 shadow-md'
                    : 'relative z-10 shadow-sm'
                    }`}
                style={isScrolled ? { top: `${headerHeight}px` } : undefined}
            >
                <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-2 sm:gap-3 lg:gap-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 lg:gap-4 w-full lg:w-auto">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-blue-600" />
                                <h1 className="text-sm sm:text-base lg:text-lg font-bold text-gray-800">Memorial Booklet Preview</h1>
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

                            {/* Page Size Selector */}
                            <div className="flex items-center gap-1 sm:gap-2">
                                <span className="text-xs sm:text-sm text-gray-600 font-medium">Page Size:</span>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => setPageSize('A4')}
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${pageSize === 'A4'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        A4
                                    </button>
                                    <button
                                        onClick={() => setPageSize('A5')}
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${pageSize === 'A5'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        A5
                                    </button>
                                </div>
                            </div>

                            {/* Mobile swipe instruction */}
                            {isMobile && (
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span>Swipe left/right to navigate</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto justify-end">
                            <button
                                onClick={() => setShowPageSettings(!showPageSettings)}
                                className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm transition duration-200 ${showPageSettings
                                    ? 'bg-blue-100 text-blue-700 font-semibold'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span className="hidden md:inline">Customise Pages</span>
                                <span className="md:hidden">Customise</span>
                            </button>

                            <button
                                onClick={exportToPDF}
                                disabled={isExporting}
                                className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm transition duration-200"
                            >
                                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span className="hidden md:inline">
                                    {isExporting ? 'Generating PDF...' : 'Download PDF'}
                                </span>
                                <span className="md:hidden">
                                    {isExporting ? 'Generating...' : 'Download'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Page Customization Panel */}
                    {showPageSettings && (
                        <div className="mt-3 p-4 bg-gray-50 rounded-xl border border-gray-200 animate-in fade-in slide-in-from-top-2 duration-200">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                    <Settings className="w-4 h-4 text-blue-600" />
                                    Select Pages to Include
                                </h3>
                                <button
                                    onClick={() => setShowPageSettings(false)}
                                    className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                                >
                                    <X className="w-4 h-4 text-gray-500" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {/* Cover Toggle */}
                                <button
                                    onClick={() => setShowCover(!showCover)}
                                    className={`flex items-center gap-2 p-2 rounded-lg border transition ${showCover
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm'
                                        : 'bg-white border-gray-200 text-gray-500 grayscale'
                                        }`}
                                >
                                    {showCover ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                                    <span className="text-xs font-medium truncate">Cover Page</span>
                                </button>

                                {/* Content Pages Toggles */}
                                {bookletData.section2.map((item, idx) => {
                                    const isSelected = selectedPageIndices.includes(idx);
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                if (isSelected) {
                                                    setSelectedPageIndices(selectedPageIndices.filter(i => i !== idx));
                                                } else {
                                                    setSelectedPageIndices([...selectedPageIndices, idx].sort((a, b) => a - b));
                                                }
                                            }}
                                            className={`flex items-center gap-2 p-2 rounded-lg border transition ${isSelected
                                                ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm'
                                                : 'bg-white border-gray-200 text-gray-500 grayscale'
                                                }`}
                                        >
                                            {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                                            <span className="text-xs font-medium truncate">{item.label}</span>
                                        </button>
                                    );
                                })}

                                {/* Back Toggle */}
                                <button
                                    onClick={() => setShowBack(!showBack)}
                                    className={`flex items-center gap-2 p-2 rounded-lg border transition ${showBack
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm'
                                        : 'bg-white border-gray-200 text-gray-500 grayscale'
                                        }`}
                                >
                                    {showBack ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                                    <span className="text-xs font-medium truncate">Back Page</span>
                                </button>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
                                <div className="text-xs text-gray-500 font-medium">
                                    <span className="text-blue-600 font-bold">{totalPages}</span> page(s) selected
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            setSelectedPageIndices(bookletData.section2.map((_, i) => i));
                                            setShowCover(true);
                                            setShowBack(true);
                                            toast.success('All pages selected');
                                        }}
                                        className="px-3 py-1 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors text-[10px] font-bold border border-blue-200"
                                    >
                                        Select All
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSelectedPageIndices([]);
                                            setShowCover(false);
                                            setShowBack(false);
                                            toast.info('All pages cleared');
                                        }}
                                        className="px-3 py-1 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors text-[10px] font-bold border border-red-200"
                                    >
                                        Clear All
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowPageSettings(false);
                                            toast.success('Selections applied to preview');
                                        }}
                                        className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-[10px] font-bold shadow-sm"
                                    >
                                        Apply Selections
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Spacer to prevent content jump when control bar becomes fixed */}
            {isScrolled && controlBarRef.current && (
                <div
                    style={{ height: `${controlBarRef.current.offsetHeight}px` }}
                    aria-hidden="true"
                />
            )}

            {/* Book Display */}
            <div className={`booklet-container overflow-visible ${isScrolled
                ? 'pt-3 sm:pt-4 md:pt-5 pb-4 sm:pb-6 md:pb-8'
                : 'py-4 sm:py-6 md:py-8'
                }`}>
                <div className="w-full mt-20 mx-auto px-1 sm:px-4 flex justify-center">
                    {viewMode === 'spread' && !isMobile ? (
                        <>
                            {/* Book Spread View - Desktop Only */}
                            <div className={`bg-gray-800 rounded-xl sm:rounded-2xl shadow-2xl ${isMobile ? 'p-2' : 'p-4 sm:p-6 md:p-8'
                                }`}>
                                <div
                                    ref={bookRef}
                                    className={`flex justify-center items-start gap-0 bg-white rounded-lg overflow-hidden shadow-inner transition duration-300 ${isFlipping ? 'transform scale-95 opacity-75' : ''
                                        }`}
                                    style={{
                                        minHeight: isMobile ? '500px' : '400px',
                                        background: isMobile ? 'white' : 'linear-gradient(to right, #f8f8f8 50%, white 50%)'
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
                                    onClick={() => handlePageFlip('prev')}
                                    disabled={currentSpread === 0 || isFlipping}
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center transition duration-200"
                                >
                                    <ChevronLeft className="w-3 h-3" />
                                    <span className="hidden sm:inline">Previous</span>
                                    <span className="sm:hidden">Prev</span>
                                </button>

                                <span className="px-2 py-1.5 bg-blue-100 text-blue-700 rounded-md font-medium text-xs text-center">
                                    {isMobile ? (
                                        `Page ${currentSpread + 1} of ${totalPages}`
                                    ) : (
                                        `Pages ${currentSpread * 2 + 1}-${Math.min((currentSpread + 1) * 2, totalPages)} of ${totalPages}`
                                    )}
                                </span>

                                <button
                                    onClick={() => handlePageFlip('next')}
                                    disabled={(isMobile ? currentSpread >= totalPages - 1 : currentSpread >= totalSpreads - 1) || isFlipping}
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center transition duration-200"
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
                            <div className="flex justify-center w-full">
                                <div
                                    className="bg-white rounded-lg shadow-2xl overflow-hidden mx-auto"
                                    style={{ width: 'fit-content' }}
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
                        width: ${pageDimensions.width}mm;
                        height: ${pageDimensions.height}mm;
                        page-break-after: always;
                        page-break-inside: avoid;
                    }
                }
                
                @page {
                    size: ${pageSize};
                    margin: 0;
                }

                /* Tablet-specific padding adjustments */
                @media (min-width: 768px) and (max-width: 1024px) {
                    .booklet-page {
                        padding: ${pageSize === 'A5' ? '16px' : '24px'} !important;
                    }
                }

                /* Desktop padding */
                @media (min-width: 1025px) {
                    .booklet-page {
                        padding: ${pageSize === 'A5' ? '24px' : '40px'} !important;
                    }
                }

                /* Page flip animation */
                .page-flip-enter {
                    transform: rotateY(-90deg);
                    opacity: 0;
                }
                
                .page-flip-enter-active {
                    transform: rotateY(0deg);
                    opacity: 1;
                    transition: transform 300ms ease-in-out, opacity 300ms ease-in-out;
                }
                
                .page-flip-exit {
                    transform: rotateY(0deg);
                    opacity: 1;
                }
                
                .page-flip-exit-active {
                    transform: rotateY(90deg);
                    opacity: 0;
                    transition: transform 300ms ease-in-out, opacity 300ms ease-in-out;
                }
            `}</style>
        </div>
    );
};

export default BookletObituary;