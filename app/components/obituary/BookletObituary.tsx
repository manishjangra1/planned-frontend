'use client';

import React, { useRef, useState } from 'react';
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

interface BookletProps {
    data: any;
    loading: boolean;
    isPublic?: boolean;
}

const BookletObituary: React.FC<BookletProps> = ({ data, loading, isPublic = false }) => {
    const bookRef = useRef<HTMLDivElement>(null);
    const [currentSpread, setCurrentSpread] = useState(0);
    const [viewMode, setViewMode] = useState<'spread' | 'single'>('spread');
    const [isExporting, setIsExporting] = useState(false);
    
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
    const PageTemplate = ({ children, pageNum, isLeft = true }: any) => (
        <div 
            className={`booklet-page bg-white relative ${isLeft ? 'page-left' : 'page-right'}`}
            style={{
                width: viewMode === 'spread' ? '420px' : '100%',
                height: '595px',
                padding: '40px',
                display: 'flex',
                flexDirection: 'column',
                pageBreakAfter: 'always',
                boxShadow: viewMode === 'spread' ? (isLeft ? 'inset -3px 0 10px rgba(0,0,0,0.1)' : 'inset 3px 0 10px rgba(0,0,0,0.1)') : 'none'
            }}
        >
            {/* Header */}
            <div className="flex justify-between items-center pb-3 mb-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                    <img src="/img/logo-new.png" alt="Logo" className="h-6" />
                    <div className="text-xs text-gray-600">
                        <div className="font-semibold">My Life, My Story</div>
                    </div>
                </div>
                <div className="text-xs text-gray-500">Memorial Booklet</div>
            </div>
            
            {/* Content */}
            <div className="flex-1 overflow-hidden">
                {children}
            </div>
            
            {/* Footer */}
            <div className="flex justify-between items-center pt-3 mt-4 border-t border-gray-200">
                <div className="text-[10px] text-gray-500">© 2024 My Life, My Story</div>
                <div className="text-xs font-medium text-gray-600">Page {pageNum} of {totalPages}</div>
            </div>
        </div>
    );

    // Cover Page (Page 1)
    const CoverPage = () => (
        <PageTemplate pageNum={1} isLeft={true}>
            <div className="flex flex-col items-center justify-center h-full text-center">
                <h1 className="text-3xl font-serif text-gray-800 mb-6">
                    {bookletData.section1.heading}
                </h1>
                
                {bookletData.section1.image && (
                    <div className="w-48 h-48 mx-auto rounded-full overflow-hidden border-4 border-gray-200 shadow-xl mb-6">
                        <img src={bookletData.section1.image} alt={bookletData.section1.name} 
                             className="w-full h-full object-cover" />
                    </div>
                )}
                
                <h2 className="text-2xl font-bold text-gray-900 mb-3">
                    {bookletData.section1.name}
                </h2>
                
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
                    <span>{bookletData.section1.DOB}</span>
                    <span>—</span>
                    <span>{bookletData.section1.DOD}</span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-500 mt-auto">
                    <Heart className="w-4 h-4" />
                    <span className="italic text-sm">"A life that touches others goes on forever"</span>
                </div>
            </div>
        </PageTemplate>
    );

    // Content Page
    const ContentPage = ({ item, pageNum }: any) => (
        <PageTemplate pageNum={pageNum} isLeft={pageNum % 2 === 0}>
            <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Book className="w-5 h-5 text-blue-500" />
                    {item.label}
                </h3>
                
                {item.image && (
                    <div className="mb-4 rounded-lg overflow-hidden" style={{ maxHeight: '200px' }}>
                        <img src={item.image} alt={item.label} 
                             className="w-full h-full object-cover" />
                    </div>
                )}
                
                <p className="text-sm text-gray-700 leading-relaxed text-justify">
                    {item.description}
                </p>
            </div>
        </PageTemplate>
    );

    // Back Page (Last Page)
    const BackPage = () => (
        <PageTemplate pageNum={totalPages} isLeft={totalPages % 2 === 0}>
            <div className="h-full flex flex-col">
                <div className="grid grid-cols-2 gap-6 flex-1">
                    {/* QR Code Section */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-800 mb-3">Visit Online Memorial</h3>
                        <div className="bg-gray-50 p-4 rounded text-center">
                            <QRCode value={uniqueQrUrl} size={120} fgColor="#425586" />
                            <p className="text-[10px] text-gray-600 mt-2">Scan for online memorial</p>
                        </div>
                        
                        {/* Service Info */}
                        <div className="mt-4">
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
                        </div>
                    </div>
                    
                    {/* Final Message & Social */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-800 mb-3">
                            {bookletData.section3.label}
                        </h3>
                        <p className="text-[11px] text-gray-700 leading-relaxed mb-4">
                            {bookletData.section3.description}
                        </p>
                        
                        {/* Social Links */}
                        <div className="mb-4">
                            <p className="text-xs font-semibold text-gray-800 mb-2">Share Memorial</p>
                            <div className="flex gap-2">
                                <Facebook className="w-4 h-4 text-blue-600" />
                                <Twitter className="w-4 h-4 text-sky-500" />
                                <Instagram className="w-4 h-4 text-pink-600" />
                                <Mail className="w-4 h-4 text-gray-600" />
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Disclaimer */}
                <div className="border-t pt-2 mt-auto">
                    <p className="text-[9px] text-gray-500">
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

    // Get current spread pages
    const getCurrentSpreadPages = () => {
        const startIdx = currentSpread * 2;
        return [allPages[startIdx], allPages[startIdx + 1]];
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
            document.body.appendChild(printContainer);

            // Render all pages to the container
            const pagesHTML = allPages.map((page, index) => {
                const pageNum = index + 1;
                const isLeft = pageNum % 2 === 0;
                
                return `
                    <div style="width: 210mm; height: 297mm; padding: 15mm; display: flex; flex-direction: column; page-break-after: always; background: white;">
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
                            ${index === 0 ? `
                                <!-- Cover Page -->
                                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; text-align: center;">
                                    <h1 style="font-size: 32px; font-family: serif; color: #1f2937; margin-bottom: 24px;">
                                        ${bookletData.section1.heading}
                                    </h1>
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
                                        "A life that touches others goes on forever"
                                    </div>
                                </div>
                            ` : index === allPages.length - 1 ? `
                                <!-- Back Page -->
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                                    <div>
                                        <h3 style="font-size: 16px; font-weight: bold; color: #1f2937; margin-bottom: 12px;">Visit Online Memorial</h3>
                                        <div style="background: #f9fafb; padding: 16px; border-radius: 8px; text-align: center;">
                                            <div id="qr-placeholder-${index}" style="margin-bottom: 8px;">QR Code</div>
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
                                <div>
                                    <h3 style="font-size: 20px; font-weight: bold; color: #1f2937; margin-bottom: 16px;">
                                        ${bookletData.section2[index - 1]?.label || ''}
                                    </h3>
                                    ${bookletData.section2[index - 1]?.image ? `
                                        <div style="margin-bottom: 16px; border-radius: 8px; overflow: hidden; max-height: 200px;">
                                            <img src="${bookletData.section2[index - 1].image}" alt="${bookletData.section2[index - 1].label}" 
                                                 style="width: 100%; height: auto; object-fit: cover;" />
                                        </div>
                                    ` : ''}
                                    <p style="font-size: 14px; color: #374151; line-height: 1.6; text-align: justify;">
                                        ${bookletData.section2[index - 1]?.description || ''}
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
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Convert to canvas and then PDF with proper A4 dimensions
            const canvas = await html2canvas(printContainer, {
                scale: 2, // Higher quality
                useCORS: true,
                allowTaint: true,
                logging: false,
                width: 794, // A4 width in pixels at 96 DPI (210mm)
                height: 1123 * allPages.length // A4 height (297mm) * number of pages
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
            if (document.body.contains(printContainer)) {
                document.body.removeChild(printContainer);
            }

            // Save the PDF
            pdf.save(`memorial-booklet-${data?.publicSlug || 'memorial'}.pdf`);
            toast.success('Booklet exported as PDF successfully!');
        } catch (error) {
            console.error('Error exporting PDF:', error);
            toast.error('Failed to export PDF. Please try again.');
            
            // Clean up on error - safe removal
            const printContainer = document.getElementById('print-booklet');
            if (printContainer && document.body.contains(printContainer)) {
                document.body.removeChild(printContainer);
            }
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Controls */}
            <div className="bg-white shadow-lg sticky top-0 z-20 border-b">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                            <h1 className="text-lg font-bold text-gray-800">Memorial Booklet Preview</h1>
                            
                            {/* View Mode Toggle */}
                            <div className="flex items-center gap-2 ml-6">
                                <button
                                    onClick={() => setViewMode('spread')}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                        viewMode === 'spread' 
                                            ? 'bg-blue-600 text-white' 
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    <BookOpen className="w-4 h-4 inline mr-1" />
                                    Book View
                                </button>
                                <button
                                    onClick={() => setViewMode('single')}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                        viewMode === 'single' 
                                            ? 'bg-blue-600 text-white' 
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    <FileText className="w-4 h-4 inline mr-1" />
                                    Single Page
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            {isPublic ? (
                                <button
                                    onClick={() => {
                                        // Simple download for public pages
                                        const link = document.createElement('a');
                                        link.href = data?.content?.downloadUrl || '#';
                                        link.download = `${data?.user?.name || 'memorial'}_booklet.pdf`;
                                        document.body.appendChild(link);
                                        link.click();
                                        // Safe removal - check if element is still a child before removing
                                        if (document.body.contains(link)) {
                                            document.body.removeChild(link);
                                        }
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    <Download className="w-4 h-4" />
                                    Download PDF
                                </button>
                            ) : (
                                <TrackedPDFDownload data={data} type="booklet" />
                            )}
                            <button
                                onClick={() => window.print()}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                                <Printer className="w-4 h-4" />
                                Print
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Book Display */}
            <div className="py-8 booklet-container">
                <div className="max-w-6xl mx-auto px-4">
                    {viewMode === 'spread' ? (
                        <>
                            {/* Book Spread View */}
                            <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl">
                                <div 
                                    ref={bookRef}
                                    className="flex justify-center items-start gap-0 bg-white rounded-lg overflow-hidden shadow-inner"
                                    style={{
                                        minHeight: '595px',
                                        background: 'linear-gradient(to right, #f8f8f8 50%, white 50%)'
                                    }}
                                >
                                    {/* Center binding */}
                                    <div className="absolute inset-x-1/2 top-0 bottom-0 w-px bg-gray-400 opacity-30 z-10" 
                                         style={{ boxShadow: '0 0 20px rgba(0,0,0,0.2)' }} />
                                    
                                    {/* Pages */}
                                    {getCurrentSpreadPages().map((page, idx) => page && (
                                        <div key={idx} className={idx === 0 ? 'border-r border-gray-300' : ''}>
                                            {page}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Navigation */}
                            <div className="flex items-center justify-center gap-4 mt-6">
                                <button
                                    onClick={() => setCurrentSpread(Math.max(0, currentSpread - 1))}
                                    disabled={currentSpread === 0}
                                    className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow hover:shadow-md disabled:opacity-50"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                    Previous
                                </button>
                                
                                <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium">
                                    Pages {currentSpread * 2 + 1}-{Math.min((currentSpread + 1) * 2, totalPages)} of {totalPages}
                                </span>
                                
                                <button
                                    onClick={() => setCurrentSpread(Math.min(totalSpreads - 1, currentSpread + 1))}
                                    disabled={currentSpread >= totalSpreads - 1}
                                    className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow hover:shadow-md disabled:opacity-50"
                                >
                                    Next
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Single Page View */}
                            <div className="max-w-2xl mx-auto">
                                <div className="bg-white rounded-lg shadow-2xl overflow-hidden">
                                    {allPages[currentSpread]}
                                </div>
                            </div>
                            
                            {/* Navigation */}
                            <div className="flex items-center justify-center gap-4 mt-6">
                                <button
                                    onClick={() => setCurrentSpread(Math.max(0, currentSpread - 1))}
                                    disabled={currentSpread === 0}
                                    className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow hover:shadow-md disabled:opacity-50"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                    Previous
                                </button>
                                
                                <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium">
                                    Page {currentSpread + 1} of {totalPages}
                                </span>
                                
                                <button
                                    onClick={() => setCurrentSpread(Math.min(totalPages - 1, currentSpread + 1))}
                                    disabled={currentSpread >= totalPages - 1}
                                    className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow hover:shadow-md disabled:opacity-50"
                                >
                                    Next
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </>
                    )}
                    
                    {/* Page Thumbnails */}
                    <div className="mt-8 bg-white rounded-lg shadow p-4">
                        <div className="flex items-center gap-2 justify-center flex-wrap">
                            <span className="text-sm text-gray-600 mr-2">Jump to:</span>
                            {viewMode === 'spread' ? (
                                Array.from({ length: totalSpreads }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentSpread(i)}
                                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                            currentSpread === i
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        {i * 2 + 1}-{Math.min((i + 1) * 2, totalPages)}
                                    </button>
                                ))
                            ) : (
                                Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentSpread(i)}
                                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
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
            `}</style>
        </div>
    );
};

export default BookletObituary;