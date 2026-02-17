"use client";

import React, { useRef, useState } from 'react';
import Image from "next/image";
import { Printer, Download } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from '@/app/components/shared/LazyQRCode';
import { urlService } from '@/app/utils/urlService';

function escapeHtml(str: string): string {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

export default function EnhancedBooklet({ data, loading }: any) {
    const printRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [pageSize, setPageSize] = useState<'A4' | 'A5'>('A4');

    // Generate unique memorial URL based on public slug
    const generateMemorialUrl = () => {
        if (data?.publicSlug && data?.type) {
            return urlService.getObituaryUrl(data.publicSlug, data.type);
        }
        const publicSlug = data?.publicSlug || 'sample-slug';
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mylifemystory.com';
        return `${baseUrl}/public/obituary/${publicSlug}`;
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = () => {
        // Create a custom print window with better control
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error('Please allow popups to download the PDF');
            return;
        }

        // Get the content from current page
        const bookletContent = document.querySelector('.booklet-content');

        if (!bookletContent) {
            toast.error('Content not found. Please refresh and try again.');
            printWindow.close();
            return;
        }

        // Build the print document with proper booklet formatting
        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${escapeHtml(data?.content?.section1?.name || 'Memorial')} - Booklet</title>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Open+Sans:wght@300;400;600&display=swap');
                    
                    @page {
                        size: ${pageSize === 'A5' ? '5.83in 8.27in' : '8.5in 11in'};
                        margin: ${pageSize === 'A5' ? '0.25in' : '0.5in'};
                    }
                    
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: 'Playfair Display', Georgia, serif;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    
                    .print-container {
                        width: ${pageSize === 'A5' ? '5.3in' : '7.5in'} !important;
                        margin: 0 auto !important;
                        padding: 0 !important;
                        page-break-inside: avoid;
                    }
                    
                    .page {
                        width: ${pageSize === 'A5' ? '5.3in' : '7.5in'};
                        min-height: ${pageSize === 'A5' ? '7.7in' : '10in'};
                        max-height: ${pageSize === 'A5' ? '7.7in' : '10in'};
                        page-break-after: always;
                        page-break-inside: avoid;
                        position: relative;
                        margin: 0;
                        padding: 0;
                        overflow: hidden;
                    }
                    
                    .page:last-child {
                        page-break-after: avoid;
                    }
                    
                    /* Hide non-print elements */
                    .no-print {
                        display: none !important;
                    }
                    
                    /* Ensure images display properly */
                    img {
                        max-width: 100%;
                        height: auto;
                        display: block;
                    }
                    
                    /* Reset responsive styles for print */
                    .booklet-content .print-container {
                        width: ${pageSize === 'A5' ? '5.3in' : '7.5in'} !important;
                        max-width: none !important;
                        padding: 0 !important;
                        margin: 0 auto !important;
                    }
                    
                    .booklet-content .page {
                        min-height: ${pageSize === 'A5' ? '7.7in' : '10in'} !important;
                        margin-bottom: 0 !important;
                    }
                    
                    .booklet-content h1 {
                        font-size: ${pageSize === 'A5' ? '24pt' : '36pt'} !important;
                        line-height: 1.2 !important;
                    }
                    
                    .booklet-content h2 {
                        font-size: ${pageSize === 'A5' ? '18pt' : '28pt'} !important;
                        line-height: 1.2 !important;
                    }
                    
                    .booklet-content h3 {
                        font-size: ${pageSize === 'A5' ? '14pt' : '24pt'} !important;
                        line-height: 1.2 !important;
                    }
                    
                    .booklet-content p {
                        font-size: ${pageSize === 'A5' ? '9pt' : '12pt'} !important;
                        line-height: 1.6 !important;
                    }
                    
                    /* Ensure proper spacing for print */
                    .booklet-content * {
                        box-sizing: border-box;
                    }
                    
                    /* Prevent page breaks within content sections */
                    .booklet-content .page > div {
                        page-break-inside: avoid;
                        break-inside: avoid;
                    }
                    
                    /* Ensure images don't break across pages */
                    .booklet-content img {
                        page-break-inside: avoid;
                        break-inside: avoid;
                    }
                    
                    /* Prevent text blocks from breaking */
                    .booklet-content h1,
                    .booklet-content h2,
                    .booklet-content h3,
                    .booklet-content p {
                        page-break-inside: avoid;
                        break-inside: avoid;
                    }
                    
                    /* Ensure QR code section stays together */
                    .booklet-content .motion-div,
                    .booklet-content [class*="motion"] {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    
                    /* Specific controls for QR code and sharing section */
                    .booklet-content .text-center {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                </style>
            </head>
            <body>
                ${bookletContent.innerHTML}
            </body>
            </html>
        `;

        // Write content to print window
        printWindow.document.write(printContent);
        printWindow.document.close();

        // Wait for content to load then trigger print
        printWindow.onload = () => {
            setTimeout(() => {
                printWindow.print();
                // Close the window after print dialog
                printWindow.onafterprint = () => {
                    printWindow.close();
                };
            }, 1000);
        };

        toast.info('Opening print dialog. For booklet printing: Select "Save as PDF", then print double-sided and fold in half.');
    };

    if (loading)
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]" />
            </div>
        );

    // Default placeholder content for better visualization
    // Use empty defaults for new users instead of demo data
    const defaultContent = {
        section1: {
            heading: "",
            image: "",
            name: "",
            DOB: "",
            DOD: ""
        },
        section2: [
            {
                label: "",
                image: "",
                description: ""
            }
        ],
        section3: {
            image: "",
            label: "",
            description: ""
        }
    };

    // Ensure we always have a complete content structure
    const content = {
        section1: {
            heading: data?.content?.section1?.heading || defaultContent.section1.heading,
            image: data?.content?.section1?.image || defaultContent.section1.image,
            name: data?.content?.section1?.name || defaultContent.section1.name,
            DOB: data?.content?.section1?.DOB || defaultContent.section1.DOB,
            DOD: data?.content?.section1?.DOD || defaultContent.section1.DOD
        },
        section2: data?.content?.section2?.length > 0 ? data.content.section2 : defaultContent.section2,
        section3: {
            image: data?.content?.section3?.image || defaultContent.section3.image,
            label: data?.content?.section3?.label || defaultContent.section3.label,
            description: data?.content?.section3?.description || defaultContent.section3.description
        }
    };

    return (
        <>
            {/* Print/Download Controls */}
            <div className="no-print bg-white shadow-lg rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 max-w-4xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
                    <div className="text-center sm:text-left">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Booklet Memorial Program</h2>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">
                            Ready for printing on {pageSize === 'A5' ? '5.83" x 8.27" (A5)' : '8.5" x 11" (US Letter)'} paper
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                        {/* Page Size Toggle */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPageSize('A4')}
                                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${pageSize === 'A4'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                A4
                            </button>
                            <button
                                onClick={() => setPageSize('A5')}
                                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${pageSize === 'A5'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                A5
                            </button>
                        </div>
                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
                        >
                            <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span className="hidden xs:inline">Download PDF</span>
                            <span className="xs:hidden">Download</span>
                        </button>
                        {/* <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            <Printer className="w-5 h-5" />
                            Print
                        </button> */}
                    </div>
                </div>
            </div>

            {/* Print Styles */}
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Open+Sans:wght@300;400;600&display=swap');
                
                /* Responsive breakpoints */
                @media (max-width: 640px) {
                    .booklet-content .print-container {
                        width: 100% !important;
                        max-width: 100vw !important;
                        padding: 0.25rem !important;
                        margin: 0 !important;
                    }
                    
                    .booklet-content .page {
                        min-height: auto !important;
                        margin-bottom: 1rem !important;
                    }
                    
                    .booklet-content h1 {
                        font-size: 1.5rem !important;
                        line-height: 1.2 !important;
                    }
                    
                    .booklet-content h2 {
                        font-size: 1.25rem !important;
                        line-height: 1.2 !important;
                    }
                    
                    .booklet-content h3 {
                        font-size: 1.125rem !important;
                        line-height: 1.2 !important;
                    }
                    
                    .booklet-content p {
                        font-size: 0.875rem !important;
                        line-height: 1.4 !important;
                    }
                }
                
                @media (min-width: 641px) and (max-width: 1024px) {
                    .booklet-content .print-container {
                        width: 90% !important;
                        max-width: 800px !important;
                        padding: 0.5rem !important;
                    }
                    
                    .booklet-content .page {
                        min-height: auto !important;
                        margin-bottom: 1.5rem !important;
                    }
                }
                
                @media (min-width: 1025px) {
                    .booklet-content .print-container {
                        width: 8.5in !important;
                        padding: 0.5in !important;
                    }
                    
                    .booklet-content .page {
                        min-height: 10in !important;
                        margin-bottom: 2rem !important;
                    }
                }
                
                @media print {
                    @page {
                        size: 8.5in 11in;
                        margin: 0.5in;
                    }
                    
                    body {
                        margin: 0;
                        padding: 0;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    
                    .no-print {
                        display: none !important;
                    }
                    
                    .print-container {
                        width: 7.5in !important;
                        margin: 0 auto !important;
                        padding: 0 !important;
                        page-break-inside: avoid;
                    }
                    
                    .page {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                        max-height: 10in !important;
                        overflow: hidden !important;
                    }
                    
                    .page > div {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    
                    /* Prevent QR code section from breaking */
                    .motion-div,
                    [class*="motion"],
                    .text-center {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                }
            `}</style>

            {/* Booklet Container */}
            <div ref={contentRef} className="booklet-content">
                <div
                    ref={printRef}
                    className="print-container bg-white mx-auto shadow-xl w-full max-w-4xl"
                    style={{
                        width: pageSize === 'A5' ? '5.8in' : '8.5in',
                        padding: pageSize === 'A5' ? '0.25in' : '0.5in'
                    }}
                >
                    {/* Front Cover Page */}
                    <div className="page mb-4 sm:mb-8" style={{ minHeight: pageSize === 'A5' ? '7.7in' : '10in', pageBreakAfter: 'always' }}>
                        <div style={{
                            background: 'linear-gradient(135deg, #425586 0%, #2a3654 100%)',
                            color: 'white',
                            padding: '1rem 0.5rem',
                            borderRadius: '8px',
                            textAlign: 'center',
                            minHeight: pageSize === 'A5' ? '7.7in' : '10in',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                            className="sm:px-8 sm:py-16 md:px-16 md:py-32"
                        >
                            {/* Decorative elements */}
                            <div style={{
                                position: 'absolute',
                                top: '0',
                                left: '0',
                                width: '100%',
                                height: '100%',
                                opacity: 0.1,
                                backgroundImage: 'url("/img/leaf.png")',
                                backgroundSize: '100px',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'top right'
                            }} />

                            <h1 style={{
                                fontFamily: "'Playfair Display', serif",
                                fontSize: pageSize === 'A5' ? '28pt' : '36pt',
                                marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                            }}
                                className={`${pageSize === 'A5' ? 'text-xl sm:text-2xl md:text-3xl lg:text-4xl' : 'text-2xl sm:text-3xl md:text-4xl lg:text-5xl'}`}
                            >
                                {content.section1.heading || "Celebrating Life"}
                            </h1>

                            <p style={{
                                fontSize: pageSize === 'A5' ? '10pt' : '12pt',
                                letterSpacing: '2px',
                                marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                opacity: 0.9
                            }}
                                className={`${pageSize === 'A5' ? 'text-xs sm:text-sm' : 'text-xs sm:text-sm md:text-base'}`}
                            >
                                IN LOVING MEMORY OF
                            </p>

                            {/* Main Photo */}
                            {content.section1.image && (
                                <div style={{
                                    width: pageSize === 'A5' ? '2.2in' : '3in',
                                    height: pageSize === 'A5' ? '2.2in' : '3in',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    border: '4px solid rgba(255,255,255,0.3)',
                                    marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                                }}
                                    className={`${pageSize === 'A5' ? 'w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48' : 'w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 lg:w-72 lg:h-72'}`}
                                >
                                    <Image
                                        src={content.section1.image}
                                        alt={content.section1.name}
                                        width={300}
                                        height={300}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        className="w-full h-full"
                                    />
                                </div>
                            )}

                            {/* Name */}
                            <h2 style={{
                                fontFamily: "'Playfair Display', serif",
                                fontSize: pageSize === 'A5' ? '22pt' : '28pt',
                                marginBottom: pageSize === 'A5' ? '0.15in' : '0.25in',
                                textAlign: 'center',
                                textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                            }}
                                className={`${pageSize === 'A5' ? 'text-base sm:text-lg md:text-xl lg:text-2xl' : 'text-lg sm:text-xl md:text-2xl lg:text-3xl'}`}
                            >
                                {content.section1.name || "Enter Name"}
                            </h2>

                            {/* Dates */}
                            <div style={{
                                fontSize: pageSize === 'A5' ? '11pt' : '14pt',
                                marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                textAlign: 'center',
                                letterSpacing: '1px'
                            }}
                                className={`${pageSize === 'A5' ? 'text-xs sm:text-sm' : 'text-sm sm:text-base md:text-lg'}`}
                            >
                                <p style={{ margin: 0 }}>{content.section1.DOB || "Date of Birth"}</p>
                                <p style={{ margin: '8pt 0', fontSize: pageSize === 'A5' ? '14pt' : '18pt' }} className={`${pageSize === 'A5' ? 'text-sm sm:text-base md:text-lg' : 'text-lg sm:text-xl md:text-2xl'}`}>✦</p>
                                <p style={{ margin: 0 }}>{content.section1.DOD || "Date of Death"}</p>
                            </div>
                        </div>
                    </div>

                    {/* Interior Pages - Dynamic Content */}
                    {content.section2 && content.section2.length > 0 && content.section2.map((item: any, index: number) => (
                        <div key={index} className="page mb-4 sm:mb-8" style={{ minHeight: pageSize === 'A5' ? '7.5in' : '10in', pageBreakAfter: 'always' }}>
                            <div style={{
                                padding: pageSize === 'A5' ? '0.5in' : '1in',
                                minHeight: pageSize === 'A5' ? '7.5in' : '10in'
                            }}
                                className={`${pageSize === 'A5' ? 'p-2 sm:p-4 md:p-8' : 'p-4 sm:p-8 md:p-16'}`}
                            >
                                {item.label && (
                                    <h3 style={{
                                        fontFamily: "'Playfair Display', serif",
                                        fontSize: pageSize === 'A5' ? '18pt' : '24pt',
                                        color: '#425586',
                                        marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                        textAlign: 'center',
                                        borderBottom: '2px solid #425586',
                                        paddingBottom: pageSize === 'A5' ? '0.15in' : '0.25in'
                                    }}
                                        className={`${pageSize === 'A5' ? 'text-base sm:text-lg md:text-xl lg:text-2xl' : 'text-lg sm:text-xl md:text-2xl lg:text-3xl'}`}
                                    >
                                        {item.label}
                                    </h3>
                                )}

                                {item.image && (
                                    <div style={{
                                        width: pageSize === 'A5' ? '3in' : '4in',
                                        height: pageSize === 'A5' ? '2.2in' : '3in',
                                        margin: '0 auto 0.5in',
                                        borderRadius: '8px',
                                        overflow: 'hidden',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                    }}
                                        className={`${pageSize === 'A5' ? 'w-full max-w-xs sm:max-w-sm md:max-w-md' : 'w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl'} mx-auto mb-4 sm:mb-8`}
                                    >
                                        <Image
                                            src={item.image}
                                            alt={item.label || "Memory"}
                                            width={400}
                                            height={300}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            className="w-full h-full"
                                        />
                                    </div>
                                )}

                                {item.description && (
                                    <p style={{
                                        fontSize: pageSize === 'A5' ? '10pt' : '12pt',
                                        lineHeight: '1.8',
                                        textAlign: 'justify',
                                        color: '#333',
                                        fontFamily: "'Open Sans', sans-serif"
                                    }}
                                        className={`${pageSize === 'A5' ? 'text-xs sm:text-sm' : 'text-sm sm:text-base md:text-lg'}`}
                                    >
                                        {item.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Back Cover Page */}
                    <div className="page" style={{ minHeight: pageSize === 'A5' ? '7.5in' : '10in' }}>
                        <div style={{
                            padding: pageSize === 'A5' ? '0.5in' : '1in',
                            minHeight: pageSize === 'A5' ? '7.5in' : '10in',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
                        }}
                            className={`${pageSize === 'A5' ? 'p-2 sm:p-4 md:p-8' : 'p-4 sm:p-8 md:p-16'}`}
                        >
                            {content.section3.label && (
                                <h3 style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontSize: pageSize === 'A5' ? '18pt' : '24pt',
                                    color: '#425586',
                                    marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                    textAlign: 'center'
                                }}
                                    className={`${pageSize === 'A5' ? 'text-base sm:text-lg md:text-xl lg:text-2xl' : 'text-lg sm:text-xl md:text-2xl lg:text-3xl'}`}
                                >
                                    {content.section3.label}
                                </h3>
                            )}

                            {content.section3.image && (
                                <div style={{
                                    width: pageSize === 'A5' ? '2.2in' : '3in',
                                    height: pageSize === 'A5' ? '2.2in' : '3in',
                                    borderRadius: '50%',
                                    overflow: 'hidden',
                                    border: '4px solid #425586',
                                    marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                }}
                                    className={`${pageSize === 'A5' ? 'w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48' : 'w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 lg:w-72 lg:h-72'}`}
                                >
                                    <Image
                                        src={content.section3.image}
                                        alt="Memorial"
                                        width={300}
                                        height={300}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        className="w-full h-full"
                                    />
                                </div>
                            )}

                            {content.section3.description && (
                                <div style={{
                                    backgroundColor: 'white',
                                    padding: pageSize === 'A5' ? '0.3in' : '0.5in',
                                    borderRadius: '8px',
                                    marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    maxWidth: pageSize === 'A5' ? '3.5in' : '5in'
                                }}
                                    className={`${pageSize === 'A5' ? 'p-2 sm:p-4 md:p-6 max-w-xs sm:max-w-sm' : 'p-4 sm:p-6 md:p-8 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg'}`}
                                >
                                    <p style={{
                                        fontSize: pageSize === 'A5' ? '9pt' : '11pt',
                                        lineHeight: '1.6',
                                        textAlign: 'center',
                                        color: '#333',
                                        fontStyle: 'italic'
                                    }}
                                        className={`${pageSize === 'A5' ? 'text-xs sm:text-sm' : 'text-xs sm:text-sm md:text-base'}`}
                                    >
                                        {content.section3.description}
                                    </p>
                                </div>
                            )}

                            {/* QR Code Section (prints inside back cover) */}
                            <div style={{
                                backgroundColor: 'white',
                                padding: pageSize === 'A5' ? '0.2in' : '0.3in',
                                borderRadius: '8px',
                                marginBottom: pageSize === 'A5' ? '0.3in' : '0.5in',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                textAlign: 'center',
                                pageBreakInside: 'avoid',
                                breakInside: 'avoid'
                            }}>
                                <p style={{
                                    fontSize: pageSize === 'A5' ? '9pt' : '10pt',
                                    color: '#425586',
                                    fontWeight: 700,
                                    marginBottom: pageSize === 'A5' ? '0.1in' : '0.15in'
                                }}>
                                    View Online Memorial
                                </p>
                                <div style={{
                                    width: pageSize === 'A5' ? '1.1in' : '1.4in',
                                    height: pageSize === 'A5' ? '1.1in' : '1.4in',
                                    margin: '0 auto',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: 'white',
                                    padding: pageSize === 'A5' ? '0.05in' : '0.08in',
                                    borderRadius: '4px'
                                }}>
                                    <QRCode
                                        value={generateMemorialUrl()}
                                        size={pageSize === 'A5' ? 96 : 128}
                                        style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                                        viewBox={`0 0 256 256`}
                                        fgColor="#425586"
                                        bgColor="#FFFFFF"
                                    />
                                </div>
                                <p style={{
                                    fontSize: pageSize === 'A5' ? '7pt' : '8pt',
                                    color: '#666',
                                    marginTop: pageSize === 'A5' ? '0.05in' : '0.08in'
                                }}>
                                    Scan to view online
                                </p>
                            </div>

                            {/* Platform Branding */}
                            <div style={{
                                marginTop: '1in',
                                textAlign: 'center',
                                paddingTop: '0.25in',
                                borderTop: '1px solid #ddd'
                            }}
                                className="mt-4 sm:mt-8 md:mt-16"
                            >
                                <Image
                                    src="/img/logo-new.png"
                                    alt="My Life, My Story"
                                    width={60}
                                    height={30}
                                    style={{ objectFit: 'contain', margin: '0 auto' }}
                                    className="w-12 h-6 sm:w-16 sm:h-8 md:w-20 md:h-10"
                                />
                                <p style={{ fontSize: '8pt', color: '#999', marginTop: '4pt' }}
                                    className="text-xs sm:text-sm text-gray-500 mt-1"
                                >
                                    Created with My Life, My Story
                                </p>
                            </div>
                        </div>

                        {/* Removed separate bottom QR section; QR now included on back cover page for proper printing */}
                    </div>
                </div>
            </div>

            {/* Instructions for Users */}
            <div className="no-print max-w-4xl mx-auto mt-4 sm:mt-6 bg-blue-50 rounded-lg p-3 sm:p-4 border border-blue-200 mb-2">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Booklet Printing Instructions:</h3>
                <div className="text-xs sm:text-sm text-blue-800 space-y-2">
                    <div>
                        <strong>For PDF Download:</strong>
                        <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                            <li>Click "Download PDF" button above</li>
                            <li>In print dialog, select "Save as PDF"</li>
                            <li>Choose "More settings" → "Two-sided" → "Short edge (flip)"</li>
                            <li>Select "Actual Size" or "100%" scale (do not fit to page)</li>
                        </ul>
                    </div>
                    <div>
                        <strong>For Physical Printing:</strong>
                        <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                            <li>Use {pageSize === 'A5' ? '5.83" x 8.27" (A5)' : '8.5" x 11" (US Letter)'} paper</li>
                            <li>Print double-sided (flip on short edge)</li>
                            <li>Use heavier paper stock (32 lb or 80 gsm) for professional feel</li>
                            <li>Fold in half along the center line</li>
                            <li>Staple or bind along the fold line</li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
}