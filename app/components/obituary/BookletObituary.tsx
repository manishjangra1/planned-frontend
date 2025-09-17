'use client';

import React, { useRef, useState, useEffect } from 'react';
import { 
    QrCode, FileText, Facebook, Twitter, Instagram, Mail, 
    MapPin, Heart, Calendar, Clock, Book, ChevronLeft, 
    ChevronRight, Download, Printer, BookOpen, Eye
} from 'lucide-react';
import TrackedPDFDownload from '@/app/(previews)/(private)/my-preview/obituary/TrackedPDFDownload';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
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
    
    const uniqueQrUrl = data?.publicSlug && data?.type 
        ? urlService.getObituaryUrl(data.publicSlug, data.type)
        : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data?._id || 'memorial'}`;
    const totalPages = bookletData.section2.length + 2;
    const totalSpreads = Math.ceil(totalPages / 2);

    // Page Components with Print-Ready Styling
    const PageTemplate = ({ children, pageNum, isLeft = true }: any) => {
        // Determine padding based on screen size
        const getPadding = () => {
            if (isMobile) return '20px';
            if (viewMode === 'spread') return '20px';
            // Check if it's tablet size (768px - 1024px)
            if (typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth <= 1024) {
                return '24px'; // Reduced padding for tablet
            }
            return '40px'; // Full padding for desktop
        };

        return (
            <div 
                className={`booklet-page bg-white relative ${isLeft ? 'page-left' : 'page-right'}`}
                style={{
                    width: viewMode === 'spread' ? (isMobile ? '100%' : '420px') : '100%',
                    height: isMobile ? 'auto' : '595px',
                    minHeight: isMobile ? '80vh' : '595px',
                    padding: getPadding(),
                    display: 'flex',
                    flexDirection: 'column',
                    pageBreakAfter: 'always',
                    boxShadow: viewMode === 'spread' ? (isLeft ? 'inset -3px 0 10px rgba(0,0,0,0.1)' : 'inset 3px 0 10px rgba(0,0,0,0.1)') : 'none'
                }}
            >
            {/* Header */}
            <div className={`flex justify-between items-center border-b border-gray-200 ${
                isMobile ? 'pb-2 mb-3' : 'pb-2 sm:pb-3 mb-3 sm:mb-4'
            }`}>
                <div className="flex items-center gap-1 sm:gap-2">
                    <img src="/img/logo-new.png" alt="Logo" className="h-4 sm:h-6" />
                    <div className="text-[10px] sm:text-xs text-gray-600">
                        <div className="font-semibold">My Life, My Story</div>
                    </div>
                </div>
                <div className="text-[10px] sm:text-xs text-gray-500">Memorial Booklet</div>
            </div>
            
            {/* Content */}
            <div className="flex-1 overflow-hidden">
                {children}
            </div>
            
            {/* Footer */}
            <div className={`flex justify-between items-center border-t border-gray-200 ${
                isMobile ? 'pt-2 mt-3' : 'pt-2 sm:pt-3 mt-3 sm:mt-4'
            }`}>
                <div className="text-[8px] sm:text-[10px] text-gray-500">© 2024 My Life, My Story</div>
                <div className="text-[10px] sm:text-xs font-medium text-gray-600">Page {pageNum} of {totalPages}</div>
            </div>
        </div>
        );
    };

    // Cover Page (Page 1)
    const CoverPage = () => (
        <PageTemplate pageNum={1} isLeft={true}>
            <div className="flex flex-col items-center justify-center h-full text-center">
                <h1 className={`font-serif text-gray-800 ${
                    isMobile && viewMode === 'spread' ? 'text-lg mb-3' : 'text-xl sm:text-2xl md:text-3xl mb-4 sm:mb-6'
                }`}>
                    {bookletData.section1.heading}
                </h1>
                
                {bookletData.section1.image && (
                    <div className={`mx-auto rounded-full overflow-hidden border-2 sm:border-4 border-gray-200 shadow-xl ${
                        isMobile && viewMode === 'spread' ? 'w-24 h-24 mb-3' : 'w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mb-4 sm:mb-6'
                    }`}>
                        <img src={bookletData.section1.image} alt={bookletData.section1.name} 
                             className="w-full h-full object-cover" />
                    </div>
                )}
                
                <h2 className={`font-bold text-gray-900 ${
                    isMobile && viewMode === 'spread' ? 'text-base mb-2' : 'text-lg sm:text-xl md:text-2xl mb-2 sm:mb-3'
                }`}>
                    {bookletData.section1.name}
                </h2>
                
                <div className={`flex items-center text-gray-600 ${
                    isMobile && viewMode === 'spread' ? 'gap-1 text-xs mb-3' : 'gap-2 sm:gap-4 text-xs sm:text-sm mb-4 sm:mb-6'
                }`}>
                    <span>{bookletData.section1.DOB}</span>
                    <span>—</span>
                    <span>{bookletData.section1.DOD}</span>
                </div>
                
                <div className={`flex items-center text-gray-500 mt-auto ${
                    isMobile && viewMode === 'spread' ? 'gap-1' : 'gap-1 sm:gap-2'
                }`}>
                    <Heart className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className={`italic ${
                        isMobile && viewMode === 'spread' ? 'text-xs' : 'text-xs sm:text-sm'
                    }`}>"A life that touches others goes on forever"</span>
                </div>
            </div>
        </PageTemplate>
    );

    // Content Page
    const ContentPage = ({ item, pageNum }: any) => (
        <PageTemplate pageNum={pageNum} isLeft={pageNum % 2 === 0}>
            <div>
                <h3 className={`font-bold text-gray-800 flex items-center gap-2 ${
                    isMobile && viewMode === 'spread' ? 'text-base mb-2' : 'text-lg sm:text-xl mb-3 sm:mb-4'
                }`}>
                    <Book className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                    {item.label}
                </h3>
                
                {item.image && (
                    <div className={`rounded-lg overflow-hidden ${
                        isMobile && viewMode === 'spread' ? 'mb-2' : 'mb-3 sm:mb-4'
                    }`} style={{ maxHeight: isMobile && viewMode === 'spread' ? '120px' : '150px' }}>
                        <img src={item.image} alt={item.label} 
                             className="w-full h-full object-cover" />
                    </div>
                )}
                
                <p className={`text-gray-700 leading-relaxed text-justify ${
                    isMobile && viewMode === 'spread' ? 'text-xs' : 'text-xs sm:text-sm'
                }`}>
                    {item.description}
                </p>
            </div>
        </PageTemplate>
    );

    // Back Page (Last Page)
    const BackPage = () => (
        <PageTemplate pageNum={totalPages} isLeft={totalPages % 2 === 0}>
            <div className="h-full flex flex-col">
                <div className={`grid flex-1 ${
                    isMobile && viewMode === 'spread' ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6'
                }`}>
                    {/* QR Code Section */}
                    <div>
                        <h3 className={`font-bold text-gray-800 ${
                            isMobile && viewMode === 'spread' ? 'text-xs mb-2' : 'text-xs sm:text-sm mb-2 sm:mb-3'
                        }`}>Visit Online Memorial</h3>
                        <div className={`bg-gray-50 rounded text-center ${
                            isMobile && viewMode === 'spread' ? 'p-2' : 'p-3 sm:p-4'
                        }`}>
                            <QRCode value={uniqueQrUrl} size={isMobile && viewMode === 'spread' ? 60 : 80} fgColor="#425586" className="sm:w-[120px] sm:h-[120px]" />
                            <p className={`text-gray-600 mt-2 ${
                                isMobile && viewMode === 'spread' ? 'text-[7px]' : 'text-[8px] sm:text-[10px]'
                            }`}>Scan for online memorial</p>
                        </div>
                        
                        {/* Service Info */}
                        <div className={isMobile && viewMode === 'spread' ? 'mt-2' : 'mt-3 sm:mt-4'}>
                            <h4 className={`font-semibold text-gray-800 mb-2 ${
                                isMobile && viewMode === 'spread' ? 'text-[9px]' : 'text-[10px] sm:text-xs'
                            }`}>Memorial Service</h4>
                            <div className={`space-y-1 text-gray-600 ${
                                isMobile && viewMode === 'spread' ? 'text-[7px]' : 'text-[8px] sm:text-[10px]'
                            }`}>
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-2 h-2 sm:w-3 sm:h-3" />
                                    <span>Grace Community Church</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="w-2 h-2 sm:w-3 sm:h-3" />
                                    <span>December 15, 2024, 2:00 PM</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Final Message & Social */}
                    <div>
                        <h3 className={`font-bold text-gray-800 ${
                            isMobile && viewMode === 'spread' ? 'text-xs mb-2' : 'text-xs sm:text-sm mb-2 sm:mb-3'
                        }`}>
                            {bookletData.section3.label}
                        </h3>
                        <p className={`text-gray-700 leading-relaxed ${
                            isMobile && viewMode === 'spread' ? 'text-[8px] mb-2' : 'text-[9px] sm:text-[11px] mb-3 sm:mb-4'
                        }`}>
                            {bookletData.section3.description}
                        </p>
                        
                        {/* Social Links */}
                        <div className={isMobile && viewMode === 'spread' ? 'mb-2' : 'mb-3 sm:mb-4'}>
                            <p className={`font-semibold text-gray-800 mb-2 ${
                                isMobile && viewMode === 'spread' ? 'text-[9px]' : 'text-[10px] sm:text-xs'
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
                    <p className={`text-gray-500 ${
                        isMobile && viewMode === 'spread' ? 'text-[6px]' : 'text-[7px] sm:text-[9px]'
                    }`}>
                        This memorial booklet was created with love. Any errors are unintentional.
                    </p>
                </div>
            </div>
        </PageTemplate>
    );

    // Generate all pages
    const allPages = [
        <CoverPage key="cover" />,
        ...bookletData.section2.map((item: any, index: number) => (
            <ContentPage key={`content-${index}`} item={item} pageNum={index + 2} />
        )),
        <BackPage key="back" />
    ];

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
            // Create a container for all pages
            const printContainer = document.createElement('div');
            printContainer.id = 'print-booklet';
            printContainer.style.position = 'absolute';
            printContainer.style.left = '-9999px';
            printContainer.style.top = '0';
            printContainer.style.width = '210mm';
            printContainer.style.backgroundColor = 'white';
            printContainer.style.fontFamily = 'Arial, sans-serif';
            document.body.appendChild(printContainer);

            // Generate QR code data URL for PDF
            const generateQRCodeDataURL = (url: string, size: number = 120) => {
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');
                
                if (ctx) {
                    // Create a simple QR code placeholder (you can replace this with actual QR code generation)
                    ctx.fillStyle = '#425586';
                    ctx.fillRect(0, 0, size, size);
                    ctx.fillStyle = 'white';
                    ctx.font = '12px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('QR Code', size/2, size/2);
                }
                
                return canvas.toDataURL('image/png');
            };

            // Render all pages to the container
            const pagesHTML = allPages.map((page, index) => {
                const pageNum = index + 1;
                
                return `
                    <div style="width: 210mm; height: 297mm; padding: 15mm; display: flex; flex-direction: column; page-break-after: always; background: white; box-sizing: border-box;">
                        <!-- Header -->
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; margin-bottom: 15px; border-bottom: 1px solid #e5e7eb;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <div style="width: 24px; height: 24px; background: #425586; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">ML</div>
                                <div style="font-size: 12px; color: #4b5563;">
                                    <div style="font-weight: 600;">My Life, My Story</div>
                                    <div style="font-size: 10px;">Digital Memorial</div>
                                </div>
                            </div>
                            <div style="font-size: 12px; color: #6b7280;">Memorial Booklet</div>
                        </div>
                        
                        <!-- Content -->
                        <div style="flex: 1; overflow: hidden;">
                            ${index === 0 ? `
                                <!-- Cover Page -->
                                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; text-align: center;">
                                    <h1 style="font-size: 32px; font-family: serif; color: #1f2937; margin-bottom: 24px; line-height: 1.2;">
                                        ${bookletData.section1.heading || 'In Loving Memory'}
                                    </h1>
                                    ${bookletData.section1.image ? `
                                        <div style="width: 200px; height: 200px; margin: 0 auto 24px; border-radius: 50%; overflow: hidden; border: 4px solid #e5e7eb;">
                                            <img src="${bookletData.section1.image}" alt="${bookletData.section1.name}" 
                                                 style="width: 100%; height: 100%; object-fit: cover;" />
                                        </div>
                                    ` : `
                                        <div style="width: 200px; height: 200px; margin: 0 auto 24px; border-radius: 50%; background: #f3f4f6; border: 4px solid #e5e7eb; display: flex; align-items: center; justify-content: center; color: #6b7280; font-size: 14px;">
                                            Photo
                                        </div>
                                    `}
                                    <h2 style="font-size: 28px; font-weight: bold; color: #111827; margin-bottom: 12px; line-height: 1.2;">
                                        ${bookletData.section1.name || 'Name'}
                                    </h2>
                                    <div style="display: flex; align-items: center; gap: 16px; font-size: 14px; color: #4b5563; margin-bottom: 24px;">
                                        <span>${bookletData.section1.DOB || 'Date of Birth'}</span>
                                        <span>—</span>
                                        <span>${bookletData.section1.DOD || 'Date of Death'}</span>
                                    </div>
                                    <div style="margin-top: auto; padding-top: 24px; font-style: italic; color: #6b7280; font-size: 14px;">
                                        "A life that touches others goes on forever"
                                    </div>
                                </div>
                            ` : index === allPages.length - 1 ? `
                                <!-- Back Page -->
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; height: 100%;">
                                    <div>
                                        <h3 style="font-size: 16px; font-weight: bold; color: #1f2937; margin-bottom: 12px;">Visit Online Memorial</h3>
                                        <div style="background: #f9fafb; padding: 16px; border-radius: 8px; text-align: center; margin-bottom: 16px;">
                                            <img src="${generateQRCodeDataURL(uniqueQrUrl)}" alt="QR Code" style="width: 80px; height: 80px; margin: 0 auto 8px; display: block;" />
                                            <p style="font-size: 10px; color: #4b5563;">Scan for online memorial</p>
                                        </div>
                                        
                                        <!-- Service Info -->
                                        <div>
                                            <h4 style="font-size: 12px; font-weight: bold; color: #1f2937; margin-bottom: 8px;">Memorial Service</h4>
                                            <div style="font-size: 10px; color: #4b5563; line-height: 1.4;">
                                                <div style="margin-bottom: 4px;">📍 Grace Community Church</div>
                                                <div>📅 December 15, 2024, 2:00 PM</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 style="font-size: 16px; font-weight: bold; color: #1f2937; margin-bottom: 12px;">
                                            ${bookletData.section3.label || 'Forever in Our Hearts'}
                                        </h3>
                                        <p style="font-size: 12px; color: #374151; line-height: 1.5; margin-bottom: 16px;">
                                            ${bookletData.section3.description || 'Though they have left this earthly realm, their spirit lives on in the countless lives they touched. Their legacy of love, compassion, and service will continue to inspire all who knew them.'}
                                        </p>
                                        
                                        <!-- Social Links -->
                                        <div>
                                            <p style="font-size: 11px; font-weight: bold; color: #1f2937; margin-bottom: 8px;">Share Memorial</p>
                                            <div style="display: flex; gap: 8px;">
                                                <span style="font-size: 10px; color: #3b82f6;">📘 Facebook</span>
                                                <span style="font-size: 10px; color: #1da1f2;">🐦 Twitter</span>
                                                <span style="font-size: 10px; color: #e4405f;">📷 Instagram</span>
                                                <span style="font-size: 10px; color: #6b7280;">✉️ Email</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ` : `
                                <!-- Content Page -->
                                <div>
                                    <h3 style="font-size: 20px; font-weight: bold; color: #1f2937; margin-bottom: 16px; line-height: 1.2;">
                                        📖 ${bookletData.section2[index - 1]?.label || 'Life Story'}
                                    </h3>
                                    ${bookletData.section2[index - 1]?.image ? `
                                        <div style="margin-bottom: 16px; border-radius: 8px; overflow: hidden; max-height: 200px;">
                                            <img src="${bookletData.section2[index - 1].image}" alt="${bookletData.section2[index - 1].label}" 
                                                 style="width: 100%; height: auto; object-fit: cover;" />
                                        </div>
                                    ` : ''}
                                    <p style="font-size: 14px; color: #374151; line-height: 1.6; text-align: justify;">
                                        ${bookletData.section2[index - 1]?.description || 'This page contains memories and stories about their life, achievements, and the impact they had on those around them.'}
                                    </p>
                                </div>
                            `}
                        </div>
                        
                        <!-- Footer -->
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 10px; margin-top: 15px; border-top: 1px solid #e5e7eb;">
                            <div style="font-size: 10px; color: #6b7280;">© 2024 My Life, My Story</div>
                            <div style="font-size: 12px; font-weight: 500; color: #4b5563;">Page ${pageNum} of ${totalPages}</div>
                        </div>
                    </div>
                `;
            }).join('');

            printContainer.innerHTML = pagesHTML;

            // Wait for images to load
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Convert to canvas and then PDF with proper A4 dimensions
            const canvas = await html2canvas(printContainer, {
                scale: 2, // Higher quality
                useCORS: true,
                allowTaint: true,
                logging: false,
                width: 794, // A4 width in pixels at 96 DPI (210mm)
                height: 1123 * allPages.length, // A4 height (297mm) * number of pages
                backgroundColor: '#ffffff'
            });

            // Create PDF with exact A4 dimensions
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4' // This ensures 210mm x 297mm
            });

            // A4 dimensions in mm
            const pageWidthMM = 210;
            const pageHeightMM = 297;
            
            // Calculate dimensions for proper scaling
            const pageHeightPx = canvas.height / allPages.length;
            const pageWidthPx = canvas.width;

            for (let i = 0; i < allPages.length; i++) {
                if (i > 0) {
                    pdf.addPage('a4', 'portrait');
                }

                // Create a temporary canvas for this page
                const pageCanvas = document.createElement('canvas');
                pageCanvas.width = pageWidthPx;
                pageCanvas.height = pageHeightPx;
                const ctx = pageCanvas.getContext('2d');
                
                if (ctx) {
                    // Fill with white background
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, pageWidthPx, pageHeightPx);
                    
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
            {/* Controls */}
            <div className="bg-white shadow-lg sticky top-0 z-20 border-b">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
                            <div className="flex items-center gap-2 sm:gap-4">
                                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                                <h1 className="text-base sm:text-lg font-bold text-gray-800">Memorial Booklet Preview</h1>
                            </div>
                            
                            {/* View Mode Toggle - Hide book view on mobile */}
                            {!isMobile && (
                                <div className="flex items-center gap-1 sm:gap-2">
                                    <button
                                        onClick={() => setViewMode('spread')}
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                                            viewMode === 'spread' 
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
                                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                                            viewMode === 'single' 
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
                        
                        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                            {isPublic ? (
                                <button
                                    onClick={exportToPDF}
                                    disabled={isExporting}
                                    className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-xs sm:text-sm"
                                >
                                    <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                                    <span className="hidden sm:inline">
                                        {isExporting ? 'Generating PDF...' : 'Download PDF'}
                                    </span>
                                    <span className="sm:hidden">
                                        {isExporting ? 'Generating...' : 'Download'}
                                    </span>
                                </button>
                            ) : (
                                <button
                                    onClick={exportToPDF}
                                    disabled={isExporting}
                                    className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-xs sm:text-sm"
                                >
                                    <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                                    <span className="hidden sm:inline">
                                        {isExporting ? 'Generating PDF...' : 'Download PDF'}
                                    </span>
                                    <span className="sm:hidden">
                                        {isExporting ? 'Generating...' : 'Download'}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Book Display */}
            <div className="py-4 sm:py-6 md:py-8 booklet-container">
                <div className="max-w-6xl mx-auto px-3 sm:px-4">
                    {viewMode === 'spread' && !isMobile ? (
                        <>
                            {/* Book Spread View - Desktop Only */}
                            <div className={`bg-gray-800 rounded-xl sm:rounded-2xl shadow-2xl ${
                                isMobile ? 'p-2' : 'p-4 sm:p-6 md:p-8'
                            }`}>
                                <div 
                                    ref={bookRef}
                                    className={`flex justify-center items-start gap-0 bg-white rounded-lg overflow-hidden shadow-inner transition-all duration-300 ${
                                        isFlipping ? 'transform scale-95 opacity-75' : ''
                                    }`}
                                    style={{
                                        minHeight: isMobile ? '500px' : '400px',
                                        background: isMobile ? 'white' : 'linear-gradient(to right, #f8f8f8 50%, white 50%)'
                                    }}
                                >
                                    {/* Center binding - only show on desktop */}
                                    {!isMobile && (
                                        <div className="absolute inset-x-1/2 top-0 bottom-0 w-px bg-gray-400 opacity-30 z-10" 
                                             style={{ boxShadow: '0 0 20px rgba(0,0,0,0.2)' }} />
                                    )}
                                    
                                    {/* Pages */}
                                    {getCurrentSpreadPages().map((page, idx) => page && (
                                        <div key={idx} className={!isMobile && idx === 0 ? 'border-r border-gray-300' : ''}>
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
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center transition-all duration-200"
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
                                    className="flex items-center gap-1 px-2 py-1.5 bg-white rounded-md shadow hover:shadow-md disabled:opacity-50 text-xs w-auto justify-center transition-all duration-200"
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
                            <div className="max-w-xs sm:max-w-lg md:max-w-2xl mx-auto">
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
                    
                    {/* Page Thumbnails */}
                    <div className="mt-6 sm:mt-8 bg-white rounded-lg shadow p-3 sm:p-4">
                        <div className="flex items-center gap-1 sm:gap-2 justify-center flex-wrap">
                            <span className="text-xs sm:text-sm text-gray-600 mr-1 sm:mr-2">Jump to:</span>
                            {viewMode === 'spread' ? (
                                isMobile ? (
                                    // On mobile, show individual page numbers even in book view
                                    Array.from({ length: totalPages }, (_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrentSpread(i)}
                                            className={`w-6 h-6 sm:w-8 sm:h-8 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                                                currentSpread === i
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))
                                ) : (
                                    // On desktop, show spread ranges
                                    Array.from({ length: totalSpreads }, (_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrentSpread(i)}
                                            className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                                                currentSpread === i
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                        >
                                            {i * 2 + 1}-{Math.min((i + 1) * 2, totalPages)}
                                        </button>
                                    ))
                                )
                            ) : (
                                Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentSpread(i)}
                                        className={`w-6 h-6 sm:w-8 sm:h-8 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                                            currentSpread === i
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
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
                        width: 210mm;
                        height: 297mm;
                        page-break-after: always;
                        page-break-inside: avoid;
                    }
                }
                
                @page {
                    size: A4;
                    margin: 0;
                }

                /* Tablet-specific padding adjustments */
                @media (min-width: 768px) and (max-width: 1024px) {
                    .booklet-page {
                        padding: 24px !important;
                    }
                }

                /* Desktop padding */
                @media (min-width: 1025px) {
                    .booklet-page {
                        padding: 40px !important;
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